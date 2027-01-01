// Server-side image generation for THEOPHILUS BOATENG TECH LEARNING.
// Requires OPENAI_API_KEY and ALLOWED_ORIGIN in Vercel.
// The API key must never be exposed to the browser or committed to GitHub.
const { createHash } = require("node:crypto");
const rateBuckets = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 3;

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendError(res, 405, "Use POST to request an image.");
  }

  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  if (!allowedOrigin) return sendError(res, 503, "Image generation is not configured yet.");
  if (req.headers.origin !== allowedOrigin) return sendError(res, 403, "This website origin is not allowed.");

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return sendError(res, 503, "AI image generation is not activated. The academy owner must configure a private OpenAI API key.");

  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) bucket = { startedAt: now, count: 0 };
  bucket.count += 1;
  rateBuckets.set(ip, bucket);
  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return sendError(res, 429, "Image request limit reached. Please wait before trying again.");
  }
  if (rateBuckets.size > 2000) {
    for (const [key, value] of rateBuckets) if (now - value.startedAt >= WINDOW_MS) rateBuckets.delete(key);
  }

  const body = req.body || {};
  if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > 4000) {
    return sendError(res, 400, "Enter an image prompt between 1 and 4,000 characters.");
  }
  const allowedSizes = ["1024x1024", "1536x1024", "1024x1536"];
  const size = allowedSizes.includes(body.size) ? body.size : "1024x1024";
  const safetyIdentifier = createHash("sha256").update(ip).digest("hex").slice(0, 32);

  try {
    const upstream = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-image-2.6-flare",
        prompt: body.prompt.trim(),
        size,
        quality: "medium",
        output_format: "png",
        safety_identifier: safetyIdentifier
      }),
      signal: AbortSignal.timeout(90000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const code = payload && payload.error && payload.error.code;
      console.error("OpenAI image generation returned status", upstream.status, code || "unknown");
      if (upstream.status === 401 || upstream.status === 403) return sendError(res, 502, "The image service denied access. The academy owner must check the API key and organisation access.");
      if (upstream.status === 429) return sendError(res, 502, "The image service usage limit or API credit balance has been reached. No billing changes were made.");
      return sendError(res, 502, "The image service could not complete this request. Please try again later.");
    }
    const encoded = payload && payload.data && payload.data[0] && payload.data[0].b64_json;
    if (typeof encoded !== "string" || !encoded || encoded.length > 24 * 1024 * 1024) {
      return sendError(res, 502, "The image service did not return a usable image.");
    }
    return res.status(200).json({ imageData: "data:image/png;base64," + encoded, model: "gpt-image-2.6-flare" });
  } catch (error) {
    console.error("Academy image generation failed:", error && error.message ? error.message : "unknown error");
    return sendError(res, 504, "Image generation took too long. Please try again.");
  }
};
