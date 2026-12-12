import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — Cobble",
  description:
    "What the Cobble app keeps on your phone, what it sends when you turn on the AI, and what this website collects.",
};

const h2 =
  "pt-8 font-display text-2xl leading-tight font-extrabold tracking-[-0.03em]";
const h3 =
  "pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]";
const link = "underline underline-offset-2";

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <Link
        href="/"
        className="font-display text-[1.35rem] leading-none font-extrabold tracking-[-0.04em] text-maroon lowercase"
      >
        cobble
      </Link>
      <h1 className="mt-12 font-display text-4xl leading-none font-extrabold tracking-[-0.03em]">
        Privacy
      </h1>
      <p className="mt-3 text-sm text-muted">Last updated: 13 December 2026</p>

      <div className="mt-6 space-y-4 text-base leading-relaxed text-ink">
        <p>
          This page explains, in plain words, what stays on your phone and what
          leaves it. It has two parts: the Cobble app, and this website.
        </p>

        {/* ---------------- The Cobble app ---------------- */}
        <h2 className={h2}>The Cobble app</h2>

        <h3 className={h3}>What stays on your phone</h3>
        <p>
          Your videos, your camera roll, and your projects and edits stay on
          your phone. Your videos never leave your phone.
        </p>

        <h3 className={h3}>Cobble&apos;s AI</h3>
        <p>
          When you turn on Cobble&apos;s AI, what you ask, the words spoken in
          your clips (as text) and a few small still frames are sent through
          Cobble&apos;s server to Anthropic, which makes the Claude models.
          Anthropic does not use it to train its models. Your videos never
          leave your phone.
        </p>
        <p>
          Nothing is sent until you turn on Cobble&apos;s AI. You can turn it
          off any time in Settings &gt; Use Cobble&apos;s AI; the editor keeps
          working without it.
        </p>
        <p>
          Speech recognition runs on your phone. Small frames are sent only
          while Settings &gt; Send clip descriptions is on; with it off, the AI
          still edits but cannot see what is in your clips. Anthropic uses
          this material to answer the request, and deletes inputs and outputs
          within 30 days, unless it must keep them longer to enforce its usage
          policy or to comply with the law.
        </p>

        <h3 className={h3}>Web pages</h3>
        <p>
          If you ask Cobble to find a web page, or mention a site while it can
          look pages up, only the page&apos;s web address is sent to our
          server, which takes a screenshot of the public page. You can turn
          this off in Settings &gt; Find web pages I mention.
        </p>
        <p>
          The screenshot comes back to your phone. To check that the page is
          usable, Cobble sends that picture to Anthropic, the same way it
          sends other small frames. Our server does not keep it.
        </p>

        <h3 className={h3}>Install identifier</h3>
        <p>
          Each install of the app makes a random identifier that our server
          uses to count AI use against your plan&apos;s limits. It is not
          linked to your name, your device&apos;s identifiers or an account.
        </p>

        <h3 className={h3}>Subscriptions</h3>
        <p>
          If you subscribe to Cobble Pro, the App Store&apos;s proof of
          purchase is sent to our server to check your subscription. It is
          held for at most 10 minutes and not stored. Apple handles payment;
          we never see your card details.
        </p>

        <h3 className={h3}>Feedback</h3>
        <p>
          If you send feedback from the app, we receive your message, an
          optional email address and an optional still frame you choose to
          attach, with your app version, device model and plan. We use it only
          to reply and improve Cobble, and delete attached frames after 90
          days.
        </p>

        <h3 className={h3}>Usage stats</h3>
        <p>
          Cobble sends anonymous usage stats, such as which screens you reach
          and whether an edit finishes, with a separate random ID. Never your
          videos, the words in them, file names, projects or anything you
          type. They help us see where Cobble needs work. Turn them off in
          Settings &gt; Share anonymous usage stats.
        </p>

        <h3 className={h3}>Questions in the app</h3>
        <p>
          If you answer one of Cobble&apos;s occasional questions (how likely
          you are to recommend it, or how you&apos;d feel without it), we
          receive your answer and any note you add, with your app version.
        </p>

        <h3 className={h3}>Crash reports</h3>
        <p>
          Crash reports, if you allow them, help us fix bugs. A crash report
          holds your phone model, iOS and app versions, and what the app was
          doing; it never contains your videos, frames, transcripts or
          projects. Turn them off in Settings &gt; Send crash reports.
        </p>

        <h3 className={h3}>The tester log</h3>
        <p>
          TestFlight builds can keep a log in Settings. It is off until you
          turn it on, and it stays on your phone: the words of your requests to
          the AI, whether and how soon you undid the result, your follow-up
          requests, how many steps it took, and which videos you exported. It
          never holds video, audio, transcripts or the AI&apos;s answers.
          Nothing is sent automatically. The file leaves your phone only when
          you tap Share and choose where it goes. You can delete it in
          Settings.
        </p>

        <h3 className={h3}>What we keep, and deleting it</h3>
        <p>
          Our server keeps no copy of your videos or projects. Everything else
          stays on your phone: deleting a project, or the app, deletes it.
        </p>

        <h3 className={h3}>Other companies</h3>
        <p>
          <a href="https://www.anthropic.com/legal/privacy" className={link}>
            Anthropic
          </a>
          ,{" "}
          <a href="https://www.cloudflare.com/privacypolicy/" className={link}>
            Cloudflare
          </a>{" "}
          and{" "}
          <a href="https://sentry.io/privacy/" className={link}>
            Sentry
          </a>{" "}
          handle this data under their own privacy terms.
        </p>

        {/* ---------------- This website ---------------- */}
        <h2 className={h2}>This website</h2>

        <h3 className={h3}>Email signup</h3>
        <p>
          If you leave your email on this site, we store that address and,
          if you arrived through a tagged link, which link it was. If you
          signed up through an earlier version of the form, we also hold the
          handle, country and answers you gave then. We use this only to email
          you about Cobble. We don&apos;t sell it.
        </p>
        <p>
          To stop the emails, use the unsubscribe link in any email from us, or
          reply and say so. To have your details deleted, email us.
        </p>

        <h3 className={h3}>Everything else</h3>
        <p>
          This site uses no analytics and sets no cookies. Like any website,
          the company that hosts it, Vercel, processes the technical details
          of each visit (such as your IP address) to serve the page. We store
          signups with Supabase and send emails with Resend.
        </p>

        {/* ---------------- Contact ---------------- */}
        <h2 className={h2}>Contact</h2>
        <p>
          Questions about privacy? Write to{" "}
          <a href="mailto:peter@cobble.video" className={link}>
            peter@cobble.video
          </a>
          .
        </p>
      </div>
    </main>
  );
}
