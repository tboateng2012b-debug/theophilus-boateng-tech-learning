// Check a queued fal AI Wan 2.7 video request and return its final media URL.
function fail(res, status, message) {
  return res.status(status).json({ error: message });
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return fail(res, 405, "Use GET to check a video task.");
  }
  if (!process.env.ALLOWED_ORIGIN || req.headers.origin !== process.env.ALLOWED_ORIGIN) {
    return fail(res, 403, "This website origin is not allowed.");
  }
  const key = process.env.FAL_KEY;
  if (!key) return fail(res, 503, "The private fal API key is not configured.");

  const id = typeof req.query.id === "string" ? req.query.id : "";
  if (!/^[0-9a-f-]{30,40}$/i.test(id)) return fail(res, 400, "The video task ID is invalid.");

  const headers = { Authorization: "Key " + key };
  const base = "https://queue.fal.run/fal-ai/wan/requests/" + encodeURIComponent(id);
  try {
    const statusResponse = await fetch(base + "/status", {
      method: "GET", headers, signal: AbortSignal.timeout(20000)
    });
    const state = await statusResponse.json().catch(() => ({}));
    if (!statusResponse.ok) {
      console.error("fal video status returned", statusResponse.status, state.error_type || state.type || "unknown");
      return fail(res, statusResponse.status === 404 ? 404 : 502, "Could not retrieve this video task. Check its ID and fal account access.");
    }
    if (state.status === "IN_QUEUE" || state.status === "IN_PROGRESS") {
      return res.status(200).json({ status: state.status, queuePosition: Number.isInteger(state.queue_position) ? state.queue_position : null });
    }
    if (state.status !== "COMPLETED") return res.status(200).json({ status: "IN_PROGRESS" });
    if (state.error) return res.status(200).json({ status: "FAILED", error: "fal could not complete this video. Please try a different prompt." });

    const resultResponse = await fetch(base, { method: "GET", headers, signal: AbortSignal.timeout(20000) });
    const result = await resultResponse.json().catch(() => ({}));
    if (!resultResponse.ok) {
      console.error("fal video result returned", resultResponse.status, result.error_type || result.type || "unknown");
      return fail(res, 502, "fal finished processing but the video result could not be retrieved.");
    }
    const videoUrl = result && result.video && result.video.url;
    if (typeof videoUrl !== "string") return res.status(200).json({ status: "FAILED", error: "fal finished but did not return a downloadable video." });
    let parsed;
    try { parsed = new URL(videoUrl); } catch (error) { return res.status(200).json({ status: "FAILED", error: "The video provider returned an invalid download address." }); }
    if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".fal.media")) {
      return res.status(200).json({ status: "FAILED", error: "The video provider returned an unsupported download address." });
    }
    return res.status(200).json({ status: "SUCCEEDED", videoUrl, mimeType: result.video.content_type || "video/mp4" });
  } catch (error) {
    console.error("Academy fal video status failed:", error && error.message ? error.message : "unknown error");
    return fail(res, 504, "The video service took too long to respond. Please check again.");
  }
};
