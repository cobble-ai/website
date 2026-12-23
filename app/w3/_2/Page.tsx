/* eslint-disable @next/next/no-img-element */
import { POST_WEEKS, dayShot } from "@/content/w3";
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Scene, type Cue, type Stage } from "./Scene";
import "./v2.css";

const posted = POST_WEEKS.filter((w) => w[1] > 0).length;

const CUES: Cue[] = [
  { id: "field", from: 0.065, to: 0.11, text: "It starts with your week. All of it." },
  { id: "ideas", from: 0.135, to: 0.215, text: "Tell Cobble what happened. It finds the ones worth posting." },
  { id: "list", from: 0.255, to: 0.33, text: "One of them becomes a plan, shot by shot." },
  { id: "slots", from: 0.375, to: 0.43, text: "Every line gets a place to land." },
  { id: "clips", from: 0.44, to: 0.5, text: "You film it. Your clips fill the gaps." },
  { id: "tl", from: 0.54, to: 0.615, text: "Cobble lays them down in order. All 58." },
  { id: "check", from: 0.625, to: 0.735, text: "Then it checks the cut against the plan, and fixes what’s off." },
  { id: "post", from: 0.79, to: 0.87, text: "That’s your reel. Post it." },
  { id: "weeks", from: 0.93, to: 1.1, text: `Then do it again. Peter’s last 26 weeks: a reel went up in ${posted}.` },
];
const STAGES: Stage[] = [
  { label: "Idea", at: 0, from: -1 },
  { label: "Plan", at: 0.29, from: 0.215 },
  { label: "Film", at: 0.475, from: 0.435 },
  { label: "Cut", at: 0.58, from: 0.53 },
  { label: "Check", at: 0.665, from: 0.625 },
  { label: "Reel", at: 0.83, from: 0.755 },
  { label: "Again", at: 1, from: 0.9 },
];
// The still version, for reduced motion and for browsers with no WebGL.
const BOARD = [
  { s: [0], t: "Tell Cobble what happened. It finds the ones worth posting." },
  { s: [29], t: "One of them becomes a plan, shot by shot." },
  { s: [1, 4, 11], t: "You film it. Every clip goes under its line." },
  { s: [16, 18, 20, 33, 40, 41], t: "Cobble cuts all 58 in order, then checks the cut against the plan." },
];

export default function V2Page() {
  return (
    <div className="v-root n2" id="top">
      <Bar>
        <Download label="Get Cobble" showQr={false} />
      </Bar>
      <main>
        <Scene
          cues={CUES}
          stages={STAGES}
          title={
            <>
              <h1>Watch an idea become a reel.</h1>
              <p>Cobble is the video editor that starts before you film: the idea, the plan, the cut, the post.</p>
              <div data-main-cta="">
                <Download id="hero-dl" />
              </div>
              <p className="n2-scroll">Scroll to play it. The iPhone editor is out today.</p>
            </>
          }
          still={
            <>
              <ol>
                {BOARD.map((b) => (
                  <li key={b.t}>
                    <div data-n={b.s.length}>
                      {b.s.map((i) => (
                        <img key={i} src={dayShot(i)} alt="" width={480} height={360} loading="lazy" />
                      ))}
                    </div>
                    <p>{b.t}</p>
                  </li>
                ))}
              </ol>
              <video src="/w3/day/reel.mp4" poster="/w3/day/reel.jpg" width={960} height={720} controls muted playsInline preload="none" aria-label="The finished reel: Pov, your app launches in 2 days" />
              <div className="n2-still-weeks" role="img" aria-label={`A reel went up in ${posted} of Peter's last 26 weeks`}>
                {POST_WEEKS.map(([d, n]) => (
                  <i key={d} data-on={n > 0 || undefined} />
                ))}
              </div>
              <p>Post it. Then do it again. Peter’s last 26 weeks: a reel went up in {posted}.</p>
            </>
          }
        />

        <section className="n2-credits" aria-labelledby="cr-h">
          <h2 id="cr-h">Credits</h2>
          <dl>
            <div>
              <dt>Footage</dt>
              <dd>Peter’s, all of it. No stock, nothing generated. “Pov: your app launches in 2 days”, 13 December.</dd>
            </div>
            <div>
              <dt>Shot list</dt>
              <dd>Written back from the finished reel for this page.</dd>
            </div>
            <div>
              <dt>The brains</dt>
              <dd>Your own Claude, on your own computer.</dd>
            </div>
            <div>
              <dt>Final cut</dt>
              <dd>You. Always.</dd>
            </div>
          </dl>
        </section>

        <section className="n2-faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Before you go</h2>
          <div>
            {FAQ.filter((f) => /replace|free|footage go/i.test(f.q)).map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="n2-end" aria-labelledby="end-h">
          <h2 id="end-h">Your turn.</h2>
          <div data-main-cta="">
            <Download id="end-dl" />
          </div>
        </section>
      </main>
      <footer className="n2-foot">
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="n2-theme" />
      </footer>
    </div>
  );
}
