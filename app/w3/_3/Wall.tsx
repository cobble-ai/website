"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useScrub, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

const SRC = "/w3/dev/wall.jpg"; // 8 x 6 frames
const ALL = 48;

// One reel as a wall of frames: as many as fill the rows. Scrolling develops them in the order they
// were posted. A frame that's clean stays clean.
export function Wall({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const p = useRef(0);
  const paint = useRef<() => void>(() => {});
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const live = webgl === true && !reduced;
  const still = webgl === false || reduced;

  useEffect(() => {
    const c = cv.current;
    const el = root.current;
    if (!c || !el || webgl === null) return;
    let r: Renderer | null = null;
    let cols = 9;
    let rows = 3;
    let N = 27;
    let k = 6;
    const im = new Image();
    im.src = SRC;
    const board = document.createElement("canvas");
    const lay = () => {
      const w = el.clientWidth;
      if (!im.naturalWidth || !w) return;
      const room = window.innerHeight - 68 - (w < 800 ? 250 : 190);
      rows = w < 800 ? 4 : 3;
      cols = Math.min(Math.floor(ALL / rows), Math.max(4, Math.ceil((rows * w * 4) / 3 / room)));
      N = cols * rows;
      const cw = w / cols;
      const ch = (cw * 4) / 3;
      c.style.height = `${rows * ch}px`;
      k = cw < 110 ? 7 : 10;
      const s = Math.min(1.5, window.devicePixelRatio || 1);
      board.width = Math.round(w * s);
      board.height = Math.round(rows * ch * s);
      const g = board.getContext("2d")!;
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      g.fillRect(0, 0, board.width, board.height);
      for (let i = 0; i < N; i++) {
        const f = Math.floor((i * ALL) / N);
        const x0 = Math.round((i % cols) * cw * s);
        const y0 = Math.round(Math.floor(i / cols) * ch * s);
        g.drawImage(im, (f % 8) * 240, Math.floor(f / 8) * 320, 240, 320, x0, y0, Math.round(((i % cols) + 1) * cw * s) - x0, Math.round((Math.floor(i / cols) + 1) * ch * s) - y0);
      }
      if (!live) {
        c.width = board.width;
        c.height = board.height;
        c.getContext("2d")!.drawImage(board, 0, 0);
        return;
      }
      if (!r) r = new Renderer(c, { macro: cw / k, faint: 0.35 });
      r.macro = cw / k;
      r.resize(2);
      r.source(board);
      draw();
    };
    const draw = () => {
      if (!r) return;
      const rr = r;
      const spread = 5;
      rr.raise((x, y) => {
        const i = Math.floor(y * rows) * cols + Math.floor(x * cols);
        return (p.current * (N + spread - cols) + cols + spread * 0.6 - i) / spread; // the first row is clean on arrival
      });
      rr.draw();
    };
    paint.current = draw;
    const start = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        start.disconnect();
        if (im.complete && im.naturalWidth) lay();
        else im.onload = lay;
      },
      { rootMargin: "600px" },
    );
    start.observe(el);
    window.addEventListener("resize", lay);
    return () => {
      start.disconnect();
      im.onload = null;
      window.removeEventListener("resize", lay);
      paint.current = () => {};
      r?.dispose();
    };
  }, [live, webgl, theme]);

  const onScrub = useCallback((v: number) => {
    p.current = Math.min(1, v * 1.12);
    paint.current();
  }, []);
  useScrub(root, onScrub);

  return (
    <section className="n3-sheet" ref={root} data-still={still || undefined} aria-labelledby="wall-h">
      <div className="n3-wall">
        <canvas ref={cv} key={`${theme}${live}`} role="img" aria-label="Frames from Peter's reel of 9 September: day 1 of building Cobble" />
        <div className="n3-say">{children}</div>
      </div>
    </section>
  );
}
