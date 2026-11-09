import { landing } from "@/content/landing";

// Built, but off until before.mp4, after.mp4 and the receipt exist.
export default function BeforeAfter() {
  const ba = landing.beforeAfter;
  if (!ba.enabled) return null;
  if (/\[[^[\]]+\]/.test(ba.receipt)) return null;

  return (
    <section
      id="before-after"
      className="rv w-full max-w-[960px] scroll-mt-8 pt-[clamp(72px,8vw,112px)] pb-[clamp(32px,4vw,56px)]"
    >
      <h2 className="mb-7 text-center font-display text-[clamp(2rem,5.2vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
        {ba.title}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <figure className="overflow-hidden rounded-[26px] border-2 border-[#2a0d11] bg-ink">
          <video
            src={ba.beforeSrc}
            muted
            loop
            playsInline
            className="aspect-[9/16] w-full object-cover"
          />
          <figcaption className="bg-[#fdeee2] px-4 py-3 font-mono text-[12px] tracking-wide uppercase">
            {ba.beforeLabel}
          </figcaption>
        </figure>
        <figure className="overflow-hidden rounded-[26px] border-2 border-[#2a0d11] bg-ink">
          <video
            src={ba.afterSrc}
            muted
            loop
            playsInline
            className="aspect-[9/16] w-full object-cover"
          />
          <figcaption className="bg-[#fdeee2] px-4 py-3 font-mono text-[12px] tracking-wide uppercase">
            {ba.afterLabel}
          </figcaption>
        </figure>
      </div>
      <p className="mt-6 text-center font-mono text-sm text-muted">{ba.receipt}</p>
    </section>
  );
}
