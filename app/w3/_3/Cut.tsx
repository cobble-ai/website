"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion, useScrub, useTheme, useWebGL } from "../_shared/hooks";
import { MAIN, OUT, OVER, SECONDS, STILLS } from "./clips";
import { Renderer } from "./renderer";

const SRC = "/w3/dev/clips.webp"; // 8 across, 288 x 216 each
const [TW, TH] = [288, 216];
/** What he says in each line, in a word or three. */
const LINES = ["I just dropped out", "worst decision", "23 users", "all in", "leaving school", "documenting", "day one"];
const USED = new Set([...MAIN, ...OVER].map((c) => c[2]));

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const out3 = (x: number) => 1 - (1 - clamp(x)) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where each part of the section starts and ends, as shares of its scroll. */
const AT = { dev: 0.3, fold: [0.36, 0.56], up: [0.5, 0.575], play: 0.575, grow: [0.68, 0.8] } as const;

// The centerpiece. The clips of one real project develop on a wall. Cobble's cut
// happens in front of you: each clip flies to the place it has in that cut (from the
// project itself, see clips.ts), the one it left out never develops, and the reel comes
// up, plays once and takes the screen.
export function Cut() {
  const root = useRef<HTMLElement>(null);
  const wall = useRef<HTMLCanvasElement>(null);
  const cut = useRef<HTMLCanvasElement>(null);
  const reel = useRef<HTMLVideoElement>(null);
  const v = useRef(0);
  const paint = useRef<() => void>(() => {});
  const [beat, setBeat] = useState(0);
  const [state, setState] = useState<"playing" | "paused" | "ended">("paused");
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const live = webgl === true && !reduced;
  const still = webgl === false || reduced;

  useEffect(() => {
    const c = wall.current;
    const el = root.current;
    if (!c || !el || webgl === null) return;
    let r: Renderer | null = null;
    let [cols, rows, N] = [9, 5, 45];
    // On a phone the clip it left out sits higher up, clear of the timeline.
    let swap = OUT;
    const at = (i: number) => (i === OUT ? swap : i === swap ? OUT : i);
    let left: HTMLCanvasElement | null = null; // the clip it left out, as it stands on the wall: still characters
    const im = new Image();
    im.src = SRC;
    const board = document.createElement("canvas");
    const from = (g: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) => {
      // The middle of the still, cropped to the shape it has right now.
      const k = Math.max(w / TW, h / TH);
      const [iw, ih] = [w / k, h / k];
      g.drawImage(im, (i % 8) * TW + (TW - iw) / 2, Math.floor(i / 8) * TH + (TH - ih) * 0.45, iw, ih, x, y, w, h);
    };
    const lay = () => {
      const w = el.clientWidth;
      if (!im.naturalWidth || !w) return;
      const phone = w < 800;
      const room = window.innerHeight - 68 - (phone ? 232 : 176);
      rows = phone ? 6 : 5;
      cols = Math.min(Math.floor(STILLS / rows), Math.max(phone ? 3 : 6, Math.round((rows * w * 3) / 4 / room)));
      N = cols * rows;
      swap = phone ? cols * 2 - 1 : OUT;
      const cw = w / cols;
      const ch = Math.min((cw * 3) / 4, room / rows);
      c.style.height = `${rows * ch}px`;
      const s = Math.min(1.5, window.devicePixelRatio || 1);
      board.width = Math.round(w * s);
      board.height = Math.round(rows * ch * s);
      const g = board.getContext("2d")!;
      for (let i = 0; i < N; i++) {
        const x0 = Math.round((i % cols) * cw * s);
        const y0 = Math.round(Math.floor(i / cols) * ch * s);
        from(g, at(i), x0, y0, Math.round(((i % cols) + 1) * cw * s) - x0, Math.round((Math.floor(i / cols) + 1) * ch * s) - y0);
      }
      left = null;
      if (!live) {
        [c.width, c.height] = [board.width, board.height];
        c.getContext("2d")!.drawImage(board, 0, 0);
        // The one it left out, marked: there is no motion to say so.
        const g2 = c.getContext("2d")!;
        const o = at(OUT);
        const [ox, oy] = [(o % cols) * cw * s, Math.floor(o / cols) * ch * s];
        g2.fillStyle = getComputedStyle(el).getPropertyValue("--bg");
        g2.globalAlpha = 0.8;
        g2.fillRect(ox, oy, cw * s, ch * s);
        g2.globalAlpha = 1;
        g2.fillStyle = getComputedStyle(el).getPropertyValue("--text");
        g2.font = `600 ${(phone ? 14 : 16) * s}px ${getComputedStyle(el).fontFamily}`;
        g2.textAlign = "center";
        g2.fillText("Left out", ox + (cw * s) / 2, oy + (ch * s) / 2 + 5 * s);
        finished();
        return;
      }
      const macro = cw / (cw < 130 ? 15 : 22);
      if (!r) r = new Renderer(c, { macro, faint: theme === "light" ? 0.7 : 0.45, gain: 1.5 });
      r.macro = macro;
      r.opt.cells = [cols, rows];
      r.resize(2);
      r.source(board);
      draw();
    };
    /** The clips on their way to their places in the cut (q = 1: there), and what he says in each. */
    const track = (g: CanvasRenderingContext2D, cs: CSSStyleDeclaration, q: number, alpha: number, edge: number, tw: number, th: number, ty: number, cell: (i: number) => readonly [number, number], [cw, ch]: [number, number]) => {
      const phone = th < 50;
      const muted = cs.getPropertyValue("--text-muted").trim();
      const fly = (items: typeof MAIN, y1: number, wait: number) =>
        items.forEach(([sec, len, i], n) => {
          const k = out3((q - wait - (n / items.length) * 0.45) / 0.4);
          const [x0, y0] = cell(i % N);
          const x = mix(x0, edge + (sec / SECONDS) * tw, k);
          const y = mix(y0, y1, k);
          const bw2 = mix(cw, Math.max(2, (len / SECONDS) * tw - 1.5), k);
          const bh2 = mix(ch, th, k);
          // A long clip repeats its picture, like on any timeline: whole ones only, no slivers.
          const n1 = Math.max(1, Math.round(bw2 / (bh2 * 1.4)));
          for (let a = 0; a < n1; a++) from(g, i, x + (a * bw2) / n1, y, bw2 / n1, bh2);
        });
      // Dozens of very short shots: show every few, wide enough to see.
      const wide = ((phone ? 20 : 34) / tw) * SECONDS;
      const over: [number, number, number][] = [];
      for (const c of OVER) {
        const last = over[over.length - 1];
        const joined = last && c[0] - (last[0] + last[1]) < 0.05;
        if (joined && last[1] < wide) last[1] = c[0] + c[1] - last[0];
        else over.push([...c]);
      }
      fly(over, ty, 0.15);
      fly(MAIN, ty + th + 4, 0);
      g.font = `500 ${phone ? 13 : 15}px ${cs.fontFamily}`;
      g.fillStyle = muted;
      g.globalAlpha = alpha * ss(0.75, 1, q);
      if (!phone) MAIN.forEach(([sec, len], n) => g.fillText(LINES[n], edge + (sec / SECONDS) * tw, ty - 9, (len / SECONDS) * tw - 6));
    };
    /** Without motion: the cut as it ended up, as one still picture. */
    const finished = () => {
      const t = cut.current;
      if (!t) return;
      const w = t.clientWidth;
      const phone = w < 800;
      const [th, ty] = [phone ? 44 : 66, phone ? 4 : 30];
      const s = Math.min(2, window.devicePixelRatio || 1);
      t.style.height = `${ty + th * 2 + 8}px`;
      [t.width, t.height] = [Math.round(w * s), Math.round((ty + th * 2 + 8) * s)];
      const g = t.getContext("2d")!;
      g.setTransform(s, 0, 0, s, 0, 0);
      const edge = parseFloat(getComputedStyle(el.querySelector(".n3-say")!).paddingLeft);
      track(g, getComputedStyle(el), 1, 1, edge, w - edge * 2, th, ty, () => [0, 0], [th, th]);
    };
    // Everything after the wall: plain pictures moving on a 2D canvas.
    const edit = () => {
      const t = cut.current;
      const vid = reel.current;
      if (!t || !vid || !live || !im.naturalWidth) return;
      const now = v.current;
      const [w, h] = [t.clientWidth, t.clientHeight];
      const phone = w < 800;
      const cs = getComputedStyle(el);
      const on = now > AT.fold[0];
      t.style.visibility = on ? "visible" : "hidden";
      const edge = parseFloat(getComputedStyle(el.querySelector(".n3-say")!).paddingLeft);
      const tw = w - edge * 2;
      const th = phone ? 44 : 66;
      const ty = parseFloat(c.style.height) - (phone ? 6 : 0) - th * 2 - 4;
      const labels = phone ? 20 : 26;

      // The reel: up out of the timeline, then as large as the screen allows.
      const up = out3((now - AT.up[0]) / (AT.up[1] - AT.up[0]));
      const g2 = ss(AT.grow[0], phone ? 0.745 : AT.grow[1], now);
      const ph = ty - labels - (phone ? 16 : 24);
      const top = phone ? 150 : 8;
      const bh = Math.min(h - top - (phone ? 80 : 24), ((phone ? w - edge * 2 : w * 0.4) * 16) / 9);
      const bw = (bh * 9) / 16;
      const sc = mix((ph / bh) * (0.9 + 0.1 * up), 1, g2);
      vid.style.width = `${bw}px`;
      vid.style.height = `${bh}px`;
      vid.style.transform = `translate(${(w - bw * sc) / 2}px, ${mix(8 + ph * 0.1 * (1 - up), top, g2)}px) scale(${sc})`;
      vid.style.opacity = String(up);
      el.style.setProperty("--reel", `${bw}px`);
      if (now > AT.play) {
        if (!vid.dataset.began) {
          vid.dataset.began = "1";
          vid.currentTime = 0;
          vid.play().catch(() => {});
        }
      } else if (now < AT.up[0] && vid.dataset.began) {
        delete vid.dataset.began;
        vid.pause();
      } else if (now > AT.fold[0] - 0.1 && vid.preload === "none") vid.preload = "auto";
      if (!on) return;

      const s = Math.min(2, window.devicePixelRatio || 1);
      if (t.width !== Math.round(w * s) || t.height !== Math.round(h * s)) [t.width, t.height] = [Math.round(w * s), Math.round(h * s)];
      const g = t.getContext("2d")!;
      g.setTransform(s, 0, 0, s, 0, 0);
      const [bg, muted, accent] = ["--bg", "--text-muted", theme === "light" ? "--accent-text" : "--accent"].map((n) => cs.getPropertyValue(n).trim());
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      const cw = w / cols;
      const ch = parseFloat(c.style.height) / rows;
      const cell = (i: number) => [(at(i) % cols) * cw, Math.floor(at(i) / cols) * ch] as const;
      const q = (now - AT.fold[0]) / (AT.fold[1] - AT.fold[0]);
      const stay = 1 - (phone ? up : ss(AT.grow[0] - 0.02, AT.grow[0] + 0.03, now));

      // The reel's own place, empty until the cut is there.
      const place = ss(0.05, 0.35, q) * (1 - ss(AT.grow[0], AT.grow[0] + 0.03, now));
      if (place > 0) {
        const pw = (ph * 9) / 16;
        g.globalAlpha = place;
        g.fillStyle = cs.getPropertyValue("--surface-1").trim();
        g.beginPath();
        g.roundRect((w - pw) / 2, 8, pw, ph, 16);
        g.fill();
      }
      // What stays behind: doubles of a shot fade, and the line that wasn't in the plan.
      for (let i = 0; i < N; i++) {
        const [x, y] = cell(i);
        if (i === OUT) {
          g.globalAlpha = stay;
          // On a phone it makes itself small, beside the reel's place and not on it.
          const pw = (ph * 9) / 16;
          const k = phone ? ss(0, 0.3, q) : 0;
          const lw = mix(cw, Math.min(cw, (w - pw) / 2 - 14), k);
          const lh = (ch * lw) / cw;
          const lx = phone ? mix(x, w - lw - 6, k) : mix(x, w - edge - cw, ss(0, 0.4, q));
          if (left) g.drawImage(left, lx, y, lw, lh);
          if (q > 0.5) {
            g.globalAlpha = stay * ss(0.5, 0.8, q);
            g.font = `500 ${phone ? 14 : 16}px ${cs.fontFamily}`;
            g.fillStyle = muted;
            g.fillText("Left out", lx, y + lh + (phone ? 20 : 24));
          }
        } else if (q < 0.5 || !USED.has(i)) {
          g.globalAlpha = USED.has(i) ? (q <= 0 ? 1 : 0) : 1 - clamp(q * 3);
          if (g.globalAlpha > 0) from(g, i, x, y, cw, ch);
        }
      }
      g.globalAlpha = 1;

      const gone = ss(AT.grow[0], AT.grow[0] + 0.03, now); // the timeline makes room for the reel
      if (q > 0 && gone < 1) {
        g.globalAlpha = 1 - gone;
        track(g, cs, q, 1 - gone, edge, tw, th, ty, cell, [cw, ch]);
        g.globalAlpha = (1 - gone) * up;
        g.fillStyle = theme === "light" ? accent : cs.getPropertyValue("--accent").trim();
        g.fillRect(edge + clamp((vid.dataset.began ? vid.currentTime : 0) / SECONDS) * tw - 1, ty, 2, th * 2 + 14);
        g.globalAlpha = 1;
      }
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      edit();
      if (reel.current && !reel.current.paused && v.current < AT.grow[1]) raf = requestAnimationFrame(tick);
    };
    const draw = () => {
      if (!raf) raf = requestAnimationFrame(tick);
      if (!r || (left && v.current > AT.fold[0] + 0.01)) return;
      const p = clamp(v.current / AT.dev);
      const spread = 6;
      const out = at(OUT);
      r.raise((x, y) => {
        const n = Math.floor(y * rows) * cols + Math.floor(x * cols);
        const v = (p * (N + spread - cols) + cols + spread * 0.6 - n) / spread; // the first row is clean on arrival
        return n === out ? Math.min(v, 0.24) : v;
      });
      r.draw();
      // Its characters are kept for later, while the picture is still in the buffer.
      if (!left || v.current < AT.fold[0]) {
        const k = c.width / c.clientWidth;
        const [cw, ch] = [(c.clientWidth / cols) * k, (c.clientHeight / rows) * k];
        left ??= document.createElement("canvas");
        [left.width, left.height] = [Math.round(cw), Math.round(ch)];
        left.getContext("2d")!.drawImage(c, (out % cols) * cw, Math.floor(out / cols) * ch, cw, ch, 0, 0, left.width, left.height);
      }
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
      cancelAnimationFrame(raf);
      im.onload = null;
      window.removeEventListener("resize", lay);
      paint.current = () => {};
      r?.dispose();
    };
  }, [live, webgl, theme]);

  const onScrub = useCallback((at: number) => {
    v.current = at;
    const small = window.innerWidth < 861; // there the words wait for the reel to pass
    setBeat(at < AT.fold[0] ? 0 : at < AT.grow[0] + (small ? -0.005 : -0.01) ? 1 : at < AT.grow[0] + (small ? 0.056 : 0.03) ? 3 : 2);
    paint.current();
  }, []);
  useScrub(root, onScrub);

  const toggle = () => {
    const m = reel.current;
    if (!m) return;
    if (m.ended) m.currentTime = 0;
    if (m.paused) m.play().then(() => paint.current()).catch(() => {});
    else m.pause();
  };

  const say = (i: number) => ({ "data-on": still || beat === i || undefined });
  return (
    <section className="n3-cut" ref={root} data-still={still || undefined} aria-label="How a cut is made">
      <div className="n3-wall">
        <canvas ref={wall} key={`${theme}${live}`} role="img" aria-label="Stills from Peter's clips: talking to camera on a driveway, and shots of a morning at his desk" />
        {webgl !== null && <canvas ref={cut} key={`t${live}`} className="n3-table" aria-hidden="true" />}
        <div className="n3-say" {...say(0)}>
          <h2>The clips go in.</h2>
          <p>Thirteen of them: eight of Peter talking, and five long ones full of short b‑roll shots. Cutting a 20 second reel by hand took him three hours.</p>
        </div>
        <div className="n3-say" {...say(1)}>
          <h2>Cobble cuts them.</h2>
          <p>His lines go in the order he planned, with the b‑roll laid over them. One clip stays out: it wasn’t in the plan.</p>
        </div>
        <div className="n3-final" {...say(2)}>
          <h2>
            <span>Out comes</span> <span>a reel.</span>
          </h2>
          <div>
            <p>Cobble cut this one on a Mac, from Peter’s clips. The captions were on them already. Post yours, then film the next one.</p>
            <button type="button" className="n3-quiet" onClick={toggle}>
              {state === "playing" ? "Pause" : state === "ended" ? "Play it again" : "Play"}
            </button>
          </div>
        </div>
        <video ref={reel} src="/w3/dev/reel.mp4" poster="/w3/dev/reel.jpg" width={810} height={1440} muted playsInline preload="none" onPlay={() => setState("playing")} onPause={(e) => setState(e.currentTarget.ended ? "ended" : "paused")} onEnded={() => setState("ended")} aria-label="The finished reel: Peter talks to camera about leaving school, over shots of his morning" />
      </div>
    </section>
  );
}
