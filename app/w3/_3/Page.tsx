import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FooterMark } from "../_shared/FooterMark";
import { FAQ, FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Cut } from "./Cut";
import { Develop } from "./Develop";
import { Hero } from "./Hero";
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
                <p>Cobble is a video editor. Give it your raw clips and it cuts them into a reel with you. On iPhone now. Coming next, on a Mac, with your own Claude.</p>
                <div data-main-cta="" className="w3-cta">
                  <Download id="hero-dl" />
                </div>
              </div>
              <p className="n3-cue">
                <span>Six clips from one of Peter’s reels. Move over the picture, or just scroll.</span>
                <b>Scroll to develop the next one.</b>
              </p>
            </div>
          </Hero>
        </section>

        <Cut />

        <section className="n3-ask" aria-labelledby="ask-h">
          <div>
            <h2 id="ask-h">
              It asks. <span>Then it cuts.</span>
            </h2>
            <p>How much of you? How much movement? Tap an answer, or let Cobble decide. Then say what to change, or change it by hand.</p>
            <p className="n3-small">Cobble on iPhone, out now.</p>
          </div>
          <Develop src="/w3/dev/ask.mp4" poster="/w3/dev/ask.jpg" alt="Cobble on iPhone asks how much you want on camera and how much the picture should move. Two taps, then Make the cut" width={680} height={840} order="down" from={0.95} to={0.24} dark />
          <Develop className="n3-phone" src="/w3/ui/editor.webp" alt="The first cut open in Cobble on iPhone: Peter waves at the camera with the caption “Hey, I'm Peter,” over a timeline" width={940} height={2036} order="down" from={0.85} to={0.2} dark />
        </section>

        <section className="n3-app" aria-labelledby="app-h">
          <div className="n3-head">
            <h2 id="app-h">Open it up. Move anything.</h2>
            <p>On a Mac, your own Claude makes the cut, and every clip lands on a real timeline. Too long? Drag its edge, and the rest closes up.</p>
          </div>
          <Develop className="n3-mac" src="/w3/dev/mac.mp4" poster="/w3/dev/mac.jpg" alt="Cobble's editor on a Mac: the end of one clip is dragged in, the timeline closes up behind it, and the cut plays over the join" width={1500} height={1000} order="down" from={0.92} to={0.22} dark />
          <Develop className="n3-mac-s" src="/w3/dev/mac-s.mp4" poster="/w3/dev/mac-s.jpg" alt="Cobble's editor on a Mac: the end of one clip is dragged in, the timeline closes up behind it, and the cut plays over the join" width={900} height={1386} order="down" from={0.92} to={0.32} dark />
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
