// Secure Gemini Omni video-generation endpoint for the academy.
const buckets = new Map();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 2;

function fail(res, status, message) { return res.status(status).json({ error: message }); }
function allowed(req) {
  return Boolean(process.env.ALLOWED_ORIGIN && req.headers.origin === process.env.ALLOWED_ORIGIN);
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(res, 405, "Use POST to request a video."); }
  if (!allowed(req)) return fail(res, 403, "This website origin is not allowed.");
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail(res, 503, "AI video generation is not activated. The academy owner must add a private Gemini API key in Vercel.");
  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) bucket = { startedAt: now, count: 0 };
  bucket.count += 1; buckets.set(ip, bucket);
  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return fail(res, 429, "The academy video limit is two requests per hour per connection. Please try again later.");
  }
  const body = req.body || {};
  if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > 3000) return fail(res, 400, "Enter a video prompt between 1 and 3,000 characters.");
  const duration = Number(body.duration);
  if (![6, 8, 10, 12, 15].includes(duration)) return fail(res, 400, "Choose a supported clip length: 6, 8, 10, 12 or 15 seconds.");
  const aspect = ["16:9", "9:16"].includes(body.ratio) ? body.ratio : "16:9";
  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemini-omni-1.2-flash",
        background: true,
        store: true,
        input: [{ type: "text", text: body.prompt.trim() }],
        response_format: { type: "video", duration: duration + "s", resolution: "720p", aspect_ratio: aspect }
      }),
      signal: AbortSignal.timeout(30000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const code = payload && payload.error && payload.error.code;
      console.error("Gemini video API status", upstream.status, code || "unknown");
      if (upstream.status === 401 || upstream.status === 403) return fail(res, 502, "Gemini video access was denied. Check the private API key and project access.");
      if (upstream.status === 402 || upstream.status === 429) return fail(res, 502, "The Gemini video service has reached its available credit or usage limit. No billing changes were made.");
      return fail(res, 502, "Gemini could not start video generation. Check that this Google project supports Gemini Omni video generation.");
    }
    const taskId = payload.id || payload.name;
    if (typeof taskId !== "string" || !taskId || taskId.length > 300) return fail(res, 502, "The video service did not return a valid task ID.");
    return res.status(202).json({ taskId, status: payload.status || "in_progress", provider: "Google Gemini Omni" });
  } catch (error) {
    console.error("Academy video start failed:", error && error.message ? error.message : "unknown error");
    return fail(res, 504, "The video service did not respond in time. Please try again later.");
  }
};
