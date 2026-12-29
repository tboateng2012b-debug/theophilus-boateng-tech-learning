// Vercel serverless function for the academy AI tutor.
// Keep OPENAI_API_KEY in Vercel Project Settings > Environment Variables.
// Never place provider keys in browser JavaScript or commit them to GitHub.

const INSTRUCTIONS = `You are the AI learning assistant for Theophilus Boateng Tech Learning.
Be clear, accurate, patient and encouraging. Assume many learners are beginners.
Explain unfamiliar terms in plain language, use examples and numbered steps where helpful,
and ask a short clarifying question when needed. Help with general education as well as
cybersecurity, networking, Windows, Linux, AI literacy and defensive security.

Cybersecurity safety rules:
- Support lawful education, defensive security and explicitly authorized lab work only.
- Do not provide instructions, code, prompts or operational steps for phishing, fraud,
  credential theft, malware deployment, evasion, persistence, unauthorized access,
  or attacks against third-party systems.
- For unsafe requests, briefly decline the harmful part and redirect to safe detection,
  prevention, incident response or an isolated toy example.
- Never ask learners to share passwords, API keys, recovery codes or sensitive personal data.
- Do not claim a learner's device is secure unless they have actually verified its settings.
- Be honest about uncertainty and recommend checking authoritative documentation for
  important or time-sensitive matters.
- You are an educational assistant, not a substitute for professional security response.`;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to send a question." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "The AI tutor has not been configured yet. The site owner must add the server-side API key."
    });
  }

  const incoming = req.body && Array.isArray(req.body.messages) ? req.body.messages : [];
  if (incoming.length < 1 || incoming.length > 10) {
    return res.status(400).json({ error: "Send between 1 and 10 recent chat messages." });
  }

  const messages = [];
  let totalChars = 0;
  for (const item of incoming) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      return res.status(400).json({ error: "A chat message has an invalid format." });
    }
    const content = item.content.trim();
    if (!content || content.length > 3000) {
      return res.status(400).json({ error: "Each message must contain 1 to 3,000 characters." });
    }
    totalChars += content.length;
    messages.push({ role: item.role, content });
  }

  if (totalChars > 12000 || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "The conversation is too long or does not end with a user question." });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
        instructions: INSTRUCTIONS,
        input: messages,
        max_output_tokens: 1200,
        store: false
      })
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      // Do not expose provider response details, credentials or internal diagnostics.
      console.error("OpenAI Responses API returned status", upstream.status);
      return res.status(502).json({ error: "The AI provider could not complete that request. Please try again shortly." });
    }

    const answer = (payload.output || [])
      .flatMap((entry) => entry.content || [])
      .filter((part) => part.type === "output_text")
      .map((part) => part.text || "")
      .join("\n")
      .trim();

    if (!answer) {
      return res.status(502).json({ error: "The AI provider returned no text. Please try again." });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Academy AI tutor request failed:", error && error.message ? error.message : "unknown error");
    return res.status(500).json({ error: "The AI tutor is temporarily unavailable. Please try again later." });
  }
};
