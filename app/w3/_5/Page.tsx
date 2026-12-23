/* eslint-disable @next/next/no-img-element */
import { Download } from "../../v/_shared/Download";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Board } from "./Board";
import { Mark } from "./Mark";
import { PLAN } from "./world";
import "./v5.css";

export default function V5Page() {
  return (
    <div className="v-root b5" id="top">
      <Bar>
        <Download label="Get the iPhone app" showQr={false} />
      </Bar>
      <main>
        <Board
          hero={
            <>
              <h1>From idea to posted, all connected.</h1>
              <p className="b5-lede">Your past reels, your camera roll and your notes go in. Cobble plans the next one with you, and cuts it.</p>
              <div data-main-cta="">
                <Download id="hero-dl" showQr={false} />
              </div>
            </>
          }
        />
        {/* Without motion: the same way, as an ordinary page. */}
        <div className="b5-still">
          <h2>It finds the idea.</h2>
          <p>Your reels, your camera roll and your notes go in. You pick “pov: your app launches in 2 days”.</p>
          <h2>It becomes a shot list, and you film it.</h2>
          <ol>
            {PLAN.map((l, i) => (
              <li key={l.t}>
                <img src={`/w3/board/shot-${i}.webp`} alt="" width={880} height={660} loading="lazy" />
                <p>
                  {i + 1}. {l.t}
                </p>
              </li>
            ))}
          </ol>
          <h2>Cobble cuts it, and checks it against the plan.</h2>
          <img src="/w3/day/app.webp" alt="Cobble on a computer: six planned shots, each ticked, beside the reel and its timeline" width={2400} height={1500} loading="lazy" />
          <h2>Post it. The next one starts from there.</h2>
          <video src="/w3/board/reel.mp4" poster="/w3/board/reel.jpg" width={720} height={1280} controls muted playsInline preload="none" aria-label="The finished reel: Pov, your app launches in 2 days" />
        </div>
        <section className="b5-end" aria-labelledby="end-h">
          <img src="/w3/ui/editor.webp" alt="Cobble on iPhone: a first cut over its timeline, with “Ask Cobble to edit” under it" width={940} height={2036} loading="lazy" />
          <div>
            <h2 id="end-h">Start with the clips on your phone.</h2>
            <p>The iPhone app cuts them and adds the captions today. Planning comes next, on your computer, with your own Claude.</p>
            <div className="w3-cta" data-main-cta="">
              <Download id="end-dl" />
            </div>
            <p className="b5-small">All of this is Peter’s own footage, and Peter makes Cobble. The plan was worked back from a reel that was already posted.</p>
          </div>
        </section>
      </main>
      <footer className="b5-foot">
        <Mark />
        <div>
          <nav aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <ThemeToggle className="b5-theme" />
        </div>
      </footer>
    </div>
  );
}
