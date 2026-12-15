/* eslint-disable @next/next/no-img-element -- small local stills, sized in CSS */
import Link from "next/link";
import "./home.css";
import { Download, StickyDownload } from "./Download";
import { FAQ, FOUNDERS, LINKS, MEDIA, PLANS, PRICING_NOTES, PROOF, REQUIRES } from "./constants";
import { LabVideo } from "./LabVideo";
import { PhoneFrame } from "./PhoneFrame";
import { ReelStill } from "./ReelStill";

// The home page: lab Version C ("Short"). Say it once, big, and get out of
// the way. All styles live in ./home.css under .lab-c.

// The hero reel's poster: a frame with both screens and a caption on them
// (the reel's first frame is an empty table), so the phone already shows the
// product before the video starts and under reduced motion.
const REEL_POSTER = MEDIA.reel.poster;

const PETER = FOUNDERS.people[1];

const BEATS = [
  {
    line: "Drop in your takes.",
    sub: "It keeps the best one of each line.",
    media: { kind: "video" as const, ...MEDIA.bestTakes, label: "Cobble's takes screen: five takes of one line, the best one picked" },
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
            <div className="c-hero-dl">
              <Download layout="panel" className="c-dl c-dl-hero" />
            </div>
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

          {/* ---------- Founders ---------- */}
          <section className="c-founders" aria-labelledby="c-founders-title">
            <h2 className="lab-sr" id="c-founders-title">
              Who made this
            </h2>
            <div className="c-faces">
              {FOUNDERS.people.map((p) => (
                <img key={p.name} src={p.photo} alt={p.name} width={360} height={360} loading="lazy" />
              ))}
            </div>
            <div className="c-note">
              <p>
                We&apos;re two creators building Cobble from {FOUNDERS.distance}, one in India and one in Auckland.
                We&apos;ve made content for a couple of years, and we&apos;re building Cobble so you don&apos;t spend
                the evening on a timeline.
              </p>
              <p className="c-names">
                <a href={FOUNDERS.people[0].instagram}>Sid</a> and <a href={PETER.instagram}>Peter</a>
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
            <div className="c-close">
              <h2 className="c-close-title">Free to download.</h2>
              <p className="c-close-sub">{REQUIRES}</p>
              <Download layout="panel" className="c-dl c-dl-close" />
            </div>
          </section>
        </main>

        <footer className="c-foot">
          <span className="c-mark c-mark-foot">cobble</span>
          <nav className="c-foot-links" aria-label="Footer">
            <a href={LINKS.privacy}>Privacy</a>
            <a href={LINKS.support}>Support</a>
            <a href={LINKS.terms}>Terms</a>
            <a href={LINKS.x}>X</a>
            <a href={LINKS.instagram}>Instagram</a>
          </nav>
        </footer>

        <StickyDownload heroId="c-hero" className="c-sdb" />
      </div>
    </div>
  );
}
