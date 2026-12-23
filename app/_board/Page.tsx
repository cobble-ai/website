/* eslint-disable @next/next/no-img-element */
import { Download } from "../v/_shared/Download";
import { ThemeToggle } from "../v/_shared/ThemeToggle";
import { Bar } from "./Bar";
import { Board } from "./Board";
import { FAQ, FOOTER_LINKS, FOUNDERS, PLANS, PRICING_SMALL, PRO_OFFER } from "./facts";
import { Mark } from "./Mark";
import { STYLE } from "./world";
import "./board.css";

// The home page: one board, and one line through it. Scroll follows the line; you can also take
// hold of the board and zoom. It shows how one real reel was made with the iPhone app.
export default function BoardPage() {
  return (
    <div className="v-root cb" id="top">
      <Bar>
        <Download label="Get the app" showQr={false} />
      </Bar>
      <main>
        <Board
          hero={
            <>
              <h1>Edit a video in 5{"\u00a0"}minutes, in{"\u00a0"}your{"\u00a0"}style.</h1>
              <p className="cb-lede">Pick the clips you filmed. Cobble cuts them the way you like, and you change anything by asking.</p>
              <div data-main-cta="">
                <Download id="hero-dl" showQr={false} />
              </div>
              <p className="cb-small">Free to start. iPhone, iOS 26 or later.</p>
            </>
          }
        />
        {/* Without motion: the same story, as an ordinary page. */}
        <div className="cb-still">
          <h2>Pick the clips you filmed.</h2>
          <p>20 clips went in for this reel.</p>
          <h2>Cobble follows your style card.</h2>
          <ul>
            {STYLE.map((t) => (
              <li key={t}>{t}.</li>
            ))}
          </ul>
          <h2>It keeps the good one.</h2>
          <p>One line was said six times. Five broke off. The sixth is in the reel, and the pauses are out.</p>
          <img src="/board/try-5.webp" alt="The one that worked, with its caption on" width={720} height={540} loading="lazy" />
          <h2>Want a change? Just ask.</h2>
          <img src="/board/ask.webp" alt="In the app: “Make the opening punchier”. Cobble cut the slow lead-in and added a quick zoom." width={926} height={486} loading="lazy" />
          <h2>Export it, and post it.</h2>
          <video src="/board/reel.mp4" poster="/board/reel.jpg" width={720} height={1280} controls muted playsInline preload="none" aria-label="The finished reel: I’m 16 and I just left school to build a startup" />
          <p>20 clips in, 5 minutes of editing.</p>
        </div>

        <section className="cb-sec" id="pricing" aria-labelledby="price-h">
          <h2 id="price-h">Free to start.</h2>
          <div className="cb-plans">
            {PLANS.map((p) => (
              <article key={p.name}>
                <h3>
                  {p.name} <span>{p.price}</span> {p.note && <small>{p.note}</small>}
                </h3>
                <ul>
                  {p.points.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                  {p.name === "Pro" && <li>{PRO_OFFER}</li>}
                </ul>
              </article>
            ))}
          </div>
          <p className="cb-small">{PRICING_SMALL}</p>
        </section>

        <section className="cb-sec cb-us" id="founders" aria-labelledby="us-h">
          <div className="cb-faces">
            {FOUNDERS.people.map((p) => (
              <figure key={p.name}>
                <img src={p.photo} alt={p.name} width={200} height={250} loading="lazy" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
          <div>
            <h2 id="us-h">We make reels too.</h2>
            {FOUNDERS.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="cb-links">
              {FOUNDERS.handles.map((h) => (
                <a key={h.href} href={h.href}>
                  {h.label}
                </a>
              ))}
            </p>
          </div>
        </section>

        <section className="cb-sec cb-faq" id="faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Questions</h2>
          <div>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="cb-end" aria-labelledby="end-h">
          <h2 id="end-h">Your clips are already on your phone.</h2>
          <p>Free to start. iPhone, iOS 26 or later.</p>
          <div data-main-cta="">
            <Download id="end-dl" />
          </div>
        </section>
        <p className="cb-small cb-credit">The reel is Peter’s own, “I’m 16 and I just left school to build a startup”, edited in Cobble. The editor screen is put together from the app’s own screen and that reel. The change you see asked for is from another video.</p>
      </main>
      <footer className="cb-foot">
        <Mark />
        <div>
          <nav aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="cb-theme" />
        </div>
      </footer>
    </div>
  );
}
