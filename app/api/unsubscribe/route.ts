import { getResend } from "@/lib/resend";
import {
  emailFromUnsubscribeToken,
  unsubscribeSigningSecret,
} from "@/lib/unsubscribeToken";

export const dynamic = "force-dynamic";

function page(title: string, body: string): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${title}</title>
</head>
<body>
${body}
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function plain(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

// Resend's suppression list is account-wide, so a recorded unsubscribe also
// stops later sends from this domain (including the waitlist confirmation).
async function recordUnsubscribe(email: string): Promise<boolean> {
  const resend = getResend();
  const { error } = await resend.suppressions.add({ email });
  if (!error) return true;

  const msg = `${error.name} ${error.message}`.toLowerCase();
  if (msg.includes("already") || error.statusCode === 409) return true;

  console.error("[unsubscribe] resend suppression failed:", error.name, error.message);
  return false;
}

function emailFromRequest(request: Request): string | null {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return null;
  return emailFromUnsubscribeToken(token, unsubscribeSigningSecret());
}

export async function GET(request: Request) {
  const email = emailFromRequest(request);
  if (!email) return plain(400, "This unsubscribe link is not valid.");

  const action = new URL(request.url);
  const formAction = `${action.pathname}${action.search}`;
  return page(
    "Unsubscribe",
    `<p>Unsubscribe ${escapeHtml(email)} from Cobble emails?</p>
<form method="post" action="${escapeHtml(formAction)}">
<input type="hidden" name="confirm" value="1">
<button type="submit">Unsubscribe</button>
</form>`,
  );
}

export async function POST(request: Request) {
  const email = emailFromRequest(request);
  if (!email) return plain(400, "This unsubscribe link is not valid.");

  const recorded = await recordUnsubscribe(email);
  if (!recorded) {
    return plain(
      500,
      "Something went wrong. Reply to the email and ask to be removed.",
    );
  }

  const body = await request.text();
  const confirmed = new URLSearchParams(body).get("confirm") === "1";
  if (!confirmed) {
    // Gmail/Yahoo one-click posts List-Unsubscribe=One-Click and expects an
    // empty 200. Prefetchers use GET, which only shows the confirm page.
    return new Response(null, {
      status: 200,
      headers: { "cache-control": "no-store" },
    });
  }

  return page(
    "Unsubscribed",
    "<p>You're unsubscribed. You won't get more emails from this list.</p>",
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
