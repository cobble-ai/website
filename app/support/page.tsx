import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support — Cobble",
  description: "Questions or problems with Cobble.",
};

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
      <p className="mt-6 text-base leading-relaxed text-ink">
        Questions or problems: email{" "}
        <a
          href="mailto:peter@cobble.video"
          className="underline underline-offset-2"
        >
          peter@cobble.video
        </a>
        .
      </p>
    </main>
  );
}
