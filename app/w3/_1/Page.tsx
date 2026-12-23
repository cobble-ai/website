import { APP_FACTS } from "@/content/w3";
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER, REQUIRES } from "../_shared/facts";
import { Seconds } from "./Seconds";
import { Steps } from "./Steps";
import { Strip } from "./Strip";
import { TopBar } from "./TopBar";
import "./v1.css";

// Variant 1 · "Now". The iPhone app that is in the App Store today, and
// nothing else: no plan step, no Desktop, no Mac, no browser version.

// The mascot's crack, alone, as the small mark on links (R18).
function Crack() {
  return (
    <svg className="n1-crack" viewBox="0 0 10 14" width="8" height="12" aria-hidden="true">
      <path d="M2 2l5.5 5L2 12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Shot({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="n1-phone">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/w3/ui/${src}.webp`} alt={alt} width={940} height={2036} loading="lazy" decoding="async" />
    </div>
  );
}

/** A real app screen, cropped to the part being talked about. */
function Part({ src, alt, h }: { src: string; alt: string; h: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="n1-part" src={`/w3/ui/${src}.webp`} alt={alt} width={940} height={h} loading="lazy" decoding="async" />;
}

export default function V1Page() {
  return (
    <div className="v-root n1" id="top">
      <TopBar>
        <Download label="Get the app" showQr={false} />
      </TopBar>

      <main>
        <section className="n1-hero" aria-labelledby="h1">
          <h1 id="h1">
            You said it ten times. <span>Cobble keeps the good one.</span>
          </h1>
          <div className="n1-hero-row">
            <p>Cobble is the iPhone app that cuts your clips into a reel. It picks the best ones, takes out the pauses and adds the captions.</p>
            <div className="n1-hero-cta" data-main-cta>
              <Download id="hero-dl" />
              <p className="n1-free">
                Free to download. <span>{REQUIRES}.</span>
              </p>
            </div>
          </div>
          <Strip />
        </section>

        <section className="n1-sec" aria-labelledby="how-h">
          <h2 id="how-h" className="n1-h2">
            One real edit, filmed on Peter’s phone.
          </h2>
          <Steps />
        </section>

        <section className="n1-sec" aria-labelledby="change-h">
          <h2 id="change-h" className="n1-h2">
            Then just say what to change.
          </h2>
          <div className="n1-change">
            <div>
              <blockquote>“Make the opening punchier.”</blockquote>
              <p>Cobble cuts the slow lead‑in, so it opens on your first line, and adds a quick zoom.</p>
              <p className="n1-also">Peter has also asked for:</p>
              <ul>
                <li>“Make this line pop”</li>
                <li>“Use big, bold red captions”</li>
                <li>“Zoom in on every single line”</li>
              </ul>
            </div>
            <Shot src="ask" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." />
          </div>
        </section>

        <section className="n1-sec" aria-labelledby="gone-h">
          <div className="n1-gone-head">
            <h2 id="gone-h" className="n1-h2">
              The dots are what’s gone.
            </h2>
            <p>
              {APP_FACTS.before} seconds went in, {APP_FACTS.after} came out. Cobble cut {APP_FACTS.stumbles} stumbles and put the captions on. Nobody dragged a thing.
            </p>
          </div>
          <Seconds />
          <p className="n1-note">One mark is one second. The numbers are from the app’s own “Your first cut is ready” screen in our App Store pictures. Yours will be different.</p>
        </section>

        <section className="n1-sec n1-hand" aria-labelledby="hand-h">
          <h2 id="hand-h" className="n1-h2">
            It’s your edit. Move anything.
          </h2>
          <ul className="n1-parts">
            <li>
              <Part src="tl" h={772} alt="The timeline in Cobble on iPhone, with the clips, the playhead and the tools under it" />
              <h3>A real timeline</h3>
              <p>Trim, split and move clips by hand. No AI needed, no limit.</p>
            </li>
            <li>
              <Part src="cap" h={860} alt="A clip in Cobble with the caption: We build this" />
              <h3>Captions from what you said</h3>
              <p>Cobble adds them. Change any of them by hand.</p>
            </li>
            <li>
              <Part src="out" h={570} alt="Cobble's export screen: up to 4K, up to 60 frames a second" />
              <h3>Out in up to 4K</h3>
              <p>Straight to your camera roll, ready to post.</p>
            </li>
          </ul>
        </section>

        <section className="n1-sec n1-price" aria-labelledby="price-h">
          <h2 id="price-h" className="n1-h2">
            Start free.
          </h2>
          <div className="n1-plans">
            <article>
              <h3>
                {PLANS.free.name} <span>{PLANS.free.price}</span>
              </h3>
              <ul>
                {PLANS.free.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
            <article className="n1-pro">
              <h3>
                {PLANS.pro.name} <span>{PLANS.pro.price}</span> <small>{PLANS.pro.note}</small>
              </h3>
              <ul>
                {PLANS.pro.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="n1-offer">{PRO_OFFER}.</p>
            </article>
          </div>
          <p className="n1-note">{PRICING_SMALL}</p>
        </section>

        <section className="n1-sec n1-us" aria-labelledby="us-h">
          <div className="n1-faces">
            {FOUNDERS.people.map((p) => (
              <figure key={p.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.photo} alt={p.name} width={200} height={250} loading="lazy" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
          <div className="n1-us-text">
            <h2 id="us-h" className="n1-h2">
              We make reels too.
            </h2>
            {FOUNDERS.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="n1-links">
              {FOUNDERS.handles.map((h) => (
                <a key={h.href} href={h.href}>
                  <Crack />
                  {h.label}
                </a>
              ))}
            </p>
          </div>
        </section>

        <section className="n1-sec n1-faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="n1-h2">
            Questions
          </h2>
          <div>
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

        <section className="n1-end" aria-labelledby="end-h">
          <div>
            <h2 id="end-h">Your camera roll has a reel in it.</h2>
            <p>
              Free to download. <span>{REQUIRES}.</span>
            </p>
            <div data-main-cta>
              <Download id="end-dl" />
            </div>
          </div>
          <Shot src="ready" alt="Cobble on iPhone: Your first cut is ready. 0:44 to 0:37, 4 stumbles cut, captions on." />
        </section>
      </main>

      <footer className="n1-foot">
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="n1-quiet" />
      </footer>
    </div>
  );
}
