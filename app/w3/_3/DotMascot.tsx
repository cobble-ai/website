"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useTheme } from "../_shared/hooks";

// The mascot, drawn as dots. It turns to look at the cursor, and only moves
// while the cursor does.
export function DotMascot() {
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const theme = useTheme();
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext("2d")!;
    const im = new Image();
    im.src = `/v/mascot/happy${theme === "light" ? "-light" : ""}.svg`;
    let pts: { x: number; y: number; r: number; c: string }[] = [];
    let raf = 0;
    const want = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let W = 0;
    let H = 0;
    const setup = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      const n = W < 260 ? 44 : 60;
      const m = Math.round((n * H) / W);
      const s = document.createElement("canvas");
      s.width = n * 4;
      s.height = m * 4;
      const q = s.getContext("2d", { willReadFrequently: true })!;
      q.drawImage(im, 0, 0, s.width, s.height);
      const d = q.getImageData(0, 0, s.width, s.height).data;
      pts = [];
      const step = W / n;
      for (let y = 0; y < m; y++)
        for (let x = 0; x < n; x++) {
          const t = [0, 0, 0, 0];
          for (let j = 0; j < 4; j++)
            for (let i = 0; i < 4; i++) {
              const o = ((y * 4 + j) * s.width + x * 4 + i) * 4;
              const al = d[o + 3] / 255;
              t[0] += d[o] * al;
              t[1] += d[o + 1] * al;
              t[2] += d[o + 2] * al;
              t[3] += al;
            }
          if (t[3] < 3) continue;
          pts.push({ x: (x + 0.5) * step, y: (y + 0.5) * step, r: step * 0.46 * Math.sqrt(t[3] / 16), c: `rgb(${t[0] / t[3]} ${t[1] / t[3]} ${t[2] / t[3]})` });
        }
      draw();
    };
    const draw = () => {
      g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
      g.clearRect(0, 0, W, H);
      for (const p of pts) {
        const u = p.x / W - 0.5;
        const v = p.y / H - 0.5;
        const bulge = Math.max(0, 1 - (u * u + v * v) * 3.6); // the middle turns most, like a ball
        g.fillStyle = p.c;
        g.beginPath();
        g.arc(p.x + now.x * bulge * W * 0.13, p.y + now.y * bulge * H * 0.11, p.r, 0, 7);
        g.fill();
      }
    };
    const tick = () => {
      raf = 0;
      now.x += (want.x - now.x) * 0.16;
      now.y += (want.y - now.y) * 0.16;
      draw();
      if (Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > 0.004) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      if (b.bottom < 0 || b.top > window.innerHeight) return;
      want.x = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (window.innerWidth * 0.4)));
      want.y = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / (window.innerHeight * 0.5)));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    im.onload = setup;
    window.addEventListener("resize", setup);
    if (!reduced) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      im.onload = null;
      window.removeEventListener("resize", setup);
      window.removeEventListener("pointermove", move);
    };
  }, [reduced, theme]);
  return <canvas ref={cv} className="n3-dots" aria-hidden="true" />;
}
