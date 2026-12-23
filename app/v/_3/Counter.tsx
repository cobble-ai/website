"use client";

import { useEffect, useRef } from "react";
import { DOWNLOADS } from "../_shared/facts";

// Dot-matrix counter (WEB16): the real download number, drawn in dither dots
// on a canvas, counts up from 0 once when it scrolls into view, then stays.
// The number is also real text for screen readers (X16).
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

export function Counter() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const digits = String(DOWNLOADS.count).length;
    const draw = (n: number) => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      // Whole device pixels per cell so the dots don't shimmer (X14).
      const cell = Math.max(3, Math.floor((r.width * dpr) / (digits * 6 - 1)));
      c.width = cell * (digits * 6 - 1);
      c.height = cell * 7;
      const g = c.getContext("2d")!;
      const col = getComputedStyle(document.documentElement).getPropertyValue("--dither-dot").trim();
      const off = getComputedStyle(document.documentElement).getPropertyValue("--surface-2").trim();
      g.clearRect(0, 0, c.width, c.height);
      const s = String(n).padStart(digits, " ");
      for (let d = 0; d < digits; d++) {
        const glyph = FONT[s[d]] ?? null;
        for (let y = 0; y < 7; y++)
          for (let x = 0; x < 5; x++) {
            const on = glyph ? glyph[y][x] === "1" : false;
            g.fillStyle = on ? col : off;
            g.beginPath();
            g.arc((d * 6 + x) * cell + cell / 2, y * cell + cell / 2, cell * (on ? 0.36 : 0.18), 0, Math.PI * 2);
            g.fill();
          }
      }
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    draw(reduce ? DOWNLOADS.count : 0);
    if (reduce) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1200;
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 4); // ease-snap-like settle
          draw(Math.round(eased * DOWNLOADS.count));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(c);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="ct">
      <canvas ref={canvas} className="ct-canvas" aria-hidden="true" />
      <p className="v-sr">{DOWNLOADS.count}</p>
    </div>
  );
}
