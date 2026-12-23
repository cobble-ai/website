import { PLAN, REEL, secs } from "@/content/reel-plan";
import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER, REQUIRES } from "../_shared/facts";
import { Download } from "../_shared/Download";
import { ThemeToggle } from "../_shared/ThemeToggle";
import { DotNum } from "./DotNum";
import { HeroPhone } from "./HeroPhone";
import { Snap } from "./Snap";
import { Track } from "./Track";
import "./v2.css";

// Variant 2 · "The timeline". The page is one edit, left to right: a track
// of sections with a playhead that moves as you scroll. Hero: a phone that
// assembles itself from characters and dots. Centerpiece: the playhead
// crosses the plan and every clip snaps under its line.

const SECTIONS = [
  { id: "cut-0", label: "Hero" },
  { id: "plan", label: "Plan → cut" },
  { id: "check", label: "Check" },
  { id: "price", label: "Price" },
  { id: "us", label: "Founders" },
  { id: "faq", label: "FAQ" },
  { id: "end", label: "End" },
];

// The mascot's crack, alone, as a small brand glyph on links (R18).
function Crack() {
  return (
    <svg className="v2-crack" viewBox="0 0 10 14" width="8" height="12" aria-hidden="true">
      <path d="M2 2l5.5 5L2 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function V2Page() {
  return (
    <div className="v-root v2">
      <header className="v2-top">
        <div className="v2-nav">
          <a href="#cut-0" className="v2-word" aria-label="Cobble, back to the start">
            cobble
          </a>
          <Download kind="secondary" label="Get the app" showQr={false} className="v2-navdl" />
        </div>
        <Track sections={SECTIONS} length={REEL.duration} />
      </header>

      <main>
        <section className="v2-hero" id="cut-0" aria-labelledby="h1">
          <h1 id="h1" className="v2-h1">
            <span className="v2-h1-in">Your plan in.</span> <span className="v2-h1-out">Your reel out.</span>
          </h1>
          <HeroPhone />
          <div className="v2-hero-foot">
            <p className="v2-lede">Cobble is the iPhone video editor that cuts your clips to the plan you wrote.</p>
            <Download id="hero-dl" />
          </div>
        </section>

        <Snap />

        <section className="v2-check" id="check" aria-labelledby="check-h">
          <div className="v2-row-head">
            <h2 id="check-h" className="v2-h2">
              Checked, line by line.
            </h2>
            <p className="v2-sub">Every line of the plan has its clip, in order. If Cobble isn&apos;t sure, it asks a tiny question instead of guessing.</p>
          </div>
          <ol className="v2-receipt">
            {PLAN.map((l) => (
              <li key={l.n} style={{ flexGrow: l.end - l.start }}>
                <span className="v2-r-tc">
                  {l.at}–{`0:${String(Math.floor(l.end)).padStart(2, "0")}`}
                </span>
                <span className="v2-r-beat">{l.beat}</span>
                <span className="v2-r-len">{secs(l.end - l.start)}</span>
              </li>
            ))}
          </ol>
          <ul className="v2-facts">
            <li>
              <strong>Your clips only.</strong> No stock. Nothing generated.
            </li>
            <li>
              <strong>Fix anything by hand.</strong> Every cut stays yours.
            </li>
            <li>
              <strong>On your iPhone.</strong> {REQUIRES}.
            </li>
          </ul>
        </section>

        <section className="v2-price" id="price" aria-labelledby="price-h">
          <h2 id="price-h" className="v2-h2">
            Free to start.
          </h2>
          <div className="v2-prices">
            <article className="v2-plan">
              <h3>{PLANS.free.name}</h3>
              <DotNum value="$0" label="0 dollars" />
              <p className="v2-plan-note">{PLANS.free.note}</p>
              <ul>
                {PLANS.free.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
            <article className="v2-plan" data-pro="true">
              <h3>{PLANS.pro.name}</h3>
              <DotNum value="$19.99" label="19.99 dollars" />
              <p className="v2-plan-note">{PLANS.pro.note}</p>
              <ul>
                {PLANS.pro.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="v2-offer">{PRO_OFFER}.</p>
            </article>
          </div>
          <p className="v2-small">{PRICING_SMALL}</p>
        </section>

        <section className="v2-us" id="us" aria-labelledby="us-h">
          <div className="v2-us-faces">
            {FOUNDERS.people.map((p) => (
              <figure key={p.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.photo} alt={p.name} width={200} height={250} loading="lazy" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
            <span className="v2-km" aria-hidden="true">
              ← {FOUNDERS.distance} →
            </span>
          </div>
          <div>
            <h2 id="us-h" className="v2-h2">
              Two founders, one edit.
            </h2>
            {FOUNDERS.paragraphs.map((t) => (
              <p key={t} className="v2-body">
                {t}
              </p>
            ))}
            <p className="v2-links">
              {FOUNDERS.handles.map((h) => (
                <a key={h.href} href={h.href}>
                  <Crack />
                  {h.label}
                </a>
              ))}
            </p>
          </div>
        </section>

        <section className="v2-faq" id="faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="v2-h2">
            Questions
          </h2>
          <div className="v2-faq-list">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>
                  <Crack />
                  {f.q}
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="v2-end" id="end" aria-labelledby="end-h">
          <h2 id="end-h" className="v2-h2">
            Cut your next reel from your plan.
          </h2>
          <p className="v2-sub">Free on the App Store. {REQUIRES}.</p>
          <Download id="end-dl" />
        </section>
      </main>

      <footer className="v2-foot">
        <div className="v2-foot-row">
          <nav aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href}>
                <Crack />
                {l.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="v2-theme" />
        </div>
        <div className="v2-mark">
          <div className="v2-mark-dots dither" aria-hidden="true" />
          <p className="v2-mark-word" aria-hidden="true">
            cobble
          </p>
        </div>
      </footer>
    </div>
  );
}
