import type { Metadata } from "next";
import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { AppStoreBadge } from "@/components/LaunchBadge";
import { landing } from "@/content/landing";
import { isLive, LINKS, withRef } from "@/content/launch";
import Countdown from "./Countdown";

// Rendered per request; APP_STORE_LIVE in content/launch.ts picks the version.
// ?state=live previews the after-launch version, ?state=pre the
// before-launch one.
export const dynamic = "force-dynamic";

const copy = {
  pre: {
    title: "Cobble launches December 15",
    line: "The iPhone video editor you edit by just asking.",
    remind: "Remind me on launch day",
    success: "You're in, see you on the 15th.",
  },
  live: {
    title: "Cobble is live",
    headline: "Cobble is live",
    line: "Two founders, 11,000 km apart, launching today. Here's how to help.",
    buttons: [
      { label: "Check it out on Product Hunt", href: LINKS.PH_URL },
      { label: "Repost the launch on X", href: LINKS.X_POST_URL },
      { label: "Share the Instagram post", href: LINKS.IG_POST_URL },
    ],
    makeVideos: "Make videos? Get Cobble on the App Store",
  },
};

const previewImage = { url: "/og-preview.jpg", width: 1200, height: 630, alt: "Cobble logo" };

export async function generateMetadata({ searchParams }: PageProps<"/launch">): Promise<Metadata> {
  const live = isLive((await searchParams).state);
  const title = live ? copy.live.title : copy.pre.title;
  const description = live ? copy.live.line : copy.pre.line;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", siteName: "Cobble", images: [previewImage] },
    twitter: { card: "summary_large_image", title, description, images: [previewImage.url] },
  };
}

const bigButton =
  "flex min-h-16 w-full items-center justify-center gap-2 rounded-full border-2 border-[#2a0d11] bg-amber px-6 py-4 text-center text-[1.1rem] font-bold text-[#2a0d11] shadow-[0_5px_0_0_#2a0d11] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_7px_0_0_#2a0d11] active:translate-y-0.5 active:shadow-[0_2px_0_0_#2a0d11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone";

const smallLink =
  "rounded-sm text-[0.95rem] font-semibold text-[#f6d5bd] underline underline-offset-4 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone";

export default async function LaunchPage({ searchParams }: PageProps<"/launch">) {
  const state = (await searchParams).state;
  const live = isLive(state);
  const forcedPre = (Array.isArray(state) ? state[0] : state) === "pre";
  const buttons = copy.live.buttons.filter((b) => b.href);

  return (
    <div className="flex min-h-dvh flex-col bg-[radial-gradient(circle_at_50%_18%,#6e2432_0%,#541e28_55%,#48171d_100%)] text-bone">
      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:py-14">
        <Link
          href="/"
          aria-label="Cobble home"
          className="font-display text-[2rem] leading-none font-extrabold tracking-[-0.045em] text-[#f6d5bd] lowercase [text-shadow:2px_0_0_#0a0a0a,-2px_0_0_#0a0a0a,0_2px_0_#0a0a0a,0_-2px_0_#0a0a0a,2px_2px_0_#0a0a0a,-2px_-2px_0_#0a0a0a,2px_-2px_0_#0a0a0a,-2px_2px_0_#0a0a0a,0_3px_0_#0a0a0a]"
        >
          cobble
        </Link>

        <h1 className="hl mt-[clamp(28px,5vh,48px)] font-display text-[clamp(2.4rem,7vw,4.4rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
          {live ? (
            <>
              {copy.live.headline} <span className="[text-shadow:none]">🎉</span>
            </>
          ) : (
            copy.pre.title
          )}
        </h1>
        <p className="mt-4 max-w-[34rem] text-[clamp(1.05rem,2vw,1.25rem)] font-medium text-[#f6e8d8]">
          {live ? copy.live.line : copy.pre.line}
        </p>

        {live ? (
          <>
            {buttons.length > 0 ? (
              <ul className="mt-9 flex w-full max-w-[440px] flex-col gap-4">
                {buttons.map((b) => (
                  <li key={b.label}>
                    <a href={withRef(b.href)} target="_blank" rel="noopener noreferrer" className={bigButton}>
                      {b.label}
                      <span aria-hidden>&rarr;</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            {LINKS.APP_STORE_URL ? (
              <div className="mt-12 flex flex-col items-center gap-3">
                <p className="text-[0.98rem] font-medium text-[#f6d5bd]">{copy.live.makeVideos}</p>
                <AppStoreBadge size="sm" href={withRef(LINKS.APP_STORE_URL)} />
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div className="mt-9">
              <Countdown forcedPre={forcedPre} />
            </div>

            <div className="mt-9 w-full max-w-[560px]">
              <p className="mb-3 font-display text-[1.25rem] font-extrabold tracking-[-0.02em] text-bone">
                {copy.pre.remind}
              </p>
              <WaitlistForm source="launch-page" successTitle={copy.pre.success} successBody="" />
              <p className="text-[0.9rem] leading-normal text-[#f6d5bd]">
                {landing.signupFinePrint}{" "}
                <Link href="/privacy" className="underline underline-offset-2">
                  {landing.privacy}
                </Link>
              </p>
            </div>

            <p className="mt-8 flex gap-5">
              {LINKS.X_URL ? (
                <a href={LINKS.X_URL} target="_blank" rel="noopener noreferrer" className={smallLink}>
                  X
                </a>
              ) : null}
              {LINKS.IG_URL ? (
                <a href={LINKS.IG_URL} target="_blank" rel="noopener noreferrer" className={smallLink}>
                  Instagram
                </a>
              ) : null}
            </p>
          </>
        )}
      </main>
    </div>
  );
}
