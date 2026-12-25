"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Later } from "../_shared/Later";
import { useIdle, useReducedMotion, useScrub, useTheme } from "../_shared/hooks";
import { ALL, APP, BOX, IDEA, IDEAS, LIST, PARTS, OFF, PLAN, REEL, SHOTS, SOURCES, T, TL, WAY, WRONG, appCam, at, camera, clamp, clipBox, ease, headAt, lineOf, mix, place, rowY, span, type Cam, type Pt } from "./world";

const RAMP = ".:-=+*#%@";
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const TOLD = "My app launches in 2 days.";
const [CC, CR] = [40, 30]; // characters in a clip
const SC = 20; // dots across a picture at the edge
const [TC, TR] = [36, 27]; // dots in a clip on the timeline

type Cue = { from: number; to: number; text: string; reel?: boolean; end?: boolean };
const CUES: Cue[] = [
  { from: 0.058, to: 0.158, text: "Your reels, your camera roll, your notes. They all go in." },
  { from: 0.158, to: 0.225, text: "It finds the ideas worth posting." },
  { from: 0.225, to: 0.262, text: "You pick one." },
  { from: 0.27, to: 0.352, text: "It becomes a shot list." },
  { from: 0.362, to: 0.49, text: "You film it. Every clip lands on its line." },
  { from: 0.5, to: 0.592, text: "Then they all go to the cut." },
  { from: 0.6, to: 0.668, text: "In the order you planned, with quick shots in between." },
  { from: 0.668, to: 0.7, text: "This one isn’t the drawing you planned." },
  { from: 0.7, to: 0.724, text: "So it finds the one that is." },
  { from: 0.735, to: 0.845, text: "Six shots planned. Six shots in." },
  { from: 0.862, to: 0.928, text: "Post it.", reel: true },
  { from: 0.945, to: 2, text: "And the next one starts from there.", end: true },
];

/** Dots every `gap` along a way that runs straight across and down, with round corners. */
function dots(pts: Pt[], gap: number): Pt[] {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, m, b] = [pts[i - 1], pts[i], pts[i + 1]];
    const [la, lb] = [Math.hypot(a[0] - m[0], a[1] - m[1]), Math.hypot(b[0] - m[0], b[1] - m[1])];
    const r = Math.min(40, la / 2, lb / 2);
    if (r < 1) continue;
    const to = (q: Pt, len: number) => `${m[0] + ((q[0] - m[0]) * r) / len},${m[1] + ((q[1] - m[1]) * r) / len}`;
    d += ` L${to(a, la)} Q${m} ${to(b, lb)}`;
  }
  return along(`${d} L${pts[pts.length - 1]}`, gap);
}
function along(d: string, gap: number): Pt[] {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "path");
  c.setAttribute("d", d);
  const n = Math.max(1, Math.round(c.getTotalLength() / gap));
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const q = c.getPointAtLength((i / n) * c.getTotalLength());
    return [q.x, q.y];
  });
}

type Source = { x: number; y: number; w: number; h: number; way: Pt[]; tones: number[]; far: boolean; soft: HTMLElement; sharp: HTMLElement; el: HTMLElement };
type State = {
  p: number;
  intro: number;
  phone: boolean;
  sources: Source[];
  ways: { toIdeas: Pt[]; split: Pt[][]; toList: Pt[]; fan: Pt[][]; out: Pt[][]; bus: Pt[]; toReel: Pt[]; loop: Pt[] };
  letters: [number, number, string][][];
  clipTones: number[][];
  shotTones: number[][];
  /** The board when someone has taken hold of it. `o`: how far it has gone from the film to that, 0 to 1.
   *  `from`: where it was taken hold of; let go near there and the film has it back. */
  free: { on: boolean; o: number; now: Cam; to: Cam; from: Cam | null };
  /** The camera drawn last. */
  cam: Cam;
};

export function Board({ hero }: { hero: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const sheet = useRef<HTMLImageElement | null>(null);
  const shots = useRef<HTMLImageElement[]>([]);
  const st = useRef<State | null>(null);
  const ink = useRef<{ theme: string; dot: string; accent: string; text: string; muted: string; bg: string; face: string } | null>(null);
  const cache = useRef(new Map<string, string>());
  const [cue, setCue] = useState(-1);
  const [open, setOpen] = useState(false);
  const [begun, setBegun] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const theme = useTheme();
  const idle = useIdle();

  const paint = useCallback(() => {
    const [s, w, c] = [st.current, world.current, cv.current];
    if (!s || !w || !c) return;
    const { p, phone } = s;
    const o = ease(s.free.o);
    const [vw, vh] = [c.clientWidth, c.clientHeight];
    const { fit, whole } = sizes(vw, vh, phone);
    const film = camera(p, phone, fit, whole);
    const cam: Cam = o ? { x: mix(film.x, s.free.now.x, o), y: mix(film.y, s.free.now.y, o), s: film.s * Math.pow(s.free.now.s / film.s, o), turn: film.turn * (1 - o) } : film;
    s.cam = cam;
    const k = cam.s;
    const midY = middle(vh, p, o);
    /** Once something has arrived it stays; when the board is open, everything has. */
    const A = (v: number) => Math.max(v, o);
    const css = (el: HTMLElement | null | undefined, key: string, prop: string, v: string) => {
      if (!el || cache.current.get(key + prop) === v) return;
      cache.current.set(key + prop, v);
      el.style.setProperty(prop, v);
    };
    const flag = (el: HTMLElement | null | undefined, name: string, on: boolean) => el && el.hasAttribute(name) !== on && el.toggleAttribute(name, on);
    const q = (sel: string) => w.querySelector<HTMLElement>(sel);

    w.style.transform = `translate(${vw / 2 - cam.x * k}px,${midY - cam.y * k}px) scale(${k})`;
    css(w, "w", "opacity", (1 - span(cam.turn, 0.04, 0.3)).toFixed(3));

    // Turned along the timeline, what's to the right comes closer.
    const [cos, sin] = [Math.cos(cam.turn), Math.sin(cam.turn)];
    const P = Math.max(1100, vw * 0.95);
    const pr = (x: number, y: number, z = 0): [number, number, number] => {
      const dx = (x - cam.x) * k;
      const f = P / Math.max(P * 0.16, P - dx * sin - z * k * cos);
      return [vw / 2 + (dx * cos - z * k * sin) * f, midY + (y - cam.y) * k * f, f];
    };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(vw * dpr) || c.height !== Math.round(vh * dpr)) [c.width, c.height] = [Math.round(vw * dpr), Math.round(vh * dpr)];
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    if (ink.current?.theme !== theme) {
      const v = getComputedStyle(c);
      const t = (n: string) => v.getPropertyValue(n).trim();
      ink.current = { theme, dot: t("--dither-dot"), accent: t("--accent-text"), text: t("--text"), muted: t("--text-muted"), bg: t("--bg"), face: v.fontFamily };
    }
    const { dot, accent, text, muted, face } = ink.current;
    const light = theme === "light";
    const seen = (x: number, y: number, m = 12) => x > -m && x < vw + m && y > -m && y < vh + m;
    const tone = (v: number) => (light ? Math.pow(1 - v, 1.3) * 0.8 : Math.pow(v, 0.8) * 1.15);

    // The line itself: strong where it has been, faint where it's going, and a head you can follow.
    const R = clamp(3.1 * k, 1.9, 4.2);
    const trail = (pts: Pt[], t: number, r = R, ahead = true, close = 7) => {
      const n = Math.round((pts.length - 1) * clamp(t));
      const gap = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) * k;
      const skip = Math.max(1, Math.round(close / gap));
      const run = (a: number, b: number, rr: number) => {
        g.beginPath();
        for (let i = Math.ceil(a / skip) * skip; i <= b; i += skip) {
          const [x, y, f] = pr(...pts[i]);
          if (!seen(x, y)) continue;
          g.moveTo(x + rr * f, y);
          g.arc(x, y, rr * f, 0, 7);
        }
        g.fill();
      };
      if (ahead && t < 1) {
        g.globalAlpha = 0.34;
        g.fillStyle = muted;
        run(n, pts.length - 1, r * 0.62);
        g.globalAlpha = 1;
      }
      if (t <= 0) return;
      g.fillStyle = dot;
      run(0, n, r);
      if (t < 1) {
        const [x, y, f] = pr(...pts[n]);
        g.beginPath();
        g.arc(x, y, Math.max(6, 11 * k) * f, 0, 7);
        g.fill();
      }
    };
    /** Where the line is plugged in to something. */
    const plug = ([x, y]: Pt, on: number) => {
      if (on <= 0) return;
      const [a, b] = pr(x, y);
      const r = Math.max(3.4, 9 * k) * ease(on);
      g.fillStyle = dot;
      g.beginPath();
      g.arc(a, b, r, 0, 7);
      g.fill();
    };

    // 1. Everything goes in.
    const away = A(span(p, ...T.hero)); // the headline has gone
    const flow = o ? 0 : at(p, "flow");
    const near = p < 0.2 || o > 0 || p > T.map[0];
    if (near) {
      g.font = `600 ${Math.max(11, 17 * k)}px ${MONO}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      s.sources.forEach((q, i) => {
        const t = Math.max(clamp((s.intro * 1.5 - (i % 10) * 0.05) / 1), away);
        const mine = `s${i}`;
        // Out of focus while there's a headline to read. The far ones stay soft: the middle is what matters.
        const sharp = Math.max(q.far ? 0 : span(p, 0.045, 0.085) * (p < 0.5 ? 1 : 0), o, p > T.map[0] ? at(p, "map") : 0);
        const shown = q.far ? Math.max(span(p, 0.03, 0.075), o) : span(t, 0.55, 1);
        css(q.soft, mine + "a", "opacity", (shown * (1 - sharp) * (q.far ? 0.72 : 0.9)).toFixed(3));
        css(q.sharp, mine + "b", "opacity", (shown * sharp).toFixed(3));
        // Dots first, then the picture.
        if (shown < 1 && t > 0 && q.tones.length) {
          g.fillStyle = q.far ? muted : dot;
          g.globalAlpha = (q.far ? 0.55 : 0.85) * (1 - shown);
          g.beginPath();
          const cell = q.w / SC;
          for (let n = 0; n < q.tones.length; n++) {
            const grow = clamp(t * 2.2 - ((n * 7919) % 101) / 101);
            const r = Math.sqrt(clamp(tone(q.tones[n]))) * cell * 0.46 * k * grow;
            if (r < 0.35) continue;
            const [x, y] = pr(q.x - q.w / 2 + ((n % SC) + 0.5) * cell, q.y - q.h / 2 + (Math.floor(n / SC) + 0.5) * (q.h / Math.round((SC * q.h) / q.w)));
            if (!seen(x, y)) continue;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, 7);
          }
          g.fill();
          g.globalAlpha = 1;
        }
        // Its line. While the headline is there it stops short of it, thinning out dot by dot.
        const drawn = Math.round((q.way.length - 1) * Math.max(span(t, 0.35, 1), away));
        const word = flow * (q.way.length + 60) - (i % 5) * 7;
        g.fillStyle = dot;
        g.globalAlpha = 0.72;
        g.beginPath();
        const r = clamp(1.9 * k, 1.1, 2.4);
        const skip = Math.max(1, Math.round(5.5 / (9 * k)));
        const letters: [number, number, number][] = [];
        for (let n = 0; n <= drawn; n += skip) {
          const [bx, by] = q.way[n];
          if (away < 1) {
            const d = Math.hypot(bx / (phone ? 420 : 455), by / (phone ? 400 : 270));
            const hold = 1.02 * (1 - away);
            if (d < hold || (d < hold + 0.34 && ((n * 37) % 17) / 17 > (d - hold) / 0.34)) continue;
          }
          const [x, y] = pr(bx, by);
          if (!seen(x, y)) continue;
          if (flow > 0 && n < word && n > word - 46) {
            if (n % 3 === 0) letters.push([x, y, n]);
            continue;
          }
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, 7);
        }
        g.fill();
        g.globalAlpha = 1;
        g.fillStyle = accent;
        letters.forEach(([x, y, n]) => g.fillText(RAMP[clamp(Math.floor((n / q.way.length) * 8), 0, 8)], x, y));
      });
    }
    css(q(".b5-box"), "box", "opacity", A(at(p, "box")).toFixed(3));
    const typed = q(".b5-told");
    const say = TOLD.slice(0, Math.round(TOLD.length * A(at(p, "type"))));
    if (typed && typed.textContent !== say) typed.textContent = say;
    css(w, "names", "--names", A(p < 0.5 ? span(p, 0.06, 0.085) : 1).toFixed(3));

    // 2. The ideas, and the one you pick.
    const { ways } = s;
    const late = p > 0.12 || o > 0;
    if (late) {
      plug([BOX.x + BOX.w, 0], A(span(p, 0.125, 0.135)));
      trail(ways.toIdeas, A(at(p, "toIdeas")));
      const split = A(at(p, "split"));
      const picked = p >= T.pick || o > 0.5;
      ways.split.forEach((pts, i) => {
        if (picked && i !== 1) {
          g.globalAlpha = 0.5;
          g.fillStyle = muted;
          trail(pts, 0, R * 1.3);
        } else trail(pts, split);
        plug(pts[pts.length - 1], picked && i !== 1 ? 0 : span(split, 0.9, 1));
      });
      w.querySelectorAll<HTMLElement>(".b5-idea").forEach((el, i) => {
        css(el, `idea${i}`, "opacity", A(span(p, 0.172 + Math.abs(i - 1) * 0.006, 0.19 + Math.abs(i - 1) * 0.006)).toFixed(3));
        flag(el, "data-pick", picked && i === 1);
        flag(el, "data-not", picked && i !== 1);
      });
    }

    // 3. The list.
    if (p > 0.23 || o > 0) {
      plug([IDEA.x + IDEA.w, 0], A(span(p, 0.238, 0.246)));
      trail(ways.toList, A(at(p, "toList")));
      plug([LIST.x, 0], A(span(p, 0.278, 0.284)));
      css(q(".b5-list"), "list", "opacity", A(span(p, 0.268, 0.282)).toFixed(3));
      w.querySelectorAll<HTMLElement>(".b5-list li").forEach((el, i) => {
        const d = T.rows[0] + i * 0.0075;
        css(el, `row${i}`, "opacity", A(span(p, d, d + 0.01)).toFixed(3));
      });
    }

    // 4. Every line runs out to its clip, and becomes it.
    if (p > 0.34 || o > 0) {
      const clips = w.querySelectorAll<HTMLElement>(".b5-clip");
      const each = (T.fly[1] - T.fly[0] - 0.056) / 5;
      PLAN.forEach((_, i) => {
        const a = T.fly[0] + i * each;
        const t = A(span(p, a, a + 0.056));
        const b = clipBox(i);
        trail(ways.fan[i], span(t, 0, 0.42), R * 0.8);
        plug([LIST.x + LIST.w, rowY(i)], span(t, 0, 0.1));
        plug([b.x, b.y + b.h / 2], span(t, 0.36, 0.46));
        css(clips[i], `clip${i}`, "--on", span(t, 0.9, 1).toFixed(2));
        css(clips[i], `clip${i}`, "--there", A(span(p, 0.355, 0.37)).toFixed(2));
        if (t > 0 && t < 1 && s.clipTones[i] && s.letters[i]) fly(t, i, b);
      });
    }

    // 5. The clips ride the line down into the cut.
    if (p > T.bus[0] || o > 0) {
      const LEN = (ways.bus.length - 1) * 10;
      const go = at(p, "bus");
      const reach = go * (LEN + 1100);
      const ride: [number, Pt, number, number][] = [];
      PLAN.forEach((_, i) => {
        const enter = clipBox(i).y + 90 + 280;
        const b = clipBox(i);
        trail(ways.out[i], A(span(go, 0, 0.12)), R * 0.8, true);
        plug([b.x + b.w, b.y + b.h / 2], A(span(go, 0, 0.03)));
        const d = reach - 165 * (i + 1);
        const back = ways.out[i].length - 1 - Math.round((enter - d) / 10);
        if (o || go <= 0 || go >= 1 || d > LEN - 6 || back < 0) return;
        ride.push([i, d > enter ? ways.bus[Math.round(d / 10)] : ways.out[i][back], Math.min(1, back / 5), span(d, LEN - 60, LEN)]);
      });
      trail(ways.bus, o ? Math.max(o, span(reach, 0, LEN)) : span(reach, 0, LEN));
      plug([APP.x, TL.y + TL.h / 2], A(span(p, T.app[0], T.app[1])));
      ride.forEach(([i, [x, y], grow, leave]) => {
        const im = shots.current[i];
        if (!im?.naturalWidth) return;
        const [a, b, f] = pr(x, y);
        const [ww, hh] = [140 * k * f * (0.4 + 0.6 * grow) * (1 - leave), 105 * k * f * (0.4 + 0.6 * grow) * (1 - leave)];
        if (ww < 2) return;
        g.save();
        g.beginPath();
        g.roundRect(a - ww / 2, b - hh / 2, ww, hh, 7 * k);
        g.clip();
        g.drawImage(im, a - ww / 2, b - hh / 2, ww, hh);
        g.restore();
      });
    }

    // 6. The cut: the playhead runs over the clips and develops them.
    const m = Math.max(ease(at(p, "app")), o);
    if (p > 0.566 && p < T.toReel[0] && m < 1) strip(m);
    const built = A(span(p, 0.782, 0.803));
    css(q(".b5-app"), "app", "opacity", built.toFixed(3));

    // 7. The reel, and the way back round.
    if (p > 0.8 || o > 0) {
      plug([APP.x + APP.w, 1050], A(span(p, 0.828, 0.838)));
      trail(ways.toReel, A(at(p, "toReel")));
      plug([REEL.x, 1050], A(span(p, 0.864, 0.87)));
      css(q(".b5-reel"), "reel", "opacity", A(span(p, 0.852, 0.866)).toFixed(3));
    }
    if (p > T.map[0] || o > 0) {
      plug([REEL.x + REEL.w / 2, REEL.y + REEL.h], A(span(p, 0.925, 0.932)));
      trail(ways.loop, A(at(p, "loop")));
      plug(ways.loop[ways.loop.length - 1], A(span(p, 0.98, 0.985)));
    }
    css(w, "words", "--words", (phone ? 0 : A(span(p, 0.95, 0.972))).toFixed(3));

    /** Line i's letters run along its own line and fill the frame with the picture: characters, dots, clip. */
    function fly(t: number, i: number, b: { x: number; y: number; w: number; h: number }) {
      const [tones, from, way] = [s!.clipTones[i], s!.letters[i], ways.fan[i]];
      const mean = light ? tones.reduce((a, v) => a + tone(v), 0) / tones.length : 0;
      const hold = mean > 0.42 ? 0.42 / mean : 1;
      const [cw, ch] = [b.w / CC, b.h / CR];
      const round = new Path2D();
      g.globalAlpha = 1 - span(t, 0.92, 1);
      g.fillStyle = accent;
      g.textAlign = "center";
      g.textBaseline = "middle";
      let font = "";
      for (let n = 0; n < CC * CR; n++) {
        const rnd = ((n * 7919) % 101) / 101;
        const u = clamp((t - 0.05 - rnd * 0.3) / 0.36);
        if (u <= 0 && n >= from.length) continue;
        // The row's own letters leave from where they're written; the rest come out where its line starts.
        const [ax, ay, letter] = from[n % from.length];
        const [sx, sy] = n < from.length ? [ax, ay] : way[0];
        const f = ease(u);
        const [wx, wy] = way[Math.round(f * (way.length - 1))];
        const [dx, dy] = [b.x + ((n % CC) + 0.5) * cw, b.y + (Math.floor(n / CC) + 0.5) * ch];
        const [ka, kb] = [Math.pow(1 - f, 3), Math.pow(f, 5)];
        const [x, y] = pr(wx + (sx - way[0][0]) * ka + (dx - b.x) * kb, wy + (sy - way[0][1]) * ka + (dy - (b.y + b.h / 2)) * kb);
        if (!seen(x, y)) continue;
        const v = tone(tones[n]) * hold;
        if (span(t, 0.7, 0.88) > rnd) {
          const r = Math.sqrt(clamp(v)) * cw * 0.5 * k;
          round.moveTo(x + r, y);
          round.arc(x, y, r, 0, 7);
        } else {
          const size = Math.round(mix(28, ch * 1.35, Math.min(1, f * 4)) * k * 2) / 2;
          const want = `${f < 0.1 ? 500 : 600} ${size}px ${f < 0.1 ? face : MONO}`;
          if (want !== font) g.font = font = want;
          g.fillText(f < 0.75 ? letter : RAMP[clamp(Math.floor(v * 9), 0, 8)], x, y);
        }
      }
      g.fill(round);
      g.globalAlpha = 1;
    }

    function strip(m: number) {
      const im = sheet.current;
      if (!im?.naturalWidth) return;
      const [cellW, cellH] = [im.naturalWidth / 8, im.naturalHeight / 8];
      const head = headAt(p, m);
      const inn = span(p, 0.568, 0.592);
      const look = inn * (1 - span(m, 0.82, 1));
      // A floor of dots for it to stand on.
      const floor = look * (1 - span(m, 0, 0.5));
      if (floor > 0) {
        g.fillStyle = dot;
        g.globalAlpha = floor * (light ? 0.5 : 0.75);
        g.beginPath();
        const step = 5.2;
        const x0 = Math.floor((cam.x - vw / k) / step) * step;
        for (let z = 26; z > -78; z -= step)
          for (let x = x0; x < cam.x + vw / k; x += step) {
            const [a, b, f] = pr(x, TL.y + TL.h + 9, z);
            const fade = 1 - Math.abs(z + 6) / 80 - Math.abs(a - vw / 2) / (vw * 0.75);
            const r = 1.7 * f * fade;
            if (r < 0.4 || !seen(a, b)) continue;
            g.moveTo(a + r, b);
            g.arc(a, b, r, 0, 7);
          }
        g.fill();
      }
      g.globalAlpha = look;
      const ck = at(p, "check");
      const lift = span(p, 0.668, 0.682) * (1 - span(p, 0.718, 0.73));
      const round = new Path2D();
      for (let i = 0; i < SHOTS; i++) {
        const [x, wd] = place(i, m);
        const [l] = pr(x, TL.y);
        const [r] = pr(x + wd, TL.y);
        if (r < -20 || l > vw + 20) continue;
        const off = i === OFF;
        const y0 = TL.y - (off ? lift * 5 : 0);
        const shot = off && ck < 0.5 ? WRONG : i;
        const sx = (shot % 8) * cellW;
        const sy = Math.floor(shot / 8) * cellH;
        // The middle of the frame, cut to the width the clip has.
        const part = Math.min(1, wd / ((TL.h * cellW) / cellH));
        const seenTo = off && ck > 0 && ck < 1 ? 0 : clamp((head - x) / wd);
        const picture = (u0: number, u1: number) => {
          const n = Math.max(1, Math.ceil(((u1 - u0) * (r - l)) / (cam.turn > 0.02 ? 7 : 400)));
          for (let j = 0; j < n; j++) {
            const [a, b] = [mix(u0, u1, j / n), mix(u0, u1, (j + 1) / n)];
            const [xa, ya, fa] = pr(x + a * wd, y0);
            const [xb, , fb] = pr(x + b * wd, y0);
            const hh = TL.h * k * ((fa + fb) / 2);
            g.drawImage(im, sx + cellW * (0.5 - part / 2 + a * part) + 1, sy + 1, Math.max(1, cellW * part * (b - a) - 1), cellH - 2, xa, midY + (y0 - cam.y) * k * ((fa + fb) / 2) + 0 * ya, xb - xa + 0.7, hh);
          }
        };
        const spread = (from: number, to: number, fill: (u: number) => number) => {
          const tones = s!.shotTones[shot];
          if (!tones) return;
          const cols = Math.max(1, Math.round((TC * part * (r - l > 0 ? 1 : 1))));
          for (let cx = 0; cx < cols; cx++) {
            const u = (cx + 0.5) / cols;
            if (u < from || u > to) continue;
            const src = clamp(Math.floor(TC * (0.5 - part / 2 + u * part)), 0, TC - 1);
            for (let cy = 0; cy < TR; cy++) {
              const [a, b, f] = pr(x + u * wd, y0 + ((cy + 0.5) / TR) * TL.h);
              const rr = Math.sqrt(clamp(tone(tones[cy * TC + src]))) * (TL.h / TR) * 0.47 * k * f * fill(u);
              if (rr < 0.4) continue;
              round.moveTo(a + rr, b);
              round.arc(a, b, rr, 0, 7);
            }
          }
        };
        if (off && ck > 0 && ck < 1) {
          // The wrong one is wiped to dots, then the right one develops.
          const u = ck < 0.5 ? span(ck, 0, 0.42) : span(ck, 0.58, 1);
          if (ck < 0.5) {
            if (u < 1) picture(u, 1);
            spread(0, u, () => 1);
          } else {
            if (u > 0) picture(0, u);
            spread(u, 1, () => 1);
          }
        } else {
          if (seenTo > 0) picture(0, seenTo);
          if (seenTo < 1) spread(seenTo, 1, () => inn);
        }
        if (off && lift > 0) {
          const [a, ya, fa] = pr(x - 1.2, y0 - 1.2);
          const [b, yb, fb] = pr(x + wd + 1.2, y0 - 1.2);
          const tall = (TL.h + 2.4) * k;
          g.globalAlpha = look * lift;
          g.strokeStyle = text;
          g.lineWidth = 3;
          g.lineJoin = "round";
          g.beginPath();
          g.moveTo(a, ya);
          g.lineTo(b, yb);
          g.lineTo(b, yb + tall * fb);
          g.lineTo(a, ya + tall * fa);
          g.closePath();
          g.stroke();
          g.globalAlpha = look;
        }
        // Under a planned clip, the line it answers.
        const n = lineOf(i);
        const said = n >= 0 ? span(head, x - 2, x + 14) * (1 - span(m, 0, 0.3)) : 0;
        if (said > 0) {
          const [a, b, f] = pr(x + 1, TL.y + TL.h + 7.5);
          g.globalAlpha = look * said;
          g.textAlign = "left";
          g.textBaseline = "middle";
          g.font = `600 ${clamp(6.6 * k, 15, 25) * f}px ${face}`;
          const name = `${n + 1}  ${PLAN[n].t}`;
          const wide = g.measureText(name).width;
          g.fillStyle = ink.current!.bg;
          g.fillRect(a - 8, b - 15 * f, wide + 30, 30 * f);
          g.fillStyle = off || head < x + wd + 6 ? text : muted;
          g.fillText(name, a, b);
          const ok = off ? span(ck, 0.8, 1) : span(head, x + wd * 0.8, x + wd);
          if (ok > 0) {
            g.globalAlpha = look * said * ok;
            g.strokeStyle = accent;
            g.lineWidth = 3 * f;
            g.lineCap = g.lineJoin = "round";
            g.beginPath();
            g.moveTo(a + wide + 9, b);
            g.lineTo(a + wide + 14, b + 5);
            g.lineTo(a + wide + 23, b - 6);
            g.stroke();
          }
          g.globalAlpha = look;
        }
      }
      g.fillStyle = dot;
      g.fill(round);
      // The playhead is the head of the line.
      const [a, ya, f] = pr(head, TL.y - 7);
      const [, yb] = pr(head, TL.y + TL.h + 4);
      g.globalAlpha = inn * (1 - span(m, 0.9, 1));
      g.fillRect(a - 1.8 * f, ya, 3.6 * f, yb - ya);
      g.beginPath();
      g.arc(a, ya, Math.max(5, 2.6 * k) * f, 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }
  }, [theme]);

  // One loop draws: the film follows the scroll a touch softly, and a board someone moved glides to where they put it.
  const raf = useRef(0);
  const aim = useRef(0);
  const run = useCallback(() => {
    if (raf.current) return;
    const step = () => {
      raf.current = 0;
      const s = st.current;
      if (!s) return;
      const d = aim.current - s.p;
      s.p = Math.abs(d) < 0.00004 || Math.abs(d) > 0.12 ? aim.current : s.p + d * 0.24;
      const f = s.free;
      const goal = f.on ? 1 : 0;
      f.o = Math.abs(goal - f.o) < 0.004 ? goal : f.o + Math.sign(goal - f.o) * Math.min(Math.abs(goal - f.o), 0.045);
      const [dx, dy, ds] = [f.to.x - f.now.x, f.to.y - f.now.y, f.to.s / f.now.s];
      const still = Math.hypot(dx, dy) * f.now.s < 0.2 && Math.abs(ds - 1) < 0.001;
      f.now = still ? { ...f.to } : { ...f.now, x: f.now.x + dx * 0.28, y: f.now.y + dy * 0.28, s: f.now.s * Math.pow(ds, 0.28) };
      paint();
      if (s.p !== aim.current || f.o !== goal || (f.o > 0 && !still)) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  useEffect(() => {
    if (reduced) return;
    let live = true;
    const lay = () => {
      const w = world.current;
      if (!w) return;
      const phone = window.innerWidth < 900;
      const old = st.current;
      const sources = Array.from(w.querySelectorAll<HTMLElement>(".b5-src")).map((el, i): Source => {
        const src = SOURCES[i];
        const [x, y] = phone ? src.m : src.at;
        const wd = phone ? src.mw : src.w;
        const h = (wd * src.h) / src.w;
        Object.assign(el.style, { left: `${x - wd / 2}px`, top: `${y - h / 2}px`, width: `${wd}px`, height: `${h}px` });
        const side = x < 0 ? -1 : 1;
        let d: string;
        if (phone || Math.abs(x) < 478) {
          // Over or under the box: straight down into it.
          const up = y < 0 ? -1 : 1;
          const [y0, y1, x1] = [y - (up * h) / 2 - up * 8, up * (BOX.h / 2 + 4), x * 0.72];
          d = `M${x},${y0} C${x},${mix(y0, y1, 0.6)} ${x1},${mix(y0, y1, 0.4)} ${x1},${y1}`;
        } else {
          const [x0, x1] = [x - (side * wd) / 2 - side * 8, side * (BOX.w / 2 + 4)];
          // On the right the line out has the middle to itself.
          const y1 = clamp(y * 0.15, -60, 60) + (side > 0 ? Math.sign(y) * 10 : 0);
          const bend = side * 478;
          d = `M${x0},${y} L${bend},${y} C${side * 390},${y} ${side * 420},${y1} ${x1},${y1}`;
        }
        const imgs = el.querySelectorAll<HTMLElement>("img");
        return { x, y, w: wd, h, way: along(d, 9), tones: old?.sources[i]?.tones ?? [], far: !!src.far, soft: imgs[0], sharp: imgs[1], el };
      });
      cache.current.clear();
      const face = getComputedStyle(cv.current!).fontFamily;
      const g = document.createElement("canvas").getContext("2d")!;
      g.font = `500 28px ${face}`;
      const letters = PLAN.map((l, i) =>
        Array.from(l.t).flatMap((ch, n): [number, number, string][] => (ch === " " ? [] : [[LIST.x + 84 + g.measureText(l.t.slice(0, n)).width + g.measureText(ch).width / 2, rowY(i), ch]])),
      );
      const ten = (pts: Pt[]) => dots(pts, 10);
      const zero: Cam = { x: 0, y: 0, s: 1, turn: 0 };
      st.current = {
        p: old?.p ?? aim.current,
        intro: old?.intro ?? 0,
        phone,
        sources,
        letters,
        ways: { toIdeas: ten(WAY.toIdeas), split: WAY.split.map(ten), toList: ten(WAY.toList), fan: WAY.fan.map(ten), out: WAY.out.map(ten), bus: ten(WAY.bus), toReel: ten(WAY.toReel), loop: ten(WAY.loop) },
        clipTones: old?.clipTones ?? [],
        shotTones: old?.shotTones ?? [],
        free: old?.free ?? { on: false, o: 0, now: zero, to: zero, from: null },
        cam: old?.cam ?? zero,
      };
      paint();
    };
    lay();
    document.fonts.ready.then(() => live && lay());
    window.addEventListener("resize", lay);
    // The first screen: the pictures at the edges come up out of dots, once.
    const read = (im: HTMLImageElement, cols: number, rows: number, box?: [number, number, number, number]) => {
      const c = document.createElement("canvas");
      [c.width, c.height] = [cols, rows];
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, ...(box ?? [0, 0, im.naturalWidth, im.naturalHeight]), 0, 0, cols, rows);
      const d = g.getImageData(0, 0, cols, rows).data;
      return Array.from({ length: cols * rows }, (_, n) => ((d[n * 4] * 0.3 + d[n * 4 + 1] * 0.59 + d[n * 4 + 2] * 0.11) / 255) * (d[n * 4 + 3] / 255));
    };
    let up = 0;
    const soft = Array.from(world.current?.querySelectorAll<HTMLImageElement>(".b5-soft") ?? []);
    Promise.all(
      soft.map((im, i) =>
        im.decode().then(
          () => {
            const [a, b] = [im.naturalWidth, im.naturalHeight];
            const pad = (a * 0.18) / 1.36;
            if (st.current) st.current.sources[i].tones = read(im, SC, Math.round((SC * SOURCES[i].h) / SOURCES[i].w), [pad, pad, a - pad * 2, b - pad * 2]);
          },
          () => {},
        ),
      ),
    ).then(() => {
      const t0 = performance.now() + 150;
      const step = () => {
        const s = st.current;
        if (!live || !s) return;
        s.intro = clamp((performance.now() - t0) / 1900);
        paint();
        if (s.intro < 1) up = requestAnimationFrame(step);
      };
      step();
    });
    return () => {
      live = false;
      cancelAnimationFrame(up);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      window.removeEventListener("resize", lay);
    };
  }, [reduced, paint]);

  // The rest comes once the page has opened.
  useEffect(() => {
    if (!idle || reduced) return;
    let live = true;
    const tones = (im: HTMLImageElement, cols: number, rows: number, box: [number, number, number, number]) => {
      const c = document.createElement("canvas");
      [c.width, c.height] = [cols, rows];
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, ...box, 0, 0, cols, rows);
      const d = g.getImageData(0, 0, cols, rows).data;
      return Array.from({ length: cols * rows }, (_, n) => (d[n * 4] * 0.3 + d[n * 4 + 1] * 0.59 + d[n * 4 + 2] * 0.11) / 255);
    };
    const get = (src: string) => {
      const im = new Image();
      im.src = src;
      return im.decode().then(() => im);
    };
    PLAN.forEach((_, i) =>
      get(`/w3/board/shot-${i}.webp`).then((im) => {
        if (!live || !st.current) return;
        shots.current[i] = im;
        st.current.clipTones[i] = tones(im, CC, CR, [0, 0, im.naturalWidth, im.naturalHeight]);
        paint();
      }, () => {}),
    );
    get("/w3/day/sheet-l.webp").then((im) => {
      if (!live || !st.current) return;
      const [a, b] = [im.naturalWidth / 8, im.naturalHeight / 8];
      for (let i = 0; i < SHOTS; i++) st.current.shotTones[i] = tones(im, TC, TR, [(i % 8) * a, Math.floor(i / 8) * b, a, b]);
      sheet.current = im;
      paint();
    }, () => {});
    return () => {
      live = false;
    };
  }, [idle, reduced, paint]);

  useEffect(() => paint(), [theme, paint]);

  /** Let go of the board: the film picks up where it was. */
  const close = useCallback(() => {
    if (!st.current?.free.on) return;
    st.current.free.on = false;
    setOpen(false);
    run();
  }, [run]);

  const onScrub = useCallback(
    (v: number) => {
      const s = st.current;
      aim.current = v;
      if (s?.free.on && Math.abs(v - s.p) > 0.0008) close();
      setBegun(v > 0.028);
      setCue(CUES.findIndex((c) => v >= c.from && v < c.to));
      const h = stage.current;
      const was = h?.hasAttribute("data-off");
      if (h && was !== v > 0.03) {
        h.toggleAttribute("data-off", v > 0.03);
        window.dispatchEvent(new CustomEvent("b5-far", { detail: v > 0.03 }));
      }
      const vid = video.current;
      if (vid) {
        if (v > 0.8 && vid.preload === "none") vid.preload = "auto";
        if (v > 0.862 && v < 0.93) {
          if (vid.paused && !vid.dataset.held && !vid.ended) vid.play().catch(() => {});
        } else {
          if (!vid.paused) vid.pause();
          if (v < 0.8 || v > 0.99) delete vid.dataset.held;
          if (v < 0.8 && vid.currentTime) vid.currentTime = 0;
        }
      }
      if (!reduced) run();
    },
    [close, run, reduced],
  );
  useScrub(root, onScrub);

  /** Take hold of the board, from exactly where the film's camera is. */
  const take = useCallback(() => {
    const s = st.current;
    if (!s || s.free.on) return s;
    // From close up on the timeline it opens on the app that timeline is in.
    const c = cv.current;
    const now = c && s.p > 0.575 && s.p < T.app[1] ? appCam(s.phone, sizes(c.clientWidth, c.clientHeight, s.phone).fit) : { ...s.cam, turn: 0 };
    s.free.on = true;
    s.free.now = s.free.o ? s.free.now : now;
    s.free.to = { ...s.free.now };
    if (!s.free.o) s.free.from = { ...s.free.now };
    setOpen(true);
    setZoom(Math.round(s.free.to.s * 100));
    return s;
  }, []);
  const move = useCallback(
    (to: Partial<Cam>, hard = false) => {
      const s = take();
      const c = cv.current;
      if (!s || !c) return;
      const { whole } = sizes(c.clientWidth, c.clientHeight, s.phone);
      const next = { ...s.free.to, ...to };
      next.s = clamp(next.s, whole * 0.9, 5);
      // The further out you are, the closer it keeps to the middle, so the board is never lost.
      const loose = 0.14 + 0.86 * span(next.s, whole, whole * 3);
      const hold = (v: number, a: number, b: number) => clamp(v, mix((a + b) / 2, a, loose), mix((a + b) / 2, b, loose));
      next.x = hold(next.x, ALL.x0, ALL.x1);
      next.y = hold(next.y, ALL.y0, ALL.y1);
      s.free.to = next;
      if (hard) s.free.now = { ...next };
      setZoom(Math.round(next.s * 100));
      run();
    },
    [run, take],
  );
  /** Zoom by a factor, holding on to the point under the pointer. */
  const zoomBy = useCallback(
    (f: number, sx?: number, sy?: number, hard = false) => {
      const s = take();
      const c = cv.current;
      if (!s || !c) return;
      const [vw, vh] = [c.clientWidth, c.clientHeight];
      const { whole } = sizes(vw, vh, s.phone);
      const [dx, dy] = [(sx ?? vw / 2) - vw / 2, (sy ?? middle(vh, 1, 1)) - middle(vh, 1, 1)];
      const a = s.free.to;
      const z = clamp(a.s * f, whole * 0.9, 5);
      move({ s: z, x: a.x + dx / a.s - dx / z, y: a.y + dy / a.s - dy / z }, hard);
    },
    [move, take],
  );
  const all = useCallback(() => {
    const [s, c] = [st.current, cv.current];
    if (!s || !c) return;
    const { whole } = sizes(c.clientWidth, c.clientHeight, s.phone);
    move({ x: (ALL.x0 + ALL.x1) / 2, y: (ALL.y0 + ALL.y1) / 2, s: whole });
    s.free.from = null; // asked for, so it stays open
  }, [move]);
  /** Let go of close to where it was taken: a slip, or they came back. The film has it again. */
  const settle = useCallback((fingers = false) => {
    const f = st.current?.free;
    if (!f?.on || !f.from) return;
    if (Math.abs(Math.log(f.to.s / f.from.s)) < (fingers ? 0.22 : 0.1) && Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y) * f.to.s < (fingers ? 90 : 48)) close();
  }, [close]);
  /** The part of the board under a point on the screen. */
  const partAt = useCallback(([sx, sy]: Pt) => {
    const [s, c] = [st.current, cv.current];
    if (!s || !c) return;
    const { x, y, s: k } = s.cam;
    const [bx, by] = [x + (sx - c.clientWidth / 2) / k, y + (sy - middle(c.clientHeight, 1, 1)) / k];
    const off = ([x0, y0, x1, y1]: (typeof PARTS)[number]["box"]) => Math.hypot(Math.max(x0 - bx, 0, bx - x1), Math.max(y0 - by, 0, by - y1)) * k;
    return PARTS.filter((q) => off(q.box) < 12).sort((a, b) => off(a.box) - off(b.box))[0];
  }, []);
  /** A click on the open board: on a part, the story goes on from there; anywhere else, from where it was. */
  const pick = useCallback(
    (at: Pt) => {
      const [s, el] = [st.current, root.current];
      if (!s?.free.on || !el) return;
      const part = partAt(at);
      if (part && (aim.current < part.from || aim.current >= part.to)) {
        const r = el.getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + r.top + part.p * (r.height - window.innerHeight), behavior: "instant" });
        s.p = aim.current = part.p;
      }
      close();
    },
    [close, partAt],
  );

  useEffect(() => {
    const el = stage.current;
    if (!el || reduced) return;
    const where = (e: { clientX: number; clientY: number }): Pt => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const held = new Map<number, Pt>();
    let [ax, ay, last, pinched, sideways, rest] = [0, 0, 0, 0, false, 0];
    const wheel = (e: WheelEvent) => {
      const pinch = e.ctrlKey || e.metaKey;
      if (!pinch && !st.current?.free.on) return; // the scroll runs the film
      e.preventDefault();
      const now = performance.now();
      const unit = e.deltaMode === 1 ? 18 : 1;
      const [dx, dy] = [e.deltaX * unit, e.deltaY * unit];
      if (pinch) {
        const mouse = e.deltaMode === 1 || (!e.deltaX && Math.abs(e.deltaY) >= 80 && Number.isInteger(e.deltaY));
        zoomBy(Math.exp(-clamp(dy, -160, 160) * (mouse ? 0.0022 : 0.011)), ...where(e));
        pinched = now;
        clearTimeout(rest);
        rest = window.setTimeout(settle, 240);
        return;
      }
      if (held.size || now - pinched < 200) return; // the tail of a pinch, or a finger still on it
      // Scrolling always runs the story, so it closes the board. Sideways, it moves the board along.
      if (now - last > 180) [ax, ay, sideways] = [0, 0, false];
      [ax, ay, last] = [ax + dx, ay + dy, now];
      if (sideways || (Math.abs(ax) > 6 && Math.abs(ax) > Math.abs(ay))) {
        sideways = true;
        const to = st.current!.free.to;
        move({ x: to.x + dx / to.s }, true);
      } else if (Math.abs(ay) > 6) {
        close();
        window.scrollBy(0, ay);
      }
    };
    let start: Pt = [0, 0];
    /** This press has moved the board, or had two fingers in it: not a click. */
    let moved = false;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input") || (e.pointerType === "mouse" && e.button !== 0)) return;
      if (e.pointerType === "mouse" && (e.target as HTMLElement).closest("h1,.b5-lede")) return;
      held.set(e.pointerId, where(e));
      if (held.size === 1) [start, moved] = [where(e), false];
      else moved = true;
      if (e.pointerType === "mouse") e.preventDefault();
    };
    const drag = (e: PointerEvent) => {
      const was = held.get(e.pointerId);
      if (!was) {
        const over = e.pointerType === "mouse" && st.current?.free.on && el.contains(e.target as Node) && !!partAt(where(e));
        if (el.hasAttribute("data-over") !== !!over) el.toggleAttribute("data-over", !!over);
        return;
      }
      const now = where(e);
      const on = st.current?.free.on;
      if (e.pointerType !== "mouse" && held.size < 2 && !on) return; // one finger scrolls the page
      if (held.size > 1) {
        const other = [...held].find(([id]) => id !== e.pointerId)![1];
        const [a, b] = [Math.hypot(was[0] - other[0], was[1] - other[1]), Math.hypot(now[0] - other[0], now[1] - other[1])];
        held.set(e.pointerId, now);
        if (a > 10) zoomBy(b / a, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2, true);
        return;
      }
      if (!moved && Math.hypot(now[0] - start[0], now[1] - start[1]) < 6) return;
      moved = true;
      held.set(e.pointerId, now);
      const s = take();
      if (!s) return;
      el.setAttribute("data-drag", "");
      move({ x: s.free.to.x - (now[0] - was[0]) / s.free.to.s, y: s.free.to.y - (now[1] - was[1]) / s.free.to.s }, true);
    };
    const drop = (e: PointerEvent) => {
      if (!held.delete(e.pointerId) || held.size) return;
      el.removeAttribute("data-drag");
      if (moved) settle(e.pointerType !== "mouse");
      else if (e.type === "pointerup") pick(where(e));
    };
    // Two fingers belong to the board; one keeps scrolling the page until the board is open.
    const touch = (e: TouchEvent) => {
      if ((e.touches.length > 1 || st.current?.free.on) && e.cancelable) e.preventDefault();
    };
    const key = (e: KeyboardEvent) => {
      const s = st.current;
      if (!s?.free.on || e.metaKey || e.ctrlKey || e.altKey) return;
      const step = 90 / s.free.to.s;
      const does: Record<string, () => void> = {
        Escape: close,
        "+": () => zoomBy(1.3),
        "=": () => zoomBy(1.3),
        "-": () => zoomBy(1 / 1.3),
        "0": all,
        ArrowLeft: () => move({ x: s.free.to.x - step }),
        ArrowRight: () => move({ x: s.free.to.x + step }),
        ArrowUp: () => move({ y: s.free.to.y - step }),
        ArrowDown: () => move({ y: s.free.to.y + step }),
      };
      if (!does[e.key]) return;
      e.preventDefault();
      does[e.key]();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("touchmove", touch, { passive: false });
    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(rest);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("touchmove", touch);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      window.removeEventListener("keydown", key);
    };
  }, [reduced, zoomBy, move, take, close, all, settle, partAt, pick]);

  const press = () => {
    const v = video.current;
    if (!v) return;
    if (v.ended) v.currentTime = 0;
    if (v.paused) {
      delete v.dataset.held;
      v.play().catch(() => {});
    } else {
      v.dataset.held = "1";
      v.pause();
    }
  };

  return (
    <section className="b5-film" ref={root} aria-label="How a reel gets made in Cobble, from idea to posted">
      <div className="b5-stage" ref={stage} data-open={open || undefined}>
        <div className="b5-world" ref={world} aria-hidden="true">
          {SOURCES.map((s) => (
            <div key={s.src} className="b5-src">
              <img className="b5-soft" src={`/w3/board/${s.src}-soft.webp`} alt="" width={180} height={Math.round((180 * s.h) / s.w)} />
              <Later src={`/w3/board/${s.src}.webp`} width={s.w} height={s.h} />
            </div>
          ))}
          <div className="b5-box" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}>
            <span className="b5-told" />
          </div>
          {IDEAS.map((t, i) => (
            <div key={t} className="b5-idea" style={{ left: IDEA.x, top: (i - 1) * IDEA.step - IDEA.h / 2, width: IDEA.w, height: IDEA.h }}>
              {t}
            </div>
          ))}
          <ol className="b5-list" style={{ left: LIST.x, top: LIST.y, width: LIST.w, padding: `${LIST.pad}px 0` }}>
            {PLAN.map((l, i) => (
              <li key={l.t} style={{ height: LIST.row }}>
                <span>{i + 1}</span>
                {l.t}
              </li>
            ))}
          </ol>
          {PLAN.map((l, i) => {
            const b = clipBox(i);
            return (
              <div key={l.t} className="b5-clip" style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
                <Later src={`/w3/board/shot-${i}.webp`} width={880} height={660} />
              </div>
            );
          })}
          <div className="b5-app" style={{ left: APP.x, top: APP.y, width: APP.w, height: APP.h }}>
            <Later src="/w3/day/app.webp" width={2400} height={1500} />
          </div>
          <video ref={video} className="b5-reel" style={{ left: REEL.x, top: REEL.y, width: REEL.w, height: REEL.h }} src="/w3/board/reel.mp4" poster={idle ? "/w3/board/reel.jpg" : undefined} width={720} height={1280} muted playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <strong className="b5-words">One line, idea to posted.</strong>
        </div>
        <canvas ref={cv} aria-hidden="true" />

        <div className="b5-hero">{hero}</div>
        <ol className="b5-cues">
          {CUES.map((c, i) => (
            <li key={c.text} data-on={(cue === i && !open) || undefined} inert={cue !== i || open}>
              <p>{c.text}</p>
              {c.reel && (
                <button type="button" onClick={press}>
                  {playing ? "Pause" : "Play"}
                </button>
              )}
              {c.end && (
                <button type="button" onClick={all}>
                  Move around the board
                </button>
              )}
            </li>
          ))}
        </ol>
        <div className="b5-tools" data-on={begun || open || undefined} inert={!begun && !open} role="group" aria-label="The board">
          <button type="button" aria-label="Zoom out" onClick={() => (zoomBy(1 / 1.5), settle())}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 12h14" />
            </svg>
          </button>
          {open && <span role="status">{zoom}%</span>}
          <button type="button" aria-label="Zoom in" onClick={() => (zoomBy(1.5), settle())}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 12h14M12 5v14" />
            </svg>
          </button>
          <button type="button" aria-label="See the whole board" onClick={all}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        </div>
        <div className="b5-back" data-on={open || undefined} inert={!open}>
          <button type="button" onClick={close}>
            Back to the story
          </button>
          <p>Or just scroll. Click a part to go to it.</p>
        </div>
      </div>
    </section>
  );
}

function sizes(vw: number, vh: number, phone: boolean) {
  return {
    fit: phone ? clamp(Math.min(vw / 375, (vh - 64) / 700), 0.7, 1.9) : clamp(Math.min(vw / 1440, (vh - 64) / 836), 0.55, 1.7),
    whole: Math.min((vw - 32) / (ALL.x1 - ALL.x0), (vh - 64 - 116) / (ALL.y1 - ALL.y0)),
  };
}
/** The height on the screen the camera looks at: under the bar, over the words. */
function middle(vh: number, p: number, o: number) {
  return vh / 2 + mix(32, -20, Math.max(o, span(p, 0.03, 0.08)));
}
