import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support — Cobble",
  description: "Questions, problems or ideas about Cobble.",
};

const h2 =
  "pt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.03em]";

export default function SupportPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <Link
        href="/"
        className="font-display text-[1.35rem] leading-none font-extrabold tracking-[-0.04em] text-maroon lowercase"
      >
        cobble
      </Link>
      <h1 className="mt-12 font-display text-4xl leading-none font-extrabold tracking-[-0.03em]">
        Support
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-ink">
        <p>
          Questions, problems or ideas? Use Send feedback in the app (Settings
          &gt; Send feedback), or email{" "}
          <a
            href="mailto:peter@cobble.video"
            className="underline underline-offset-2"
          >
            peter@cobble.video
          </a>
          .
        </p>

        <h2 className={h2}>How do I restore a purchase?</h2>
        <p>In Cobble, go to Settings &gt; Cobble Pro &gt; Restore purchases.</p>

        <h2 className={h2}>How do I cancel?</h2>
        <p>
          On your iPhone, open the Settings app, tap your name, then
          Subscriptions.
        </p>

        <h2 className={h2}>I have an offer code</h2>
        <p>
          In Cobble, go to Settings &gt; Cobble Pro &gt; Redeem a code. Or, in
          the App Store app, tap your profile, then Redeem Gift Card or Code.
        </p>

        <h2 className={h2}>How do I turn off the AI?</h2>
        <p>
          In Cobble, go to Settings &gt; Use Cobble&apos;s AI. The editor keeps
          working without it.
        </p>
      </div>
    </main>
  );
}
