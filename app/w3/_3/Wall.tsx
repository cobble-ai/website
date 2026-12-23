"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useScrub, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

const SRC = "/w3/dev/wall.webp"; // 8 x 6 frames
const ALL = 48;

// One reel as a wall of frames: as many as fill the rows. Scrolling develops them in the
// order they come in the reel. Then the wall folds into a timeline, and the scroll plays it.
const FOLD = [0.56, 0.72] as const;
export function Wall({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const cut = useRef<HTMLCanvasElement>(null);
  const p = useRef(0);
  const v = useRef(0);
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
    const at = (i: number) => Math.floor((i * ALL) / N);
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
      k = cw < 110 ? 13 : 20;
      const s = Math.min(1.5, window.devicePixelRatio || 1);
      board.width = Math.round(w * s);
      board.height = Math.round(rows * ch * s);
      const g = board.getContext("2d")!;
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      g.fillRect(0, 0, board.width, board.height);
      for (let i = 0; i < N; i++) {
        const f = at(i);
        const x0 = Math.round((i % cols) * cw * s);
        const y0 = Math.round(Math.floor(i / cols) * ch * s);
        g.drawImage(im, (f % 8) * 300, Math.floor(f / 8) * 400, 300, 400, x0, y0, Math.round(((i % cols) + 1) * cw * s) - x0, Math.round((Math.floor(i / cols) + 1) * ch * s) - y0);
      }
      if (!live) {
        c.width = board.width;
        c.height = board.height;
        c.getContext("2d")!.drawImage(board, 0, 0);
        return;
      }
      if (!r) r = new Renderer(c, { macro: cw / k, who: [0.5, 0.42, 0.34, 0.36], faint: theme === "light" ? 0.7 : 0.4 });
      r.macro = cw / k;
      r.opt.cells = [cols, rows];
      r.resize(2);
      r.source(board);
      draw();
    };
    // The fold and the timeline: plain pictures moving on a 2D canvas.
    const fold = () => {
      const t = cut.current;
      if (!t || !live || !im.naturalWidth) return;
      const q = Math.min(1, Math.max(0, (v.current - FOLD[0]) / (FOLD[1] - FOLD[0])));
      el.dataset.beat = q > 0 ? "cut" : "wall";
      t.style.opacity = q > 0 ? "1" : "0";
      if (!q) return;
      const say = el.querySelector<HTMLElement>(".n3-say h2");
      if (say) t.style.height = `${Math.max(240, say.getBoundingClientRect().top - t.getBoundingClientRect().top - 8)}px`;
      const w = t.clientWidth;
      const h = t.clientHeight;
      const s = Math.min(2, window.devicePixelRatio || 1);
      if (t.width !== Math.round(w * s) || t.height !== Math.round(h * s)) {
        t.width = Math.round(w * s);
        t.height = Math.round(h * s);
      }
      const g = t.getContext("2d")!;
      const cs = getComputedStyle(document.documentElement);
      g.setTransform(s, 0, 0, s, 0, 0);
      g.fillStyle = cs.getPropertyValue("--bg").trim();
      g.fillRect(0, 0, w, h);
      const edge = Math.max(20, (w - 1200) / 2);
      const cw = w / cols;
      const ch = (cw * 4) / 3;
      const sh = w < 800 ? 64 : 96;
      const sy = h - sh - 14;
      const sw = (w - edge * 2) / N;
      const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
      const play = Math.min(1, Math.max(0, (v.current - FOLD[1] - 0.01) / (0.97 - FOLD[1])));
      const head = edge + play * (w - edge * 2);
      for (let i = 0; i < N; i++) {
        const k = ease((q - (i / N) * 0.45) / 0.5);
        const x = ((i % cols) * cw) * (1 - k) + (edge + i * sw) * k;
        const y = Math.floor(i / cols) * ch * (1 - k) + sy * k;
        const bw = cw * (1 - k) + (sw - 1.5) * k;
        const bh = ch * (1 - k) + sh * k;
        // Cover: the middle of the frame, a little above centre, where he is.
        const f = at(i);
        const scale = Math.max(bw / 300, bh / 400);
        const [iw, ih] = [bw / scale, bh / scale];
        g.drawImage(im, (f % 8) * 300 + (300 - iw) / 2, Math.floor(f / 8) * 400 + (400 - ih) * 0.4, iw, ih, x, y, bw, bh);
      }
      const up = ease((q - 0.72) / 0.28);
      if (up > 0) {
        const f = at(Math.min(N - 1, Math.floor(play * N)));
        const vh = (sy - 26) * (0.85 + 0.15 * up);
        const vw = (vh * 3) / 4;
        g.globalAlpha = up;
        g.save();
        g.beginPath();
        g.roundRect((w - vw) / 2, sy - 22 - vh, vw, vh, 16);
        g.clip();
        g.drawImage(im, (f % 8) * 300, Math.floor(f / 8) * 400, 300, 400, (w - vw) / 2, sy - 22 - vh, vw, vh);
        g.restore();
        g.fillStyle = cs.getPropertyValue("--accent").trim();
        g.fillRect(head - 1, sy - 8, 2, sh + 16);
        g.globalAlpha = 1;
      }
    };
    const draw = () => {
      fold();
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

  const onScrub = useCallback((at: number) => {
    v.current = at;
    p.current = Math.min(1, at / 0.5);
    paint.current();
  }, []);
  useScrub(root, onScrub);

  return (
    <section className="n3-sheet" ref={root} data-still={still || undefined} aria-labelledby="wall-h">
      <div className="n3-wall">
        <canvas ref={cv} key={`${theme}${live}`} role="img" aria-label="Frames from Peter's reel of 9 September: day 1 of building Cobble" />
        {live && <canvas ref={cut} className="n3-cut" aria-hidden="true" />}
        <div className="n3-say">{children}</div>
      </div>
    </section>
  );
}
