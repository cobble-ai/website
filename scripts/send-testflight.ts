// Hand-run only. Nothing here runs on deploy.
//
// Sends the TestFlight invite to the Supabase waitlist, through the same
// Resend account as the confirmation email. Does not change that email's
// from address or reply-to.
//
//   npx tsx scripts/send-testflight.ts --dry-run
//   npx tsx scripts/send-testflight.ts --test you@gmail.com test@mail-tester.com
//   npx tsx scripts/send-testflight.ts --batch 50
//
// Requires in .env.local (same keys as production, plus the link):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, TESTFLIGHT_LINK
//
// Records every accepted send in scripts/testflight-send-log.json
// (email, sent_at, message_id). That file is gitignored. Re-running a batch
// skips anyone already in it, plus anyone Resend has suppressed (unsubscribe,
// complaint, or bounce).
//
// Refuses --batch when more than 3% of this campaign's sends have bounced,
// unless you pass --allow-high-bounce.

import { createHash } from "node:crypto";
import { renameSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { config as loadEnv } from "dotenv";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import {
  unsubscribeSigningSecret,
  unsubscribeToken,
} from "../lib/unsubscribeToken";

loadEnv({
  path: path.resolve(import.meta.dirname, "../.env.local"),
  quiet: true,
});

const FROM = "Peter <peter@cobble.video>";
const REPLY_TO = ["peterz6633@gmail.com", "operations.cobble@gmail.com"];
const SUBJECT = "You can try Cobble now";
const DOMAIN = "cobble.video";
// Apex cobble.video 308s to www. One-click unsubscribe is a POST, and some
// inboxes will not follow that redirect, so the header uses the host that
// actually serves the site.
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cobble.video"
).replace(/\/$/, "");
const LOG_PATH = path.resolve(import.meta.dirname, "testflight-send-log.json");
const DELAY_BETWEEN_SENDS_MS = 1000;
const DELAY_BETWEEN_LOOKUPS_MS = 550;
const BOUNCE_STOP_RATE = 0.03;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Mode = "batch" | "test";

type SendRecord = {
  email: string;
  sent_at: string;
  message_id: string;
  mode: Mode;
  last_event: string | null;
  last_event_checked_at: string | null;
};

type UnsubscribeRecord = {
  email: string;
  at: string;
  source: "resend_suppression" | "resend_complaint";
};

type SendLog = {
  sends: SendRecord[];
  unsubscribes: UnsubscribeRecord[];
  updated_at: string | null;
};

type Person = { email: string; created_at: string };

type SkipReason = "sent" | "unsubscribed" | "bounced" | "invalid";

type Suppression = {
  id: string;
  email: string;
  origin: "bounce" | "complaint" | "manual";
  created_at: string;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function emptyLog(): SendLog {
  return { sends: [], unsubscribes: [], updated_at: null };
}

function loadLog(): SendLog {
  if (!existsSync(LOG_PATH)) return emptyLog();
  const parsed = JSON.parse(readFileSync(LOG_PATH, "utf8")) as SendLog;
  return {
    sends: parsed.sends ?? [],
    unsubscribes: parsed.unsubscribes ?? [],
    updated_at: parsed.updated_at ?? null,
  };
}

function saveLog(log: SendLog) {
  log.updated_at = new Date().toISOString();
  const tmp = `${LOG_PATH}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(log, null, 2)}\n`, { mode: 0o600 });
  renameSync(tmp, LOG_PATH);
}

function campaignSends(log: SendLog): SendRecord[] {
  return log.sends.filter((send) => send.mode === "batch");
}

function greetingLine(firstName: string | null): string {
  const name = firstName?.trim() ?? "";
  if (!name) return "Hey,";
  return `Hey ${name},`;
}

function renderText(
  firstName: string | null,
  testflightLink: string,
  unsubscribeLink: string,
): string {
  return [
    greetingLine(firstName),
    "",
    "A while back you joined the waitlist for Cobble, the video editor I've been",
    "building. It's ready for you to try.",
    "",
    `Here's the link: ${testflightLink}`,
    "",
    "It installs through TestFlight, Apple's app for beta apps, which takes about a",
    "minute.",
    "",
    "It's still early, so a few things are rough. If something breaks or annoys you,",
    "just reply to this email. I read every reply myself.",
    "",
    "Quick question while you're here: what's the most annoying part of editing your",
    "videos right now?",
    "",
    "Peter",
    "",
    "---",
    `Don't want these? Unsubscribe: ${unsubscribeLink}`,
  ].join("\n");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderHtml(text: string, links: string[]): string {
  let body = escapeHtml(text);
  const unique = [...links].sort((a, b) => b.length - a.length);
  for (const link of unique) {
    const escaped = escapeHtml(link);
    const anchor = `<a href="${escaped}" style="color: inherit; text-decoration: none;">${escaped}</a>`;
    body = body.replaceAll(escaped, anchor);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${SUBJECT}</title>
</head>
<body style="margin: 0;">
<div style="font: inherit; white-space: pre-wrap;">${body}</div>
</body>
</html>`;
}

function assertRenderable(text: string, html: string, testflightLink: string) {
  const firstLine = text.split("\n")[0];
  if (firstLine === "Hey there," || firstLine === "Hey friend,") {
    throw new Error(`Refusing to send a rewritten greeting: ${firstLine}`);
  }
  if (firstLine !== "Hey," && !/^Hey .+,$/.test(firstLine)) {
    throw new Error(`Unexpected greeting: ${firstLine}`);
  }
  if (!text.includes(testflightLink) || !html.includes(`href="${escapeHtml(testflightLink)}"`)) {
    throw new Error("TestFlight link is missing from the rendered email.");
  }
  if (/<img\b|<style\b|background\s*:|#[0-9a-fA-F]{3,8}\b|rgb\s*\(/i.test(html)) {
    throw new Error("HTML is not plain text. Refusing to send.");
  }
}

function unsubscribeLink(email: string): string {
  const token = unsubscribeToken(email, unsubscribeSigningSecret());
  return `${SITE_URL}/api/unsubscribe?token=${encodeURIComponent(token)}`;
}

function idempotencyKey(email: string): string {
  const hash = createHash("sha256").update(email).digest("hex");
  return `cobble-testflight-v1-${hash}`;
}

function requireEnv(): {
  supabaseUrl: string;
  serviceRoleKey: string;
  resendApiKey: string;
  testflightLink: string;
} {
  const supabaseUrl = process.env.SUPABASE_URL ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const resendApiKey = process.env.RESEND_API_KEY ?? "";
  const testflightLink = process.env.TESTFLIGHT_LINK ?? "";
  const missing = [
    ["SUPABASE_URL", supabaseUrl],
    ["SUPABASE_SERVICE_ROLE_KEY", serviceRoleKey],
    ["RESEND_API_KEY", resendApiKey],
    ["TESTFLIGHT_LINK", testflightLink],
  ].filter(([, value]) => !value);

  if (missing.length > 0) {
    console.error(
      `Missing env vars: ${missing.map(([name]) => name).join(", ")}.\n` +
        "Add them to .env.local. TESTFLIGHT_LINK is the TestFlight URL, for example\n" +
        "https://testflight.apple.com/join/gsMp5KV5",
    );
    process.exit(1);
  }

  if (!testflightLink.startsWith("https://")) {
    console.error("TESTFLIGHT_LINK must be an https URL.");
    process.exit(1);
  }

  return { supabaseUrl, serviceRoleKey, resendApiKey, testflightLink };
}

type Args = {
  mode: "dry-run" | "test" | "batch";
  addresses: string[];
  count: number;
  allowHighBounce: boolean;
};

function parseArgs(argv: string[]): Args {
  const allowHighBounce = argv.includes("--allow-high-bounce");
  const args = argv.filter((arg) => arg !== "--allow-high-bounce");

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log(`Usage:
  npx tsx scripts/send-testflight.ts --dry-run
  npx tsx scripts/send-testflight.ts --test you@gmail.com test@mail-tester.com
  npx tsx scripts/send-testflight.ts --batch 50
  npx tsx scripts/send-testflight.ts --batch 100 --allow-high-bounce`);
    process.exit(args.length === 0 ? 1 : 0);
  }

  if (args[0] === "--dry-run" && args.length === 1) {
    return { mode: "dry-run", addresses: [], count: 0, allowHighBounce };
  }

  if (args[0] === "--test") {
    const addresses = args.slice(1).map((address) => address.trim().toLowerCase());
    if (addresses.length === 0 || addresses.some((address) => !EMAIL_PATTERN.test(address))) {
      console.error("Pass real addresses: --test you@gmail.com test@mail-tester.com");
      process.exit(1);
    }
    return { mode: "test", addresses: [...new Set(addresses)], count: 0, allowHighBounce };
  }

  if (args[0] === "--batch" && args.length === 2) {
    const count = Number(args[1]);
    if (!Number.isInteger(count) || count < 1) {
      console.error("Batch size must be a positive integer, for example --batch 50.");
      process.exit(1);
    }
    return { mode: "batch", addresses: [], count, allowHighBounce };
  }

  console.error("Unknown arguments. Use --dry-run, --test addr, or --batch N.");
  process.exit(1);
}

async function listSuppressions(resend: Resend): Promise<Map<string, Suppression>> {
  const byEmail = new Map<string, Suppression>();
  let after: string | undefined;

  for (;;) {
    const { data, error } = await resend.suppressions.list({
      limit: 100,
      ...(after ? { after } : {}),
    });
    if (error || !data) {
      throw new Error(
        `Could not read Resend suppressions: ${error?.name ?? "unknown"} - ${error?.message ?? "no data"}`,
      );
    }

    for (const row of data.data) {
      byEmail.set(row.email.trim().toLowerCase(), row);
    }

    const next = data.data[data.data.length - 1]?.id;
    if (!data.has_more || !next || next === after) break;
    after = next;
  }

  return byEmail;
}

function applySuppressions(log: SendLog, suppressions: Map<string, Suppression>): boolean {
  let changed = false;

  for (const [email, entry] of suppressions) {
    if (entry.origin === "bounce") {
      const send = campaignSends(log).find((row) => row.email === email);
      if (send && send.last_event !== "bounced") {
        send.last_event = "bounced";
        send.last_event_checked_at = new Date().toISOString();
        changed = true;
      }
      continue;
    }

    if (!log.unsubscribes.some((row) => row.email === email)) {
      log.unsubscribes.push({
        email,
        at: entry.created_at,
        source: entry.origin === "complaint" ? "resend_complaint" : "resend_suppression",
      });
      changed = true;
    }
  }

  return changed;
}

async function refreshEvents(resend: Resend, log: SendLog): Promise<boolean> {
  const pending = campaignSends(log).filter(
    (send) => send.last_event !== "bounced" && send.last_event !== "complained",
  );
  if (pending.length === 0) return false;

  console.log(`Checking ${pending.length} earlier send(s) for bounces...`);
  let changed = false;

  for (const send of pending) {
    const { data, error } = await resend.emails.get(send.message_id);
    if (error || !data) {
      console.error(
        `  Could not check ${send.email}: ${error?.name ?? "unknown"} - ${error?.message ?? "no data"}`,
      );
    } else if (send.last_event !== data.last_event) {
      send.last_event = data.last_event;
      send.last_event_checked_at = new Date().toISOString();
      changed = true;
      if (data.last_event === "complained" && !log.unsubscribes.some((row) => row.email === send.email)) {
        log.unsubscribes.push({
          email: send.email,
          at: new Date().toISOString(),
          source: "resend_complaint",
        });
      }
    } else {
      send.last_event_checked_at = new Date().toISOString();
      changed = true;
    }

    await sleep(DELAY_BETWEEN_LOOKUPS_MS);
  }

  return changed;
}

function bounceStats(log: SendLog): { sent: number; bounced: number; rate: number } {
  const sent = campaignSends(log);
  const bounced = sent.filter((row) => row.last_event === "bounced").length;
  return {
    sent: sent.length,
    bounced,
    rate: sent.length === 0 ? 0 : bounced / sent.length,
  };
}

function formatRate(stats: { sent: number; bounced: number; rate: number }): string {
  return `${(stats.rate * 100).toFixed(1)}% (${stats.bounced} of ${stats.sent})`;
}

async function assertTrackingOff(resend: Resend): Promise<void> {
  const { data, error } = await resend.domains.list();
  if (error || !data) {
    throw new Error(
      `Could not read Resend domains: ${error?.name ?? "unknown"} - ${error?.message ?? "no data"}`,
    );
  }

  const domain = data.data.find((row) => row.name === DOMAIN);
  if (!domain) {
    throw new Error(`${DOMAIN} is not on this Resend account. Not sending.`);
  }
  if (domain.status !== "verified") {
    throw new Error(`${DOMAIN} status is ${domain.status}, not verified. Not sending.`);
  }
  if (domain.open_tracking !== false || domain.click_tracking !== false) {
    throw new Error(
      `Open or click tracking is on for ${DOMAIN}. Resend only switches tracking per domain, ` +
        "so this send would rewrite links or add a pixel. Not sending, and not changing the domain setting.",
    );
  }

  console.log(
    `Tracking on ${DOMAIN}: open off, click off (${domain.status}).`,
  );
}

async function loadWaitlist(supabase: SupabaseClient): Promise<Person[]> {
  const pageSize = 1000;
  const rows: Person[] = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("waitlist")
      .select("email, created_at")
      .order("created_at", { ascending: true })
      .order("email", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Failed to read the waitlist: ${error.message}`);
    }

    for (const row of data ?? []) {
      if (typeof row.email === "string" && typeof row.created_at === "string") {
        rows.push({ email: row.email.trim().toLowerCase(), created_at: row.created_at });
      }
    }

    if (!data || data.length < pageSize) break;
  }

  const seen = new Set<string>();
  const unique: Person[] = [];
  for (const row of rows) {
    if (seen.has(row.email)) continue;
    seen.add(row.email);
    unique.push(row);
  }
  return unique;
}

function skipReason(
  email: string,
  log: SendLog,
  suppressions: Map<string, Suppression>,
): SkipReason | null {
  if (!EMAIL_PATTERN.test(email)) return "invalid";

  const suppression = suppressions.get(email);
  const previous = campaignSends(log).find((row) => row.email === email);
  const unsubscribed =
    suppression?.origin === "complaint" ||
    suppression?.origin === "manual" ||
    previous?.last_event === "complained" ||
    log.unsubscribes.some((row) => row.email === email);

  if (suppression?.origin === "bounce" || previous?.last_event === "bounced") return "bounced";
  if (unsubscribed) return "unsubscribed";
  if (previous) return "sent";
  return null;
}

function countSkips(
  people: Person[],
  log: SendLog,
  suppressions: Map<string, Suppression>,
): Record<SkipReason, number> & { eligible: number } {
  const counts: Record<SkipReason, number> & { eligible: number } = {
    sent: 0,
    unsubscribed: 0,
    bounced: 0,
    invalid: 0,
    eligible: 0,
  };
  for (const person of people) {
    const reason = skipReason(person.email, log, suppressions);
    if (reason) counts[reason] += 1;
    else counts.eligible += 1;
  }
  return counts;
}

async function sendOne(
  resend: Resend,
  email: string,
  testflightLink: string,
  mode: Mode,
): Promise<{ ok: true; messageId: string } | { ok: false; message: string }> {
  const link = unsubscribeLink(email);
  const text = renderText(null, testflightLink, link);
  const html = renderHtml(text, [testflightLink, link]);
  assertRenderable(text, html, testflightLink);

  const { data, error } = await resend.emails.send(
    {
      from: FROM,
      to: email,
      replyTo: REPLY_TO,
      subject: SUBJECT,
      text,
      html,
      headers: {
        "List-Unsubscribe": `<${link}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
      tags: [{ name: "campaign", value: "testflight" }],
    },
    mode === "batch" ? { idempotencyKey: idempotencyKey(email) } : undefined,
  );

  if (error || !data?.id) {
    return {
      ok: false,
      message: `${error?.name ?? "unknown"} - ${error?.message ?? "Resend returned no id"}`,
    };
  }

  return { ok: true, messageId: data.id };
}

function recordSend(log: SendLog, email: string, messageId: string, mode: Mode) {
  log.sends.push({
    email,
    sent_at: new Date().toISOString(),
    message_id: messageId,
    mode,
    last_event: null,
    last_event_checked_at: null,
  });
  try {
    saveLog(log);
  } catch (err) {
    console.error(
      `SENT ${email} (message id ${messageId}) but the send log did not save. Stopping so a re-run cannot lose track of it.`,
    );
    throw err;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const env = requireEnv();
  const resend = new Resend(env.resendApiKey);
  const supabase = createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { persistSession: false },
  });

  console.log(`From: ${FROM}`);
  console.log(`Reply-To: ${REPLY_TO.join(", ")}`);
  console.log(`Subject: ${SUBJECT}`);

  await assertTrackingOff(resend);

  const log = loadLog();
  const suppressions = await listSuppressions(resend);
  const suppressionChanged = applySuppressions(log, suppressions);
  const eventsChanged =
    args.mode === "test" ? false : await refreshEvents(resend, log);
  if (suppressionChanged || eventsChanged) saveLog(log);

  const stats = bounceStats(log);
  console.log(`Bounce rate for this campaign so far: ${formatRate(stats)}.`);
  console.log(`Send log: ${LOG_PATH}`);

  if (args.mode === "batch" && stats.rate > BOUNCE_STOP_RATE && !args.allowHighBounce) {
    console.error(
      `\nStopping. Bounce rate is ${formatRate(stats)}, above 3%. Not sending this batch.\n` +
        "Look at the bounces and replies before going further. To send anyway:\n" +
        "  npx tsx scripts/send-testflight.ts --batch N --allow-high-bounce",
    );
    process.exit(1);
  }

  const people = await loadWaitlist(supabase);
  const counts = countSkips(people, log, suppressions);
  // The waitlist table has no first-name column (only email, handle, and
  // survey answers), so every real recipient is rendered as "Hey,".
  const eligible = people.filter((person) => skipReason(person.email, log, suppressions) === null);

  console.log(
    `\nWaitlist: ${people.length}\n` +
      `Will send: ${counts.eligible}\n` +
      `Skipped already sent: ${counts.sent}\n` +
      `Skipped unsubscribed: ${counts.unsubscribed}\n` +
      `Skipped bounced: ${counts.bounced}\n` +
      `Skipped invalid: ${counts.invalid}`,
  );

  if (args.mode === "dry-run") {
    const sample = eligible.slice(0, 3);
    console.log(
      `\nDry run. Showing ${sample.length} of ${eligible.length}. Sending nothing.`,
    );
    sample.forEach((person, index) => {
      const link = unsubscribeLink(person.email);
      const text = renderText(null, env.testflightLink, link);
      assertRenderable(text, renderHtml(text, [env.testflightLink, link]), env.testflightLink);
      console.log(`\n--- ${index + 1} ---\nTo: ${person.email}\n\n${text}`);
    });
    return;
  }

  if (args.mode === "test") {
    const onList = new Set(people.map((person) => person.email));
    let sent = 0;
    let failed = 0;
    for (const email of args.addresses) {
      if (onList.has(email)) {
        console.log(
          `${email} is also on the waitlist. This test does not mark them sent, so a later batch still includes them.`,
        );
      }
      const reason = skipReason(email, log, suppressions);
      if (reason === "unsubscribed" || reason === "bounced") {
        failed += 1;
        console.error(`  SKIPPED ${email}: Resend already has this address as ${reason}.`);
        continue;
      }

      const result = await sendOne(resend, email, env.testflightLink, "test");
      if (!result.ok) {
        failed += 1;
        console.error(`  FAILED  ${email}: ${result.message}`);
      } else {
        recordSend(log, email, result.messageId, "test");
        sent += 1;
        console.log(`  sent    ${email} (${result.messageId})`);
      }
      await sleep(DELAY_BETWEEN_SENDS_MS);
    }
    console.log(`\nTest done. Sent: ${sent}. Failed: ${failed}. Bounced: not checked yet (test sends are not part of the campaign rate).`);
    return;
  }

  const batch = eligible.slice(0, args.count);
  if (batch.length === 0) {
    console.log("\nNothing to send.");
    return;
  }
  if (batch.length < args.count) {
    console.log(`\nOnly ${batch.length} people left. Sending those.`);
  } else {
    console.log(`\nSending the next ${batch.length}.`);
  }

  let sent = 0;
  let failed = 0;
  const sentIds: string[] = [];

  for (const person of batch) {
    const result = await sendOne(resend, person.email, env.testflightLink, "batch");
    if (!result.ok) {
      failed += 1;
      console.error(`  FAILED  ${person.email}: ${result.message}`);
    } else {
      recordSend(log, person.email, result.messageId, "batch");
      sentIds.push(result.messageId);
      sent += 1;
      console.log(`  sent    ${person.email} (${result.messageId})`);
    }
    await sleep(DELAY_BETWEEN_SENDS_MS);
  }

  let bouncedNow = 0;
  for (const messageId of sentIds) {
    const row = log.sends.find((send) => send.message_id === messageId);
    const { data, error } = await resend.emails.get(messageId);
    if (row && data && !error) {
      row.last_event = data.last_event;
      row.last_event_checked_at = new Date().toISOString();
      if (data.last_event === "bounced") bouncedNow += 1;
    }
    await sleep(DELAY_BETWEEN_LOOKUPS_MS);
  }
  saveLog(log);

  const after = bounceStats(log);
  console.log(
    `\nSent: ${sent}\nFailed: ${failed}\nBounced in this batch: ${bouncedNow}\n` +
      `Bounce rate for this campaign: ${formatRate(after)}`,
  );
  console.log(
    "Bounces often arrive after this check. Run --dry-run again in a few hours before the next batch. " +
      "The next --batch stops on its own if the rate is above 3%.",
  );

  if (after.rate > BOUNCE_STOP_RATE) {
    console.error(`\nStopping. Bounce rate is ${formatRate(after)}, above 3%. Do not send another batch yet.`);
    process.exit(1);
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
