import { requireSession } from "./lib/session.js";
import { adminDb } from "./lib/firebaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const user = requireSession(req, res);
  if (!user) return;

  try {
    // Filtered by the verified uid from the session, never by a value the
    // client sends -- this is what actually prevents one user from listing
    // another user's trips (the public `allow read: if true` rule on
    // AITrips exists only so a shared /view-trip/:id link works for
    // strangers; it doesn't make listing-by-email safe on its own).
    const snapshot = await adminDb
      .collection("AITrips")
      .where("userId", "==", user.uid)
      .get();

    const trips = snapshot.docs.map((doc) => doc.data());
    return res.status(200).json({ trips });
  } catch (err) {
    console.error("my-trips failed:", err);
    return res.status(500).json({ error: "Failed to fetch trips." });
  }
}
