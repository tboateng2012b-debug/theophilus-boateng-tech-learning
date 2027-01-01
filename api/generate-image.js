// Gemini Nano Banana image-generation endpoint for the academy.
// Uses the same private GEMINI_API_KEY as the academy tutors and video studio.
const buckets = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 3;
function fail(res, status, message) { return res.status(status).json({ error: message }); }
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(res, 405, "Use POST to request an image."); }
  if (!process.env.ALLOWED_ORIGIN || req.headers.origin !== process.env.ALLOWED_ORIGIN) return fail(res, 403, "This website origin is not allowed.");
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail(res, 503, "AI image generation is not activated. The academy owner must add a private Gemini API key in Vercel.");
  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) bucket = { startedAt: now, count: 0 };
  bucket.count += 1; buckets.set(ip, bucket);
  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return fail(res, 429, "The image request limit is three per ten minutes. Please wait before trying again.");
  }
  const body = req.body || {};
  if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > 4000) return fail(res, 400, "Enter an image prompt between 1 and 4,000 characters.");
  const ratios = { "1024x1024": "1:1", "1536x1024": "16:9", "1024x1536": "4:5" };
  const aspectRatio = ratios[body.size] || "1:1";
  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemini-3.1-flash-image",
        input: [{ type: "text", text: body.prompt.trim() }],
        response_format: { type: "image", mime_type: "image/png", aspect_ratio: aspectRatio, image_size: "1K" }
      }),
      signal: AbortSignal.timeout(90000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const code = payload && payload.error && payload.error.code;
      console.error("Gemini image API returned status", upstream.status, code || "unknown");
      if (upstream.status === 401 || upstream.status === 403) return fail(res, 502, "Gemini image access was denied. Check the private API key and project access.");
      if (upstream.status === 402 || upstream.status === 429) return fail(res, 502, "The Gemini image service has reached its available credit or usage limit. No billing changes were made.");
      return fail(res, 502, "Gemini could not complete image generation. Please try again later.");
    }
    let generated = null;
    for (const step of (Array.isArray(payload.steps) ? payload.steps : [])) {
      for (const item of (step && Array.isArray(step.content) ? step.content : [])) {
        if (item && item.type === "image" && typeof item.data === "string") generated = item;
      }
    }
    if (!generated && payload.output_image && typeof payload.output_image.data === "string") generated = payload.output_image;
    if (!generated || !generated.data || generated.data.length > 24 * 1024 * 1024) return fail(res, 502, "Gemini did not return a usable image.");
    const mime = generated.mime_type === "image/jpeg" ? "image/jpeg" : "image/png";
    return res.status(200).json({ imageData: "data:" + mime + ";base64," + generated.data, model: "gemini-3.1-flash-image", provider: "Google Gemini" });
  } catch (error) {
    console.error("Academy image generation failed:", error && error.message ? error.message : "unknown error");
    return fail(res, 504, "Image generation took too long. Please try again.");
  }
};
