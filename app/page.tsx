import Features from "./_components/Features";
import Founders from "./_components/Founders";
import FAQ from "./_components/FAQ";
import Compare from "./_components/Compare";
import HowItWorks from "./_components/HowItWorks";
import BeforeAfter from "./_components/BeforeAfter";
import IntroAnimation from "@/components/IntroAnimation";
import HeroVisual from "@/components/HeroVisual";
import SmoothAnchors from "./_components/SmoothAnchors";
import SiteNav from "./_components/SiteNav";
import Doodles from "./_components/Doodles";
import Reveal from "./_components/Reveal";
import Pricing from "./_components/Pricing";
import WaitlistForm from "@/components/WaitlistForm";
import BadgeWithQr from "@/components/AppStoreQr";
import Link from "next/link";
import Proof from "./_components/Proof";
import Closing from "./_components/Closing";
import { landing } from "@/content/landing";
import { isLive } from "@/content/launch";
import type { Metadata } from "next";

// Link-preview card for the home page. Absolute URL on www (the host that
// doesn't redirect) so X, iMessage, WhatsApp, Slack and LinkedIn fetch it.
// Bump ?v= when the image changes so they drop their cached copy.
const { title: shareTitle, description: shareDescription, imageAlt } = landing.share;
const shareImage = {
  url: "https://www.cobble.video/og-home.png?v=2",
  width: 1200,
  height: 630,
  alt: imageAlt,
};

export const metadata: Metadata = {
  description: shareDescription,
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "https://www.cobble.video",
    type: "website",
    siteName: "Cobble",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

// Rendered per request; APP_STORE_LIVE in content/launch.ts picks the before-
// or after-launch version. ?state=live / ?state=pre preview either one.
export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const live = isLive((await searchParams).state);
  const cta = live ? landing.cta.live : landing.cta.pre;

  return (
    <div className="relative overflow-x-clip bg-paper text-ink">
      <IntroAnimation />
      <SmoothAnchors />
      <div aria-hidden className="page-glow" />
      <div aria-hidden className="page-glow-bottom" />

      <SiteNav live={live} />
      <Doodles />
      <Reveal />


      <main className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center px-7 sm:px-5 pt-[clamp(180px,22vw,260px)] max-sm:pt-[136px] pb-24 short:pt-[150px]">
        <h1 className="rvh m-0 mx-auto w-full -translate-x-[2%] text-center font-display text-[clamp(2.3rem,9vw,5.9rem)] max-sm:text-[2.3rem] leading-[0.95] font-extrabold tracking-[-0.04em]">
          {landing.hero.lines.map((line, lineIndex) => (
            <span key={line.join(" ")} className="block w-full whitespace-nowrap max-sm:whitespace-normal text-center">
              {line.map((word, wordIndex) => (
                <span key={`${lineIndex}-${word}`}>
                  {wordIndex > 0 ? " " : null}
                  <span
                    className="hl w"
                    style={{ ["--i" as string]: lineIndex * 3 + wordIndex } as React.CSSProperties}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p style={{ ["--i" as string]: 4 } as React.CSSProperties} className="rv mx-auto mt-[22px] mb-[30px] max-w-[30rem] sm:max-w-[36rem] text-center text-[clamp(1.08rem,2vw,1.25rem)] max-sm:text-[0.98rem] max-sm:mt-4 max-sm:mb-6 font-medium text-[#f6e8d8] [text-shadow:0_1px_12px_rgba(30,8,12,0.5)]">
          <span className="sm:block">
            {landing.hero.subhead}
          </span>
        </p>

        <div style={{ ["--i" as string]: 5 } as React.CSSProperties} className="rv flex w-full justify-center">
          {live ? (
            <BadgeWithQr />
          ) : (
            <div className="w-full max-w-[560px]">
              <WaitlistForm source="hero" ctaLabel={landing.hero.waitlistCta} />
            </div>
          )}
        </div>

        <p style={{ ["--i" as string]: 6 } as React.CSSProperties} className={`rv text-center text-[0.9rem] leading-normal text-[#f6d5bd] ${live ? "mt-4" : "mt-1"}`}>
          {live ? landing.hero.finePrint : landing.hero.launchLine}
        </p>

        <div className="mt-[clamp(72px,7vw,100px)] max-sm:mt-12 w-full">
          <HeroVisual />
        </div>

        <HowItWorks />

        <section id="why" className="rv relative w-full max-w-[960px] scroll-mt-8 pt-[clamp(72px,9vw,112px)] pb-[clamp(16px,2vw,28px)]">
          <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
            <h2 className="font-display text-[clamp(2.2rem,5.6vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
              {landing.problem.titleBefore}
              <span className="text-lifted whitespace-nowrap">{landing.problem.titleHighlight}</span>
              <br className="max-sm:hidden" />
              {landing.problem.titleAfter}
            </h2>
            <div tabIndex={0} className="group relative mt-[clamp(32px,4vw,48px)] rounded-full outline-none">
              <p className="inline-flex -rotate-2 cursor-default items-center gap-3 rounded-full border-2 border-[#2a0d11] bg-amber py-3 pr-7 pl-4 font-display text-[clamp(1.2rem,2.4vw,1.7rem)] leading-none font-extrabold tracking-[-0.03em] text-[#2a0d11] shadow-[0_5px_0_0_#2a0d11] transition-[rotate] duration-300 group-hover:rotate-0 group-focus:rotate-0">
                <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#2a0d11] bg-lifted text-bone">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1.5l1.6 4.2 4.4.3-3.4 2.8 1.1 4.3L8 10.7l-3.7 2.4 1.1-4.3L2 6l4.4-.3L8 1.5z" fill="currentColor" />
                  </svg>
                </span>
                {landing.problem.sticker}
              </p>
              <span
                role="tooltip"
                className="pointer-events-none absolute top-full left-1/2 z-20 mt-5 w-[min(300px,80vw)] -translate-x-1/2 translate-y-2 rounded-2xl bg-[#2a0d11] px-5 py-3.5 text-center text-[0.98rem] leading-snug font-semibold text-bone opacity-0 shadow-[0_14px_30px_-12px_rgba(42,13,17,0.7)] transition-[opacity,translate] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100"
              >
                <span aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#2a0d11]" />
                {landing.problem.tooltip}
              </span>
            </div>
          </div>
          <Compare />
        </section>

        <Proof />
        <Features />
        <BeforeAfter />
        <Pricing />
        <Founders />
        <FAQ />
        <Closing live={live} />

        <section
          id="get-the-app-section"
          className="rv relative flex w-full max-w-[960px] flex-col items-center pt-[clamp(96px,12vw,180px)] pb-[clamp(72px,9vw,112px)] text-center"
        >
          <h2 id="get-the-app" className="font-display text-[clamp(2.3rem,6vw,4.2rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
            <span className="hl">{cta.title}</span>
          </h2>
          <p className="rv mt-5 max-w-md text-lg text-[#f6d5bd]">
            {cta.subhead}
          </p>
          {live ? (
            <div className="mt-8">
              <BadgeWithQr inline />
            </div>
          ) : (
            <>
              <div className="mt-8 w-full max-w-[560px]">
                <WaitlistForm />
              </div>
              <p className="text-center text-[0.9rem] leading-normal text-[#f6d5bd]">
                {landing.signupFinePrint}{" "}
                <Link
                  href="/privacy"
                  className="text-[#f6d5bd] underline decoration-[#f6d5bd] underline-offset-2 hover:decoration-[#f6d5bd]/70"
                >
                  {landing.privacy}
                </Link>
              </p>
            </>
          )}
        </section>
      </main>

      <footer className="rv relative z-10 border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[960px] flex-wrap justify-between gap-3 px-5 py-6 text-sm text-[#f6d5bd]/80">
          <span>{landing.footer.brand}</span>
          <span className="flex gap-4">
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-bone"
            >
              {landing.footer.privacy}
            </Link>
            <Link
              href="/support"
              className="underline underline-offset-4 hover:text-bone"
            >
              {landing.footer.support}
            </Link>
            <Link
              href="/terms"
              className="underline underline-offset-4 hover:text-bone"
            >
              {landing.footer.terms}
            </Link>
          </span>
          <span>{landing.footer.builtBy}</span>
        </div>
      </footer>
    </div>
  );
}
