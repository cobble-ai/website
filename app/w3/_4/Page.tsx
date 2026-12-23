/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { Download } from "../../v/_shared/Download";
import { Canvas } from "./Canvas";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FOOTER_LINKS } from "../_shared/facts";
import { FooterMark } from "../_shared/FooterMark";
import { Later } from "../_shared/Later";
import { Bar } from "./Bar";
import { Chat } from "./Chat";
import { Film } from "./Film";
import { Mascot } from "../../v/_shared/Mascot";
import { CUT_AT, LINES, MAP, OUT, PHONE, REEL, SPOT, WIDE, slot, words } from "./world";
import "./v4.css";

type Box = [x: number, y: number, w: number];
/** Something on the canvas: wide position, phone position (left, top, width). */
function At({ d, m, at, className, children, ...rest }: { d: Box; m: Box; at?: number; className?: string; children: ReactNode } & Record<`data-${string}`, string | undefined>) {
  const style = { "--x": `${d[0]}px`, "--y": `${d[1]}px`, "--w": `${d[2]}px`, "--mx": `${m[0]}px`, "--my": `${m[1]}px`, "--mw": `${m[2]}px` } as CSSProperties;
  return (
    <div className={`n4-at${className ? ` ${className}` : ""}`} style={style} data-at={at} {...rest}>
      {children}
    </div>
  );
}
function Head({ h, p, mine, note = "Coming next, on your computer" }: { h: string; p: string; /** Not a step on the computer. */ mine?: boolean; note?: string }) {
  return (
    <>
      <h2>{h}</h2>
      <p>{p}</p>
      {!mine && <small>{note}</small>}
    </>
  );
}

const SOURCES = [
  { src: "/w3/canvas/p-day1.jpg", t: "Your last reels", word: "day 1", d: [-692, -336, 200] as Box, m: [-167, -560, 104] as Box },
  { src: "/w3/day/s/12.jpg", t: "The notebook", word: "locked in", d: [-692, -64, 200] as Box, m: [-52, -560, 104] as Box },
  { src: "/w3/canvas/p-demo.jpg", t: "What you filmed", word: "my clips", d: [-692, 208, 200] as Box, m: [63, -560, 104] as Box },
];
/** Names on the map at the end: one word for each stop on the way. */
const NAMES: [string, number, number][] = [
  ["1. You", -704, -570],
  ["2. Story", 904, -570],
  ["3. Script", -704, 600],
  ["4. Clips", -64, 600],
  ["5. Cut", 576, 600],
  ["6. Check", 1546, 600],
  ["7. Reel", 2523, -570],
];
/** The three angles from the recording, word for word, set larger than the app has them. */
const ANGLES = [
  { t: "Everyone thinks I’m wrong. Let’s find out.", p: "The bet is the story, so people come back to see who’s right.", src: "/w3/canvas/l1.jpg" },
  { t: "23 users, then I shut it down", p: "Start with the last startup, then say why this one is different.", src: "/w3/canvas/l2.jpg" },
  { t: "Day one of going all in", p: "A diary, played straight, from the first day.", src: "/w3/canvas/l3.jpg" },
];
/** The hook and lines 3 and 4 as they stand in the recorded script. */
const SHOTS = [
  ["Hook", 0, "Face on top, screen below", "my morning: clock, egg, toast"],
  ["3", 3, "Face, full frame", "walking away down the path"],
  ["4", 4, "B-roll", "hands typing on the keyboard"],
] as const;
const box = (b: { x: number; y: number; w: number }): Box => [b.x, b.y, b.w];

export default function V4Page() {
  return (
    <div className="v-root n4" id="top">
      <Bar>
        <Download label="Get the iPhone app" showQr={false} />
      </Bar>
      <main>
        <Canvas>
          <div className="n4-hero">
            <h1>What happened this week? Make it a reel.</h1>
            <p className="n4-lede">Cobble is the video editor that plans it with you, then cuts your own clips to the plan.</p>
            <Chat />
            <div className="n4-hero-cta w3-cta" data-main-cta="">
              <Download id="hero-dl" />
              <p>
                <span>
                  <b>On iPhone today:</b> cutting and captions.
                </span>{" "}
                <br />
                Coming next: planning, on your computer, with your Claude.
              </p>
            </div>
          </div>
          {SOURCES.map((s) => (
            <At key={s.t} d={s.d} m={s.m} className={`n4-src${s.d[0] < 0 ? " n4-src-l" : ""}`} data-src={s.word}>
              <img src={s.src} alt="" width={480} height={360} />
              <p>{s.t}</p>
            </At>
          ))}

          {/* What comes out of the box: on a wide screen the reel itself, on a phone the clip of that line. */}
          <At d={[...OUT]} m={[-167, 330, 334]} className="n4-out">
            <video className="n4-out-d" src="/w3/canvas/out.mp4" poster="/w3/canvas/out.jpg" width={560} height={996} muted playsInline preload="none" aria-label="The start of the reel Cobble cut from Peter's clips: I'm 16, and I just dropped out to build a startup" />
            <video className="n4-out-m" src="/w3/canvas/l0.mp4" poster="/w3/canvas/l0.jpg" width={720} height={406} muted playsInline preload="none" aria-label="Peter says: I'm 16 and I just dropped out to build a startup" />
          </At>

          <At d={[804, -326, 900]} m={[-167, 712, 334]} at={0.162} className="n4-piece">
            <Head h="It finds the story" p="Three ways into what you told it. Pick one, mix two, or say no." />
          </At>
          <At d={[804, -160, 1312]} m={[-167, 846, 334]} at={0.16} className="n4-piece n4-cards" data-step="2" data-map={SPOT.cards.join()}>
            {ANGLES.map((a, i) => (
              <article key={a.t} data-pick={i === 0 || undefined} data-at={i === 0 ? 0.228 : undefined}>
                <img src={a.src} alt="" width={720} height={406} />
                <div>
                  <h3>{a.t}</h3>
                  <p>{a.p}</p>
                </div>
              </article>
            ))}
          </At>

          <At d={[-656, 950, 480]} m={[-167, 1570, 334]}>
            <Head h="It writes it in your words" p="Seven lines, from the hook to the end. Every one gets a shot." />
          </At>
          <At d={[-98, 818, 660]} m={[-167, 1706, 334]} at={0.285} className="n4-piece n4-script" data-step="3" data-map={SPOT.script.join()} data-video="" data-until="0.43">
            <Film name="script" w={1036} h={1278} alt="Cobble writing the script: seven lines, each with a shot under it" />
          </At>
          {/* The same screen for phones, where the recording would be too small to read. */}
          <At d={[0, 0, 0]} m={[-167, 1738, 334]} at={0.285} className="n4-piece n4-script-s">
            <ul>
              {SHOTS.map(([n, i, frame, note]) => (
                <li key={n}>
                  <small>{n}</small>
                  <p>{LINES[i].t}</p>
                  <span>{frame}</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </At>

          <At d={[804, 960, 410]} m={[-167, 2290, 334]}>
            <Head h="Every line gets its clip" p="A line from the script, and the moment Peter says it. He makes Cobble, and these are his clips." />
          </At>
          <At d={[1696, 2158, 420]} m={[0, 0, 0]} className="n4-lg n4-note">
            <p>Seven lines, each with its clip. Next, Cobble cuts them, and checks them against the plan.</p>
          </At>
          <div className="n4-board">
            {LINES.map((l, i) => (
              <At key={l.n} d={box(words(WIDE, i))} m={box(words(PHONE, i))} className="n4-line" data-line={String(i)} data-order={String(i)}>
                <span>{l.n}</span>
                <p>{l.t}</p>
              </At>
            ))}
            {LINES.map((l, i) => (
              <At key={l.n} d={box(slot(WIDE, i))} m={box(slot(PHONE, i))} className="n4-slot" data-slot={String(i)} data-step="4" data-map={SPOT.slot(i).join()}>
                <video src={`/w3/canvas/l${i}.mp4`} poster={`/w3/canvas/l${i}.jpg`} aria-label={`The clip for: ${l.t}`} width={720} height={406} muted playsInline preload="none" />
              </At>
            ))}
            {LINES.map((l, i) => (
              <div key={l.n} className="n4-tile" data-tile={i} aria-hidden="true">
                <Later src={`/w3/canvas/l${i}e.jpg`} width={720} height={406} />
              </div>
            ))}
          </div>

          <At d={[2204, 2590, 330]} m={[-167, 4472, 334]} at={0.785} className="n4-piece">
            <Head h="Then it cuts" p="Best clips, pauses out, in the order you planned." note="Cutting is on iPhone today. Cutting to a plan is coming next, on your computer." />
          </At>
          <At d={[WIDE.app.x, WIDE.app.y, WIDE.app.w]} m={[PHONE.app.x, PHONE.app.y, PHONE.app.w]} at={0.7437} className="n4-piece n4-cut n4-lg" data-step="5" data-map={SPOT.cut.join()} data-video="" data-play="0.7883" data-until="0.8515">
            <Film name="cut" w={1440} h={1084} alt="Cobble's editor on a Mac, playing the cut: seven clips on the timeline, under the plan" />
            <i className="n4-empty" data-at={String(CUT_AT[1])} aria-hidden="true" />
          </At>
          <At d={[WIDE.app.x, WIDE.app.y, WIDE.app.w]} m={[PHONE.app.x, PHONE.app.y, PHONE.app.w]} at={0.7437} className="n4-piece n4-cut n4-sm" data-video="" data-play="0.7883" data-until="0.8515">
            <Film name="cut-s" w={900} h={1276} alt="Cobble's editor on a Mac, playing the cut: seven clips on the timeline, under the plan" />
            <i className="n4-empty" data-at={String(CUT_AT[1])} aria-hidden="true" />
          </At>

          <At d={[3604, 2416, 450]} m={[-167, 5220, 334]} at={0.8262} className="n4-piece">
            <Head h="It checks its own work" p="Line 4 was meant to be b‑roll, and it got his face. One press, and all seven match." />
          </At>
          <At d={[3604, 2758, 450]} m={[-167, 5384, 334]} at={0.8328} className="n4-piece n4-crop" data-scrub="0.8552,0.8848,1.2,3.2,1.9,2.65">
            <Film name="check" ready w={880} h={520} alt="Cobble's check: line 4 shows his face where the plan says b-roll. One press on Use the plan, and all seven lines match." />
          </At>
          <At d={[3604, 2886, 450]} m={[-167, 5516, 334]} at={0.877} className="n4-piece n4-seven">
            <p>7 of 7 match.</p>
          </At>
          <At d={[4106, 2372, 392]} m={[-167, 5602, 160]} at={0.8328} className="n4-piece n4-ba" data-step="6" data-map={SPOT.check.join()}>
            <p>Before: his face</p>
            <Later src="/w3/canvas/check-a.jpg" alt="Line 4 before: Peter's face" width={438} height={730} />
          </At>
          <At d={[4524, 2372, 392]} m={[7, 5602, 160]} at={0.8328} className="n4-piece n4-ba" data-step="6" data-map={SPOT.fixed.join()}>
            <p>After: as planned</p>
            <span data-at="0.866">B‑roll: hands typing on the keyboard</span>
            <Later data-at="0.8721" src="/w3/canvas/check-b.jpg" alt="Line 4 after: a hand typing on a keyboard" width={396} height={660} />
          </At>

          <At d={[5088, 2590, 420]} m={[-167, 5940, 334]} className="n4-last">
            <Head mine h="Your reel is ready" p="Cut from Peter’s own clips. Post it, then film the next one." />
          </At>
          <At d={[...REEL]} m={[-131, 6106, 262]} at={0.9049} className="n4-reel n4-piece" data-map={SPOT.reel.join()} data-video="" data-until="1.1">
            <Mascot mood="wow" size={84} className="n4-m" />
            <Film name="reel" still="reel-still" w={810} h={1440} alt="The finished reel Cobble cut from Peter's clips" />
          </At>
          {/* The plan again, each line lit while the reel says it. */}
          <At d={[6060, 2432, 340]} m={[0, 0, 0]} at={0.9108} className="n4-piece n4-said">
            <ol>
              {LINES.map((l) => (
                <li key={l.n} data-from={l.from}>
                  {l.t}
                </li>
              ))}
            </ol>
          </At>

          <div className="n4-names" aria-hidden="true">
            {NAMES.map(([n, x, y], i) => (
              <b key={n} data-step={i + 1} style={{ left: x, top: y }}>
                {n}
              </b>
            ))}
            <strong>One reel, start to finish.</strong>
          </div>
          <div className="n4-map" aria-hidden="true">
            <strong>One reel, start to finish.</strong>
            <ol>
              {MAP.map(([n, src], i) => (
                <li key={n} data-step={i + 1}>
                  <b>{n}</b>
                  <Later src={src} />
                </li>
              ))}
            </ol>
            <figure>
              <b>7. Reel</b>
              <video src="/w3/canvas/reel.mp4" poster="/w3/canvas/reel-still.jpg" width={810} height={1440} muted playsInline preload="none" />
            </figure>
          </div>
        </Canvas>
        <section className="n4-end" aria-labelledby="end-h">
          <div className="n4-phone">
            <img src="/w3/ui/editor.webp" alt="A first cut open in Cobble on iPhone: Peter waves at the camera over a timeline, with “Ask Cobble to edit” under it" width={940} height={2036} loading="lazy" />
          </div>
          <div>
            <h2 id="end-h">So, what happened this week?</h2>
            <p>The iPhone app cuts your clips and adds the captions today. The planning on this page runs on your computer, with your own Claude. That part isn’t out yet.</p>
            <div className="w3-cta" data-main-cta="">
              <Download id="end-dl" />
            </div>
            <p className="n4-small-print">Peter’s own footage, with the captions he’d posted it with, and recordings of the real app. The story cards are set larger here, and Claude’s lines were written for the recording.</p>
          </div>
        </section>
      </main>
      <FooterMark />
      <footer className="n4-foot">
        <nav aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <ThemeToggle className="n4-theme" />
      </footer>
    </div>
  );
}
