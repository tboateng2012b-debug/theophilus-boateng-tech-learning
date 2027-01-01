// Queue-backed fal AI Wan 2.7 video generation for the academy.
// Set FAL_KEY privately in Vercel. Never expose it in browser code or GitHub.
const buckets = new Map();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 2;
const MODEL_ID = "fal-ai/wan/v2.7/text-to-video";

function fail(res, status, message) {
  return res.status(status).json({ error: message });
}
function allowed(req) {
  return Boolean(process.env.ALLOWED_ORIGIN && req.headers.origin === process.env.ALLOWED_ORIGIN);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(res, 405, "Use POST to request a video.");
  }
  if (!allowed(req)) return fail(res, 403, "This website origin is not allowed.");

  const key = process.env.FAL_KEY;
  if (!key) return fail(res, 503, "AI video generation is not activated. The academy owner must add a private FAL_KEY in Vercel.");

  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) bucket = { startedAt: now, count: 0 };
  bucket.count += 1;
  buckets.set(ip, bucket);
  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return fail(res, 429, "The academy video limit is two requests per hour per connection. Please try again later.");
  }

  const body = req.body || {};
  if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > 3000) {
    return fail(res, 400, "Enter a video prompt between 1 and 3,000 characters.");
  }
  const duration = Number(body.duration);
  if (![6, 8, 10, 12, 15].includes(duration)) {
    return fail(res, 400, "Choose a supported clip length: 6, 8, 10, 12 or 15 seconds.");
  }
  const aspect = ["16:9", "9:16"].includes(body.ratio) ? body.ratio : "16:9";

  try {
    const upstream = await fetch("https://queue.fal.run/" + MODEL_ID, {
      method: "POST",
      headers: { Authorization: "Key " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: body.prompt.trim(),
        duration,
        aspect_ratio: aspect,
        resolution: "720p",
        enable_prompt_expansion: true,
        enable_safety_checker: true
      }),
      signal: AbortSignal.timeout(30000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = typeof payload.detail === "string" ? payload.detail : "";
      console.error("fal video submit returned", upstream.status, payload.error_type || payload.type || "unknown");
      if (upstream.status === 401 || upstream.status === 403) return fail(res, 502, "fal rejected the private API key or its permissions. Check the FAL_KEY in Vercel.");
      if (upstream.status === 402 || upstream.status === 429) return fail(res, 502, "fal account credits, billing or rate limits prevented video generation. No billing changes were made.");
      if (upstream.status === 422) return fail(res, 400, "fal rejected one of the video settings. Please try another prompt or duration.");
      return fail(res, 502, detail.slice(0, 240) || "fal could not start video generation. Please try again later.");
    }
    const taskId = payload.request_id;
    if (typeof taskId !== "string" || !/^[0-9a-f-]{30,40}$/i.test(taskId)) {
      return fail(res, 502, "fal did not return a valid video task ID.");
    }
    return res.status(202).json({ taskId, status: payload.status || "IN_QUEUE", provider: "fal AI Wan 2.7", estimatedCostUsd: duration * 0.10, resolution: "720p" });
  } catch (error) {
    console.error("Academy fal video submit failed:", error && error.message ? error.message : "unknown error");
    return fail(res, 504, "The video service did not respond in time. Please try again later.");
  }
};
