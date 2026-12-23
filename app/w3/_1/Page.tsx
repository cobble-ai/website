import { APP_FACTS } from "@/content/w3";
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICES, PRICING_SMALL, PRO_OFFER, REQUIRES } from "../_shared/facts";
import { FooterMark } from "../_shared/FooterMark";
import { Later } from "../_shared/Later";
import { Ask } from "./Ask";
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
      <Later src={`/w3/ui/${src}.webp`} alt={alt} width={940} height={2036} />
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
            You said it six times. <span>Cobble keeps the good one.</span>
          </h1>
          <div className="n1-hero-row">
            <p>Cobble is the iPhone app that cuts your clips into a reel. It picks the best ones, takes out the pauses and adds the captions.</p>
            <div className="n1-hero-cta" data-main-cta>
              <Download id="hero-dl" />
              <p className="n1-free">
                Free: {PRICES.freeAiVideos} AI videos a month. <span>{REQUIRES}.</span>
              </p>
            </div>
          </div>
          <Strip />
        </section>

        <section className="n1-sec" aria-labelledby="how-h">
          <h2 id="how-h" className="n1-h2">
            Drop in your clips. Get back a cut.
          </h2>
          <Steps />
          <p className="n1-note">The first two screens are redrawn from the app. The third is from another of Peter’s reels.</p>
        </section>

        <section className="n1-sec" aria-labelledby="gone-h">
          <h2 id="gone-h" className="n1-h2">
            Four stumbles, gone.
          </h2>
          <Seconds>
            <p>
              {APP_FACTS.before} seconds in, {APP_FACTS.after} out. Cobble found the stumbles, cut them out and put the captions on. Nobody dragged a thing.
            </p>
          </Seconds>
          <p className="n1-note">One mark is one second. The dots are what it cut, moved to the end. The numbers come from the app’s own “first cut” screen; yours will be different.</p>
        </section>

        <section className="n1-sec" aria-labelledby="change-h">
          <Ask />
        </section>

        <section className="n1-sec n1-hand" aria-labelledby="hand-h">
          <div className="n1-tools">
            <div>
            <h2 id="hand-h" className="n1-h2">
              It’s your edit. Move anything.
            </h2>
            <ul>
              <li>
                <h3>A real timeline</h3>
                <p>Trim, split and move clips by hand. No AI needed, no limit.</p>
              </li>
              <li>
                <h3>Captions from what you said</h3>
                <p>Cobble adds them. Change any of them by hand.</p>
              </li>
              <li>
                <h3>Straight to your camera roll</h3>
                <p>Ready to post. In HD on Free, up to 4K on Pro.</p>
              </li>
            </ul>
            </div>
            <Shot src="captions" alt="The editor in Cobble on iPhone: Peter talking, the caption We build this, the timeline under it, and buttons for auto captions and the transcript" />
          </div>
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
          <p className="n1-note n1-wide">{PRICING_SMALL.replace(/'/g, "’")}</p>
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
              <p key={t}>{t.replace(/'/g, "’")}</p>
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
                <p>{f.a.replace(/'/g, "’")}</p>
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
            <div className="w3-cta" data-main-cta>
              <Download id="end-dl" />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="n1-ready" src="/w3/left/end.jpg" alt="A moment from the finished reel: Peter looks out over the trees, with the caption everything, to see" width={1080} height={608} loading="lazy" decoding="async" />
        </section>
      </main>

      <footer>
        <div className="n1-mark">
          <FooterMark />
        </div>
        <div className="n1-foot">
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="n1-quiet" />
        </div>
      </footer>
    </div>
  );
}
