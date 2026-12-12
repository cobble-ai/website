import { landing } from "@/content/landing";

function Check() {
  return (
    <span aria-hidden className="mt-[2px] grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-[#2a0d11] bg-bone text-[#2a0d11]">
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path d="M2.5 8.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

// Plans and prices only. Nothing here is a buy button or a payment link:
// subscriptions are bought in the app through the App Store.
export default function Pricing() {
  const copy = landing.pricing;
  const [free, pro] = copy.plans;

  return (
    <section
      id="pricing"
      className="w-full max-w-[960px] scroll-mt-8 border-t border-line pt-[clamp(88px,12vw,144px)] pb-[clamp(40px,5vw,72px)]"
    >
      <h2 className="rv text-center font-display text-[clamp(2rem,5.2vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
        <span className="hl">{copy.title}</span>
      </h2>

      <div className="mx-auto mt-[clamp(32px,4vw,48px)] grid max-w-[880px] gap-6 md:grid-cols-2 md:items-stretch md:gap-10">
        <div
          className="rv rounded-[26px] border border-line bg-[#f2d3bf]/70 p-6 md:p-8"
          style={{ ["--i" as string]: 1 } as React.CSSProperties}
        >
          <h3 className="font-display text-[1.6rem] leading-none font-extrabold tracking-[-0.045em] text-[#2a0d11]">
            {free.name}
          </h3>
          <ul className="mt-6 space-y-4">
            {free.points.map((point) => (
              <li key={point} className="flex gap-3 text-[1.05rem] leading-snug text-[#2a0d11]">
                <Check />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="rv rounded-[26px] border-2 border-[#2a0d11] bg-amber p-6 shadow-[0_7px_0_0_#2a0d11] md:p-8"
          style={{ ["--i" as string]: 2 } as React.CSSProperties}
        >
          <h3 className="font-display text-[1.6rem] leading-none font-extrabold tracking-[-0.045em] text-[#2a0d11]">
            {pro.name}
          </h3>
          <p className="mt-3 text-[1.05rem] leading-snug font-semibold text-[#2a0d11]">{pro.price}</p>
          <ul className="mt-6 space-y-4">
            {pro.points.map((point) => (
              <li key={point} className="flex gap-3 text-[1.05rem] leading-snug font-semibold text-[#2a0d11]">
                <Check />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="rv mt-8 text-center text-[1.05rem] font-semibold text-ink">{copy.introOffer}</p>
      <p className="rv mt-2 text-center text-[1.05rem] text-ink">{copy.howToBuy}</p>
      <p className="rv mt-2 text-center text-sm text-muted">{copy.currencyNote}</p>
    </section>
  );
}
