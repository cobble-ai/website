import { EDITED_IN_COBBLE, FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER, PROOF_LINE, REQUIRES } from "../_shared/facts";
import { Download } from "../_shared/Download";
import { ThemeToggle } from "../_shared/ThemeToggle";
import { Script } from "./Script";
import { TheCut } from "./TheCut";
import { PLAN } from "@/content/reel-plan";
import "./v4.css";

// Variant 4 · the wildcard · "The script". The whole page is the plan of our
// reel, one line per screen in giant type. Each line becomes its real clip
// beside it as you scroll; the cut strip fills; then the joined cut plays and
// is ticked off line by line.
export default function V4Page() {
  return (
    <div className="v-root v4">
      <header className="v4-nav">
        <a href="#top" className="v4-word" aria-label="Cobble, back to top">
          cobble
        </a>
        <Download kind="secondary" label="Get the app" showQr={false} className="v4-navdl" />
      </header>

      {/* Line 1 builds from this frame on the first screen. */}
      <link rel="preload" as="image" href={PLAN[0].poster} />
      <main>
        <section className="v4-hero" id="top" aria-labelledby="h1">
          <h1 id="h1" className="v4-h1">
            Cobble cuts your clips to the plan you write.
          </h1>
          <div className="v4-hero-side">
            <p className="v4-lede">
              An iPhone video editor. Here is one of our reels as a plan, written from its own captions. Scroll, and each line becomes its clip.
            </p>
            <Download id="hero-dl" />
            <a className="v4-skip" href="#cut">
              Skip to the finished cut
            </a>
          </div>
        </section>

        <section className="v4-plan" aria-labelledby="plan-h">
          <h2 id="plan-h" className="v-sr">
            The plan, and the clip for each line
          </h2>
          <Script />
        </section>

        <section className="v4-cutsec" id="cut" aria-labelledby="cut-h">
          <h2 id="cut-h" className="v4-h2">
            Six lines in. One cut out.
          </h2>
          <p className="v4-sub">
            The six clips, joined: the real reel. Each line is ticked as the reel reaches it. {EDITED_IN_COBBLE}
          </p>
          <TheCut />
          <p className="v4-note">The plan was written down afterwards, from the reel’s own captions.</p>
        </section>

        <section className="v4-price" id="pricing" aria-labelledby="pr-h">
          <h2 id="pr-h" className="v4-h2">
            Free to download.
          </h2>
          <div className="v4-prices">
            {[PLANS.free, PLANS.pro].map((p) => (
              <div key={p.name} className="v4-plan-col">
                <h3 className="v4-plan-name">{p.name}</h3>
                <p className="v4-plan-price">
                  {p.price} <span className="v4-plan-note">{p.note}</span>
                </p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {p.name === "Pro" ? <p className="v4-offer">{PRO_OFFER}.</p> : null}
              </div>
            ))}
          </div>
          <p className="v4-small">{PRICING_SMALL}</p>
        </section>

        <section className="v4-us" aria-labelledby="us-h">
          <h2 id="us-h" className="v4-h2">
            {FOUNDERS.distance}
          </h2>
          <div className="v4-us-row">
            <div className="v4-faces">
              {FOUNDERS.people.map((p) => (
                <figure key={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.photo} alt={p.name} width={240} height={300} loading="lazy" />
                  <figcaption>{p.name}</figcaption>
                </figure>
              ))}
            </div>
            <div className="v4-us-text">
              {FOUNDERS.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <p className="v4-quote">Peter: “{PROOF_LINE}”</p>
              <p className="v4-handles">
                {FOUNDERS.handles.map((h) => (
                  <a key={h.href} href={h.href}>
                    {h.label}
                  </a>
                ))}
              </p>
            </div>
          </div>
        </section>

        <section className="v4-faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="v4-h2">
            Questions
          </h2>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="v4-close" aria-labelledby="close-h">
          <h2 id="close-h" className="v4-close-h">
            Write the next line.
          </h2>
          <p className="v4-sub">{REQUIRES}.</p>
          <Download id="close-dl" />
        </section>
      </main>

      <footer className="v4-foot">
        <span>© Cobble</span>
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="v4-theme" />
      </footer>
    </div>
  );
}
