import Link from "next/link";
import { landing } from "@/content/landing";
import { AppStoreBadge } from "@/components/LaunchBadge";

// Closing banner after the FAQ. After launch: the App Store badge and "Free to
// start". Before launch: "Launching December 15", linking to /launch.
export default function Closing({ live }: { live: boolean }) {
  const copy = landing.closing;

  return (
    <section id="closing" className="rv w-full max-w-[960px] pt-[clamp(56px,7vw,88px)]">
      <div className="mx-auto flex max-w-[880px] flex-col items-center rounded-[32px] border-2 border-[#2a0d11] bg-amber px-6 py-[clamp(40px,6vw,64px)] text-center shadow-[0_7px_0_0_#2a0d11]">
        <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4.8vw,3.4rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-[#2a0d11]">
          {copy.title}
        </h2>
        {live ? (
          <div className="mt-8 flex flex-col items-center gap-3">
            <AppStoreBadge />
            <p className="text-[1.05rem] font-semibold text-[#2a0d11]">{copy.freeToStart}</p>
          </div>
        ) : (
          <Link
            href="/launch"
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-maroon px-7 py-3 text-[1.05rem] font-bold text-bone transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {copy.preLaunch}
            <span aria-hidden>&rarr;</span>
          </Link>
        )}
      </div>
    </section>
  );
}
