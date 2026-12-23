// Where everything sits on the canvas, in canvas pixels, for wide screens and
// for phones. The camera flies between stations; p is the scroll, 0 to 1.
// Wide: the stations make a loop, so the last picture is the whole route.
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
  /** Plan board: first tile's corner, tile size, row step, and where the words
   *  sit (left, width, middle measured from the tile's top, type size). */
  board: { x: number; y: number; w: number; h: number; step: number; tx: number; tw: number; ty: number; fs: number };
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
    { p: 0.085, x: 0, y: 10, s: 0.68 },
    { p: 0.135, x: 0, y: 10, s: 0.68 },
    { p: 0.19, x: 1460, y: 0, s: 1 },
    { p: 0.265, x: 1460, y: 0, s: 1 },
    { p: 0.315, x: 2860, y: 0, s: 1 },
    { p: 0.39, x: 2860, y: 0, s: 1 },
    { p: 0.435, x: 2860, y: 1130, s: 1 },
    { p: 0.65, x: 2860, y: 2600, s: 1 },
    { p: 0.7, x: 1460, y: 2600, s: 1 },
    { p: 0.765, x: 1460, y: 2600, s: 1 },
    { p: 0.81, x: 60, y: 2600, s: 1 },
    { p: 0.865, x: 60, y: 2600, s: 1 },
    { p: 0.905, x: -1200, y: 2610, s: 1 },
    { p: 0.945, x: -1200, y: 2610, s: 1 },
    { p: 0.982, x: 800, y: 1036, s: 0.217 },
    { p: 1, x: 800, y: 1036, s: 0.217 },
  ],
  route: [
    { pts: [[410, 112], [860, 112]], a: 0.12, b: 0.19 },
    { pts: [[2062, 96], [2750, 96]], a: 0.265, b: 0.315 },
    { pts: [[3200, 434], [3200, 890]], a: 0.39, b: 0.435 },
    { pts: [[2250, 2500], [2100, 2500]], a: 0.65, b: 0.69 },
    { pts: [[820, 2600], [634, 2600]], a: 0.765, b: 0.8 },
    { pts: [[-480, 2600], [-826, 2600]], a: 0.865, b: 0.9 },
    { pts: [[-1040, 2280], [-1040, 1200], [-1040, 56], [-724, 56]], a: 0.945, b: 0.985 },
  ],
  board: { x: 2960, y: 900, w: 480, h: 270, step: 292, tx: 2334, tw: 540, ty: 135, fs: 34 },
  strip: { x: 830, y: 2240, w: 1260, h: 220 },
};

export const PHONE: Layout = {
  vw: 375,
  vh: 720,
  cams: [
    { p: 0, x: 0, y: -30, s: 1 },
    { p: 0.03, x: 0, y: -30, s: 1 },
    { p: 0.085, x: 0, y: 40, s: 0.6 },
    { p: 0.13, x: 0, y: 40, s: 0.6 },
    { p: 0.185, x: 0, y: 1000, s: 1 },
    { p: 0.265, x: 0, y: 1000, s: 1 },
    { p: 0.31, x: 0, y: 1840, s: 1 },
    { p: 0.39, x: 0, y: 1840, s: 1 },
    { p: 0.435, x: 0, y: 2600, s: 1 },
    { p: 0.65, x: 0, y: 3890, s: 1 },
    { p: 0.7, x: 0, y: 4700, s: 1 },
    { p: 0.775, x: 0, y: 4700, s: 1 },
    { p: 0.82, x: 0, y: 5420, s: 1 },
    { p: 0.89, x: 0, y: 5420, s: 1 },
    { p: 0.935, x: 0, y: 6140, s: 1 },
    { p: 1, x: 0, y: 6140, s: 1 },
  ],
  route: [
    { pts: [[0, 580], [0, 696]], a: 0.12, b: 0.18 },
    { pts: [[0, 1400], [0, 1560]], a: 0.265, b: 0.31 },
    { pts: [[0, 2130], [0, 2250]], a: 0.39, b: 0.43 },
    { pts: [[0, 4210], [0, 4430]], a: 0.65, b: 0.69 },
    { pts: [[0, 4990], [0, 5090]], a: 0.775, b: 0.81 },
    { pts: [[0, 5732], [0, 5810]], a: 0.89, b: 0.93 },
  ],
  board: { x: -167, y: 2444, w: 334, h: 188, step: 262, tx: -167, tw: 334, ty: -32, fs: 18 },
  strip: { x: -167, y: 4450, w: 334, h: 112 },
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
/** Tile i on the board (q = 0) and in the reel (q = 1). */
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
export const lineAt = (i: number) => 0.42 + i * 0.031;
export const LINE_LEN = 0.045;
/** The clips leave the board for the reel. */
export const CUT_AT = [0.65, 0.71] as const;
/** From here the big download button is out of the picture (or tiny). */
export const FAR = 0.045;
