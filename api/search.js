// Secure internet-wide search endpoint for THEOPHILUS BOATENG TECH LEARNING.
// Set TAVILY_API_KEY and ALLOWED_ORIGIN in Vercel Production environment variables.
// Never place the provider key in browser code or GitHub.

const buckets = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 15;

function error(res, status, message) {
  return res.status(status).json({ error: message });
}

// When the free keyless search quota is exhausted, offer direct live search
// links from independent public search engines. This fallback needs no API key,
// does not scrape or republish their pages, and does not create paid usage.
function externalSearchFallback(res, query, reason) {
  const q = encodeURIComponent(query);
  return res.status(200).json({
    provider: "external-search-fallback",
    fallback: true,
    message: reason || "The free search connector is temporarily at its limit. Choose a search engine below to open live results.",
    results: [
      {
        title: "Search Google for: " + query,
        url: "https://www.google.com/search?q=" + q,
        snippet: "Open Google to see live web results for this search.",
        displayUrl: "google.com"
      },
      {
        title: "Search Bing for: " + query,
        url: "https://www.bing.com/search?q=" + q,
        snippet: "Open Bing to see live web results for this search.",
        displayUrl: "bing.com"
      },
      {
        title: "Search DuckDuckGo for: " + query,
        url: "https://duckduckgo.com/?q=" + q,
        snippet: "Open DuckDuckGo to see live web results for this search.",
        displayUrl: "duckduckgo.com"
      }
    ]
  });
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

  // Use Tavily's free, rate-limited keyless mode only.
  // Never consume a configured paid API key or enable paid search billing.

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
  const query = req.body && typeof req.body.query === "string" ? req.body.query.trim() : "";
  if (!query || query.length > 300) return error(res, 400, "Enter a search phrase of 1 to 300 characters.");

  if (bucket.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", String(Math.ceil((WINDOW_MS - (now - bucket.startedAt)) / 1000)));
    return externalSearchFallback(res, query, "The academy's free search connector is temporarily rate-limited. Choose Google, Bing or DuckDuckGo below for live results.");
  }

  try {
    const searchBody = { query, search_depth: "basic", topic: "general", max_results: 7, include_answer: false, include_raw_content: false };
    const upstream = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Tavily-Access-Mode": "keyless" },
      body: JSON.stringify(searchBody),
      signal: AbortSignal.timeout(8000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Tavily search returned status", upstream.status);
      if (upstream.status === 401 || upstream.status === 403 || upstream.status === 429) {
        return externalSearchFallback(res, query, "The free search connector has reached its allowance. Choose Google, Bing or DuckDuckGo below to open live results. No payment or API key is required for this fallback.");
      }
      return externalSearchFallback(res, query, "The academy's search connector is temporarily unavailable. Choose a search engine below to open live results.");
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
    return externalSearchFallback(res, query, "The academy's search connector could not be reached. Choose a search engine below to open live results.");
  }
};
