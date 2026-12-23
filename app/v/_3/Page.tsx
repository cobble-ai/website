import { DOWNLOADS, EDITED_IN_COBBLE, FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER, PROOF_LINE, REQUIRES } from "../_shared/facts";
import { Download } from "../_shared/Download";
import { InTheApp } from "./InTheApp";
import { Mascot } from "../_shared/Mascot";
import { ThemeToggle } from "../_shared/ThemeToggle";
import { AsciiFall } from "./AsciiFall";
import { Counter } from "./Counter";
import { Receipts } from "./Receipts";
import "./v3.css";

// Variant 3 · "Proof". Founder-made and honest: one real reel, its plan and
// its real numbers, in big confident type. The reel's own playback drives the
// centerpiece; a dot-matrix counter shows the one real download number.
export default function V3Page() {
  return (
    <div className="v-root v3">
      <header className="v3-nav">
        <a href="#top" className="v3-word" aria-label="Cobble, back to top">
          cobble
        </a>
        <Download kind="secondary" label="Get the app" showQr={false} className="v3-navdl" />
      </header>

      <main>
        <section className="v3-hero" id="top" aria-labelledby="h1">
          <h1 id="h1" className="v3-h1">
            This reel was edited in Cobble.
          </h1>
          <p className="v3-lede">Cobble is an iPhone video editor that builds the cut from your plan. Here is this reel, line by line, with the receipts.</p>
          <Download id="hero-dl" className="v3-hero-dl" />
          <AsciiFall />
        </section>

        <section className="v3-receipts" id="receipts" aria-labelledby="rc-h">
          <h2 id="rc-h" className="v3-h2">
            Its plan, and the parts it became.
          </h2>
          <p className="v3-sub">
            Six lines, written from the reel’s own captions. As the reel plays, its line lights up. Times and cut counts are measured from the video file.
          </p>
          <Receipts />
        </section>

        <section className="v3-app" id="app" aria-labelledby="ia-h">
          <h2 id="ia-h" className="v3-h2">
            And the app it was made in.
          </h2>
          <p className="v3-sub">Screen recordings of Cobble on iPhone, from another project.</p>
          <InTheApp />
        </section>

        <section className="v3-count" id="count" aria-labelledby="ct-h">
          <p className="v3-proof v3-proof-quote">Peter: “{PROOF_LINE}”</p>
          <div className="v3-count-num">
            <h2 id="ct-h" className="v-sr">
              Downloads so far
            </h2>
            <Counter />
            <p className="v3-count-of">
              {DOWNLOADS.what}. Our goal: <span className="v3-mono">{DOWNLOADS.goal.toLocaleString("en-US")}</span>.
            </p>
            <p className="v3-small">
              {DOWNLOADS.source}, {DOWNLOADS.date}.
            </p>
          </div>
          <div className="v3-count-us">
            <div className="v3-faces">
              {FOUNDERS.people.map((p) => (
                <figure key={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.photo} alt={p.name} width={240} height={300} loading="lazy" />
                  <figcaption>{p.name}</figcaption>
                </figure>
              ))}
            </div>
            <p className="v3-km">{FOUNDERS.distance}</p>
            {FOUNDERS.paragraphs.map((t) => (
              <p key={t} className="v3-body">
                {t}
              </p>
            ))}
            <p className="v3-handles">
              {FOUNDERS.handles.map((h) => (
                <a key={h.href} href={h.href}>
                  {h.label}
                </a>
              ))}
            </p>
          </div>
        </section>

        <section className="v3-price" id="pricing" aria-labelledby="pr-h">
          <h2 id="pr-h" className="v3-h2">
            Free to start.
          </h2>
          <div className="v3-prices">
            {[PLANS.free, PLANS.pro].map((p) => (
              <article key={p.name} className="v3-plan" data-pro={p.name === "Pro"}>
                <p className="v3-plan-name">{p.name}</p>
                <p className="v3-plan-price">{p.price}</p>
                <p className="v3-plan-note">{p.note}</p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {p.name === "Pro" ? <p className="v3-offer">{PRO_OFFER}.</p> : null}
              </article>
            ))}
          </div>
          <p className="v3-small">{PRICING_SMALL}</p>
        </section>

        <section className="v3-faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="v3-h2">
            Questions
          </h2>
          <dl>
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt>{f.q}</dt>
                <dd>{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="v3-close" aria-labelledby="close-h">
          <div className="v3-close-card">
            <Mascot mood="wow" size={160} className="v3-close-mascot" />
            <h2 id="close-h" className="v3-h2">
              Your plan is next.
            </h2>
            <p className="v3-sub">
              {EDITED_IN_COBBLE} {REQUIRES}.
            </p>
            <Download id="close-dl" />
          </div>
        </section>
      </main>

      <footer className="v3-foot">
        <div className="v3-foot-row">
          <nav aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="v3-theme" />
        </div>
        <div className="v3-mark">
          <div className="v3-mark-dots dither" aria-hidden="true" />
          <p className="v3-mark-word" aria-hidden="true">
            cobble
          </p>
        </div>
      </footer>
    </div>
  );
}

