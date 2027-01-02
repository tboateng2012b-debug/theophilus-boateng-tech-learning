// Public readiness check for the academy's AI workspace.
// Exposes only whether a provider key exists, never the key or its contents.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET to check configured AI providers." });
  }

  const openaiConfigured = Boolean(String(process.env.OPENAI_API_KEY || "").trim());
  const geminiConfigured = Boolean(String(process.env.GEMINI_API_KEY || "").trim());

  return res.status(200).json({
    providers: {
      openai: { label: "ChatGPT / GPT", configured: openaiConfigured },
      gemini: { label: "Google Gemini", configured: geminiConfigured }
    },
    autoAvailable: openaiConfigured || geminiConfigured,
    compareAvailable: openaiConfigured && geminiConfigured
  });
};
