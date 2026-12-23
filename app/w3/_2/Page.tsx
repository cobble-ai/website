/* eslint-disable @next/next/no-img-element */
import { POST_WEEKS, dayShot } from "@/content/w3";
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS } from "../_shared/facts";
import { FooterMark } from "../_shared/FooterMark";
import { Bar } from "./Bar";
import { Scene, type Cue, type Stage } from "./Scene";
import { AT } from "./plan";
import "./v2.css";

const posted = POST_WEEKS.filter((w) => w[1] > 0).length;

// There is always one on screen: each starts where the last one ends.
const COMPUTER = "On your computer";
const CUES: Cue[] = [
  { id: "ideas", where: COMPUTER, from: 0.056, to: AT.pick, text: "Tell Cobble what happened this week. It finds the ideas worth posting." },
  { id: "pick", where: COMPUTER, from: AT.pick, to: 0.178, text: "You pick one." },
  { id: "list", where: COMPUTER, from: 0.178, to: AT.slots, text: "It becomes a plan, shot by shot." },
  { id: "slots", where: COMPUTER, from: AT.slots, to: AT.clips, text: "Every line gets a place to land." },
  { id: "clips", where: "With your phone", from: AT.clips, to: AT.cut, text: "You film it. Your clips fill the gaps." },
  { id: "tl", where: COMPUTER, from: AT.cut, to: AT.fix - 0.006, text: "Cobble cuts them together, in the order you planned." },
  { id: "check", where: COMPUTER, from: AT.fix - 0.006, to: AT.press + 0.008, text: "Then it checks the cut. This clip doesn’t match line 5.", press: "Use the plan" },
  { id: "fix", where: COMPUTER, from: AT.press + 0.008, to: AT.end + 0.02, text: "One press, and the right one is in." },
  { id: "app", where: COMPUTER, from: 0.69, to: AT.grow + 0.012, text: "Here it is in the real app. Six lines planned, six lines ticked.", note: "We worked this plan back from a reel Peter had already finished." },
  { id: "post", from: AT.grow + 0.012, to: AT.again, text: "That’s your reel. Post it.", plays: true },
  { id: "weeks", from: AT.again, to: 1.1, text: `Then do it again. Peter posted in ${posted} of the last 26 weeks.` },
];
const STAGES: Stage[] = [
  { label: "Idea", at: 0.115, from: -1 },
  { label: "Plan", at: 0.235, from: 0.178 },
  { label: "Film", at: 0.39, from: AT.clips },
  { label: "Cut", at: 0.52, from: AT.cut },
  { label: "Check", at: 0.745, from: AT.fix - 0.01 },
  { label: "Reel", at: 0.85, from: AT.grow + 0.01 },
  { label: "Again", at: 1, from: AT.again },
];
// The still version, for reduced motion and for browsers with no WebGL.
const BOARD = [
  { s: [29], t: "“Pov: your app launches in 2 days.” You pick an idea, and it becomes a plan, shot by shot." },
  { s: [0, 1, 4, 11, 29, 41], t: "You film it. Every clip goes under its line." },
];
const STILL_HERO = [5, 0, 1, 16, 4, 41];

export default function V2Page() {
  return (
    <div className="v-root n2" id="top">
      <Bar>
        <Download label="Get the iPhone app" showQr={false} />
      </Bar>
      <main>
        <Scene
          cues={CUES}
          stages={STAGES}
          title={
            <>
              <h1>Watch an idea become a reel.</h1>
              <p>Cobble is the video editor that starts before you film. It finds the idea, plans the shots and cuts your clips.</p>
              <div data-main-cta="">
                <Download id="hero-dl" />
              </div>
              <p className="n2-scroll">On iPhone now: the cut and the captions. The planning runs on your computer, with your own Claude. Scroll to see it all.</p>
              <div className="n2-still-hero" aria-hidden="true">
                {STILL_HERO.map((i) => (
                  <img key={i} src={dayShot(i)} alt="" width={480} height={360} loading="lazy" />
                ))}
              </div>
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
                <li>
                  <img src="/w3/day/app.webp" alt="Cobble on a computer: six planned lines, each ticked, beside the reel and its timeline" width={2400} height={1500} loading="lazy" />
                  <p>Cobble lays them down in order, then checks the cut against the plan.</p>
                </li>
              </ol>
              <video src="/w3/day/reel.mp4" poster="/w3/day/reel.jpg" width={960} height={720} controls muted playsInline preload="none" aria-label="The finished reel: Pov, your app launches in 2 days" />
              <div className="n2-still-weeks" role="img" aria-label={`Peter posted in ${posted} of the last 26 weeks`}>
                {POST_WEEKS.map(([d, n]) => (
                  <i key={d} data-on={n > 0 || undefined} />
                ))}
              </div>
              <p>Post it. Then do it again. Peter posted in {posted} of the last 26 weeks.</p>
            </>
          }
        />

        <section className="n2-now" aria-labelledby="now-h">
          <img src="/w3/ui/ask.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={2036} loading="lazy" />
          <div>
            <h2 id="now-h">The cut and the captions are on your iPhone today.</h2>
            <p>Drop in your clips and Cobble makes the first cut. Then ask for changes, or move anything by hand.</p>
          </div>
        </section>

        <section className="n2-credits" aria-labelledby="cr-h">
          <h2 id="cr-h">Credits</h2>
          <dl>
            <div>
              <dt>Footage</dt>
              <dd>Peter’s, all of it. No stock, nothing generated. “Pov: your app launches in 2 days”, 13 December.</dd>
            </div>
            <div>
              <dt>Shot list and timeline</dt>
              <dd>Worked back from the finished reel for this page: 58 clips and six lines, laid out in the real app.</dd>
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
          <div className="w3-cta" data-mid="" data-main-cta="">
            <Download id="end-dl" />
          </div>
        </section>
      </main>
      <FooterMark />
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
