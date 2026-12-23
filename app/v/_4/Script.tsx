"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLAN, tc, type PlanLine } from "@/content/reel-plan";
import { useReducedMotion } from "../_shared/hooks";

// Variant 4 · wildcard. The page is the reel's plan in giant type. When a line
// scrolls into view, its clip builds up beside it out of characters sampled
// from that clip's own first frame, coarse to fine, swept left to right
// (P6). Then the characters leave and the real clip plays once (X4: nothing
// is ever drawn over footage). The cut strip at the bottom fills as it goes.

const RAMP = " .:-=+*#%@";
// Cell heights in CSS px, coarse to fine. Each level sweeps left to right.
// Line 1 gets the full build; later lines are quicker and skip the coarse
// pass, so the sixth build doesn't repeat the first.
const FULL = { cells: [26, 15, 9], sweep: [460, 240, 220] };
const QUICK = { cells: [15, 9], sweep: [300, 220] };
const PHONE = "(max-width: 600px)";
const HOLD = 220;
const FADE = 160;

type Phase = "wait" | "build" | "clip";

function drawLevel(img: HTMLImageElement, w: number, h: number, cell: number, dpr: number, color: string) {
  const cw = cell * 0.62;
  const cols = Math.max(4, Math.floor(w / cw));
  const rows = Math.max(4, Math.floor(h / cell));
  const s = document.createElement("canvas");
  s.width = cols;
  s.height = rows;
  const sx = s.getContext("2d", { willReadFrequently: true })!;
  sx.drawImage(img, 0, 0, cols, rows);
  const px = sx.getImageData(0, 0, cols, rows).data;
  const out = document.createElement("canvas");
  out.width = Math.round(w * dpr);
  out.height = Math.round(h * dpr);
  const o = out.getContext("2d")!;
  o.scale(dpr, dpr);
  o.font = `500 ${cell}px "Geist Mono", ui-monospace, monospace`;
  o.textBaseline = "top";
  o.fillStyle = color;
  const ox = (w - cols * cw) / 2;
  const oy = (h - rows * cell) / 2;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const l = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      // Soft half of the ramp for most of the frame; dense only at the brightest (X8).
      const k = Math.min(RAMP.length - 1, Math.floor(Math.pow(l, 1.5) * RAMP.length));
      if (k === 0) continue;
      o.globalAlpha = 0.35 + 0.65 * l;
      o.fillText(RAMP[k], ox + x * cw, oy + y * cell);
    }
  }
  return out;
}

function Line({ line, onDone }: { line: PlanLine; onDone: (n: number) => void }) {
  const reduced = useReducedMotion();
  const sec = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("wait");
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);

  const toClip = useCallback(
    (play: boolean) => {
      setPhase("clip");
      onDone(line.n);
      const v = video.current;
      if (v && play) {
        v.muted = true;
        v.play().catch(() => {});
      }
    },
    [line.n, onDone],
  );

  const build = useCallback(() => {
    const f = frame.current;
    const c = canvas.current;
    const v = video.current;
    if (!f || !c) return toClip(true);
    if (v) {
      v.preload = "auto";
      v.load();
    }
    const img = new Image();
    img.decoding = "async";
    img.src = line.poster;
    img.onerror = () => toClip(true);
    img.onload = () => {
      const r = f.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const ctx = c.getContext("2d");
      if (!ctx) return toClip(true);
      const color = getComputedStyle(f).getPropertyValue("--dither-dot").trim();
      // The first build on the page gets the full three passes.
      const { cells, sweep } = line.n === 1 || window.matchMedia(PHONE).matches ? FULL : QUICK;
      const levels = cells.map((cell) => drawLevel(img, w, h, cell, dpr, color));
      setPhase("build");
      const t0 = performance.now();
      const ends = sweep.reduce<number[]>((a, d) => [...a, (a.at(-1) ?? 0) + d], []);
      const tick = (now: number) => {
        const t = now - t0;
        let li = ends.findIndex((e) => t < e);
        if (li === -1) li = levels.length;
        ctx.clearRect(0, 0, c.width, c.height);
        if (li > 0) ctx.drawImage(levels[li - 1], 0, 0);
        if (li < levels.length) {
          const from = li === 0 ? 0 : ends[li - 1];
          const p = (t - from) / sweep[li];
          const e = 1 - Math.pow(1 - p, 3);
          const x = Math.round(c.width * e);
          if (li > 0) ctx.clearRect(0, 0, x, c.height);
          ctx.drawImage(levels[li], 0, 0, x, c.height, 0, 0, x, c.height);
          requestAnimationFrame(tick);
          return;
        }
        // Built: hold, let the characters go, then the real clip.
        window.setTimeout(() => {
          c.style.opacity = "0";
          window.setTimeout(() => toClip(true), FADE);
        }, HOLD);
      };
      requestAnimationFrame(tick);
    };
  }, [line.n, line.poster, toClip]);

  useEffect(() => {
    const el = sec.current;
    if (!el || started.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started.current) return;
        started.current = true;
        io.disconnect();
        // Only lines 1 and 2 build from characters (one texture moment each);
        // later lines just cut in, so the build stays special.
        if (reduced) toClip(false);
        else if (line.n > 2) toClip(true);
        // Phones: line 1's clip is on the first screen from the start (it is the
        // page's largest paint), so line 2 is the first build there.
        else if (line.n === 1 && window.matchMedia(PHONE).matches) toClip(true);
        else build();
      },
      // Line 1 starts in the first screen, so it builds on load.
      { threshold: line.n === 1 ? 0.2 : 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [build, reduced, toClip, line.n]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    v.addEventListener("ended", off);
    return () => {
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
      v.removeEventListener("ended", off);
    };
  }, []);

  return (
    <section ref={sec} className="v4-line" data-phase={phase} aria-labelledby={`l${line.n}`}>
      <div className="v4-words">
        <h3 id={`l${line.n}`} className="v4-text">
          <span className="v4-beat">{line.beat}.</span> {line.line}
        </h3>
        <p className="v4-said">
          <span className="v4-at">
            <span className="v-sr">Plan line {line.n}, </span>
            {tc(line.start)}–{tc(line.end)}
          </span>{" "}
          Said: “{line.said}”
        </p>
      </div>
      <figure className="v4-clip">
        <div ref={frame} className="v4-frame">
          <video
            ref={video}
            className="v4-video"
            src={line.clip}
            poster={line.poster}
            muted
            playsInline
            preload="none"
            width={540}
            height={960}
            aria-label={`Line ${line.n}'s clip from our reel`}
          />
          <canvas ref={canvas} className="v4-chars" aria-hidden="true" />
        </div>
        <figcaption className="v4-cap">
          <span>Line {line.n}’s clip, cut from our reel</span>
          {phase === "clip" && !playing ? (
            <button
              type="button"
              className="v4-again"
              onClick={() => {
                const v = video.current;
                if (!v) return;
                if (v.ended) v.currentTime = 0;
                v.play().catch(() => {});
              }}
            >
              Play
            </button>
          ) : null}
        </figcaption>
      </figure>
    </section>
  );
}

export function Script() {
  const [done, setDone] = useState<number[]>([]);
  const onDone = useCallback((n: number) => setDone((d) => (d.includes(n) ? d : [...d, n])), []);
  return (
    <div className="v4-script">
      {PLAN.map((l) => (
        <Line key={l.n} line={l} onDone={onDone} />
      ))}
      <div className="v4-bar" role="group" aria-label="The cut so far" data-on={done.length > 0}>
        <p className="v4-bar-label" aria-live="polite">
          The cut <span className="v4-bar-n">{done.length} of 6</span>
        </p>
        <ol className="v4-slots">
          {PLAN.map((l) => (
            <li key={l.n} className="v4-slot" data-on={done.includes(l.n)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.thumb} alt="" width={180} height={320} loading="lazy" decoding="async" />
              <span className="v4-slot-at">{tc(l.start)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
