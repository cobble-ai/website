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
  route: { pts: [number, number][]; a: number; b: number; /** Only on the map at the end. */ map?: boolean }[];
  /** Plan board: first tile's corner, tile size, row step, and where the words
   *  sit (left, width, middle measured from the tile's top, type size). */
  board: { x: number; y: number; w: number; h: number; step: number; tx: number; tw: number; ty: number; fs: number };
  /** The app's window at the cut, and where its timeline has each of the seven
   *  clips (left and right, as shares of the window's width). */
  app: { x: number; y: number; w: number; h: number; top: number; bottom: number; clips: readonly (readonly [number, number])[] };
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
    { p: 0.982, x: 1440, y: 794, s: 0.255 },
    { p: 1, x: 1440, y: 794, s: 0.255 },
  ],
  route: [
    { pts: [[410, 112], [860, 112]], a: 0.12, b: 0.19 },
    { pts: [[2062, 96], [2750, 96]], a: 0.265, b: 0.315 },
    { pts: [[3200, 434], [3200, 890]], a: 0.39, b: 0.435 },
    { pts: [[2250, 2600], [2174, 2600]], a: 0.65, b: 0.69 },
    { pts: [[760, 2600], [694, 2600]], a: 0.765, b: 0.8 },
    { pts: [[-660, 2600], [-752, 2600]], a: 0.865, b: 0.9 },
    { pts: [[728, 60], [846, 60]], a: 0.968, b: 0.985, map: true },
    { pts: [[2374, -160], [2506, -160]], a: 0.968, b: 0.985, map: true },
    { pts: [[3180, 500], [3180, 1284]], a: 0.968, b: 0.985, map: true },
    { pts: [[2504, 1620], [2374, 1620]], a: 0.968, b: 0.985, map: true },
    { pts: [[1226, 1500], [1134, 1500]], a: 0.968, b: 0.985, map: true },
    { pts: [[366, 1500], [196, 1500]], a: 0.968, b: 0.985, map: true },
    { pts: [[-474, 1800], [-840, 1000], [-840, 60], [-722, 60]], a: 0.968, b: 0.995, map: true },
  ],
  board: { x: 2960, y: 900, w: 480, h: 270, step: 292, tx: 2334, tw: 540, ty: 135, fs: 34 },
  app: { x: 1196, y: 2242, w: 960, h: 723, top: 0.8635, bottom: 0.928, clips: [[232, 430], [433, 574], [577, 730], [732, 828], [831, 938], [941, 1073], [1076, 1162]].map(([a, b]) => [a / 1440, b / 1440] as const) },
};

/** Where each piece moves to on the map at the end (left, top, width), so the
 *  pictures are big enough to read and stand under their names. */
export const SPOT = {
  cards: [860, -400, 1500],
  script: [2520, -400, 760],
  cut: [1240, 1300, 1120],
  check: [380, 1300, 740],
  reel: [-460, 1300, 640],
  slot: (i: number) => [2520 + (i % 3) * 372, 1300 + Math.floor(i / 3) * 218, 356],
} as const;

/** The map at the end, on phones: name, picture, left, top. Two columns, with the
 *  dotted line running down between them. */
export const MAP = [
  ["You", "/w3/canvas/p-day1.jpg", -167, 7126],
  ["Story", "/w3/canvas/l1.jpg", 14, 7126],
  ["Script", "/w3/canvas/script.jpg", -167, 7274],
  ["Clips", "/w3/canvas/l3.jpg", 14, 7274],
  ["Cut", "/w3/canvas/cut.jpg", -167, 7422],
  ["Check", "/w3/canvas/check.jpg", 14, 7422],
  ["Reel", "/w3/canvas/reel.jpg", -167, 7570],
] as const;

export const PHONE: Layout = {
  vw: 375,
  vh: 720,
  cams: [
    { p: 0, x: 0, y: -30, s: 1 },
    { p: 0.03, x: 0, y: -30, s: 1 },
    { p: 0.085, x: 0, y: -28, s: 0.68 },
    { p: 0.13, x: 0, y: -28, s: 0.68 },
    { p: 0.185, x: 0, y: 950, s: 1 },
    { p: 0.265, x: 0, y: 950, s: 1 },
    { p: 0.31, x: 0, y: 1870, s: 1 },
    { p: 0.39, x: 0, y: 1870, s: 1 },
    { p: 0.435, x: 0, y: 2640, s: 1 },
    { p: 0.65, x: 0, y: 3960, s: 1 },
    { p: 0.69, x: 0, y: 4765, s: 1 },
    { p: 0.755, x: 0, y: 4765, s: 1 },
    { p: 0.795, x: 0, y: 5510, s: 1 },
    { p: 0.852, x: 0, y: 5510, s: 1 },
    { p: 0.89, x: 0, y: 6220, s: 1 },
    { p: 0.93, x: 0, y: 6220, s: 1 },
    // Back far enough to see where it all came from, then in on the map.
    { p: 0.956, x: 0, y: 6700, s: 0.42 },
    { p: 0.98, x: 0, y: 7380, s: 1 },
    { p: 1, x: 0, y: 7380, s: 1 },
  ],
  // Each line starts and stops clear of the piece above it and the name below it.
  route: [
    { pts: [[0, 604], [0, 698]], a: 0.12, b: 0.18 },
    { pts: [[0, 1260], [0, 1554]], a: 0.265, b: 0.31 },
    { pts: [[0, 2262], [0, 2300]], a: 0.39, b: 0.43 },
    { pts: [[0, 4290], [0, 4474]], a: 0.712, b: 0.73 },
    { pts: [[0, 5112], [0, 5206]], a: 0.755, b: 0.785 },
    { pts: [[0, 5870], [0, 5926]], a: 0.852, b: 0.88 },
    { pts: [[0, 6574], [0, 7070]], a: 0.93, b: 0.962 },
    // Down the middle of the map.
    { pts: [[0, 7080], [0, 7380], [0, 7696]], a: 0.955, b: 0.995 },
  ],
  board: { x: -167, y: 2514, w: 334, h: 188, step: 262, tx: -167, tw: 334, ty: -32, fs: 18 },
  app: { x: -167, y: 4622, w: 334, h: 474, top: 0.9436, bottom: 0.9937, clips: [[4, 214], [217, 366], [370, 531], [533, 635], [637, 751], [754, 894], [896, 987]].map(([a, b]) => [a / 1000, b / 1000] as const) },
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

/** Clip i on the board (q = 0) and on the app's own timeline (q = 1). */
export function tile(l: Layout, i: number, q: number) {
  const b = l.board;
  const a = l.app;
  const [c0, c1] = a.clips[i];
  const y0 = b.y + i * b.step;
  const t = ease(q);
  const mix = (u: number, v: number) => u + (v - u) * t;
  return { x: mix(b.x, a.x + c0 * a.w), y: mix(y0, a.y + a.top * a.h), w: mix(b.w, (c1 - c0) * a.w), h: mix(b.h, (a.bottom - a.top) * a.h) };
}
/** When line i turns into its shot. */
export const lineAt = (i: number) => 0.42 + i * 0.031;
export const LINE_LEN = 0.045;
/** The clips leave the board for the reel. */
export const CUT_AT = [0.65, 0.71] as const;
/** From here the big download button is out of the picture (or tiny). */
export const FAR = 0.045;
