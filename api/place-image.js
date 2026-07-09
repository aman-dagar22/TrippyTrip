import { checkMemoryRateLimit } from "./lib/memoryRateLimit.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query, orientation } = req.query;
  if (!query) {
    return res.status(400).json({ error: "Missing query" });
  }

  const ip = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  const { allowed } = checkMemoryRateLimit(`image:${ip}`, 120, 60 * 1000);
  if (!allowed) {
    return res.status(429).json({ error: "Too many requests, slow down." });
  }

  try {
    const url = new URL("https://api.unsplash.com/search/photos");
    url.searchParams.set("query", query);
    if (orientation) url.searchParams.set("orientation", orientation);
    url.searchParams.set("client_id", process.env.UNSPLASH_ACCESS_KEY); // server-only key

    const response = await fetch(url);
    const data = await response.json();
    const imageUrl = data?.results?.[0]?.urls?.regular || null;
    return res.status(response.status).json({ imageUrl });
  } catch (err) {
    console.error("place-image failed:", err);
    return res.status(500).json({ error: "Failed to fetch image." });
  }
}
