"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DAY } from "@/content/w3";
import { useIdle, useReducedMotion, useScrub, useTheme, useWebGL } from "../_shared/hooks";
import type { Film, Theme } from "./film";

function tokens(): Theme {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const bg = v("--bg");
  const light = parseInt(bg.slice(1, 3), 16) > 128;
  return { bg, text: v("--text"), muted: light ? v("--text") : v("--text-muted"), accent: light ? v("--dither-dot") : v("--accent"), light };
}

export type Cue = { id: string; from: number; to: number; text: ReactNode };

export type Stage = { label: string; at: number };

export function Scene({ title, cues, stages, still }: { title: ReactNode; cues: Cue[]; stages: Stage[]; still: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const film = useRef<Film | null>(null);
  const p = useRef(0);
  const [ready, setReady] = useState(false);
  const idle = useIdle();
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const live = webgl === true && !reduced;

  useEffect(() => {
    const cv = canvas.current;
    const v = video.current;
    if (!live || !idle || !cv || !v) return;
    let dead = false;
    import("./film").then(async ({ makeFilm }) => {
      if (dead) return;
      const f = await makeFilm(cv, v, tokens(), window.innerWidth < 800);
      if (dead) return f.dispose();
      film.current = f;
      f.render(p.current);
      setReady(true);
      (window as unknown as { __film?: Film }).__film = f;
    }).catch(() => {});
    const size = () => film.current?.resize();
    window.addEventListener("resize", size);
    return () => {
      dead = true;
      window.removeEventListener("resize", size);
      film.current?.dispose();
      film.current = null;
      setReady(false);
    };
  }, [live, idle]);

  useEffect(() => film.current?.theme(tokens()), [theme]);

  // The reel plays, clean, only while it fills the screen.
  const raf = useRef(0);
  const onScrub = useCallback((at: number) => {
    p.current = at;
    film.current?.render(at);
    root.current?.style.setProperty("--p", at.toFixed(4));
    root.current?.querySelectorAll<HTMLElement>("[data-from]").forEach((el) => {
      const on = at >= Number(el.dataset.from) && at < Number(el.dataset.to);
      if (on) el.dataset.on = "";
      else delete el.dataset.on;
    });
    const v = video.current;
    if (!v) return;
    const playing = at > 0.76 && at < 0.91;
    if (at > 0.5 && v.preload === "none") v.preload = "auto";
    if (playing && v.paused && !v.ended) v.play().catch(() => {});
    if (!playing && !v.paused) v.pause();
    if (at < 0.7 && v.currentTime > 0) v.currentTime = 0;
    const tick = () => {
      raf.current = 0;
      if (!v.paused) {
        film.current?.render(p.current);
        raf.current = requestAnimationFrame(tick);
      }
    };
    if (playing && !raf.current) raf.current = requestAnimationFrame(tick);
  }, []);
  useScrub(root, onScrub);

  return (
    <div className="n2-film" ref={root} data-ready={ready || undefined} data-still={webgl === false || reduced || undefined}>
      <div className="n2-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <video ref={video} src={DAY.src} muted playsInline preload="none" width={960} height={720} aria-hidden="true" tabIndex={-1} />
        <div className="n2-title" data-from="-1" data-to="0.06" data-on="">
          {title}
        </div>
        <ol className="n2-cues">
          {cues.map((c) => (
            <li key={c.id} data-from={c.from} data-to={c.to}>
              <p>
                <span>{c.text}</span>
              </p>
            </li>
          ))}
        </ol>
        <nav className="n2-rail" aria-label="Stages">
          {stages.map((g, i) => (
            <button
              key={g.label}
              type="button"
              data-from={i ? g.at - 0.03 : -1}
              data-to={stages[i + 1] ? stages[i + 1].at - 0.03 : 2}
              onClick={() => {
                const el = root.current;
                if (el) window.scrollTo({ top: el.offsetTop + g.at * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
              }}
            >
              {g.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="n2-still">{still}</div>
    </div>
  );
}
