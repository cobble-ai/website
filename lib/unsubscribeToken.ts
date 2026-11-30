import { createHmac, timingSafeEqual } from "node:crypto";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Signed with the service role key, which already exists locally and on
// Vercel. The link only needs to be unguessable; it does not grant any
// other access. Rotating that key invalidates old unsubscribe links.
export function unsubscribeSigningSecret(): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY, which signs unsubscribe links.",
    );
  }
  return secret;
}

export function unsubscribeToken(email: string, secret: string): string {
  const payload = Buffer.from(email.trim().toLowerCase(), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function emailFromUnsubscribeToken(
  token: string,
  secret: string,
): string | null {
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;

  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const actual = Buffer.from(sig);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) {
    return null;
  }

  const email = Buffer.from(payload, "base64url").toString("utf8").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return null;
  return email;
}
