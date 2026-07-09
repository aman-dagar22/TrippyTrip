import { checkMemoryRateLimit } from "./lib/memoryRateLimit.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text } = req.query;
  if (!text || text.length < 2) {
    return res.status(200).json({ features: [] });
  }

  // Best-effort IP-based limit since this endpoint is unauthenticated
  // (it runs before login, while the user is still typing a destination).
  const ip = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  const { allowed } = checkMemoryRateLimit(`places:${ip}`, 60, 60 * 1000);
  if (!allowed) {
    return res.status(429).json({ error: "Too many requests, slow down." });
  }

  try {
    const url = new URL("https://api.geoapify.com/v1/geocode/autocomplete");
    url.searchParams.set("text", text);
    url.searchParams.set("limit", "5");
    url.searchParams.set("apiKey", process.env.GEOAPIFY_API_KEY); // server-only key

    const response = await fetch(url);
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    console.error("places-autocomplete failed:", err);
    return res.status(500).json({ error: "Failed to fetch places." });
  }
}
