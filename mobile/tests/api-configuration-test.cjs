// Verify that paid AI features fail closed when the owner has not configured provider keys.
const assert = require("node:assert/strict");
const handlers = {
  tutor: require("../../api/chat.js"),
  image: require("../../api/generate-image.js"),
  video: require("../../api/generate-video.js"),
  videoStatus: require("../../api/video-status.js")
};
const ORIGIN = "https://theophilus-boateng-tech-learning.vercel.app";
function responseRecorder() {
  return {
    statusCode: 200,
    headers: {},
    payload: null,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.payload = value; return this; }
  };
}
async function invoke(handler, method, body, query) {
  const res = responseRecorder();
  await handler({ method, headers: { origin: ORIGIN, "x-forwarded-for": "198.51.100.10" }, body, query }, res);
  return res;
}
(async () => {
  const previous = {
    origin: process.env.ALLOWED_ORIGIN,
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    fal: process.env.FAL_KEY
  };
  process.env.ALLOWED_ORIGIN = ORIGIN;
  delete process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.FAL_KEY;
  const originalFetch = global.fetch;
  let externalCalls = 0;
  global.fetch = async () => { externalCalls += 1; throw new Error("Provider call must not run without credentials"); };
  try {
    const tutor = await invoke(handlers.tutor, "POST", { messages: [{ role: "user", content: "Hello" }] });
    const image = await invoke(handlers.image, "POST", { prompt: "A simple classroom" });
    const video = await invoke(handlers.video, "POST", { prompt: "An educational clip", duration: 8, ratio: "16:9" });
    const status = await invoke(handlers.videoStatus, "GET", null, { id: "test_task_123" });
    for (const [name, result] of [["tutor", tutor], ["image", image], ["video", video], ["video status", status]]) {
      assert.equal(result.statusCode, 503, name + " should clearly report that its provider key is missing");
      assert.equal(typeof result.payload.error, "string", name + " should return a readable setup message");
    }
    assert.equal(externalCalls, 0, "No paid provider request may be sent when keys are missing");
    console.log("PASS: tutor, image and video endpoints fail closed without API keys; no paid provider calls were made.");
  } finally {
    global.fetch = originalFetch;
    if (previous.origin === undefined) delete process.env.ALLOWED_ORIGIN; else process.env.ALLOWED_ORIGIN = previous.origin;
    if (previous.openai === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = previous.openai;
    if (previous.gemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = previous.gemini;
    if (previous.fal === undefined) delete process.env.FAL_KEY; else process.env.FAL_KEY = previous.fal;
  }
})().catch(error => { console.error(error); process.exit(1); });
