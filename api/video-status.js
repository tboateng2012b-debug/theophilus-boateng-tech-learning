// Poll Runway task status and proxy the completed MP4 without exposing its temporary provider URL.
// Requires RUNWAYML_API_SECRET and ALLOWED_ORIGIN in Vercel.
function error(res, status, message) { return res.status(status).json({ error: message }); }
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return error(res, 405, "Use GET to check a video task."); }
  if (!process.env.ALLOWED_ORIGIN || req.headers.origin !== process.env.ALLOWED_ORIGIN) return error(res, process.env.ALLOWED_ORIGIN ? 403 : 503, "Video status is not available for this website yet.");
  if (!process.env.RUNWAYML_API_SECRET) return error(res, 503, "Video generation is not activated. The academy owner must add a private Runway API key.");
  const taskId = String(req.query && req.query.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(taskId)) return error(res, 400, "A valid video task ID is required.");
  try {
    const upstream = await fetch("https://api.dev.runwayml.com/v1/tasks/" + encodeURIComponent(taskId), { headers: { Authorization: "Bearer " + process.env.RUNWAYML_API_SECRET, "X-Runway-Version": "2024-11-06" }, signal: AbortSignal.timeout(60000) });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return error(res, upstream.status === 404 ? 404 : 502, "Could not retrieve the video task status.");
    const state = String(payload.status || "PENDING").toUpperCase();
    if (state === "FAILED" || state === "CANCELED") return res.status(200).json({ status: state, error: "The video service could not complete this video." });
    if (state !== "SUCCEEDED" || !Array.isArray(payload.output) || typeof payload.output[0] !== "string") return res.status(200).json({ status: state });
    if (req.query && req.query.play === "1") {
      const media = await fetch(payload.output[0], { signal: AbortSignal.timeout(60000) });
      if (!media.ok) return error(res, 502, "The generated video could not be retrieved. The temporary provider link may have expired.");
      const contentType = media.headers.get("content-type") || "video/mp4";
      if (!contentType.startsWith("video/")) return error(res, 502, "The video service returned an unexpected file type.");
      const bytes = Buffer.from(await media.arrayBuffer());
      if (bytes.length > 100 * 1024 * 1024) return error(res, 413, "The generated video is too large to stream here.");
      res.setHeader("Content-Type", contentType); res.setHeader("Content-Length", String(bytes.length));
      res.setHeader("Content-Disposition", 'inline; filename="academy-generated-video.mp4"');
      return res.status(200).end(bytes);
    }
    return res.status(200).json({ status: state, videoUrl: "/api/video-status?id=" + encodeURIComponent(taskId) + "&play=1" });
  } catch (err) { console.error("Runway video status failed", err && err.message ? err.message : "unknown"); return error(res, 504, "The video service timed out while checking the task."); }
}