import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER, PROOF_LINE, REQUIRES } from "../_shared/facts";
import { Download } from "../_shared/Download";
import { Mascot } from "../_shared/Mascot";
import { ThemeToggle } from "../_shared/ThemeToggle";
import { DownloadMoment } from "./DownloadMoment";
import { DropZone } from "./DropZone";
import { HeroTeaser } from "./HeroTeaser";
import { TryIt } from "./TryIt";
import "./v1.css";

// Variant 1 · "Try it". The visitor drives: one button turns a real plan into
// the real reel. Short page: hero, the centerpiece, three facts, pricing,
// founders, FAQ, close, footer.
export default function V1Page() {
  return (
    <div className="v-root v1">
      <a className="v1-skip" href="#try">
        Skip to the demo
      </a>
      <header className="v1-nav">
        <a href="#top" className="v1-word" aria-label="Cobble, back to top">
          cobble
        </a>
        <nav aria-label="Sections" className="v1-links">
          <a href="#try">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <Download kind="secondary" label="Get the app" showQr={false} className="v1-navdl" />
      </header>

      <main>
        <section className="v1-hero" id="top">
          <div className="v1-hero-words">
            <h1 className="v1-h1">Write the plan. Cobble makes the cut.</h1>
            <p className="v1-lede">
              Cobble is an iPhone video editor. Give it your clips and your plan, and it builds the cut line by line.
            </p>
            <Download id="hero-dl" />
          </div>
          <HeroTeaser />
          <p className="v1-proof">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero/founder-2.jpg" alt="" width={32} height={32} />
              <span>
                Peter, co-founder: “{PROOF_LINE.replace(/^My /, "my ")}”
              </span>
            </p>

        </section>

        <section className="v1-try" id="try" aria-labelledby="try-h">
          <div className="v1-try-head">
            <h2 id="try-h" className="v1-h2">
              Press it. Watch a plan become a cut.
            </h2>
            <p className="v1-sub">
              Cobble matches each line of your plan to the clip you shot for it, builds the cut, then checks it against the plan.
              Here it is with our own reel.
            </p>
          </div>
          <TryIt cta={<Download label="Get Cobble for your plan" showQr={false} />} />
        </section>

        <section className="v1-facts" aria-label="What to know">
          <div>
            <h3>Your clips only.</h3>
            <p>No stock footage. Nothing generated.</p>
          </div>
          <div>
            <h3>It asks when it isn&apos;t sure.</h3>
            <p>A tiny question instead of a guess.</p>
          </div>
          <div>
            <h3>Fix anything by hand.</h3>
            <p>Every cut stays yours to change.</p>
          </div>
        </section>

        <section className="v1-pricing" id="pricing" aria-labelledby="pricing-h">
          <h2 id="pricing-h" className="v1-h2">
            Free to start.
          </h2>
          <div className="v1-plans">
            {[PLANS.free, PLANS.pro].map((p) => (
              <article key={p.name} className="v1-plan" data-pro={p.name === "Pro"}>
                <h3>{p.name}</h3>
                <p className="v1-price">
                  <span>{p.price}</span> <small>{p.note}</small>
                </p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {p.name === "Pro" ? <p className="v1-offer">{PRO_OFFER}.</p> : null}
              </article>
            ))}
          </div>
          <p className="v1-small">{PRICING_SMALL}</p>
        </section>

        <section className="v1-founders" aria-labelledby="founders-h">
          <div className="v1-faces">
            {FOUNDERS.people.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.name} src={p.photo} alt={p.name} width={160} height={200} loading="lazy" />
            ))}
            <span className="v1-km">{FOUNDERS.distance}</span>
          </div>
          <div>
            <h2 id="founders-h" className="v1-h2">
              Made by Sid and Peter.
            </h2>
            {FOUNDERS.paragraphs.map((t) => (
              <p key={t} className="v1-body">
                {t}
              </p>
            ))}
            <p className="v1-handles">
              {FOUNDERS.handles.map((h) => (
                <a key={h.href} href={h.href}>
                  {h.label}
                </a>
              ))}
            </p>
          </div>
        </section>

        <section className="v1-faq" id="faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="v1-h2">
            Questions
          </h2>
          <div>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="v1-close" id="get" aria-labelledby="get-h">
          <div className="v1-close-card">
            <Mascot mood="happy" size={120} className="v1-close-mascot" />
            <h2 id="get-h" className="v1-h2">
              Your plan. Your clips. Your cut.
            </h2>
            <p className="v1-sub">Free on the App Store. {REQUIRES}.</p>
            <Download id="close-dl" />
          </div>
        </section>
      </main>

      <footer className="v1-foot">
        <div className="v1-foot-row">
          <nav aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="v1-theme" />
        </div>
        <div className="v1-mark">
          <div className="v1-mark-dots dither" aria-hidden="true" />
          <p className="v1-mark-word" aria-hidden="true">
            cobble
          </p>
        </div>
        <p className="v1-small">Built in public by Sid and Peter.</p>
      </footer>

      <DropZone targetId="close-dl" />
      <DownloadMoment />
    </div>
  );
}
