import { APP_FACTS } from "@/content/w3";
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICES, PRICING_SMALL, PRO_OFFER, REQUIRES } from "../_shared/facts";
import { Change } from "./Change";
import { Once } from "./Once";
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

function CountDots({ n }: { n: number }) {
  return (
    <div className="n1-count" data-n={n} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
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
            <p>Drop in your clips. Cobble picks the best ones and cuts the reel, on your iPhone.</p>
            <div data-main-cta>
              <Download id="hero-dl" />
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
          <Change />
        </section>

        <section className="n1-sec" aria-labelledby="gone-h">
          <Once className="n1-gone" threshold={0.5}>
            <div className="n1-gone-head">
              <h2 id="gone-h" className="n1-h2">
                The dots are what’s gone.
              </h2>
              <p>
                {APP_FACTS.before} seconds went in, {APP_FACTS.after} came out. Cobble cut {APP_FACTS.stumbles} stumbles and put the captions on. Nobody dragged a thing.
              </p>
            </div>
            <div className="n1-nums" aria-hidden="true">
              <span className="n1-was">
                <b>0:{APP_FACTS.before}</b>
                <b>0:{APP_FACTS.before}</b>
              </span>
              <span className="n1-is">0:{APP_FACTS.after}</span>
            </div>
            <div className="n1-secs" aria-hidden="true">
              {Array.from({ length: APP_FACTS.before }, (_, i) => (
                <i key={i} data-cut={i >= APP_FACTS.after || undefined} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
            <p className="n1-note">One mark a second. The numbers are from the app’s own “Your first cut is ready” screen in our App Store pictures. Yours will be different.</p>
          </Once>
        </section>

        <section className="n1-sec n1-hand" aria-labelledby="hand-h">
          <h2 id="hand-h" className="n1-h2">
            It’s your edit. Move anything.
          </h2>
          <Once className="n1-floor" threshold={0.25}>
            <div className="n1-floor-dots dither" aria-hidden="true" />
            <ul tabIndex={0} aria-label="Three screens of the app">
              <li>
                <Shot src="editor" alt="The Cobble editor on iPhone: the video on top, the timeline underneath" />
                <div>
                  <h3>A real timeline</h3>
                  <p>Trim, split and move clips by hand. No AI needed, no limit.</p>
                </div>
              </li>
              <li>
                <Shot src="captions" alt="The captions screen in Cobble" />
                <div>
                  <h3>Captions from what you said</h3>
                  <p>Cobble adds them. Change any of them by hand.</p>
                </div>
              </li>
              <li>
                <Shot src="export" alt="The export screen in Cobble" />
                <div>
                  <h3>Out in up to 4K</h3>
                  <p>Straight to your camera roll, ready to post.</p>
                </div>
              </li>
            </ul>
          </Once>
        </section>

        <section className="n1-sec n1-price" aria-labelledby="price-h">
          <h2 id="price-h" className="n1-h2">
            Start free. Count the dots.
          </h2>
          <Once className="n1-plans" threshold={0.4}>
            <article>
              <CountDots n={PRICES.freeAiVideos} />
              <h3>
                {PLANS.free.name} <span>{PLANS.free.price}</span>
              </h3>
              <ul>
                {PLANS.free.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
            <article>
              <CountDots n={PRICES.proAiVideos} />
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
          </Once>
          <p className="n1-note">One dot is one AI video a month. {PRICING_SMALL}</p>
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
