import { adminDb } from "./firebaseAdmin.js";

/**
 * Sliding-window-ish fixed-window rate limiter stored in Firestore.
 * Serverless functions don't share memory between invocations, so an
 * in-process counter would silently do nothing in production — this is
 * why the counter lives in the database instead.
 *
 * @param {string} key        Unique key per limited actor, e.g. `trip:${uid}` or `ip:${ip}`
 * @param {number} limit      Max allowed actions within the window
 * @param {number} windowMs   Window size in milliseconds
 * @returns {Promise<{allowed: boolean, remaining: number}>}
 */
export async function checkRateLimit(key, limit, windowMs) {
  const ref = adminDb.collection("rateLimits").doc(key);
  const now = Date.now();

  return adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? snap.data() : null;

    if (!data || now - data.windowStart > windowMs) {
      // New window
      tx.set(ref, { windowStart: now, count: 1 });
      return { allowed: true, remaining: limit - 1 };
    }

    if (data.count >= limit) {
      return { allowed: false, remaining: 0 };
    }

    tx.update(ref, { count: data.count + 1 });
    return { allowed: true, remaining: limit - data.count - 1 };
  });
}
