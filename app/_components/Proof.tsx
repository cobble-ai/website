import { landing } from "@/content/landing";

// "This reel was edited in Cobble" + the reel itself + up to 2 short quotes.
// Hidden on the live site until proof.videoSrc is set in content/landing.ts.
// In local dev an empty slot is drawn so the layout can be checked.
export default function Proof() {
  const copy = landing.proof;
  const quotes = copy.quotes.filter((q) => q.text.trim()).slice(0, 2);
  const hasVideo = copy.videoSrc.trim().length > 0;
  if (!hasVideo && process.env.NODE_ENV === "production") return null;

  return (
    <section
      id="proof"
      className="rv w-full max-w-[960px] scroll-mt-24 pt-[clamp(72px,9vw,112px)] pb-[clamp(16px,2vw,28px)]"
    >
      <p className="mx-auto max-w-[36rem] text-center font-display text-[clamp(1.5rem,3.2vw,2.2rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-ink">
        {copy.line}
      </p>

      <div className="mt-[clamp(28px,4vw,44px)] flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-center md:gap-12">
        <div className="w-[min(300px,78vw)] shrink-0 rounded-[34px] border-[6px] border-[#2a0d11] bg-[#2a0d11] shadow-[0_18px_40px_-18px_rgba(42,13,17,0.7)]">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[28px] bg-[#1d1d1d]">
            {hasVideo ? (
              <video
                src={copy.videoSrc}
                poster={copy.posterSrc || undefined}
                aria-label={copy.videoLabel}
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
              />
            ) : (
              <div className="absolute inset-3 grid place-items-center rounded-[22px] border-2 border-dashed border-[#f6d5bd]/40 p-6 text-center font-mono text-[12px] tracking-wide text-[#f6d5bd]/70 uppercase">
                Reel goes here
                <br />
                (set proof.videoSrc)
              </div>
            )}
          </div>
        </div>

        {quotes.length > 0 ? (
          <ul className="flex w-full max-w-[360px] flex-col gap-4">
            {quotes.map((q) => (
              <li
                key={q.text}
                className="rounded-[22px] border border-line bg-[#fdeee2] p-5 text-left"
              >
                <p className="text-[1.05rem] leading-snug font-semibold text-ink">
                  &ldquo;{q.text}&rdquo;
                </p>
                {q.name || q.handle ? (
                  <p className="mt-2 text-sm text-muted">
                    {q.name}
                    {q.name && q.handle ? ", " : null}
                    {q.handle}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
