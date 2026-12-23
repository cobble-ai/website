"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useTheme } from "../_shared/hooks";

const RAMP = ".:-=+*";
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** The footer's wordmark, nearly as wide as the page. Your scroll makes it, from left to right:
 *  characters, then dots, then the word. Its feet stay dots. */
export function Mark() {
  const cv = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const reduced = useReducedMotion();
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let cells: { x: number; y: number; at: number; low: number; rnd: number; mid: boolean }[] = [];
    let size = 0;
    let cell = 9;
    let base = 0;
    let raf = 0;
    let last = -1;
    const css = getComputedStyle(c);
    const [dot, accent, text] = ["--dither-dot", "--accent-text", "--text"].map((n) => css.getPropertyValue(n).trim());
    const font = (px: number) => `900 ${px}px ${css.fontFamily}`;
    const word = (g: CanvasRenderingContext2D, w: number) => {
      g.font = font(size);
      g.letterSpacing = `${-0.03 * size}px`;
      g.textAlign = "center";
      g.fillText("cobble", w / 2 - 0.015 * size, base);
    };
    const lay = () => {
      const w = c.clientWidth;
      const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      g.font = font(100);
      g.letterSpacing = "-3px";
      size = ((w * 0.92) / g.measureText("cobble").width) * 100;
      const h = Math.ceil(size * 0.82);
      c.style.height = `${h}px`;
      base = h - size * 0.045;
      const s = Math.min(2, window.devicePixelRatio || 1);
      [c.width, c.height] = [Math.round(w * s), Math.round(h * s)];
      cell = w < 700 ? 5 : w < 1100 ? 7 : 9;
      [g.canvas.width, g.canvas.height] = [w, h];
      word(g, w);
      const d = g.getImageData(0, 0, w, h).data;
      cells = [];
      const top = size * 0.05;
      for (let y = cell / 2; y < h; y += cell)
        for (let x = cell / 2; x < w; x += cell) {
          const on = (dx: number, dy: number) => d[(Math.min(h - 1, Math.floor(y + dy)) * w + Math.min(w - 1, Math.floor(x + dx))) * 4 + 3] > 40;
          const e = cell / 2 - 0.5;
          const mid = on(0, 0);
          // Cells the edge of a letter runs through are only used once it is solid, so its outline is smooth.
          if (!mid && !on(-e, -e) && !on(e, -e) && !on(-e, e) && !on(e, e) && !on(0, -e) && !on(0, e) && !on(-e, 0) && !on(e, 0)) continue;
          const f = Math.sin(Math.round(x / cell) * 127.1 + Math.round(y / cell) * 311.7) * 43758.5453;
          const rnd = f - Math.floor(f);
          cells.push({ x, y, rnd, mid, at: x / w, low: clamp((y - top) / (h - top)) });
        }
      last = -1;
      draw();
    };
    const draw = () => {
      raf = 0;
      const [w, h] = [c.clientWidth, c.clientHeight];
      const top = c.getBoundingClientRect().top;
      // From the moment its top edge comes in until the page can't go further.
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const been = window.innerHeight - top;
      const q = reduced ? 1 : clamp(been / Math.max(1, been + left));
      if (q === last) return;
      last = q;
      const g = c.getContext("2d")!;
      const s = c.width / w;
      g.setTransform(s, 0, 0, s, 0, 0);
      g.clearRect(0, 0, w, h);
      const solid = new Path2D();
      const round = new Path2D();
      g.fillStyle = accent;
      g.letterSpacing = "0px";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `600 ${cell * 1.3}px ${MONO}`;
      for (const { x, y, at, low, rnd, mid } of cells) {
        const u = clamp((q * 1.5 - at * 0.82 - rnd * 0.24) / 0.42);
        if (u <= 0) continue;
        // The lower it is, the sooner it stops being solid: the word stands on its own dots.
        const foot = clamp((low - 0.56) / 0.44);
        if (u >= 1 && foot < rnd * 0.55 + 0.1) solid.rect(x - cell / 2 - 0.3, y - cell / 2 - 0.3, cell + 0.6, cell + 0.6);
        else if (!mid) continue;
        else if (u > 0.42) {
          const r = cell * 0.48 * (u < 1 ? clamp((u - 0.42) / 0.4) : 1) * (1 - foot * 0.62);
          round.moveTo(x + r, y);
          round.arc(x, y, r, 0, 7);
        } else g.fillText(RAMP[Math.floor(clamp(u / 0.42 - 0.01) * RAMP.length)], x, y);
      }
      g.fillStyle = dot;
      g.fill(round);
      g.save();
      g.clip(solid);
      g.fillStyle = text;
      g.textBaseline = "alphabetic";
      word(g, w);
      g.restore();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    lay();
    document.fonts.ready.then(lay);
    window.addEventListener("resize", lay);
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", lay);
      window.removeEventListener("scroll", ask);
    };
  }, [theme, reduced]);
  return (
    <div className="b5-mark" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}
