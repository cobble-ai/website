/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { Download } from "../../v/_shared/Download";
import { Canvas } from "./Canvas";
import { POST_WEEKS } from "@/content/w3";
import { ThemeToggle } from "../../v/_shared/ThemeToggle";
import { FOOTER_LINKS } from "../_shared/facts";
import { Bar } from "./Bar";
import { Chat } from "./Chat";
import { Film } from "./Film";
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
      <img className="n4-dark" src={`/w3/canvas/ui-${name}-dark.webp`} alt={alt} width={w} height={h} decoding="async" />
      <img className="n4-light" src={`/w3/canvas/ui-${name}-light.webp`} alt="" width={w} height={h} decoding="async" loading="lazy" />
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
  { src: "/w3/canvas/p-day1.jpg", t: "Your last reels", word: "day 1", d: [-704, -330, 210] as Box, m: [-215, -560, 150] as Box },
  { src: "/w3/day/s/12.jpg", t: "The notebook", word: "locked in", d: [-712, -30, 200] as Box, m: [-60, -600, 150] as Box },
  { src: "/w3/canvas/p-demo.jpg", t: "What you filmed", word: "22 clips", d: [-690, 236, 170] as Box, m: [125, -550, 130] as Box },
  { src: "/w3/day/s/00.jpg", t: "This morning", word: "7:41", d: [506, -400, 190] as Box, m: [-215, 330, 130] as Box },
  { src: "/w3/left/reel.jpg", t: "The big one", word: "I left school", d: [500, -130, 214] as Box, m: [-60, 370, 160] as Box },
  { src: "/w3/day/s/29.jpg", t: "A sketch", word: "shot 2", d: [510, 180, 200] as Box, m: [125, 330, 130] as Box },
];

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
            </div>
          </div>
          {SOURCES.map((s) => (
            <At key={s.t} d={s.d} m={s.m} className={`n4-src${s.d[0] < 0 ? " n4-src-l" : ""}`} data-src={s.word}>
              <img src={s.src} alt="" width={480} height={360} />
              <p>{s.t}</p>
            </At>
          ))}

          <At d={[1110, -300, 720]} m={[-167, 740, 334]}>
            <Head h="It finds the story" p="Three ways into what you told it. Pick one, mix two, or say no." />
          </At>
          <At d={[1110, -90, 1180]} m={[-167, 920, 334]} at={0.17} className="n4-piece n4-wide">
            <Piece name="angles" alt="Three angles in Cobble: Everyone thinks I'm wrong; 23 users, then I shut it down; Day one of going all in" w={1448} h={416} />
          </At>
          <At d={[0, 0, 0]} m={[-140, 880, 280]} at={0.17} className="n4-piece n4-small">
            <Piece name="angle1" alt="Angle 1: Everyone thinks I'm wrong. Let's find out." w={472} h={262} />
            <Piece name="angle2" alt="Angle 2: 23 users, then I shut it down" w={472} h={262} />
            <Piece name="angle3" alt="Angle 3: Day one of going all in" w={472} h={262} />
          </At>

          <At d={[2690, -330, 440]} m={[-167, 1540, 334]}>
            <Head h="It writes it in your words" p="Seven lines, about 24 seconds, and a shot for every line." />
          </At>
          <At d={[3220, -370, 640]} m={[-167, 1720, 334]} at={0.31} className="n4-piece" data-video="" data-until="0.44">
            <Film name="script" w={1036} h={1200} alt="Cobble writing the script: seven lines, each with a shot under it" />
          </At>

          <At d={[2670, 660, 900]} m={[-167, 2350, 334]}>
            <h2>Every line gets its clip</h2>
          </At>
          <div className="n4-board">
            {LINES.map((l, i) => (
              <At key={l.n} d={[2670, 790 + i * 182, 860]} m={[-167, 2452 + i * 80, 200]} className="n4-line" data-line={String(i)} data-order={String(i)}>
                <span>{l.n}</span>
                <p>{l.t}</p>
              </At>
            ))}
            {LINES.map((l, i) => (
              <div key={l.n} className="n4-tile" data-tile={i}>
                <img src={`/w3/canvas/l${i}.jpg`} alt={`The clip for: ${l.t}`} width={640} height={360} />
              </div>
            ))}
          </div>

          <At d={[1070, 860, 900]} m={[-167, 3230, 334]}>
            <Head h="Then it cuts" p="Best clips, pauses out, in the order you planned." />
          </At>
          <At d={[1070, 1330, 1260]} m={[-167, 3560, 334]} at={0.67} className="n4-piece n4-tl">
            <Piece name="timeline" alt="The finished cut in Cobble's timeline, with the plan above it" w={2152} h={510} />
          </At>

          <At d={[-330, 870, 520]} m={[-167, 4040, 334]}>
            <Head h="It checks its own work" p="Line 4 was meant to be b-roll. Cobble noticed. One press, and all seven lines match." />
          </At>
          <At d={[270, 860, 500]} m={[-140, 4210, 280]} at={0.77} className="n4-piece" data-video="" data-until="0.88">
            <Film name="check" w={780} h={1154} alt="Cobble's check: six of seven lines match. Line 4 is fixed, and all seven match." />
          </At>

          <At d={[-1990, 870, 440]} m={[-167, 4880, 334]}>
            <Head h="You post it" p="Then you do it again. One dot for every week Peter posted, out of his last 26." />
            <div className="n4-weeks" role="img" aria-label={`${POST_WEEKS.filter((w) => w[1]).length} of the last 26 weeks`}>
              {POST_WEEKS.map(([d, n], i) => (
                <i key={d} data-on={n > 0 || undefined} data-last={i === POST_WEEKS.length - 1 || undefined} />
              ))}
            </div>
          </At>
          <At d={[-1500, 850, 960]} m={[-167, 5110, 334]} at={0.86} className="n4-piece n4-done" data-video="" data-until="0.99">
            <Film name="done" w={1440} h={1040} alt="The finished reel playing in Cobble, and I posted it, ticked" />
          </At>
        </Canvas>
        <section className="n4-end" aria-labelledby="end-h">
          <h2 id="end-h">So, what happened this week?</h2>
          <p>Cobble runs on your computer with your own Claude. The iPhone editor is out today.</p>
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
