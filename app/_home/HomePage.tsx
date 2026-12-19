/* eslint-disable @next/next/no-img-element -- small local stills, sized in CSS */
import Link from "next/link";
import "./home.css";
import { AsciiRise } from "./AsciiRise";
import { Download, StickyDownload } from "./Download";
import { hasNoPlaceholder, landing } from "@/content/landing";
import { FAQ, FOUNDERS, LINKS, MEDIA, PLANS, PRICING_NOTES, PROOF, REQUIRES } from "./constants";
import { LabVideo } from "./LabVideo";
import { PhoneFrame } from "./PhoneFrame";
import { ReelStill } from "./ReelStill";

// The home page: lab Version C ("Short"), in brand v2 (docs/brand/brand.md).
// Say it once, big, and get out of the way. Tokens and fonts: ./brand.css;
// all other styles live in ./home.css under .lab-c.

// The hero reel's poster: a frame with both screens and a caption on them
// (the reel's first frame is an empty table), so the phone already shows the
// product before the video starts and under reduced motion.
const REEL_POSTER = MEDIA.reel.poster;

const PETER = FOUNDERS.people[1];

// The two fonts the first screen paints with. Without this the browser only
// finds them after the CSS arrives, which delayed first paint (Lighthouse).
const FIRST_SCREEN_FONTS = [
  "/fonts/nunito-latin-900-normal.woff2",
  "/fonts/geist-sans-latin-400-normal.woff2",
];

// The founders' two photos 11,000 km apart, joined by a dashed flight path
// with a dot travelling between them (same drawing as the live site's).
const ARC = "M70 168 Q220 -10 370 168";
function Distance() {
  return (
    <div className="f-distance" role="img" aria-label={landing.founders.distanceAria}>
      <svg aria-hidden="true" viewBox="0 0 440 220">
        <path className="f-arc" d={ARC} fill="none" strokeOpacity="0.16" strokeWidth="10" strokeLinecap="round" />
        <path className="f-arc founder-dash" d={ARC} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 12" />
        <g className="founder-dot">
          <circle className="f-dot" r="11" opacity="0.25">
            <animateMotion dur="3.6s" repeatCount="indefinite" path={ARC} keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear" />
          </circle>
          <circle className="f-dot f-dot-core" r="5.5" strokeWidth="2">
            <animateMotion dur="3.6s" repeatCount="indefinite" path={ARC} keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear" />
          </circle>
        </g>
      </svg>
      {FOUNDERS.people.map((p, i) => (
        <div className={`f-photo f-photo-${i + 1}`} key={p.name}>
          <span className="founder-ring" aria-hidden="true" />
          <img src={p.photo} alt="" width={120} height={120} loading="lazy" />
        </div>
      ))}
      <span className="f-sticker">{landing.founders.distance}</span>
    </div>
  );
}

const BEATS = [
  {
    line: "Drop in your clips.",
    sub: "It keeps the best one of each line.",
    media: { kind: "video" as const, ...MEDIA.bestTakes, label: "Cobble's clips screen: five clips of one line, the best one picked" },
    pos: "50% 0%",
  },
  {
    line: "Say what you want.",
    sub: "If it's unsure, it asks instead of guessing.",
    media: { kind: "video" as const, ...MEDIA.deadAir, label: "Typing “Cut dead air.” in Cobble's chat, and the silences being cut" },
    pos: "50% 50%",
  },
  {
    line: "Fix anything by hand.",
    sub: "A full timeline sits underneath.",
    media: { kind: "still" as const, src: MEDIA.timelineStill, label: "Cobble's timeline: a clip split at the playhead" },
    pos: "38% 50%",
  },
];

export function HomePage() {
  const [free, pro] = PLANS;
  return (
    <div className="lab-root">
      {FIRST_SCREEN_FONTS.map((href) => (
        <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
      ))}
      <div className="lab-c">
        <a className="c-skip" href="#c-main">
          Skip to content
        </a>

        <header className="c-nav">
          <Link className="c-mark" href="/" aria-label="cobble, home">
            cobble
          </Link>
          <nav className="c-links" aria-label="Page">
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <Download layout="button" className="c-dl c-dl-nav" />
        </header>

        <main id="c-main">
          {/* ---------- First screen: the poster ---------- */}
          <section className="c-hero" id="c-hero" aria-labelledby="c-title">
            <h1 className="c-h1" id="c-title">
              An AI that edits videos like you do in 5&nbsp;minutes.
            </h1>
            <div className="c-hero-text">
              <p className="c-sub">
                The <strong>iPhone video editor</strong> that edits your own footage when you ask.
              </p>
              <p className="c-proof">
                <img src={PETER.photo} alt="" width={40} height={40} />
                <span>{PROOF.peter}</span>
              </p>
            </div>
            <div className="c-hero-dl" id="c-hero-dl">
              <Download layout="panel" className="c-dl c-dl-hero" />
            </div>
            <div className="c-phone-col">
              <AsciiRise className="c-ascii" />
              <div className="c-phone-wrap">
                <PhoneFrame className="c-phone">
                  <LabVideo
                    src={MEDIA.reel.src}
                    poster={REEL_POSTER}
                    className="c-phone-video"
                    eager
                    label="A finished reel edited in Cobble"
                  />
                </PhoneFrame>
                <ReelStill selector=".lab-c .c-phone-video" at={3.5} />
              </div>
              {/* The mascot sits on the phone's top edge, peeking over the corner. */}
              <img className="c-mascot" src="/brand/mascot/happy-large.svg" alt="" width={404} height={340} />
            </div>
            <span className="dither c-hero-dither" aria-hidden="true" />
          </section>

          {/* ---------- Three beats ---------- */}
          <section className="c-beats" aria-labelledby="c-beats-title">
            <h2 className="lab-sr" id="c-beats-title">
              How it works
            </h2>
            <ol className="c-beat-row">
              {BEATS.map((b) => (
                <li className="c-beat" key={b.line}>
                  <div className="c-beat-media">
                    {b.media.kind === "video" ? (
                      <LabVideo
                        src={b.media.src}
                        poster={b.media.poster}
                        label={b.media.label}
                        style={{ objectPosition: b.pos }}
                      />
                    ) : (
                      <img src={b.media.src} alt={b.media.label} loading="lazy" style={{ objectPosition: b.pos }} />
                    )}
                  </div>
                  <h3 className="c-beat-line">{b.line}</h3>
                  <p className="c-beat-sub">{b.sub}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ---------- Pricing ---------- */}
          <section className="c-pricing" id="pricing" aria-labelledby="c-pricing-title">
            <h2 className="c-h2 c-pricing-title" id="c-pricing-title">
              What it costs.
            </h2>
            <div className="c-plans">
              <div className="c-plan c-plan-free">
                <h3 className="c-plan-name">{free.name}</h3>
                <p className="c-price">{free.price}</p>
                <p className="c-price-note">{free.priceNote}</p>
                <ul className="c-plan-list">
                  {free.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="c-plan c-plan-pro">
                <h3 className="c-plan-name">{pro.name}</h3>
                <p className="c-price">{pro.price}</p>
                <p className="c-price-note">{pro.priceNote}</p>
                <ul className="c-plan-list">
                  {pro.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="c-plan-offer">{PRICING_NOTES.intro}</p>
              </div>
            </div>
            <p className="c-fine">
              {PRICING_NOTES.howToBuy} {PRICING_NOTES.currency}
            </p>
          </section>

          {/* ---------- Founders: the live site's layout and words ---------- */}
          <section className="c-founders" id="founders" aria-labelledby="c-founders-title">
            <div>
              <h2 className="f-title" id="c-founders-title">
                {landing.founders.titleBefore}
                <span className="hl">{landing.founders.titleHighlight}</span>
              </h2>
              <Distance />
            </div>
            <div className="f-words">
              {landing.founders.paragraphs.filter(hasNoPlaceholder).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="f-handles">
                {landing.founders.handles.map((handle) => (
                  <a key={handle.href} href={handle.href} target="_blank" rel="noopener noreferrer">
                    {handle.label}
                  </a>
                ))}
              </p>
            </div>
          </section>

          {/* ---------- Last screen: FAQ beside the closing button ---------- */}
          <section className="c-end" id="faq" aria-label="Questions and download">
            <div className="c-faq">
              <h2 className="lab-sr">Questions</h2>
              {FAQ.map((item) => (
                <details className="c-q" key={item.q}>
                  <summary>
                    <span>{item.q}</span>
                    <span className="c-q-sign" aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <div className="c-close" id="c-close">
              <h2 className="c-close-title">Free to download.</h2>
              <p className="c-close-sub">{REQUIRES}</p>
              <Download layout="panel" className="c-dl c-dl-close" />
            </div>
          </section>
        </main>

        <footer className="c-foot">
          <nav className="c-foot-links" aria-label="Footer">
            <a href={LINKS.privacy}>Privacy</a>
            <a href={LINKS.support}>Support</a>
            <a href={LINKS.terms}>Terms</a>
            <a href={LINKS.x}>X</a>
            <a href={LINKS.instagram}>Instagram</a>
          </nav>
          <div className="c-bigtype-wrap">
            <span className="dither c-foot-dither" aria-hidden="true" />
            <p className="c-bigtype" aria-hidden="true">
              Cobble
            </p>
          </div>
        </footer>

        <StickyDownload heroId="c-hero-dl" closeId="c-close" className="c-sdb" />
      </div>
    </div>
  );
}
