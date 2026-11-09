import { landing, usable } from "@/content/landing";

function Plus() {
  return (
    <span
      aria-hidden
      className="grid h-[22px] w-[22px] shrink-0 place-items-center text-ink transition-[transform,color] duration-300 group-open:rotate-45 group-open:text-amber group-hover:text-amber"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M8 1.5v13M1.5 8h13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export default function FAQ() {
  const copy = landing.faq;
  const items = copy.items.filter(usable);
  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      className="w-full max-w-[960px] scroll-mt-8 border-t border-line pt-[clamp(88px,12vw,144px)] pb-[clamp(40px,5vw,72px)]"
    >
      <div className="text-center">
        <p className="rv mb-3.5 text-base font-medium text-muted">{copy.kicker}</p>
        <h2 className="font-display text-[clamp(2rem,5.2vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
          {copy.title}
        </h2>
      </div>

      <div className="mx-auto mt-14 max-w-[720px] border-b border-line">
        {items.map((item) => (
          <details key={item.q} className="rv group border-t border-line" style={{ ["--i" as string]: 1 } as React.CSSProperties}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-1 py-6 font-display text-[1.12rem] leading-[1.3] font-semibold tracking-[-0.015em] text-ink focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus />
            </summary>
            <div className="px-1 pb-7 pr-12">
              <p className="max-w-[38rem] text-[1.06rem] text-muted">{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
