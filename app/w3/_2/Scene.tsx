"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DAY } from "@/content/w3";
import { useIdle, useReducedMotion, useScrub, useTheme, useWebGL } from "../_shared/hooks";
import type { Film, Theme } from "./film";
import { AT, BACK, OFF, PLAN, passes, shotOf, timeAt, toFilm, toScroll } from "./plan";

function tokens(): Theme {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const bg = v("--bg");
  const light = parseInt(bg.slice(1, 3), 16) > 128;
  return { bg, text: v("--text"), muted: light ? v("--text") : v("--text-muted"), accent: light ? v("--dither-dot") : v("--accent"), light };
}

/** The frame in the real app's viewer, and Peter's face for the last dot. */
const IN_APP = 8.64;
const FACE = 5.45;

export type Cue = { id: string; from: number; to: number; text: ReactNode; note?: string; plays?: boolean; /** Which device this step happens on. */ where?: string; /** The app's own button, pressed at AT.press. */ press?: string };

/** at: where its button goes. from: when it lights up. */
export type Stage = { label: string; at: number; from: number };

export function Scene({ title, cues, stages, still }: { title: ReactNode; cues: Cue[]; stages: Stage[]; still: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const film = useRef<Film | null>(null);
  const p = useRef(0);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<"playing" | "paused" | "ended">("paused");
  const target = useRef(0);
  const held = useRef(false);
  const began = useRef(false);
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
    const again = () => {
      setTimeout(() => film.current?.render(p.current), 40);
      // It may have moved on while this frame was being found.
      if (v.paused && Math.abs(v.currentTime - target.current) > 0.05) v.currentTime = target.current;
    };
    v.addEventListener("seeked", again);
    return () => {
      dead = true;
      window.removeEventListener("resize", size);
      v.removeEventListener("seeked", again);
      film.current?.dispose();
      film.current = null;
      setReady(false);
    };
  }, [live, idle]);

  useEffect(() => film.current?.theme(tokens()), [theme]);

  // The reel plays, clean, only while it fills the screen.
  const raf = useRef(0);
  // While the reel plays, the scene is drawn on every frame.
  const tick = useRef(() => {});
  useEffect(() => {
    tick.current = () => {
      raf.current = 0;
      if (!began.current) return;
      film.current?.render(p.current);
      if (!video.current?.paused) raf.current = requestAnimationFrame(tick.current);
    };
    return () => cancelAnimationFrame(raf.current);
  }, []);
  const onScrub = useCallback((scroll: number) => {
    const at = toFilm(scroll);
    p.current = at;
    film.current?.render(at);
    root.current?.style.setProperty("--p", at.toFixed(4));
    root.current?.querySelectorAll<HTMLElement>("[data-from]").forEach((el) => {
      const on = at >= Number(el.dataset.from) && at < Number(el.dataset.to);
      if (on) el.dataset.on = "";
      else delete el.dataset.on;
    });
    if (root.current) root.current.dataset.beat = at >= AT.end - 0.002 && at < AT.reel ? "app" : at >= AT.fix && at < AT.go ? "fix" : "";
    // The line whose clip is playing.
    const now = at > AT.ride && at < AT.end ? (at > AT.fix - 0.012 && at < AT.go ? OFF : shotOf(timeAt(at))) : -1;
    root.current?.querySelectorAll<HTMLElement>(".n2-plan li").forEach((el) => {
      if (Number(el.dataset.shot) === now) el.dataset.now = "";
      else delete el.dataset.now;
    });
    const v = video.current;
    if (!v) return;
    if (at > 0.38 && v.preload === "none") v.preload = "auto";
    const seek = (t: number) => {
      target.current = t;
      if (v.readyState && !v.seeking && Math.abs(v.currentTime - t) > 0.05) v.currentTime = t;
    };
    const showing = at > AT.reel - 0.005 && at < AT.again;
    if (showing) {
      // From the top, every time it is reached.
      if (!began.current) {
        began.current = true;
        held.current = false;
        target.current = v.currentTime = 0;
      }
      if (v.paused && !v.ended && !held.current) v.play().catch(() => {});
    } else {
      began.current = false;
      if (!v.paused) v.pause();
      seek(at >= AT.again ? FACE : at < AT.end ? timeAt(at) : IN_APP);
    }
    if (showing && !raf.current) raf.current = requestAnimationFrame(tick.current);
  }, []);
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.ended) v.currentTime = 0;
    held.current = !v.paused;
    if (v.paused) v.play().then(() => (raf.current ||= requestAnimationFrame(tick.current))).catch(() => {});
    else v.pause();
  };
  const go = (at: number) => {
    const el = root.current;
    if (el) window.scrollTo({ top: el.offsetTop + toScroll(at) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };
  useScrub(root, onScrub);

  return (
    <div className="n2-film" ref={root} data-ready={ready || undefined} data-still={webgl === false || reduced || undefined}>
      <div className="n2-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <video ref={video} src={DAY.src} onPlay={() => setState("playing")} onPause={(e) => setState(e.currentTarget.ended ? "ended" : "paused")} onEnded={() => setState("ended")} muted playsInline preload="none" width={960} height={720} aria-hidden="true" tabIndex={-1} />
        <div className="n2-title" data-from="-1" data-to="0.05" data-on="">
          {title}
        </div>
        <ol className="n2-cues">
          {cues.map((c) => (
            <li key={c.id} data-plays={c.plays || undefined} data-from={c.from} data-to={c.to}>
              <p>
                <span>{c.text}</span>
              </p>
              {c.where && <em>{c.where}</em>}
              {c.note && <small>{c.note}</small>}
              {c.press && (
                <button type="button" className="n2-press" data-from={AT.press} data-to="2" onClick={() => go(AT.fixed)}>
                  {c.press}
                </button>
              )}
              {c.plays && (
                <button type="button" onClick={toggle}>
                  {state === "playing" ? "Pause" : state === "ended" ? "Play it again" : "Play"}
                </button>
              )}
            </li>
          ))}
        </ol>
        {/* The plan stays on screen while the cut is made and checked against it. */}
        <ol className="n2-plan" data-from={BACK[1] - 0.008} data-to={AT.grow} aria-label="The plan">
          {PLAN.map((l) => (
            <li key={l.shot} data-shot={l.shot} data-from={passes(l.shot)} data-to="2" data-off={l.shot === OFF || undefined}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M4.8 8.3l2.2 2.2 4.2-4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {l.t}
            </li>
          ))}
        </ol>
        <nav className="n2-rail" data-from="0.06" data-to="2" aria-label="Stages">
          {stages.map((g, i) => (
            <button
              key={g.label}
              type="button"
              data-from={g.from}
              data-to={stages[i + 1]?.from ?? 2}
              onClick={() => go(g.at)}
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
