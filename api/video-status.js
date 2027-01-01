// Poll a Gemini Interactions API video-generation task.
function fail(res, status, message) { return res.status(status).json({ error: message }); }
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return fail(res, 405, "Use GET to check a video task."); }
  if (!process.env.ALLOWED_ORIGIN || req.headers.origin !== process.env.ALLOWED_ORIGIN) return fail(res, 403, "This website origin is not allowed.");
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail(res, 503, "The private Gemini API key is not configured.");
  const id = typeof req.query.id === "string" ? req.query.id : "";
  if (!id || id.length > 300 || !/^[A-Za-z0-9._:-]+$/.test(id)) return fail(res, 400, "The video task ID is invalid.");
  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions/" + encodeURIComponent(id), {
      method: "GET", headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(20000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Gemini video status returned", upstream.status, payload && payload.error && payload.error.code || "unknown");
      return fail(res, upstream.status === 404 ? 404 : 502, "Could not retrieve this video task. Check the task ID and Gemini API access.");
    }
    const status = String(payload.status || "in_progress").toLowerCase();
    if (status === "failed" || payload.error) return res.status(200).json({ status: "FAILED", error: "Gemini could not complete this video. Please try a different prompt." });
    if (status !== "completed" && status !== "succeeded") return res.status(200).json({ status: "IN_PROGRESS" });
    const steps = Array.isArray(payload.steps) ? payload.steps : [];
    let video = null;
    for (const step of steps) {
      for (const item of (step && Array.isArray(step.content) ? step.content : [])) {
        if (item && item.type === "video") video = item;
      }
    }
    if (!video && payload.output && Array.isArray(payload.output)) {
      for (const item of payload.output) if (item && item.type === "video") video = item;
    }
    if (video && typeof video.data === "string" && video.data.length < 32 * 1024 * 1024) {
      return res.status(200).json({ status: "SUCCEEDED", videoData: video.data, mimeType: video.mime_type || "video/mp4" });
    }
    if (video && typeof video.uri === "string" && /^https:\/\//i.test(video.uri)) {
      return res.status(200).json({ status: "SUCCEEDED", videoUrl: video.uri });
    }
    return res.status(200).json({ status: "FAILED", error: "The video service finished but did not return a downloadable MP4. Please contact the academy administrator." });
  } catch (error) {
    console.error("Academy video status failed:", error && error.message ? error.message : "unknown error");
    return fail(res, 504, "The video service took too long to respond. Please check again.");
  }
};
