import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FooterMark } from "../_shared/FooterMark";
import { FAQ, FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Develop } from "./Develop";
import { Hero } from "./Hero";
import { Wall } from "./Wall";
import "./v3.css";

export default function V3Page() {
  return (
    <div className="v-root n3" id="top">
      <Bar>
        <Download label="Get the iPhone app" showQr={false} />
      </Bar>
      <main>
        <section aria-labelledby="h1">
          <Hero>
            <div className="n3-band">
              <div>
                <h1 id="h1">Your footage, developed.</h1>
                <p>Cobble is a video editor. Give it your raw clips and it cuts them into a reel with you. On iPhone now. On a Mac, it works with your own Claude.</p>
                <div data-main-cta="" className="w3-cta">
                  <Download id="hero-dl" />
                </div>
              </div>
              <p className="n3-cue">
                <span>Move over the picture, or just scroll.</span>
                <b>Scroll to develop it.</b>
              </p>
            </div>
          </Hero>
        </section>

        <Wall>
          <h2 id="wall-h">Three hours, by hand.</h2>
          <p>That’s what one 20 second reel took Peter, on day 1 of building Cobble. “Almost none of that is filming,” he said. Most of it was deciding what clip goes where. So Cobble does that part first.</p>
        </Wall>

        <section className="n3-ask" aria-labelledby="ask-h">
          <Develop src="/w3/dev/ask.mp4" poster="/w3/dev/ask.jpg" alt="Cobble on iPhone asks how much you want on camera and how much the picture should move. Two taps, Make the cut, and the first cut is ready: 0:44 to 0:37" width={680} height={840} order="down" from={0.95} to={0.24} dark />
          <div>
            <h2 id="ask-h">It asks. Then it cuts.</h2>
            <p>How much of you? How much movement? Tap an answer, or let Cobble decide. Then say what to change, or change it by hand.</p>
            <p className="n3-small">Cobble on iPhone, out now.</p>
          </div>
        </section>

        <section className="n3-app" aria-labelledby="app-h">
          <div className="n3-head">
            <h2 id="app-h">Open it up. Move anything.</h2>
            <p>On a Mac, your own Claude makes the cut, and every clip lands on a real timeline. Too long? Drag its edge, and the rest closes up.</p>
          </div>
          <Develop className="n3-mac" src="/w3/dev/mac.mp4" poster="/w3/dev/mac.jpg" alt="Cobble's editor on a Mac: the end of one clip is dragged in, the timeline closes up behind it, and the cut plays over the join" width={1440} height={1084} order="down" from={0.92} to={0.22} dark />
          <Develop className="n3-mac-s" src="/w3/dev/mac-s.mp4" poster="/w3/dev/mac-s.jpg" alt="Cobble's editor on a Mac: the end of one clip is dragged in, the timeline closes up behind it, and the cut plays over the join" width={900} height={1386} order="down" from={0.92} to={0.32} dark />
        </section>

        <section className="n3-out" data-pin="" aria-labelledby="out-h">
          <div className="n3-out-in">
            <div>
              <h2 id="out-h">Out comes a reel.</h2>
              <p>Peter’s clips went in. Cobble cut them to the plan. Post yours, then film the next one.</p>
            </div>
            <Develop src="/w3/dev/reel.mp4" poster="/w3/dev/reel.jpg" alt="The finished reel: Peter talks to camera about leaving school, over shots of his morning" width={810} height={1440} order="down" pin replay="Play it again" />
          </div>
        </section>

        <section className="n3-faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Fair questions.</h2>
          <div>
            {FAQ.filter((f) => /replace|free|footage go/i.test(f.q)).map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="n3-end" aria-labelledby="end-h">
          <div>
            <h2 id="end-h">What did you film?</h2>
            <div data-main-cta="" className="w3-cta">
              <Download id="end-dl" />
            </div>
          </div>
          <Develop src="/w3/dev/glass.mp4" poster="/w3/dev/glass.jpg" alt="Peter looks through a magnifying glass at the camera" width={1080} height={850} order="down" from={0.9} to={0.3} />
        </section>
      </main>
      <FooterMark as="dots" />
      <footer className="n3-foot">
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="n3-theme" />
      </footer>
    </div>
  );
}
