import { landing, usable } from "@/content/landing";

export default function HowItWorks() {
  const { title, steps } = landing.howItWorks;
  const shown = steps.filter(usable);
  if (shown.length === 0) return null;

  return (
    <section
      id="how-it-works"
      className="rv w-full max-w-[960px] scroll-mt-24 pt-[clamp(72px,8vw,112px)] pb-[clamp(32px,4vw,56px)]"
    >
      <h2 className="mb-7 font-display text-[clamp(2rem,5.2vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
        {title}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {shown.map((step, index) => (
          <article
            key={step.n}
            className="rv fc flex min-w-0 flex-col gap-3 rounded-[26px] border border-line bg-[#fdeee2] p-6"
            style={
              {
                ["--i" as string]: index,
                ["--rr" as string]: index % 2 ? "2deg" : "-2deg",
              } as React.CSSProperties
            }
          >
            <p className="font-mono text-[11px] tracking-wide text-lifted uppercase">
              {step.n}
            </p>
            <h3 className="font-display text-[1.35rem] leading-[1.1] font-extrabold tracking-[-0.03em]">
              {step.title}
            </h3>
            <p className="text-base leading-relaxed text-muted">{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
