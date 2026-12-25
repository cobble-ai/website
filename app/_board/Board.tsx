"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useIdle, useReducedMotion, useScrub, useTheme } from "./hooks";
import { Later } from "./Later";
import { ALL, APP, ASK, BOX, GOOD, HUSH_AT, IDEA, KEPT, LIST, PARTS, PAUSE, PLUS, REEL, RIDERS, SAID, SHOTS, SOURCES, STYLE, T, TL, TOLD, TRIES, WAY, appCam, at, camera, clamp, clipBox, closed, ease, headAt, mix, place, rowY, span, type Cam, type Pt } from "./world";

const RAMP = ".:-=+*#%@";
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const [CC, CR] = [40, 30]; // characters in a clip
const SC = 20; // dots across a picture at the edge
const [TC, TR] = [36, 27]; // dots in a clip on the timeline

type Cue = { from: number; to: number; text: string; reel?: boolean; end?: boolean };
const CUES: Cue[] = [
  { from: 0.058, to: 0.158, text: "Pick the clips you filmed. They all go in." },
  { from: 0.158, to: 0.246, text: "Cobble follows your style card." },
  { from: 0.262, to: 0.365, text: "It hears you say one line six times." },
  { from: 0.372, to: 0.478, text: "It looks at every try." },
  { from: 0.482, to: 0.52, text: "And keeps the good one." },
  { from: 0.528, to: 0.604, text: "That goes in the cut, with your other shots." },
  { from: 0.614, to: 0.682, text: "In order, with the captions on." },
  { from: 0.684, to: 0.728, text: "The pauses come out." },
  { from: 0.735, to: 0.824, text: "Your first cut is ready." },
  { from: 0.842, to: 0.884, text: "Want a change? Just ask." },
  { from: 0.898, to: 0.946, text: "Export it, and post it.", reel: true },
  { from: 0.96, to: 2, text: "This reel: 20 clips in, 5 minutes of editing.", end: true },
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
  ways: { toStyle: Pt[]; split: Pt[][]; follow: Pt[][]; toList: Pt[]; fan: Pt[][]; kept: Pt[]; rest: Pt[]; toAsk: Pt[]; toReel: Pt[] };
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
    css(q(".cb-box"), "box", "opacity", A(at(p, "box")).toFixed(3));
    const typed = q(".cb-told");
    const say = TOLD.slice(0, Math.round(TOLD.length * A(at(p, "type"))));
    if (typed && typed.textContent !== say) typed.textContent = say;
    css(w, "names", "--names", A(p < 0.5 ? span(p, 0.06, 0.085) : 1).toFixed(3));

    // 2. Your style card: three rules, and all of them go along.
    const { ways } = s;
    if (p > 0.12 || o > 0) {
      plug([BOX.x + BOX.w, 0], A(span(p, 0.125, 0.135)));
      trail(ways.toStyle, A(at(p, "toStyle")));
      const split = A(at(p, "split"));
      const follow = A(at(p, "follow"));
      ways.split.forEach((pts) => {
        trail(pts, split);
        plug(pts[pts.length - 1], span(split, 0.9, 1));
      });
      if (p > 0.196 || o > 0)
        ways.follow.forEach((pts) => {
          plug(pts[0], span(follow, 0, 0.15));
          trail(pts, follow);
        });
      css(q(".cb-card"), "card", "opacity", A(span(p, 0.166, 0.18)).toFixed(3));
      w.querySelectorAll<HTMLElement>(".cb-idea").forEach((el, i) => {
        css(el, `idea${i}`, "opacity", A(span(p, 0.172 + Math.abs(i - 1) * 0.006, 0.19 + Math.abs(i - 1) * 0.006)).toFixed(3));
        flag(el, "data-pick", split >= 1);
      });
    }

    // 3. What it heard: one line, six times.
    const drop = A(at(p, "drop"));
    if (p > 0.23 || o > 0) {
      trail(ways.toList, A(at(p, "toList")));
      plug([LIST.x, 0], A(span(p, 0.28, 0.286)));
      css(q(".cb-list"), "list", "opacity", A(span(p, 0.27, 0.284)).toFixed(3));
      w.querySelectorAll<HTMLElement>(".cb-list li").forEach((el, i) => {
        const d = T.rows[0] + i * 0.0075;
        css(el, `row${i}`, "opacity", A(span(p, d, d + 0.01)).toFixed(3));
        flag(el, "data-out", i !== KEPT && drop > 0.4);
      });
    }

    // 4. Every line runs out to its clip. The ones that broke off stay dots.
    if (p > 0.34 || o > 0) {
      const clips = w.querySelectorAll<HTMLElement>(".cb-clip");
      const each = (T.fly[1] - T.fly[0] - 0.05) / 5;
      TRIES.forEach((_, i) => {
        const a = T.fly[0] + i * each;
        const t = A(span(p, a, a + 0.05));
        const b = clipBox(i);
        const out = i === KEPT ? 0 : drop;
        g.globalAlpha = 1;
        if (out < 0.5) {
          trail(ways.fan[i], span(t, 0, 0.42), R * 0.8);
          plug([LIST.x + LIST.w, rowY(i)], span(t, 0, 0.1));
          plug([b.x, b.y + b.h / 2], span(t, 0.36, 0.46));
        } else trail(ways.fan[i], 0, R * 1.1);
        css(clips[i], `clip${i}`, "--on", (i === KEPT ? span(t, 0.9, 1) : 0).toFixed(2));
        css(clips[i], `clip${i}`, "--there", A(span(p, 0.355, 0.37)).toFixed(2));
        flag(clips[i], "data-kept", i === KEPT && drop > 0.4);
        if (t > 0 && (t < 1 || i !== KEPT) && s.clipTones[i] && s.letters[i]) fly(t, i, b, out);
      });
    }

    // 5. The good one rides down into the cut, and your other shots come in beside it.
    if (p > T.bus[0] - 0.004 || o > 0) {
      const [kept, rest] = [(ways.kept.length - 1) * 10, (ways.rest.length - 1) * 10];
      const go = at(p, "bus");
      const b = clipBox(KEPT);
      const N = RIDERS.length;
      // How far the first of them still has to go.
      const left = mix(kept - 165 * N, -165 * (N + 1) - 60, go);
      plug([b.x + b.w, b.y + b.h / 2], A(span(go, 0, 0.03)));
      trail(ways.rest, A(clamp(1 - (left - 130) / rest)));
      trail(ways.kept, A(clamp(1 - (left + 165 * N - 130) / kept)));
      plug([APP.x, TL.y + TL.h / 2], A(span(p, T.app[0], T.app[1])));
      if (!o && go > 0 && go < 1)
        [...RIDERS, -1].forEach((src, n) => {
          const [way, len] = src < 0 ? [ways.kept, kept] : [ways.rest, rest];
          const d = left + 165 * n;
          if (d < 6 || d > len) return;
          const im = src < 0 ? shots.current[KEPT] : s.sources[SOURCES.findIndex((x) => x.src === `clip-${src}`)].sharp as HTMLImageElement;
          if (!im?.naturalWidth) return;
          const [x, y, f] = pr(...way[Math.round((len - d) / 10)]);
          const size = k * f * (0.5 + 0.5 * span(len - d, 0, 60)) * span(d, 0, 60);
          const [ww, hh] = [(src < 0 ? 140 : 152) * size, (src < 0 ? 105 : 85) * size];
          if (ww < 2 || !seen(x, y, 120)) return;
          g.save();
          g.beginPath();
          g.roundRect(x - ww / 2, y - hh / 2, ww, hh, 7 * k);
          g.clip();
          g.drawImage(im, x - ww / 2, y - hh / 2, ww, hh);
          g.restore();
          if (src < 0) {
            g.strokeStyle = dot;
            g.lineWidth = Math.max(2, 4 * k);
            g.beginPath();
            g.roundRect(x - ww / 2, y - hh / 2, ww, hh, 7 * k);
            g.stroke();
          }
        });
    }

    // 6. The cut: the playhead runs over the clips and develops them. Then you see the app it's in.
    const m = Math.max(ease(at(p, "app")), o);
    css(q(".cb-app"), "app", "opacity", A(span(p, 0.797, 0.806)).toFixed(3));
    if (p > 0.578 || o > 0) strip(m);

    // 7. The change you ask for, and the reel.
    if (p > 0.8 || o > 0) {
      plug([APP.x + APP.w, WAY.toAsk[0][1]], A(span(p, 0.814, 0.824)));
      trail(ways.toAsk, A(at(p, "toAsk")));
      plug([ASK.x, WAY.toAsk[0][1]], A(span(p, 0.846, 0.85)));
      css(q(".cb-ask"), "ask", "opacity", A(span(p, 0.836, 0.852)).toFixed(3));
    }
    if (p > 0.85 || o > 0) {
      plug([ASK.x + ASK.w, WAY.toAsk[0][1]], A(span(p, 0.868, 0.876)));
      trail(ways.toReel, A(at(p, "toReel")));
      plug([REEL.x, WAY.toAsk[0][1]], A(span(p, 0.898, 0.904)));
      css(q(".cb-reel"), "reel", "opacity", A(span(p, 0.886, 0.9)).toFixed(3));
    }
    css(w, "words", "--words", (phone ? 0 : A(span(p, 0.956, 0.976))).toFixed(3));

    /** Line i's letters run along its own line and fill the frame with the picture: characters, dots, clip. */
    function fly(t: number, i: number, b: { x: number; y: number; w: number; h: number }, out: number) {
      const [tones, from, way] = [s!.clipTones[i], s!.letters[i], ways.fan[i]];
      const mean = light ? tones.reduce((a, v) => a + tone(v), 0) / tones.length : 0;
      const hold = mean > 0.42 ? 0.42 / mean : 1;
      const [cw, ch] = [b.w / CC, b.h / CR];
      const round = new Path2D();
      g.globalAlpha = i === KEPT ? 1 - span(t, 0.92, 1) : 1 - out * 0.55;
      g.fillStyle = out > 0.5 ? muted : accent;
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
      const [cellW, cellH] = [im.naturalWidth / 8, im.naturalHeight / 2];
      const head = headAt(p, m);
      const inn = Math.max(span(p, 0.582, 0.606), o);
      const floor = inn * (1 - span(m, 0, 0.5));
      // A floor of dots for it to stand on.
      if (floor > 0) {
        g.fillStyle = dot;
        g.globalAlpha = floor * (light ? 0.5 : 0.75);
        g.beginPath();
        const step = 3;
        const x0 = Math.floor((cam.x - vw / k) / step) * step;
        for (let z = 16; z > -48; z -= step)
          for (let x = x0; x < cam.x + vw / k; x += step) {
            const [a, b, f] = pr(x, TL.y + TL.h + 5.4, z);
            const fade = 1 - Math.abs(z + 6) / 50 - Math.abs(a - vw / 2) / (vw * 0.75);
            const r = 1.7 * f * fade;
            if (r < 0.4 || !seen(a, b)) continue;
            g.moveTo(a + r, b);
            g.arc(a, b, r, 0, 7);
          }
        g.fill();
        g.globalAlpha = 1;
      }
      // In the end it sits on the app's screen, and is cut off at its edges.
      const [sx0] = pr(APP.x, 0);
      const [sx1] = pr(APP.x + APP.w, 0);
      const c0 = mix(0, sx0, span(m, 0.55, 1));
      const c1 = mix(vw, sx1, span(m, 0.55, 1));
      g.save();
      g.beginPath();
      g.rect(c0, 0, c1 - c0, vh);
      g.clip();
      g.globalAlpha = inn;
      const cut = closed(p);
      const gone = o ? 1 : cut;
      const round = new Path2D();
      for (let i = 0; i < SHOTS; i++) {
        const [x, wd] = place(i, m, gone);
        const [l] = pr(x, TL.y);
        const [r] = pr(x + wd, TL.y);
        if (r < c0 - 20 || l > c1 + 20) continue;
        const [sx, sy] = [(i % 8) * cellW, Math.floor(i / 8) * cellH];
        const shown = Math.max(clamp((head - x) / wd), span(m, 0, 0.2));
        // The middle of the frame, as wide as the clip is. A clip longer than its frame repeats it, as in the app.
        const full = (TL.h * cellW) / cellH;
        const picture = (u0: number, u1: number) => {
          const tiles = Math.max(1, Math.ceil(wd / full));
          for (let n = 0; n < tiles; n++) {
            const [ta, tb] = [n * full, Math.min(wd, (n + 1) * full)];
            const [ua, ub] = [Math.max(u0 * wd, ta), Math.min(u1 * wd, tb)];
            if (ub <= ua) continue;
            const off = tiles > 1 ? 0 : (full - wd) / 2;
            const cols = Math.max(1, Math.ceil(((ub - ua) / wd) * (r - l) / (cam.turn > 0.02 ? 7 : 4000)));
            for (let j = 0; j < cols; j++) {
              const [a, b] = [mix(ua, ub, j / cols), mix(ua, ub, (j + 1) / cols)];
              const [xa, , fa] = pr(x + a, TL.y);
              const [xb, , fb] = pr(x + b, TL.y);
              const f = (fa + fb) / 2;
              const from = ((a - ta + off) / full) * cellW;
              g.drawImage(im, sx + clamp(from, 1, cellW - 2), sy + 1, Math.max(1, Math.min(((b - a) / full) * cellW, cellW - 1 - from)), cellH - 2, xa, midY + (TL.y - cam.y) * k * f, xb - xa + (j < cols - 1 ? 0.7 : 0), TL.h * k * f);
            }
          }
        };
        if (shown > 0) picture(0, shown);
        const tones = s!.shotTones[i];
        if (shown < 1 && tones) {
          const part = Math.min(1, wd / full);
          const cols = Math.max(1, Math.round(TC * part));
          for (let cx = 0; cx < cols; cx++) {
            const u = (cx + 0.5) / cols;
            if (u < shown) continue;
            const src = clamp(Math.floor(TC * (0.5 - part / 2 + u * part)), 0, TC - 1);
            for (let cy = 0; cy < TR; cy++) {
              const [a, b, f] = pr(x + u * wd, TL.y + ((cy + 0.5) / TR) * TL.h);
              const rr = Math.sqrt(clamp(tone(tones[cy * TC + src]))) * (TL.h / TR) * 0.47 * k * f * inn;
              if (rr < 0.4) continue;
              round.moveTo(a + rr, b);
              round.arc(a, b, rr, 0, 7);
            }
          }
        }
        // What's said on it.
        const says = SAID[i];
        const said = says ? span(head, x - 1, x + 7) * (1 - span(m, 0, 0.3)) : 0;
        if (said > 0) {
          const [a, b, f] = pr(x + 0.5, TL.y + TL.h + 4.4);
          g.globalAlpha = inn * said;
          g.textAlign = "left";
          g.textBaseline = "middle";
          g.font = `600 ${clamp(4 * k, 15, 24) * f}px ${face}`;
          const wide = g.measureText(says).width;
          g.fillStyle = ink.current!.bg;
          g.fillRect(a - 8, b - 15 * f, wide + (i === GOOD ? 40 : 16), 30 * f);
          g.fillStyle = text;
          g.fillText(says, a, b);
          if (i === GOOD) tick(a + wide + 10, b, f);
          g.globalAlpha = inn;
        }
      }
      // The pause: nothing but quiet dots. It's marked, then it closes.
      const w0 = PAUSE * (1 - cut);
      if (m === 0 && p < T.on[0] && w0 > 0.2) {
        const mark = span(p, 0.672, 0.684);
        const wipe = span(at(p, "check"), 0, 0.45);
        for (let cx = 0; cx < 24; cx++)
          for (let cy = 0; cy < TR; cy += 2) {
            const u = (cx + 0.5) / 24;
            if (u > 1 - wipe && cy !== 12) continue;
            const [a, b, f] = pr(HUSH_AT + u * w0, TL.y + ((cy + 0.5) / TR) * TL.h);
            const rr = (cy === 12 ? 0.34 : 0.13) * (TL.h / TR) * k * f;
            round.moveTo(a + rr, b);
            round.arc(a, b, rr, 0, 7);
          }
        if (mark > 0) {
          const [a, ya, fa] = pr(HUSH_AT, TL.y);
          const [b, yb, fb] = pr(HUSH_AT + w0, TL.y);
          g.globalAlpha = inn * mark * (1 - span(cut, 0.7, 1));
          g.strokeStyle = text;
          g.lineWidth = 3;
          g.lineJoin = "round";
          g.beginPath();
          g.moveTo(a, ya);
          g.lineTo(b, yb);
          g.lineTo(b, yb + TL.h * k * fb);
          g.lineTo(a, ya + TL.h * k * fa);
          g.closePath();
          g.stroke();
          const [lx, ly, f] = pr(HUSH_AT + 0.5, TL.y + TL.h + 4.4);
          g.textAlign = "left";
          g.textBaseline = "middle";
          g.font = `600 ${clamp(4 * k, 15, 24) * f}px ${face}`;
          g.fillStyle = ink.current!.bg;
          g.fillRect(lx - 8, ly - 15 * f, g.measureText("A pause").width + 16, 30 * f);
          g.fillStyle = text;
          g.fillText("A pause", lx, ly);
          g.globalAlpha = inn;
        }
      }
      g.fillStyle = dot;
      g.fill(round);
      g.restore();
      g.globalAlpha = inn;
      // The + of the app's own timeline, back over the clips.
      const plus = span(m, 0.8, 1);
      if (plus > 0) {
        const [a, b] = pr(PLUS.x, PLUS.y);
        const z = PLUS.w * k;
        g.globalAlpha = plus;
        g.fillStyle = "#ebe3d3";
        g.beginPath();
        g.roundRect(a, b, z, z, z * 0.17);
        g.fill();
        g.strokeStyle = "#120c0e";
        g.lineWidth = z * 0.055;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(a + z * 0.3, b + z / 2);
        g.lineTo(a + z * 0.7, b + z / 2);
        g.moveTo(a + z / 2, b + z * 0.3);
        g.lineTo(a + z / 2, b + z * 0.7);
        g.stroke();
      }
      // The playhead is the head of the line.
      const [a, ya, f] = pr(head, mix(TL.y - 4.4, APP.y + 1206 * (APP.w / 940), m));
      const [, yb] = pr(head, mix(TL.y + TL.h + 2.4, APP.y + 1727 * (APP.w / 940), m));
      const thin = mix(1.8, 0.65 * k, m);
      g.globalAlpha = inn;
      g.fillStyle = dot;
      g.fillRect(a - thin * f, ya, thin * 2 * f, yb - ya);
      g.beginPath();
      g.arc(a, ya, mix(Math.max(5, 1.6 * k), 4.4 * k, m) * f, 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }

    function tick(x: number, y: number, f: number) {
      g.strokeStyle = accent;
      g.lineWidth = 3 * f;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 5, y + 5);
      g.lineTo(x + 14, y - 6);
      g.stroke();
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
      const sources = Array.from(w.querySelectorAll<HTMLElement>(".cb-src")).map((el, i): Source => {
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
      const letters = TRIES.map((lines, i) =>
        lines.flatMap((t, row) =>
          Array.from(t).flatMap((ch, n): [number, number, string][] => (ch === " " ? [] : [[LIST.x + 84 + g.measureText(t.slice(0, n)).width + g.measureText(ch).width / 2, rowY(i) + (row - (lines.length - 1) / 2) * 36, ch]])),
        ),
      );
      const ten = (pts: Pt[]) => dots(pts, 10);
      const zero: Cam = { x: 0, y: 0, s: 1, turn: 0 };
      st.current = {
        p: old?.p ?? aim.current,
        intro: old?.intro ?? 0,
        phone,
        sources,
        letters,
        ways: { toStyle: ten(WAY.toStyle), split: WAY.split.map(ten), follow: WAY.follow.map(ten), toList: ten(WAY.toList), fan: WAY.fan.map(ten), kept: ten(WAY.kept), rest: ten(WAY.rest), toAsk: ten(WAY.toAsk), toReel: ten(WAY.toReel) },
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
    const soft = Array.from(world.current?.querySelectorAll<HTMLImageElement>(".cb-soft") ?? []);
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
    TRIES.forEach((_, i) =>
      get(`/board/try-${i}.webp`).then((im) => {
        if (!live || !st.current) return;
        shots.current[i] = im;
        st.current.clipTones[i] = tones(im, CC, CR, [0, 0, im.naturalWidth, im.naturalHeight]);
        paint();
      }, () => {}),
    );
    get("/board/shots.webp").then((im) => {
      if (!live || !st.current) return;
      const [a, b] = [im.naturalWidth / 8, im.naturalHeight / 2];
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
        window.dispatchEvent(new CustomEvent("cb-far", { detail: v > 0.03 }));
      }
      const vid = video.current;
      if (vid) {
        if (v > 0.78 && vid.preload === "none") vid.preload = "auto";
        if (v > 0.898 && v < 0.955) {
          if (vid.paused && !vid.dataset.held && !vid.ended) vid.play().catch(() => {});
        } else {
          if (!vid.paused) vid.pause();
          if (v < 0.85 || v > 0.995) delete vid.dataset.held;
          if (v < 0.85 && vid.currentTime) vid.currentTime = 0;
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
    const now = c && s.p > 0.585 && s.p < T.app[1] ? appCam(s.phone, sizes(c.clientWidth, c.clientHeight, s.phone).fit) : { ...s.cam, turn: 0 };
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
      if (e.pointerType === "mouse" && (e.target as HTMLElement).closest("h1,.cb-lede")) return;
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
    <section className="cb-film" id="how" ref={root} aria-label="How one reel was made in Cobble, from 20 clips to posted">
      <div className="cb-stage" ref={stage} data-open={open || undefined}>
        <div className="cb-world" ref={world} aria-hidden="true">
          {SOURCES.map((s) => (
            <div key={s.src} className="cb-src">
              <img className="cb-soft" src={`/board/${s.src}-soft.webp`} alt="" width={180} height={Math.round((180 * s.h) / s.w)} />
              <Later src={`/board/${s.src}.webp`} width={s.w} height={s.h} />
            </div>
          ))}
          <div className="cb-box" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}>
            <span className="cb-told" />
          </div>
          <strong className="cb-card" style={{ left: IDEA.x, top: -IDEA.step - IDEA.h / 2 - 78 }}>
            Your style card
          </strong>
          {STYLE.map((t, i) => (
            <div key={t} className="cb-idea" style={{ left: IDEA.x, top: (i - 1) * IDEA.step - IDEA.h / 2, width: IDEA.w, height: IDEA.h }}>
              {t}
            </div>
          ))}
          <ol className="cb-list" style={{ left: LIST.x, top: LIST.y, width: LIST.w, padding: `${LIST.pad}px 0` }}>
            {TRIES.map((l, i) => (
              <li key={i} style={{ height: LIST.row }}>
                <span>{i + 1}</span>
                <p>
                  {l.map((t) => (
                    <b key={t}>{t}</b>
                  ))}
                </p>
              </li>
            ))}
          </ol>
          {TRIES.map((_, i) => {
            const b = clipBox(i);
            return (
              <div key={i} className="cb-clip" style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
                {i === KEPT && <Later src={`/board/try-${i}.webp`} width={720} height={540} />}
              </div>
            );
          })}
          <div className="cb-app" style={{ left: APP.x, top: APP.y, width: APP.w, height: APP.h }}>
            <Later src="/board/editor.webp" width={940} height={2036} />
            <span>0:01.50 / 0:28.97</span>
          </div>
          <div className="cb-ask" style={{ left: ASK.x, top: ASK.y, width: ASK.w, height: ASK.h }}>
            <Later src="/board/ask.webp" width={926} height={486} />
          </div>
          <video ref={video} className="cb-reel" style={{ left: REEL.x, top: REEL.y, width: REEL.w, height: REEL.h }} src="/board/reel.mp4" poster={idle ? "/board/reel.jpg" : undefined} width={720} height={1280} muted playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <strong className="cb-words">
            In your style,
            <br />
            in 5 minutes.
          </strong>
        </div>
        <canvas ref={cv} aria-hidden="true" />

        <div className="cb-hero">{hero}</div>
        <ol className="cb-cues">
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
        <div className="cb-tools" data-on={begun || open || undefined} inert={!begun && !open} role="group" aria-label="The board">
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
        <div className="cb-back" data-on={open || undefined} inert={!open}>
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
