// Server-side Runway text-to-video integration. Requires RUNWAYML_API_SECRET and ALLOWED_ORIGIN.
// No generation is submitted unless a visitor explicitly presses Generate video.
const buckets = new Map();
const WINDOW_MS = 15 * 60 * 1000;
function error(res, status, message) { return res.status(status).json({ error: message }); }
function originAllowed(req) { return !!process.env.ALLOWED_ORIGIN && req.headers.origin === process.env.ALLOWED_ORIGIN; }
function rateAllowed(req) {
  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.start >= WINDOW_MS) bucket = { start: now, count: 0 };
  bucket.count += 1; buckets.set(ip, bucket);
  if (buckets.size > 1500) for (const [key, value] of buckets) if (now - value.start >= WINDOW_MS) buckets.delete(key);
  return bucket.count <= 2;
}
async function runway(path, options = {}) {
  return fetch("https://api.dev.runwayml.com" + path, {
    ...options,
    headers: { Authorization: "Bearer " + process.env.RUNWAYML_API_SECRET, "X-Runway-Version": "2024-11-06", ...(options.headers || {}) },
    signal: AbortSignal.timeout(60000)
  });
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!originAllowed(req)) return error(res, process.env.ALLOWED_ORIGIN ? 403 : 503, "Video generation is not configured for this website yet.");
  if (!process.env.RUNWAYML_API_SECRET) return error(res, 503, "Video generation is not activated. The academy owner must add a private Runway API key.");
  if (req.method === "POST") {
    if (!rateAllowed(req)) return error(res, 429, "Video request limit reached. Please wait before trying again.");
    const body = req.body || {};
    if (typeof body.prompt !== "string" || body.prompt.trim().length < 8 || body.prompt.length > 1800) return error(res, 400, "Enter a video description between 8 and 1,800 characters.");
    const duration = [5, 10].includes(Number(body.duration)) ? Number(body.duration) : 5;
    const ratio = ["1280:720", "720:1280", "1024:1024"].includes(body.ratio) ? body.ratio : "1280:720";
    try {
      const upstream = await runway("/v1/text_to_video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "seedance2_5", promptText: body.prompt.trim(), ratio, duration }) });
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
  if (req.method !== "GET") { res.setHeader("Allow", "GET, POST"); return error(res, 405, "Use GET to check a video task or POST to create one."); }
  const taskId = String(req.query && req.query.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(taskId)) return error(res, 400, "A valid video task ID is required.");
  try {
    const upstream = await runway("/v1/tasks/" + encodeURIComponent(taskId));
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return error(res, upstream.status === 404 ? 404 : 502, "Could not retrieve the video task status.");
    const status = String(payload.status || "PENDING").toUpperCase();
    if (status === "FAILED" || status === "CANCELED") return res.status(200).json({ status, error: "The video service could not complete this video." });
    if (status !== "SUCCEEDED" || !Array.isArray(payload.output) || typeof payload.output[0] !== "string") return res.status(200).json({ status });
    if (req.query && req.query.play === "1") {
      const media = await fetch(payload.output[0], { signal: AbortSignal.timeout(60000) });
      if (!media.ok) return error(res, 502, "The generated video could not be retrieved. The temporary provider link may have expired.");
      const contentType = media.headers.get("content-type") || "video/mp4";
      if (!contentType.startsWith("video/")) return error(res, 502, "The video service returned an unexpected file type.");
      const bytes = Buffer.from(await media.arrayBuffer());
      if (bytes.length > 100 * 1024 * 1024) return error(res, 413, "The generated video is too large to stream here.");
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(bytes.length));
      res.setHeader("Content-Disposition", 'inline; filename="academy-generated-video.mp4"');
      return res.status(200).end(bytes);
    }
    return res.status(200).json({ status, videoUrl: "/api/video-status?id=" + encodeURIComponent(taskId) + "&play=1" });
  } catch (err) { console.error("Runway video status failed", err && err.message ? err.message : "unknown"); return error(res, 504, "The video service timed out while checking the task."); }
}