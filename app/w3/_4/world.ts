// Where everything sits on the canvas, in canvas pixels, for wide screens and
// for phones. The camera flies between stations; p is the scroll, 0 to 1.
export const LINES = [
  { n: "Hook", t: "I’m 16 and I just dropped out to build a startup.", s: 3.3 },
  { n: "1", t: "Most of my friends think this is the worst decision I’ve ever made.", s: 2.7 },
  { n: "2", t: "My last startup got 23 users, and then I shut it down.", s: 2.9 },
  { n: "3", t: "But this time I’m going all in.", s: 1.8 },
  { n: "4", t: "I’m literally leaving school for my new startup.", s: 2.0 },
  { n: "5", t: "So I’ll be documenting everything to see who’s right.", s: 2.6 },
  { n: "End", t: "That was day one. Follow me.", s: 1.6 },
] as const;

export type Cam = { p: number; x: number; y: number; s: number };
export type Layout = {
  cams: Cam[];
  /** The dotted route, as points; it draws itself along with the scroll. */
  route: { pts: [number, number][]; a: number; b: number }[];
  /** Plan board: first tile's corner, tile size, row step, and where the words sit. */
  board: { x: number; y: number; w: number; h: number; step: number; tx: number; tw: number };
  strip: { x: number; y: number; w: number; h: number };
  vw: number;
  vh: number;
};

export const WIDE: Layout = {
  vw: 1440,
  vh: 900,
  cams: [
    { p: 0, x: 0, y: 0, s: 1 },
    { p: 0.03, x: 0, y: 0, s: 1 },
    { p: 0.1, x: 0, y: 20, s: 0.62 },
    { p: 0.14, x: 0, y: 20, s: 0.62 },
    { p: 0.2, x: 1700, y: 0, s: 1 },
    { p: 0.26, x: 1700, y: 0, s: 1 },
    { p: 0.33, x: 3250, y: 0, s: 1 },
    { p: 0.38, x: 3250, y: 0, s: 1 },
    { p: 0.44, x: 3250, y: 1230, s: 0.86 },
    { p: 0.6, x: 3250, y: 1230, s: 0.86 },
    { p: 0.68, x: 1700, y: 1230, s: 1 },
    { p: 0.73, x: 1700, y: 1230, s: 1 },
    { p: 0.79, x: 180, y: 1230, s: 1 },
    { p: 0.83, x: 180, y: 1230, s: 1 },
    { p: 0.88, x: -1330, y: 1230, s: 1 },
    { p: 0.92, x: -1330, y: 1230, s: 1 },
    { p: 1, x: 980, y: 610, s: 0.265 },
  ],
  route: [
    { pts: [[330, 40], [700, 40], [820, -20], [1080, -20]], a: 0.13, b: 0.2 },
    { pts: [[2260, 20], [2480, 20], [2560, -30], [2660, -30]], a: 0.26, b: 0.33 },
    { pts: [[3250, 420], [3250, 540], [3250, 640]], a: 0.38, b: 0.44 },
    { pts: [[2560, 1230], [2460, 1230], [2380, 1230], [2330, 1230]], a: 0.6, b: 0.66 },
    { pts: [[1070, 1230], [960, 1230], [860, 1230], [760, 1230]], a: 0.73, b: 0.79 },
    { pts: [[-390, 1230], [-500, 1230], [-600, 1230], [-740, 1230]], a: 0.83, b: 0.88 },
    { pts: [[-1330, 780], [-1330, 420], [-1100, 60], [-330, 40]], a: 0.92, b: 0.99 },
  ],
  board: { x: 3560, y: 760, w: 220, h: 124, step: 140, tx: 2660, tw: 820 },
  strip: { x: 1070, y: 1130, w: 1260, h: 150 },
};

export const PHONE: Layout = {
  vw: 375,
  vh: 720,
  cams: [
    { p: 0, x: 0, y: 0, s: 1 },
    { p: 0.03, x: 0, y: 0, s: 1 },
    { p: 0.1, x: 0, y: 40, s: 0.6 },
    { p: 0.14, x: 0, y: 40, s: 0.6 },
    { p: 0.2, x: 0, y: 1000, s: 1 },
    { p: 0.26, x: 0, y: 1000, s: 1 },
    { p: 0.33, x: 0, y: 1840, s: 1 },
    { p: 0.38, x: 0, y: 1840, s: 1 },
    { p: 0.44, x: 0, y: 2680, s: 1 },
    { p: 0.6, x: 0, y: 2680, s: 1 },
    { p: 0.68, x: 0, y: 3520, s: 1 },
    { p: 0.73, x: 0, y: 3520, s: 1 },
    { p: 0.79, x: 0, y: 4360, s: 1 },
    { p: 0.83, x: 0, y: 4360, s: 1 },
    { p: 0.88, x: 0, y: 5200, s: 1 },
    { p: 0.92, x: 0, y: 5200, s: 1 },
    { p: 1, x: 0, y: 6040, s: 1 },
  ],
  route: [
    { pts: [[0, 330], [0, 460], [0, 560], [0, 690]], a: 0.13, b: 0.2 },
    { pts: [[0, 1340], [0, 1420], [0, 1480], [0, 1540]], a: 0.26, b: 0.33 },
    { pts: [[0, 2180], [0, 2240], [0, 2300], [0, 2370]], a: 0.38, b: 0.44 },
    { pts: [[0, 3020], [0, 3080], [0, 3140], [0, 3220]], a: 0.6, b: 0.66 },
    { pts: [[0, 3860], [0, 3920], [0, 3990], [0, 4060]], a: 0.73, b: 0.79 },
    { pts: [[0, 4700], [0, 4760], [0, 4830], [0, 4900]], a: 0.83, b: 0.88 },
    { pts: [[0, 5540], [0, 5600], [0, 5680], [0, 5760]], a: 0.92, b: 0.98 },
  ],
  board: { x: 45, y: 2452, w: 122, h: 69, step: 80, tx: -167, tw: 200 },
  strip: { x: -167, y: 3440, w: 334, h: 44 },
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export function camera(l: Layout, p: number) {
  const k = l.cams;
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1].p) i++;
  const [a, b] = [k[i], k[i + 1]];
  const t = ease(span(p, a.p, b.p));
  // Zoom moves in proportion, so a zoom feels even all the way through.
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s * Math.pow(b.s / a.s, t) };
}

const total = LINES.reduce((s, l) => s + l.s, 0);
/** Tile i on the board (q = 0) and in the timeline (q = 1). */
export function tile(l: Layout, i: number, q: number) {
  const b = l.board;
  const s = l.strip;
  const before = LINES.slice(0, i).reduce((x, y) => x + y.s, 0);
  const tx = s.x + (before / total) * s.w;
  const tw = (LINES[i].s / total) * s.w - 4;
  const t = ease(q);
  return { x: b.x + (tx - b.x) * t, y: b.y + i * b.step + (s.y - b.y - i * b.step) * t, w: b.w + (tw - b.w) * t, h: b.h + (s.h - b.h) * t };
}
/** When line i turns into its shot. */
export const lineAt = (i: number) => 0.455 + i * 0.019;
export const LINE_LEN = 0.03;
