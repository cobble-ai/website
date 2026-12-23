/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { Download } from "../../v/_shared/Download";
import { Canvas } from "./Canvas";
import { Chat } from "./Chat";
import { LINES } from "./world";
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
/** A real piece of Cobble Desktop, in both modes. */
function Piece({ name, alt, w, h }: { name: string; alt: string; w: number; h: number }) {
  return (
    <>
      <img className="n4-dark" src={`/w3/app/${name}-dark.webp`} alt={alt} width={w} height={h} decoding="async" />
      <img className="n4-light" src={`/w3/app/${name}-light.webp`} alt="" width={w} height={h} decoding="async" loading="lazy" />
    </>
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
  { src: "/w3/canvas/p-day1.jpg", t: "Your last reels", word: "day 1", d: [-690, -400, 230] as Box, m: [-290, -560, 150] as Box },
  { src: "/w3/day/s/12.jpg", t: "The notebook", word: "locked in", d: [-800, -60, 230] as Box, m: [-60, -600, 160] as Box },
  { src: "/w3/canvas/p-demo.jpg", t: "What you filmed", word: "22 clips", d: [-640, 230, 200] as Box, m: [150, -540, 130] as Box },
  { src: "/w3/day/s/00.jpg", t: "This morning", word: "7:41", d: [490, -410, 200] as Box, m: [-290, 330, 140] as Box },
  { src: "/w3/left/reel.jpg", t: "The big one", word: "I left school", d: [540, -90, 300] as Box, m: [-90, 380, 180] as Box },
  { src: "/w3/day/s/29.jpg", t: "A sketch", word: "shot 2", d: [470, 240, 220] as Box, m: [150, 330, 140] as Box },
];

export default function V4Page() {
  return (
    <div className="v-root n4" id="top">
      <main>
        <Canvas>
          <div className="n4-hero">
            <h1>What happened this week? Make it a reel.</h1>
            <Chat />
            <div className="n4-hero-cta">
              <Download id="hero-dl" />
            </div>
          </div>
          {SOURCES.map((s) => (
            <At key={s.t} d={s.d} m={s.m} className="n4-src" data-src={s.word}>
              <img src={s.src} alt="" width={480} height={360} />
              <p>{s.t}</p>
            </At>
          ))}

          <At d={[1110, -330, 720]} m={[-167, 730, 334]}>
            <Head h="It finds the story." p="Three ways into what you told it. Pick one, mix two, or say no." />
          </At>
          <At d={[1110, -60, 1140]} m={[-167, 930, 334]} at={0.17} className="n4-piece">
            <Piece name="angles" alt="Cobble's three angles: Everyone thinks I'm wrong, 23 users then I shut it down, Day one of going all in" w={1448} h={416} />
          </At>

          <At d={[2680, -330, 520]} m={[-167, 1570, 334]}>
            <Head h="It writes it in your words." p="Seven lines, about 24 seconds, and a shot for every line." />
          </At>
          <At d={[3300, -360, 560]} m={[-167, 1740, 334]} at={0.3} className="n4-piece">
            <Piece name="shots" alt="The shot list in Cobble: each line of the script with its shot" w={1262} h={1464} />
          </At>

          {LINES.map((l, i) => (
            <At key={l.n} d={[2660, 760 + i * 140, 820]} m={[-167, 2452 + i * 80, 200]} className="n4-line" data-line={String(i)}>
              <span>{l.n}</span>
              <p>{l.t}</p>
            </At>
          ))}
          {LINES.map((l, i) => (
            <div key={l.n} className="n4-tile" data-tile={i}>
              <img src={`/w3/canvas/l${i}.jpg`} alt={`The clip for: ${l.t}`} width={640} height={360} />
            </div>
          ))}
          <At d={[2660, 610, 900]} m={[-167, 2350, 334]}>
            <h2>Every line gets its clip.</h2>
          </At>

          <At d={[1070, 860, 900]} m={[-167, 3230, 334]}>
            <Head h="Then it cuts." p="Best clips, pauses out, in the order you planned." />
          </At>
          <At d={[1070, 1330, 1260]} m={[-167, 3560, 334]} at={0.67} className="n4-piece">
            <Piece name="timeline" alt="The finished cut in Cobble's timeline, with the plan above it" w={2152} h={510} />
          </At>

          <At d={[-330, 860, 560]} m={[-167, 4050, 334]}>
            <Head h="It checks its own work." p="Line by line against your plan. When something’s off, you decide." />
          </At>
          <At d={[300, 830, 400]} m={[-140, 4240, 280]} at={0.77} className="n4-piece">
            <Piece name="check" alt="Cobble's check: 6 of 7 lines match, one needs a look" w={880} h={1712} />
          </At>

          <At d={[-1900, 830, 560]} m={[-167, 4890, 334]}>
            <Head h="Post it." p="Then come back next week. A dot for every week you did." />
          </At>
        </Canvas>
      </main>
    </div>
  );
}
