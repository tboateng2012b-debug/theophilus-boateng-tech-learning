// Server-side Runway text-to-video task creation. Requires RUNWAYML_API_SECRET and ALLOWED_ORIGIN.
// A paid generation starts only after a visitor explicitly presses the Generate video button.
const buckets = new Map();
const WINDOW_MS = 15 * 60 * 1000;
function error(res, status, message) { return res.status(status).json({ error: message }); }
function allowed(req) { return !!process.env.ALLOWED_ORIGIN && req.headers.origin === process.env.ALLOWED_ORIGIN; }
function rateAllowed(req) {
  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now(); let bucket = buckets.get(ip);
  if (!bucket || now - bucket.start >= WINDOW_MS) bucket = { start: now, count: 0 };
  bucket.count += 1; buckets.set(ip, bucket);
  if (buckets.size > 1500) for (const [key, value] of buckets) if (now - value.start >= WINDOW_MS) buckets.delete(key);
  return bucket.count <= 2;
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return error(res, 405, "Use POST to create a video task."); }
  if (!allowed(req)) return error(res, process.env.ALLOWED_ORIGIN ? 403 : 503, "Video generation is not configured for this website yet.");
  if (!process.env.RUNWAYML_API_SECRET) return error(res, 503, "Video generation is not activated. The academy owner must add a private Runway API key.");
  if (!rateAllowed(req)) return error(res, 429, "Video request limit reached. Please wait before trying again.");
  const body = req.body || {};
  if (typeof body.prompt !== "string" || body.prompt.trim().length < 8 || body.prompt.length > 1800) return error(res, 400, "Enter a video description between 8 and 1,800 characters.");
  const duration = [5, 10].includes(Number(body.duration)) ? Number(body.duration) : 5;
  const ratio = ["1280:720", "720:1280", "1024:1024"].includes(body.ratio) ? body.ratio : "1280:720";
  try {
    const upstream = await fetch("https://api.dev.runwayml.com/v1/text_to_video", {
      method: "POST", headers: { Authorization: "Bearer " + process.env.RUNWAYML_API_SECRET, "X-Runway-Version": "2024-11-06", "Content-Type": "application/json" },
      body: JSON.stringify({ model: "seedance2_5", promptText: body.prompt.trim(), ratio, duration }), signal: AbortSignal.timeout(60000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok || typeof payload.id !== "string") {
      console.error("Runway video task request failed", upstream.status, payload && payload.error ? payload.error : "unknown");
      if (upstream.status === 401 || upstream.status === 403) return error(res, 502, "Runway denied access. Check the private API key and project permissions.");
      if (upstream.status === 402 || upstream.status === 429) return error(res, 502, "Runway credits or usage limits are not available. No credits were purchased.");
      return error(res, 502, "The video service could not start this request.");
    }
    return res.status(202).json({ taskId: payload.id, status: "PENDING" });
  } catch (err) { console.error("Runway create task failed", err && err.message ? err.message : "unknown"); return error(res, 504, "The video service timed out while starting the task."); }
}