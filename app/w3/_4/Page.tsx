/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { Download } from "../../v/_shared/Download";
import { Canvas } from "./Canvas";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Chat } from "./Chat";
import { Film } from "./Film";
import { Mascot } from "../../v/_shared/Mascot";
import { LINES, PHONE, WIDE } from "./world";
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
/** A real piece of Cobble on a Mac (dark in both modes: the app has no light mode yet). */
function Piece({ name, alt, w, h }: { name: string; alt: string; w: number; h: number }) {
  return <img src={`/w3/canvas/ui-${name}.webp`} alt={alt} width={w} height={h} decoding="async" />;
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
  { src: "/w3/day/s/00.jpg", t: "This morning", word: "7:41", d: [506, -400, 190] as Box, m: [-215, 330, 130] as Box },
  { src: "/w3/left/reel.jpg", t: "The big one", word: "I left school", d: [500, -150, 214] as Box, m: [-60, 370, 160] as Box },
  { src: "/w3/day/s/29.jpg", t: "A sketch", word: "shot 2", d: [510, 200, 200] as Box, m: [125, 330, 130] as Box },
];
/** Names on the map at the end: one word for each stop on the way. */
const NAMES: [string, number, number][] = [
  ["You", -700, -690],
  ["Story", 860, -560],
  ["Script", 2200, -560],
  ["Clips", 2320, 540],
  ["Cut", 820, 1980],
  ["Check", -490, 1980],
  ["Reel", -1740, 1980],
];
const [B, M] = [WIDE.board, PHONE.board];

export default function V4Page() {
  return (
    <div className="v-root n4" id="top">
      <Bar>
        <Download label="Get Cobble" showQr={false} />
      </Bar>
      <main>
        <Canvas>
          <div className="n4-hero">
            <h1>What happened this week? Make it a reel.</h1>
            <p className="n4-lede">Cobble is the video editor that plans it with you, then cuts your own clips to the plan.</p>
            <Chat />
            <div className="n4-hero-cta" data-main-cta="">
              <Download id="hero-dl" />
              <p>The iPhone editor is out today.</p>
            </div>
          </div>
          {SOURCES.map((s) => (
            <At key={s.t} d={s.d} m={s.m} className={`n4-src${s.d[0] < 0 ? " n4-src-l" : ""}`} data-src={s.word}>
              <img src={s.src} alt="" width={480} height={360} />
              <p>{s.t}</p>
            </At>
          ))}

          <At d={[872, -330, 900]} m={[-167, 712, 334]}>
            <Head h="It finds the story" p="Three ways into what you told it. Pick one, mix two, or say no." />
          </At>
          <At d={[870, -150, 1180]} m={[-167, 920, 334]} at={0.16} className="n4-piece n4-wide">
            <Piece name="angles" alt="Three angles in Cobble: Everyone thinks I'm wrong; 23 users, then I shut it down; Day one of going all in" w={1448} h={416} />
          </At>
          <At d={[0, 0, 0]} m={[-150, 838, 300]} at={0.16} className="n4-piece n4-small">
            <Piece name="angle1" alt="Angle 1: Everyone thinks I'm wrong. Let's find out." w={472} h={262} />
            <Piece name="angle2" alt="Angle 2: 23 users, then I shut it down" w={472} h={262} />
            <Piece name="angle3" alt="Angle 3: Day one of going all in" w={472} h={262} />
          </At>

          <At d={[2210, -250, 480]} m={[-167, 1570, 334]}>
            <Head h="It writes it in your words" p="Seven lines, and a shot for every line." />
          </At>
          <At d={[2762, -372, 700]} m={[-167, 1706, 334]} at={0.285} className="n4-piece" data-video="" data-until="0.43">
            <Film name="script" w={1036} h={1200} alt="Cobble writing the script: seven lines, each with a shot under it" />
          </At>

          <At d={[2270, 762, 640]} m={[-167, 2270, 334]}>
            <h2>Every line gets its clip</h2>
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

          <At d={[830, 2560, 480]} m={[-167, 4592, 334]}>
            <Head h="Then it cuts" p="Best clips, pauses out, in the order you planned." />
          </At>
          <At d={[1390, 2520, 700]} m={[-167, 4720, 334]} at={0.67} className="n4-piece n4-making">
            <picture>
              <source media="(max-width: 999px)" srcSet="/w3/canvas/ui-making-s.webp" width={700} height={430} />
              <img src="/w3/canvas/ui-making.webp" alt="Cobble making the cut: matched clips to your 7 lines, kept the best clip for each line, cut the pauses, built the layouts, captions in your style" width={1150} height={640} decoding="async" />
            </picture>
          </At>

          <At d={[-470, 2440, 500]} m={[-167, 5130, 334]}>
            <Head h="It checks its own work" p="Line 4 was meant to be b‑roll. Cobble noticed. One press, and all seven lines match." />
          </At>
          <At d={[104, 2226, 520]} m={[-167, 5312, 334]} at={0.79} className="n4-piece n4-crop" data-video="" data-until="0.9">
            <Film name="check" w={780} h={1154} alt="Cobble's check: six of seven lines match. Line 4 is fixed, and all seven match." />
          </At>

          <At d={[-1790, 2470, 480]} m={[-167, 5830, 334]}>
            <Head h="You post it" p="Peter’s clips, cut by Cobble. Then you start on the next one." />
          </At>
          <At d={[-1240, 2296, 400]} m={[-125, 5966, 250]} at={0.885} className="n4-reel n4-piece" data-video="" data-until="1.1">
            <Mascot mood="wow" size={84} className="n4-m" />
            <Film name="reel" w={608} h={1080} alt="The finished reel Cobble cut from Peter's clips" />
          </At>

          <div className="n4-names" aria-hidden="true">
            {NAMES.map(([n, x, y]) => (
              <b key={n} style={{ left: x, top: y }}>
                {n}
              </b>
            ))}
            <strong>One reel, start to post.</strong>
          </div>
        </Canvas>
        <section className="n4-end" aria-labelledby="end-h">
          <h2 id="end-h">So, what happened this week?</h2>
          <p>Cobble runs on your computer with your own Claude. The iPhone editor is out today.</p>
          <p className="n4-small-print">Everything here is the real app and Peter’s real footage. Claude’s lines were written for the recording.</p>
          <div data-main-cta="">
            <Download id="end-dl" />
          </div>
        </section>
      </main>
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
