import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — Cobble",
  description:
    "What stays on your phone, what Cobble sends when you turn on the AI, and what the waitlist stores.",
};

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
      <div className="mt-6 space-y-4 text-base leading-relaxed text-ink">
        <p>Cobble is not launched yet. This covers the waitlist on this site.</p>
        <p>
          If you join, we store the email you submit. If you continue through
          the form, we also store the handle, country, and answers you give. We
          use that to email you about Cobble, and to decide who to let in
          first.
        </p>
        <p>We don&apos;t sell the list. We don&apos;t email you about anything else.</p>
        <p>To come off it, reply to any email from us and say so.</p>
      </div>

      <div className="mt-12 space-y-4 text-base leading-relaxed text-ink">
        <h2 className="font-display text-2xl leading-tight font-extrabold tracking-[-0.03em]">
          Cobble Privacy Policy
        </h2>
        <p className="text-sm text-muted">Last updated: 2026-12-01</p>
        <p>
          Cobble is a video editor for your phone. This page explains, in plain
          words, what stays on your phone and what leaves it.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          What stays on your phone
        </h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Your videos.</li>
          <li>Your camera roll.</li>
          <li>Your projects and edits.</li>
        </ul>
        <p>
          Cobble does not upload your videos or your camera roll. They never
          leave your phone.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          What goes to an AI service
        </h2>
        <p>
          To help you edit, Cobble sends a small amount of material to an AI
          service:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Small frames.</strong> Low-resolution still images taken
            from your footage, so the AI can see what is in it. These are sent
            only while Settings &gt; Send clip descriptions is on. Off, the AI
            still edits, but it cannot see what is in your clips.
          </li>
          <li>
            <strong>Transcripts.</strong> The words spoken in your clips, as
            text. Speech recognition runs on your phone.
          </li>
          <li>
            <strong>Edit requests.</strong> What you ask Cobble to do, such as
            &quot;cut this down to 30 seconds.&quot;
          </li>
        </ul>
        <p>
          We send only what is needed to answer your request. The full video
          file is never sent.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Who receives it
        </h2>
        <p>
          The material above is sent through Cobble&apos;s server to Anthropic,
          which makes the Claude models. Anthropic does not use it to train its
          models. It uses the material to answer the request, and it deletes
          inputs and outputs within 30 days, unless it must keep them longer to
          enforce its usage policy or to comply with the law.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Your choice
        </h2>
        <p>
          Nothing above is sent until you turn on Cobble&apos;s AI. You can turn
          it off at any time in Settings &gt; Use Cobble&apos;s AI; the editor
          keeps working without it.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Web pages
        </h2>
        <p>
          If you ask Cobble to find a web page, or mention a site while it can
          look pages up, it sends only the page&apos;s web address to our
          server, which takes a screenshot of the public page. You can turn
          this off in Settings &gt; Find web pages I mention.
        </p>
        <p>
          The screenshot comes back to your phone. To check that the page is
          usable, Cobble sends that picture to Anthropic, the same way it sends
          other small frames. Our server does not keep it.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          What our server keeps
        </h2>
        <p>
          Our server keeps only usage counts, such as how many requests you
          have made. It does not keep your frames, transcripts, edit requests,
          videos or camera roll.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Install id
        </h2>
        <p>
          Each install of the app makes a random identifier that our server
          uses to count requests for the daily limit. It is not linked to you,
          your device&apos;s identifiers or an account.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Crash reports
        </h2>
        <p>
          If Cobble crashes or freezes it can send a crash report (phone model,
          iOS and app versions, and what the app was doing) to our
          crash-reporting service, Sentry. It never contains your videos,
          frames, transcripts or projects. Turn them off in Settings &gt; Send
          crash reports.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Retention and deletion
        </h2>
        <p>
          Our server keeps no content, so there is nothing of yours to delete
          there. Everything else is on your phone: deleting a project, or the
          app, deletes it.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          The tester log
        </h2>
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

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Third parties
        </h2>
        <p>
          Anthropic and Sentry handle this data under their own privacy terms.
        </p>

        <h2 className="pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]">
          Contact
        </h2>
        <p>
          Questions about privacy? Write to{" "}
          <a
            href="mailto:peter@cobble.video"
            className="underline underline-offset-2"
          >
            peter@cobble.video
          </a>
          .
        </p>
      </div>
    </main>
  );
}
