import jwt from "jsonwebtoken";
import { serialize, parse } from "cookie";

const COOKIE_NAME = "session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "Missing SESSION_SECRET server env var. Set it to a long random string.",
    );
  }
  return secret;
}

// Called after we've verified the user's Google ID token server-side.
// Issues OUR OWN session token — the client never sees the Google token again.
export function createSessionCookie(user) {
  const token = jwt.sign(
    { uid: user.uid, email: user.email, name: user.name, picture: user.picture },
    getSecret(),
    { expiresIn: SESSION_TTL_SECONDS },
  );

  return serialize(COOKIE_NAME, token, {
    httpOnly: true, // not readable from client JS -> immune to XSS token theft
    secure: process.env.VERCEL_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie() {
  return serialize(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.VERCEL_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

// Reads + verifies the session cookie from an incoming request.
// Returns the decoded user payload, or null if absent/invalid/expired.
export function getSessionUser(req) {
  const cookies = parse(req.headers.cookie || "");
  const token = cookies[COOKIE_NAME];
  if (!token) return null;

  try {
    return jwt.verify(token, getSecret());
  } catch {
    return null; // expired or tampered
  }
}

// Small helper so every protected route doesn't repeat this boilerplate.
export function requireSession(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return user;
}
