import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms — Cobble",
  description: "The terms of use for the Cobble app.",
};

const link = "underline underline-offset-2";

export default function TermsPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <Link
        href="/"
        className="font-display text-[1.35rem] leading-none font-extrabold tracking-[-0.04em] text-maroon lowercase"
      >
        cobble
      </Link>
      <h1 className="mt-12 font-display text-4xl leading-none font-extrabold tracking-[-0.03em]">
        Terms
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-ink">
        <p>
          Cobble uses Apple&apos;s{" "}
          <a
            href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            className={link}
          >
            standard licence agreement for apps
          </a>
          .
        </p>
        <p>
          Subscriptions renew automatically until you cancel them in your
          iPhone&apos;s settings.
        </p>
        <p>
          Questions? Email{" "}
          <a href="mailto:peter@cobble.video" className={link}>
            peter@cobble.video
          </a>
          .
        </p>
      </div>
    </main>
  );
}
