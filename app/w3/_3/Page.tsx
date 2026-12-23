import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FAQ, FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Develop } from "./Develop";
import { DotMascot } from "./DotMascot";
import { Hero } from "./Hero";
import { Line } from "./Line";
import { Wall } from "./Wall";
import "./v3.css";

export default function V3Page() {
  return (
    <div className="v-root n3" id="top">
      <Bar>
        <Download label="Get Cobble" showQr={false} />
      </Bar>
      <main>
        <section className="n3-hero" aria-labelledby="h1">
          <Hero />
          <div className="n3-band">
            <h1 id="h1">Your footage, developed.</h1>
            <div>
              <p>Cobble is a video editor. Give it your raw clips and it cuts them into a reel with you.</p>
              <div data-main-cta="">
                <Download id="hero-dl" />
              </div>
            </div>
          </div>
        </section>

        <Wall>
          <h2 id="wall-h">“Almost none of that is filming.”</h2>
          <p>Peter, 9 September, day 1 of building Cobble. A 20 second reel took him three hours. Most of it was deciding what clip goes where. So Cobble does that part first.</p>
        </Wall>

        <section className="n3-app" aria-labelledby="app-h">
          <h2 id="app-h">First cut, done.</h2>
          <p>Your clips on a timeline, in the order of your plan. Your own Claude does the cutting, on your own computer. You move anything you like.</p>
          <Develop src="/w3/app/full-editor-dark.webp" alt="Cobble's editor: the plan on the left, the reel in the middle, the clips on a timeline below" width={1440} height={900} order="down" from={0.9} to={0.12} />
          <p className="n3-small">Cobble on a Mac, with Peter’s footage. Claude’s lines were written for this recording.</p>
        </section>

        <section className="n3-ask" aria-labelledby="ask-h">
          <h2 id="ask-h">Say it. It’s edited.</h2>
          <p>One line of Peter’s, two sentences said to the iPhone app. Drag to compare.</p>
          <Line />
        </section>

        <section className="n3-out" aria-labelledby="out-h">
          <Develop src="/w3/dev/out.mp4" poster="/w3/dev/out.jpg" alt="A reel by Peter and Sid, edited in Cobble" width={720} height={760} order="right" from={0.85} to={0.1} />
          <div>
            <h2 id="out-h">Out comes a reel.</h2>
            <p>This one is ours, edited in Cobble. Export it, post it, film the next one.</p>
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
          <DotMascot />
          <h2 id="end-h">What did you film?</h2>
          <div data-main-cta="">
            <Download id="end-dl" />
          </div>
        </section>
      </main>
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
