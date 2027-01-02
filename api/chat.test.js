const { test } = require("node:test");
const assert = require("node:assert/strict");
const handler = require("./chat.js");

function responseRecorder() {
  return {
    code: 200,
    headers: {},
    payload: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    json(payload) { this.payload = payload; return this; }
  };
}

function request(body, method = "POST") {
  return {
    method,
    headers: { origin: "https://academy.test", "x-forwarded-for": "192.0.2.10" },
    body
  };
}

function setEnv(values) {
  const keys = ["ALLOWED_ORIGIN", "OPENAI_API_KEY", "GEMINI_API_KEY", "OPENAI_MODEL", "GEMINI_MODEL"];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(values, key)) process.env[key] = values[key];
    else delete process.env[key];
  }
  return () => {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  };
}

test("rejects non-POST requests without contacting an AI provider", async () => {
  const restore = setEnv({});
  const originalFetch = global.fetch;
  let called = false;
  global.fetch = async () => { called = true; throw new Error("unexpected provider call"); };
  try {
    const res = responseRecorder();
    await handler(request({}, "GET"), res);
    assert.equal(res.code, 405);
    assert.equal(res.headers.Allow, "POST");
    assert.equal(called, false);
  } finally {
    global.fetch = originalFetch;
    restore();
  }
});

test("rejects requests from an unapproved origin", async () => {
  const restore = setEnv({ ALLOWED_ORIGIN: "https://academy.test", OPENAI_API_KEY: "test-key" });
  const originalFetch = global.fetch;
  let called = false;
  global.fetch = async () => { called = true; throw new Error("unexpected provider call"); };
  try {
    const req = request({ messages: [{ role: "user", content: "Hello" }] });
    req.headers.origin = "https://attacker.test";
    const res = responseRecorder();
    await handler(req, res);
    assert.equal(res.code, 403);
    assert.equal(called, false);
  } finally {
    global.fetch = originalFetch;
    restore();
  }
});

for (const mode of ["general", "cybersecurity"]) {
  test("routes the " + mode + " tutor to OpenAI with its own instructions", async () => {
    const restore = setEnv({
      ALLOWED_ORIGIN: "https://academy.test",
      OPENAI_API_KEY: "test-openai-key",
      OPENAI_MODEL: "gpt-6.2-sol"
    });
    const originalFetch = global.fetch;
    let sent;
    global.fetch = async (url, options) => {
      assert.equal(url, "https://api.openai.com/v1/responses");
      sent = JSON.parse(options.body);
      return { ok: true, status: 200, json: async () => ({
        output: [{ content: [{ type: "output_text", text: "A safe test answer." }] }]
      }) };
    };
    try {
      const res = responseRecorder();
      await handler(request({
        tutorMode: mode,
        messages: [{ role: "user", content: "Explain this topic simply." }]
      }), res);
      assert.equal(res.code, 200);
      assert.equal(res.payload.answer, "A safe test answer.");
      assert.equal(sent.model, "gpt-6.2-sol");
      assert.match(sent.instructions, mode === "cybersecurity"
        ? /Cybersecurity Tutor/
        : /General Study Tutor/);
    } finally {
      global.fetch = originalFetch;
      restore();
    }
  });
}

test("uses the configured Gemini model when OpenAI is not configured", async () => {
  const restore = setEnv({
    ALLOWED_ORIGIN: "https://academy.test",
    GEMINI_API_KEY: "test-gemini-key",
    GEMINI_MODEL: "gemini-3.8-flash"
  });
  const originalFetch = global.fetch;
  let requestedUrl = "";
  global.fetch = async (url, options) => {
    requestedUrl = url;
    assert.equal(options.headers["x-goog-api-key"], "test-gemini-key");
    return { ok: true, status: 200, json: async () => ({
      candidates: [{ content: { parts: [{ text: "A Gemini test answer." }] } }]
    }) };
  };
  try {
    const res = responseRecorder();
    await handler(request({
      tutorMode: "general",
      messages: [{ role: "user", content: "Explain fractions." }]
    }), res);
    assert.equal(res.code, 200);
    assert.equal(res.payload.answer, "A Gemini test answer.");
    assert.match(requestedUrl, /gemini-3\.8-flash:generateContent$/);
  } finally {
    global.fetch = originalFetch;
    restore();
  }
});

for (const mode of ["general", "cybersecurity"]) {
  test("falls back from an unavailable OpenAI service to Gemini for the " + mode + " tutor", async () => {
    const restore = setEnv({
      ALLOWED_ORIGIN: "https://academy.test",
      OPENAI_API_KEY: "test-openai-key",
      GEMINI_API_KEY: "test-gemini-key",
      OPENAI_MODEL: "gpt-6.2-sol",
      GEMINI_MODEL: "gemini-3.8-flash"
    });
    const originalFetch = global.fetch;
    const calls = [];
    global.fetch = async (url, options) => {
      calls.push(url);
      if (url === "https://api.openai.com/v1/responses") {
        return { ok: false, status: 503, json: async () => ({ error: { code: "temporarily_unavailable" } }) };
      }
      assert.ok(url.endsWith("/gemini-3.8-flash:generateContent"));
      const sent = JSON.parse(options.body);
      assert.match(sent.system_instruction.parts[0].text, mode === "cybersecurity"
        ? /Cybersecurity Tutor/
        : /General Study Tutor/);
      return { ok: true, status: 200, json: async () => ({
        candidates: [{ content: { parts: [{ text: "Gemini fallback answer for " + mode }] } }]
      }) };
    };
    try {
      const res = responseRecorder();
      await handler(request({
        tutorMode: mode,
        messages: [{ role: "user", content: "Please explain this lesson." }]
      }), res);
      assert.equal(res.code, 200);
      assert.equal(res.payload.answer, "Gemini fallback answer for " + mode);
      assert.equal(res.payload.provider, "Google Gemini");
      assert.equal(calls.length, 2);
      assert.equal(calls[0], "https://api.openai.com/v1/responses");
    } finally {
      global.fetch = originalFetch;
      restore();
    }
  });
}

test("retries one transient Gemini 503 before returning an answer", async () => {
  const restore = setEnv({
    ALLOWED_ORIGIN: "https://academy.test",
    GEMINI_API_KEY: "test-gemini-key",
    GEMINI_MODEL: "gemini-3.8-flash"
  });
  const originalFetch = global.fetch;
  let calls = 0;
  global.fetch = async () => {
    calls += 1;
    if (calls === 1) {
      return { ok: false, status: 503, json: async () => ({ error: { status: "UNAVAILABLE" } }) };
    }
    return { ok: true, status: 200, json: async () => ({
      candidates: [{ content: { parts: [{ text: "Recovered Gemini answer." }] } }]
    }) };
  };
  try {
    const res = responseRecorder();
    await handler(request({
      tutorMode: "general",
      messages: [{ role: "user", content: "Explain gravity simply." }]
    }), res);
    assert.equal(calls, 2);
    assert.equal(res.code, 200);
    assert.equal(res.payload.answer, "Recovered Gemini answer.");
  } finally {
    global.fetch = originalFetch;
    restore();
  }
});

for (const failure of [
  { status: 401, code: "token_invalidated" },
  { status: 429, code: "credit_balance_exhausted" }
]) {
  test("falls back to Gemini when OpenAI returns " + failure.status + " " + failure.code, async () => {
    const restore = setEnv({
      ALLOWED_ORIGIN: "https://academy.test",
      OPENAI_API_KEY: "test-openai-key",
      GEMINI_API_KEY: "test-gemini-key",
      OPENAI_MODEL: "gpt-6.2-sol",
      GEMINI_MODEL: "gemini-3.8-flash"
    });
    const originalFetch = global.fetch;
    const calls = [];
    global.fetch = async (url) => {
      calls.push(url);
      if (url === "https://api.openai.com/v1/responses") {
        return { ok: false, status: failure.status, json: async () => ({ error: { code: failure.code } }) };
      }
      return { ok: true, status: 200, json: async () => ({
        candidates: [{ content: { parts: [{ text: "Gemini recovered the tutor request." }] } }]
      }) };
    };
    try {
      const res = responseRecorder();
      await handler(request({
        tutorMode: "general",
        messages: [{ role: "user", content: "Explain fractions simply." }]
      }), res);
      assert.equal(res.code, 200);
      assert.equal(res.payload.answer, "Gemini recovered the tutor request.");
      assert.equal(res.payload.provider, "Google Gemini");
      assert.equal(calls.length, 2);
      assert.equal(calls[0], "https://api.openai.com/v1/responses");
      assert.match(calls[1], /gemini-3\.8-flash:generateContent$/);
    } finally {
      global.fetch = originalFetch;
      restore();
    }
  });
}

test("routes Website Builder mode to OpenAI and requests a complete HTML document", async () => {
  const restore = setEnv({
    ALLOWED_ORIGIN: "https://academy.test",
    OPENAI_API_KEY: "test-openai-key",
    OPENAI_MODEL: "gpt-6.2-sol"
  });
  const originalFetch = global.fetch;
  let sent;
  global.fetch = async (url, options) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    sent = JSON.parse(options.body);
    return { ok: true, status: 200, json: async () => ({
      output: [{ content: [{ type: "output_text", text: "Plan: a responsive page.\n\n```html\n<!doctype html><html><head><title>Test</title></head><body><h1>Hello</h1></body></html>\n```" }] }]
    }) };
  };
  try {
    const res = responseRecorder();
    await handler(request({
      tutorMode: "website_builder",
      messages: [{ role: "user", content: "Build a simple school portfolio website." }]
    }), res);
    assert.equal(res.code, 200);
    assert.equal(sent.model, "gpt-6.2-sol");
    assert.equal(sent.max_output_tokens, 5000);
    assert.match(sent.instructions, /Website Builder/);
    assert.match(sent.instructions, /fenced code block labelled html/);
    assert.match(res.payload.answer, /<!doctype html>/i);
  } finally {
    global.fetch = originalFetch;
    restore();
  }
});
