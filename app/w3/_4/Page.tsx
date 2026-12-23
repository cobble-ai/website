/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { Download } from "../../v/_shared/Download";
import { Canvas } from "./Canvas";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FOOTER_LINKS } from "../_shared/facts";
import { FooterMark } from "../_shared/FooterMark";
import { Bar } from "./Bar";
import { Chat } from "./Chat";
import { Film } from "./Film";
import { Mascot } from "../../v/_shared/Mascot";
import { LINES, MAP, PHONE, WIDE } from "./world";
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
function Head({ h, p }: { h: string; p: string }) {
  return (
    <>
      <h2>{h}</h2>
      <p>{p}</p>
    </>
  );
}

const SOURCES = [
  { src: "/w3/canvas/p-day1.jpg", t: "Your last reels", word: "day 1", d: [-704, -330, 210] as Box, m: [-215, -560, 150] as Box },
  { src: "/w3/day/s/12.jpg", t: "The notebook", word: "locked in", d: [-712, -30, 200] as Box, m: [-60, -600, 150] as Box },
  { src: "/w3/canvas/p-demo.jpg", t: "What you filmed", word: "22 clips", d: [-690, 236, 170] as Box, m: [125, -550, 130] as Box },
  { src: "/w3/day/s/00.jpg", t: "This morning", word: "7:41", d: [506, -368, 190] as Box, m: [-215, 330, 130] as Box },
  { src: "/w3/left/reel.jpg", t: "The big one", word: "I left school", d: [500, -128, 214] as Box, m: [-60, 370, 160] as Box },
  { src: "/w3/day/s/29.jpg", t: "A sketch", word: "shot 2", d: [510, 200, 200] as Box, m: [125, 330, 130] as Box },
];
/** Names on the map at the end: one word for each stop on the way. */
const NAMES: [string, number, number][] = [
  ["You", -700, -690],
  ["Story", 860, -560],
  ["Script", 2130, -560],
  ["Clips", 2320, 540],
  ["Cut", 820, 1980],
  ["Check", -490, 1980],
  ["Reel", -1740, 1980],
];
/** The three angles from the recording, word for word, set larger than the app has them. */
const ANGLES = [
  { t: "Everyone thinks I’m wrong. Let’s find out.", p: "The bet is the story, so people come back to see who’s right.", src: "/w3/canvas/l1.jpg" },
  { t: "23 users, then I shut it down", p: "Start with the last startup, then say why this one is different.", src: "/w3/canvas/l2.jpg" },
  { t: "Day one of going all in", p: "A diary, played straight, from the first day.", src: "/w3/canvas/l3.jpg" },
];
/** Lines 3 to 5 as they stand in the recorded script. */
const SHOTS = [
  ["3", 3, "Face, full frame", "walking away down the path"],
  ["4", 4, "B-roll", "hands typing on the keyboard"],
  ["5", 5, "Face on top, screen below", "pencil in the notebook"],
] as const;
const [B, M] = [WIDE.board, PHONE.board];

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
                The editor is on iPhone now. <span>The planning runs on your computer, with your own Claude.</span>
              </p>
            </div>
          </div>
          {SOURCES.map((s) => (
            <At key={s.t} d={s.d} m={s.m} className={`n4-src${s.d[0] < 0 ? " n4-src-l" : ""}`} data-src={s.word}>
              <img src={s.src} alt="" width={480} height={360} />
              <p>{s.t}</p>
            </At>
          ))}

          <At d={[872, -346, 900]} m={[-167, 712, 334]} at={0.162} className="n4-piece">
            <Head h="It finds the story" p="Three ways into what you told it. Pick one, mix two, or say no." />
          </At>
          <At d={[870, -164, 1180]} m={[-167, 846, 334]} at={0.16} className="n4-piece n4-cards">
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

          <At d={[2210, -250, 480]} m={[-167, 1570, 334]}>
            <Head h="It writes it in your words" p="A hook, five lines and an end. Every one gets a shot." />
          </At>
          <At d={[2762, -372, 700]} m={[-167, 1706, 334]} at={0.285} className="n4-piece n4-script" data-video="" data-until="0.43">
            <Film name="script" w={1036} h={1200} alt="Cobble writing the script: seven lines, each with a shot under it" />
          </At>
          {/* The same screen for phones, where the recording would be too small to read. */}
          <At d={[0, 0, 0]} m={[-167, 1706, 334]} at={0.285} className="n4-piece n4-script-s">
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

          <At d={[2270, 706, 640]} m={[-167, 2240, 334]}>
            <Head h="Every line gets its clip" p="These come from a reel Peter already posted, so his captions are on them." />
          </At>
          <div className="n4-board">
            {LINES.map((l, i) => (
              <At key={l.n} d={[2270, B.y + i * B.step, 640]} m={[M.x, M.y + i * M.step - 60, 334]} className="n4-line" data-line={String(i)} data-order={String(i)}>
                <span>{l.n}</span>
                <p>{l.t}</p>
              </At>
            ))}
            {LINES.map((l, i) => (
              <At key={l.n} d={[B.x, B.y + i * B.step, B.w]} m={[M.x, M.y + i * M.step, M.w]} className="n4-slot" data-slot={String(i)}>
                <video src={`/w3/canvas/l${i}.mp4`} poster={`/w3/canvas/l${i}.jpg`} aria-label={`The clip for: ${l.t}`} width={720} height={406} muted playsInline preload="none" />
              </At>
            ))}
            {LINES.map((l, i) => (
              <div key={l.n} className="n4-tile" data-tile={i} aria-hidden="true">
                <img src={`/w3/canvas/l${i}e.jpg`} alt="" width={720} height={406} loading="lazy" />
              </div>
            ))}
          </div>

          <At d={[776, 2480, 380]} m={[-167, 4420, 334]}>
            <Head h="Then it cuts" p="Best clips, pauses out, in the order you planned." />
          </At>
          <At d={[WIDE.app.x, WIDE.app.y, WIDE.app.w]} m={[PHONE.app.x, PHONE.app.y, PHONE.app.w]} at={0.655} className="n4-piece n4-cut n4-lg" data-video="" data-play="0.715" data-until="0.8">
            <Film name="cut" w={1440} h={1084} alt="Cobble's editor on a Mac, playing the cut: seven clips on the timeline, under the plan" />
          </At>
          <At d={[WIDE.app.x, WIDE.app.y, WIDE.app.w]} m={[PHONE.app.x, PHONE.app.y, PHONE.app.w]} at={0.655} className="n4-piece n4-cut n4-sm" data-video="" data-play="0.715" data-until="0.8">
            <Film name="cut-s" w={900} h={1276} alt="Cobble's editor on a Mac, playing the cut: seven clips on the timeline, under the plan" />
          </At>

          <At d={[-560, 2440, 480]} m={[-167, 5150, 334]}>
            <Head h="It checks its own work" p="Line 4 was meant to be b‑roll. Cobble noticed. One press, and all seven match." />
          </At>
          <At d={[-8, 2370, 690]} m={[-167, 5344, 334]} at={0.775} className="n4-piece n4-crop" data-scrub="0.805,0.845,1.4,2.8">
            <Film name="check" ready w={880} h={640} alt="Cobble's check: six of seven lines match. Line 4 is fixed, and all seven match." />
          </At>

          <At d={[-1800, 2470, 460]} m={[-167, 5866, 334]}>
            <Head h="You post it" p="Peter makes Cobble. These are his clips, cut by it. Now film the next one." />
          </At>
          <At d={[-1205, 2290, 430]} m={[-131, 6016, 262]} at={0.872} className="n4-reel n4-piece" data-video="" data-until="1.1">
            <Mascot mood="wow" size={84} className="n4-m" />
            <Film name="reel" w={810} h={1440} alt="The finished reel Cobble cut from Peter's clips" />
          </At>

          <div className="n4-names" aria-hidden="true">
            {NAMES.map(([n, x, y]) => (
              <b key={n} style={{ left: x, top: y }}>
                {n}
              </b>
            ))}
            <strong>One reel, start to post.</strong>
          </div>
          <div className="n4-map" aria-hidden="true">
            <strong>One reel, start to post.</strong>
            {MAP.map(([n, src, x, y]) => (
              <figure key={n} style={{ left: x, top: y }}>
                <b>{n}</b>
                <img src={src} alt="" loading="lazy" />
              </figure>
            ))}
          </div>
        </Canvas>
        <section className="n4-end" aria-labelledby="end-h">
          <h2 id="end-h">So, what happened this week?</h2>
          <p>The editor is on iPhone now. The planning runs on your computer, with your own Claude.</p>
          <p className="n4-small-print">Everything here is the real app and Peter’s real footage. Claude’s lines were written for the recording.</p>
          <div className="w3-cta" data-mid="" data-main-cta="">
            <Download id="end-dl" />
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
