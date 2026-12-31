// Secure internet-wide search endpoint for THEOPHILUS BOATENG TECH LEARNING.
// Set TAVILY_API_KEY and ALLOWED_ORIGIN in Vercel Production environment variables.
// Never place the provider key in browser code or GitHub.

const buckets = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 15;

function error(res, status, message) {
  return res.status(status).json({ error: message });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return error(res, 405, "Use POST to search the web.");
  }

  const allowedOrigin = process.env.ALLOWED_ORIGIN || "https://theophilus-boateng-tech-learning.vercel.app";
  if (req.headers.origin !== allowedOrigin) {
    return error(res, 403, "This website is not allowed to use the search service.");
  }

  // Start with Tavily's free, rate-limited keyless mode: no account, API key,
  // credit card, or paid plan is required. A private API key can be added later.
  const key = process.env.TAVILY_API_KEY;

  const forwarded = req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim().slice(0, 80);
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) bucket = { startedAt: now, count: 0 };
  bucket.count += 1;
  buckets.set(ip, bucket);
  if (buckets.size > 3000) {
    for (const [address, value] of buckets) {
      if (now - value.startedAt >= WINDOW_MS) buckets.delete(address);
    }
  }
  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return error(res, 429, "Too many searches from this connection. Please wait a few minutes.");
  }

  const query = req.body && typeof req.body.query === "string" ? req.body.query.trim() : "";
  if (!query || query.length > 300) return error(res, 400, "Enter a search phrase of 1 to 300 characters.");

  try {
    const searchBody = { query, search_depth: "basic", topic: "general", max_results: 7, include_answer: false, include_raw_content: false };
    const tavilyRequest = (useKey) => fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(useKey ? { "Authorization": "Bearer " + useKey } : { "X-Tavily-Access-Mode": "keyless" }) },
      body: JSON.stringify(searchBody),
      signal: AbortSignal.timeout(12000)
    });
    let upstream = await tavilyRequest(key);
    if (key && [401, 403, 429].includes(upstream.status)) {
      console.warn("Tavily keyed search unavailable; trying free keyless search", upstream.status);
      upstream = await tavilyRequest("");
    }
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Tavily search returned status", upstream.status);
      if (upstream.status === 401 || upstream.status === 403) {
        return error(res, 502, "The internet search provider rejected the request. Please try again later.");
      }
      if (upstream.status === 429) {
        return error(res, 502, "The internet search monthly allowance or rate limit has been reached. Please try again later.");
      }
      return error(res, 502, "The internet search provider is temporarily unavailable.");
    }

    const results = (Array.isArray(payload.results) ? payload.results : [])
      .filter((item) => item && typeof item.url === "string" && /^https?:\/\//i.test(item.url))
      .slice(0, 7)
      .map((item) => {
        let displayUrl = "";
        try { displayUrl = new URL(item.url).hostname; } catch (e) {}
        return {
          title: String(item.title || displayUrl || "Web result").slice(0, 240),
          url: item.url,
          snippet: String(item.content || "").slice(0, 420),
          displayUrl
        };
      });

    return res.status(200).json({ results, provider: "Tavily" });
  } catch (e) {
    console.error("Internet search request failed:", e && e.message ? e.message : "unknown error");
    return error(res, 502, "Internet search is temporarily unavailable. Please try again.");
  }
};
