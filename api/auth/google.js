import { OAuth2Client } from "google-auth-library";
import { createSessionCookie } from "../lib/session.js";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID; // server-side copy, no VITE_ prefix
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { credential } = req.body || {};
  if (!credential) {
    return res.status(400).json({ error: "Missing Google credential" });
  }

  try {
    // This is the step that was completely missing before: actually
    // verifying, server-side, that the token really came from Google and
    // really belongs to this app, instead of trusting whatever the client
    // claims about itself.
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    const user = {
      uid: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };

    res.setHeader("Set-Cookie", createSessionCookie(user));
    return res.status(200).json({ user });
  } catch (err) {
    console.error("Google token verification failed:", err.message);
    return res.status(401).json({ error: "Invalid Google credential" });
  }
}
