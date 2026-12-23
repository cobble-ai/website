"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useScrub, useTheme } from "../_shared/hooks";
import { LINES, LINE_LEN, PHONE, WIDE, camera, clamp, ease, lineAt, span, tile, type Layout } from "./world";

const RAMP = " .:-=+*#%@";
const COLS = 30;
const ROWS = 13;

type Pt = [number, number];
/** Points every `gap` px along a smooth line through pts. */
function dots(pts: Pt[], gap: number): Pt[] {
  const out: Pt[] = [];
  const c = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    d += Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? ` C${(a[0] + b[0]) / 2},${a[1]} ${(a[0] + b[0]) / 2},${b[1]} ${b}` : ` C${a[0]},${(a[1] + b[1]) / 2} ${b[0]},${(a[1] + b[1]) / 2} ${b}`;
  }
  c.setAttribute("d", d);
  const len = c.getTotalLength();
  for (let s = 0; s <= len; s += gap) {
    const q = c.getPointAtLength(s);
    out.push([q.x, q.y]);
  }
  return out;
}

export function Canvas({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const theme = useTheme();
  const st = useRef<{ p: number; pan: Pt; tones: number[][]; l: Layout; paths: Pt[][]; webs: { pts: Pt[]; word: string }[] } | null>(null);

  const paint = useCallback(() => {
    const s = st.current;
    const w = world.current;
    const c = cv.current;
    if (!s || !w || !c) return;
    const { p, l } = s;
    const [vw, vh] = [c.clientWidth, c.clientHeight];
    const fit = Math.min(vw / l.vw, vh / l.vh);
    const cam = camera(l, p);
    // At the very start the canvas is at its real size, so the first screen is ordinary page text.
    const k = cam.s * (1 + (fit - 1) * span(p, 0.03, 0.1));
    const ox = vw / 2 - cam.x * k + s.pan[0];
    const oy = vh / 2 - cam.y * k + s.pan[1];
    w.style.transform = `translate(${ox}px,${oy}px) scale(${k})`;

    // Pieces that wait for their moment.
    w.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const on = p >= Number(el.dataset.at);
      if (on !== el.hasAttribute("data-on")) el.toggleAttribute("data-on", on);
      if (el instanceof HTMLElement && el.dataset.video !== undefined) {
        const v = el.querySelector("video");
        const live = on && p < Number(el.dataset.until ?? 2);
        if (v && live && v.paused && !v.ended) v.play().catch(() => {});
        else if (v && !live && !v.paused) v.pause();
      }
    });
    // Clips: on the board, then in the timeline.
    const q = span(p, 0.6, 0.675);
    w.querySelectorAll<HTMLElement>("[data-tile]").forEach((el) => {
      const i = Number(el.dataset.tile);
      const t = tile(l, i, clamp(q * 1.6 - i * 0.1));
      el.style.transform = `translate(${t.x}px,${t.y}px)`;
      el.style.width = `${t.w}px`;
      el.style.height = `${t.h}px`;
      el.style.opacity = p > lineAt(i) + LINE_LEN * 0.92 ? "1" : "0";
    });

    // Dots and characters.
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(vw * dpr) || c.height !== Math.round(vh * dpr)) {
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
    }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    const css = getComputedStyle(c);
    const orange = css.getPropertyValue("--dither-dot");
    const X = (x: number) => x * k + ox;
    const Y = (y: number) => y * k + oy;
    const seen = (x: number, y: number) => x > -20 && x < vw + 20 && y > -20 && y < vh + 20;
    g.fillStyle = orange;
    const R = Math.max(1.1, 2.1 * Math.min(1, k * 1.2));
    const line = (pts: Pt[], t: number, alpha = 1) => {
      const n = Math.floor(pts.length * t);
      const skip = k < 0.45 ? 2 : 1;
      g.globalAlpha = alpha;
      for (let i = 0; i < n; i += skip) {
        const [x, y] = [X(pts[i][0]), Y(pts[i][1])];
        if (!seen(x, y)) continue;
        g.beginPath();
        g.arc(x, y, R, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    };
    s.paths.forEach((pts, i) => line(pts, ease(span(p, l.route[i].a, l.route[i].b))));
    // The web of sources: lines come in, then words travel along them to the chat.
    const go = span(p, 0.03, 0.15);
    g.textAlign = "center";
    g.textBaseline = "middle";
    s.webs.forEach(({ pts, word }, i) => {
      line(pts, 1);
      const t = clamp(go * 1.5 - i * 0.08);
      if (t <= 0 || t >= 1) return;
      const css2 = getComputedStyle(c);
      g.font = `500 ${Math.max(13, 24 * k)}px "Geist Mono", ui-monospace, monospace`;
      [...word].forEach((ch, j) => {
        const at = pts[Math.floor(clamp(t - j * 0.034) * (pts.length - 1))];
        const [x, y] = [X(at[0]), Y(at[1])];
        const r = 11 * Math.max(0.6, k);
        g.fillStyle = css2.getPropertyValue("--bg");
        g.fillRect(x - r, y - r * 1.2, r * 2, r * 2.4);
        g.fillStyle = css2.getPropertyValue("--accent-text");
        g.fillText(ch, x, y);
      });
      g.fillStyle = orange;
    });
    // A line becomes a shot: its letters break up, fly across and fill the frame.
    const b = l.board;
    LINES.forEach((ln, i) => {
      const t = span(p, lineAt(i), lineAt(i) + LINE_LEN);
      const el = w.querySelector<HTMLElement>(`[data-line="${i}"]`);
      if (el) {
        el.toggleAttribute("data-spent", t > 0.12);
        el.toggleAttribute("data-flying", t > 0.08 && t < 0.6);
      }
      if (t <= 0 || t >= 1) return;
      const tones = s.tones[i];
      if (!tones) return;
      const [cw, ch] = [b.w / COLS, b.h / ROWS];
      const isLight = theme === "light";
      const y0 = b.y + i * b.step;
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const n = y * COLS + x;
          let v = tones[n];
          v = isLight ? Math.pow(1 - v, 1.2) : Math.pow(v, 0.8) * 1.2;
          const rnd = ((n * 7919) % 101) / 101;
          const f = ease(clamp((t - 0.05 - rnd * 0.3) / 0.45));
          const chars = ln.t.length;
          const src = n % chars;
          const per = Math.floor(b.tw / (b.w > 150 ? 16.4 : 8.4));
          const sx = b.tx + ((src % per) / per) * b.tw;
          const sy = y0 + b.h / 2 + (Math.floor(src / per) - 0.5) * (b.w > 150 ? 42 : 20);
          const dx = b.x + (x + 0.5) * cw;
          const dy = y0 + (y + 0.5) * ch;
          const px = X(sx + (dx - sx) * f);
          const py = Y(sy + (dy - sy) * f - Math.sin(f * 3.14) * 26 * (rnd - 0.3));
          if (!seen(px, py) || (n >= chars * 2 && f < 0.05)) continue;
          const glyph = f < 0.6 ? ln.t[src] : RAMP[Math.floor(clamp(v, 0, 0.999) * 10)];
          const toDot = span(t, 0.74, 0.9);
          if (toDot > rnd) {
            g.beginPath();
            g.arc(px, py, Math.sqrt(clamp(v)) * cw * 0.5 * k, 0, 7);
            g.fill();
          } else {
            g.font = `500 ${Math.max(6, ch * 1.15 * k)}px "Geist Mono", ui-monospace, monospace`;
            g.fillText(glyph, px, py);
          }
        }
    });
  }, [theme]);

  useEffect(() => {
    if (reduced) return;
    const setup = () => {
      const l = window.innerWidth < 800 ? PHONE : WIDE;
      const webs = Array.from(world.current?.querySelectorAll<HTMLElement>("[data-src]") ?? []).map((el) => {
        const cs = getComputedStyle(el);
        const x = parseFloat(cs.left);
        const y = parseFloat(cs.top);
        const [w, h] = [el.offsetWidth, el.offsetHeight];
        const cx = x + w / 2;
        const cy = y + h / 2;
        const wide = l === WIDE;
        const from: Pt = wide ? [cx > 0 ? x - 10 : x + w + 10, cy] : [cx, cy > 0 ? y - 8 : y + h + 8];
        const to: Pt = wide ? [cx > 0 ? 392 : -392, clamp(cy * 0.16, -40, 60) + 70] : [cx * 0.5, cy > 0 ? 250 : -270];
        return { pts: dots([from, to], 10), word: el.dataset.src ?? "" };
      });
      const old = st.current;
      st.current = { p: old?.p ?? 0, pan: [0, 0], tones: old?.tones ?? [], l, paths: l.route.map((r) => dots(r.pts, 10)), webs };
      paint();
    };
    setup();
    let live = true;
    LINES.forEach((_, i) => {
      const im = new Image();
      im.src = `/w3/canvas/l${i}.jpg`;
      im.decode().then(() => {
        const c = document.createElement("canvas");
        c.width = COLS;
        c.height = ROWS;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(im, 0, 0, COLS, ROWS);
        const d = g.getImageData(0, 0, COLS, ROWS).data;
        if (live && st.current) st.current.tones[i] = Array.from({ length: COLS * ROWS }, (_, n) => (d[n * 4] * 0.3 + d[n * 4 + 1] * 0.59 + d[n * 4 + 2] * 0.11) / 255);
      }, () => {});
    });
    window.addEventListener("resize", setup);
    return () => {
      live = false;
      window.removeEventListener("resize", setup);
    };
  }, [reduced, paint]);

  const onScrub = useCallback(
    (p: number) => {
      if (!st.current) return;
      st.current.p = p;
      const [x, y] = st.current.pan;
      st.current.pan = [x * 0.86, y * 0.86]; // a panned canvas drifts back as you scroll on
      if (!reduced) paint();
    },
    [paint, reduced],
  );
  useScrub(root, onScrub);

  // Free panning is a bonus for people with a mouse.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let from: Pt | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("a,button,input,textarea,form,h1,h2,p,.n4-play")) return;
      from = [e.clientX - (st.current?.pan[0] ?? 0), e.clientY - (st.current?.pan[1] ?? 0)];
      el.dataset.drag = "";
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!from || !st.current) return;
      st.current.pan = [e.clientX - from[0], e.clientY - from[1]];
      paint();
    };
    const up = () => {
      from = null;
      delete el.dataset.drag;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [paint, reduced]);

  return (
    <div className="n4-film" ref={root}>
      <div className="n4-stage">
        <div className="n4-world" ref={world}>
          {children}
        </div>
        <canvas ref={cv} aria-hidden="true" />
      </div>
    </div>
  );
}
