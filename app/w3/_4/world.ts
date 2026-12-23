// Where everything sits on the canvas, in canvas pixels, for wide screens and
// for phones. The camera flies between stations; p is the scroll, 0 to 1.
// Wide: two rows. The box and the story on top, then script, clips, cut, check and
// reel from left to right, so the last picture is the board you just crossed.
/** `from`: when the line starts in the finished reel, in seconds. */
export const LINES = [
  { n: "Hook", t: "I’m 16 and I just dropped out to build a startup.", from: 0 },
  { n: "1", t: "Most of my friends think this is the worst decision I’ve ever made.", from: 3.9 },
  { n: "2", t: "My last startup got 23 users, and then I shut it down.", from: 6.69 },
  { n: "3", t: "But this time I’m going all in.", from: 9.69 },
  { n: "4", t: "I’m literally leaving school for my new startup.", from: 11.59 },
  { n: "5", t: "So I’ll be documenting everything to see who’s right.", from: 13.73 },
  { n: "End", t: "That was day one. Follow me.", from: 16.33 },
] as const;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export type Cam = { p: number; x: number; y: number; s: number };
export type Layout = {
  cams: Cam[];
  /** The dotted route, as points; it draws itself along with the scroll. */
  route: { pts: [number, number][]; a: number; b: number; /** Only on the map at the end. */ map?: boolean }[];
  /** Plan board: first tile's corner, tile size and row step. */
  board: { x: number; y: number; w: number; h: number; step: number };
  /** The app's window at the cut, and where its timeline has each of the seven
   *  clips (left and right, as shares of the window's width). */
  app: { x: number; y: number; w: number; h: number; top: number; bottom: number; clips: readonly (readonly [number, number])[] };
  vw: number;
  vh: number;
};

/** When each line turns into its shot: the first slowly, the middle five in a
 *  quick volley, the last one large. */
const TURNS = [[0.427, 0.046], [0.51, 0.042], [0.527, 0.042], [0.544, 0.042], [0.561, 0.042], [0.578, 0.042], [0.657, 0.049]] as const;
export const turn = (p: number, i: number) => clamp((p - TURNS[i][0]) / TURNS[i][1]);

/** On the first screen, wide: the reel that comes out of the box (left, top, width; it's 9:16). */
export const OUT = [424, -262, 278] as const;

/** The finished reel on wide screens (left, top, width), and the camera in front of it. */
export const REEL = [5596, 2422, 392] as const;
const POST = { x: 5744, y: 2720 };

export const WIDE: Layout = {
  vw: 1440,
  vh: 900,
  cams: [
    { p: 0, x: 0, y: 0, s: 1 },
    { p: 0.03, x: 0, y: 0, s: 1 },
    { p: 0.085, x: 0, y: 0, s: 0.8 },
    { p: 0.135, x: 0, y: 0, s: 0.8 },
    { p: 0.19, x: 1460, y: 0, s: 1 },
    { p: 0.265, x: 1460, y: 0, s: 1 },
    { p: 0.32, x: 0, y: 1200, s: 1 },
    { p: 0.39, x: 0, y: 1200, s: 1 },
    { p: 0.43, x: 1460, y: 1200, s: 1 },
    { p: 0.496, x: 1460, y: 1200, s: 1 },
    { p: 0.522, x: 1460, y: 2120, s: 1 },
    { p: 0.65, x: 1460, y: 2120, s: 1 },
    { p: 0.672, x: 1460, y: 3046, s: 1 },
    { p: 0.735, x: 1460, y: 3046, s: 1 },
    // Half way, back far enough to see all seven clips go across into the app: it is one board.
    { p: 0.753, x: 2230, y: 2530, s: 0.47 },
    { p: 0.7725, x: 2230, y: 2530, s: 0.47 },
    { p: 0.7835, x: 2886, y: 2710, s: 1 },
    { p: 0.8255, x: 2886, y: 2710, s: 1 },
    { p: 0.8588, x: 4260, y: 2710, s: 1 },
    { p: 0.8997, x: 4260, y: 2710, s: 1 },
    { p: 0.9295, x: 5744, y: 2720, s: 1 },
    { p: 0.9592, x: 5744, y: 2720, s: 1 },
    { p: 0.9867, x: 1528, y: 495, s: 0.29 },
    { p: 1, x: 1528, y: 495, s: 0.29 },
  ],
  route: [
    { pts: [[716, 112], [788, 112]], a: 0.12, b: 0.19 },
    // Down to the second row, like the end of a line of writing.
    { pts: [[1460, 380], [1460, 640], [-416, 640], [-416, 900]], a: 0.265, b: 0.32 },
    { pts: [[602, 1410], [1236, 1410]], a: 0.39, b: 0.43 },
    // It passes under everything: never through a word. It comes once the clips are in: never over one.
    { pts: [[2104, 3114], [2370, 3114], [2370, 2910]], a: 0.7835, b: 0.795 },
    { pts: [[2394, 3114], [3820, 3114], [3820, 3044]], a: 0.8225, b: 0.8588 },
    { pts: [[3844, 3114], [5300, 3114], [5300, 2960]], a: 0.8967, b: 0.9295 },
    // On the map one line runs through all seven, into the reel. Here a and b count along the last screen of scroll.
    { pts: [[730, -20], [880, -20]], a: 0, b: 0.08, map: true },
    { pts: [[1574, 90], [1574, 440]], a: 0.1, b: 0.17, map: true },
    { pts: [[1574, 440], [-444, 440]], a: 0.17, b: 0.34, map: true },
    { pts: [[-444, 440], [-444, 570]], a: 0.34, b: 0.37, map: true },
    { pts: [[-160, 1090], [-84, 1090]], a: 0.42, b: 0.46, map: true },
    { pts: [[480, 1090], [556, 1090]], a: 0.5, b: 0.54, map: true },
    { pts: [[1450, 1090], [1526, 1090]], a: 0.58, b: 0.62, map: true },
    { pts: [[2350, 1090], [2500, 1090]], a: 0.68, b: 0.75, map: true },
  ],
  board: { x: 1260, y: 960, w: 856, h: 482, step: 0 },
  app: { x: 2580, y: 2358, w: 936, h: 705, top: 0.8635, bottom: 0.928, clips: [[232, 430], [433, 574], [577, 730], [732, 828], [831, 938], [941, 1073], [1076, 1162]].map(([a, b]) => [a / 1440, b / 1440] as const) },
};

/** Where each piece moves to on the map at the end (left, top, width), so the
 *  pictures are big enough to read and stand under their names. */
export const SPOT = {
  cards: [904, -400, 1340],
  script: [-704, 770, 520],
  cut: [576, 770, 850],
  check: [1546, 739, 380],
  fixed: [1946, 739, 380],
  reel: [2523, -400, 1237],
  slot: (i: number) => [-64 + (i % 2) * 270, 770 + Math.floor(i / 2) * 161, 250],
} as const;
/** When the line reaches stop n (1 to 7) on the map, along the last screen of scroll. */
export const LIT = [0, 0, 0.08, 0.37, 0.46, 0.54, 0.62, 0.75] as const;

/** The map at the end, on phones: six steps down the left, and the reel. */
export const MAP = [
  ["1. You", "/w3/canvas/p-day1.jpg"],
  ["2. Story", "/w3/canvas/l1.jpg"],
  ["3. Script", "/w3/canvas/script.jpg"],
  ["4. Clips", "/w3/canvas/l3.jpg"],
  ["5. Cut", "/w3/canvas/cut.jpg"],
  ["6. Check", "/w3/canvas/check-b.jpg"],
] as const;

export const PHONE: Layout = {
  vw: 375,
  vh: 720,
  cams: [
    { p: 0, x: 0, y: -30, s: 1 },
    { p: 0.03, x: 0, y: -30, s: 1 },
    { p: 0.085, x: 0, y: -62, s: 0.75 },
    { p: 0.13, x: 0, y: -62, s: 0.75 },
    { p: 0.185, x: 0, y: 950, s: 1 },
    { p: 0.265, x: 0, y: 950, s: 1 },
    { p: 0.31, x: 0, y: 1870, s: 1 },
    { p: 0.39, x: 0, y: 1870, s: 1 },
    { p: 0.435, x: 0, y: 2556, s: 1 },
    ...TURNS.map(([a, len], i) => ({ p: a + len * 0.7, x: 0, y: i ? 2664 + Math.min(i, 5.3) * 276 : 2566, s: 1 })),
    { p: 0.735, x: 0, y: 2664 + 5.3 * 276, s: 1 },
    { p: 0.75, x: 0, y: 3560, s: 0.6 },
    // Then down beside them, into the app.
    { p: 0.764, x: 0, y: 4640, s: 0.6 },
    { p: 0.7785, x: 0, y: 4640, s: 0.6 },
    { p: 0.788, x: 0, y: 4765, s: 1 },
    { p: 0.818, x: 0, y: 4765, s: 1 },
    { p: 0.8477, x: 0, y: 5510, s: 1 },
    { p: 0.89, x: 0, y: 5510, s: 1 },
    { p: 0.9183, x: 0, y: 6220, s: 1 },
    { p: 0.948, x: 0, y: 6220, s: 1 },
    // Back far enough to see where it all came from, then in on the map.
    { p: 0.9673, x: 0, y: 6560, s: 0.5 },
    { p: 0.9852, x: 0, y: 7050, s: 1 },
    { p: 1, x: 0, y: 7050, s: 1 },
  ],
  // Each line starts and stops clear of the piece above it and the name below it.
  route: [
    { pts: [[0, 604], [0, 676]], a: 0.12, b: 0.18 },
    { pts: [[0, 1260], [0, 1530]], a: 0.265, b: 0.31 },
    { pts: [[0, 4290], [0, 4430]], a: 0.786, b: 0.7995 },
    { pts: [[0, 5112], [0, 5180]], a: 0.818, b: 0.8403 },
    { pts: [[0, 6578], [0, 6740]], a: 0.948, b: 0.9717 },
    // On the map: down past all six, into the reel.
    { pts: [[-60, 6826], [-60, 7370]], a: 0, b: 0.75, map: true },
  ],
  board: { x: -167, y: 2538, w: 334, h: 188, step: 276 },
  app: { x: -167, y: 4622, w: 334, h: 474, top: 0.9436, bottom: 0.9937, clips: [[4, 214], [217, 366], [370, 531], [533, 635], [637, 751], [754, 894], [896, 987]].map(([a, b]) => [a / 1000, b / 1000] as const) },
};

export const ease = (t: number) => t * t * (3 - 2 * t);
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** The last part of the scroll: the map stands still and the line runs through it. */
export const TAIL = 0.06;
/** Two moves get more scroll than the rest: the clips crossing the board into the app, and the
 *  zoom out at the end. In screens of scroll: the whole way without the extra, then for each move
 *  where it starts, where it ends and what it gets on top. All of it together is the height of
 *  .n4-film, less one screen. */
const PACE = {
  wide: { all: 14.45, slow: [[9.98, 10.66, 0.9], [13.03, 13.4, 0.8]] },
  phone: { all: 13.7, slow: [[9.46, 10.11, 0.7], [12.21, 12.69, 0.6]] },
} as const;
export function unroll(l: Layout, raw: number) {
  const { all, slow } = l === WIDE ? PACE.wide : PACE.phone;
  let y = raw * (all + slow[0][2] + slow[1][2]);
  for (const [a, b, more] of slow) y = y < a ? y : y < b + more ? a + ((y - a) * (b - a)) / (b - a + more) : y - more;
  return y / all;
}

/** The board is laid out as soon as the camera starts to pull back (wide screens). */
const PULL = [0.9592, 0.9867] as const;
export const mapAt = (p: number) => ease(span(p, PULL[0], 0.971));
/** Pulling back, the camera holds on to the reel: it only shrinks and slides to its
 *  place, and the rest of the board opens up around it. */
function pull(p: number): Cam {
  const t = 1 - Math.pow(1 - span(p, ...PULL), 2); // quick out of the empty part, slow into the board
  const m = mapAt(p);
  const end = WIDE.cams[WIDE.cams.length - 1];
  const mix = (a: number, b: number, u: number) => a + (b - a) * u;
  const [x, y, w] = [mix(REEL[0], SPOT.reel[0], m), mix(REEL[1], SPOT.reel[1], m), mix(REEL[2], SPOT.reel[2], m)];
  const s = (REEL[2] * Math.pow((SPOT.reel[2] * end.s) / REEL[2], t)) / w;
  const sx = mix(REEL[0] - POST.x, (SPOT.reel[0] - end.x) * end.s, t);
  const sy = mix(REEL[1] - POST.y, (SPOT.reel[1] - end.y) * end.s, t);
  return { p, x: x - sx / s, y: y - sy / s, s };
}

export function camera(l: Layout, p: number) {
  if (l === WIDE && p > PULL[0] && p < PULL[1]) return pull(p);
  const k = l.cams;
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1].p) i++;
  const [a, b] = [k[i], k[i + 1]];
  const t = ease(span(p, a.p, b.p));
  // Zoom moves in proportion, so a zoom feels even all the way through.
  // Between two stops the camera steps back, so for a moment both are in the picture: it's one board.
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const dip = a.s === 1 && b.s === 1 ? (l === WIDE ? (far > 1200 ? 0.32 : far > 500 ? 0.2 : 0) : far > 500 ? 0.2 : 0) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s * Math.pow(b.s / a.s, t) * (1 - dip * Math.sin(Math.PI * t)) };
}

/** Where line i's clip goes. On wide screens: one large, five in a grid, and the
 *  last one fills the screen. */
export function slot(l: Layout, i: number) {
  const b = l.board;
  if (l !== WIDE || i === 0) return { x: b.x, y: b.y + i * b.step, w: b.w, h: b.h };
  if (i === 6) return { x: 840, y: 2764, w: 1240, h: 698 };
  return { x: 804 + ((i - 1) % 3) * 446, y: 1760 + Math.floor((i - 1) / 3) * 384, w: 420, h: 236 };
}
/** Where line i's words stand: left, top, width, type size. */
export function words(l: Layout, i: number) {
  const s = slot(l, i);
  if (l !== WIDE) return { x: s.x, y: s.y - 78, w: s.w, fs: 18 };
  if (i === 0) return { x: 804, y: 1240, w: 410, fs: 34 };
  if (i === 6) return { x: 840, y: 2686, w: 1200, fs: 38 };
  return { x: s.x, y: s.y + s.h + 14, w: s.w, fs: 24 };
}

type Pt = [number, number];
/** The way from the board into the app: each clip leaves its place small, takes the gap under its
 *  row, and they all go down one lane, under the app, and up into the timeline. One behind the
 *  other, so no clip ever covers another. `gate` is where the lane starts. */
const LANE = {
  wide: { w: 262, h: 147, apart: 372, x: 2262, gate: 2560, under: 3140, bend: 70 },
  phone: { w: 108, h: 61, apart: 142, x: 238, gate: 4288, under: 5142, bend: 34 },
} as const;
const mid = (b: { x: number; y: number; w: number; h: number }): Pt => [b.x + b.w / 2, b.y + b.h / 2];
function trip(l: Layout, i: number) {
  const L = l === WIDE ? LANE.wide : LANE.phone;
  const [cx, cy] = mid(slot(l, i));
  const a = l.app;
  const [c0, c1] = a.clips[i];
  const land = { x: a.x + c0 * a.w, y: a.y + a.top * a.h, w: (c1 - c0) * a.w, h: (a.bottom - a.top) * a.h };
  const [ex, ey] = mid(land);
  // On wide screens the first rows go through the gap below them; the last clip is on the lane's own height.
  const gap = l !== WIDE ? cy : i === 0 ? 1601 : i < 4 ? 2070 : i < 6 ? 2560 : L.under;
  const pts: Pt[] = [[cx, cy], [cx, gap], [L.x, gap], [L.x, L.under], [ex, L.under], [ex, ey]];
  const len = pts.slice(1).map((p, n) => Math.abs(p[0] - pts[n][0]) + Math.abs(p[1] - pts[n][1]));
  const all = len.reduce((x, y) => x + y, 0);
  // Where it is on the shared lane when it sets off, and when it's home.
  const start = gap - L.gate - len[0] - len[1];
  return { L, land, pts, len, start, end: start + all, rise: len[4] };
}
/** How long the whole train is, in canvas pixels, from the first clip setting off to the last one landing. */
const trains = new Map<string, { t: ReturnType<typeof trip>[]; from: number; to: number }>();
function train(l: Layout) {
  const key = l === WIDE ? "wide" : "phone";
  if (!trains.has(key)) {
    const t = LINES.map((_, i) => trip(l, i));
    trains.set(key, { t, from: Math.min(...t.map((x, i) => x.start + i * x.L.apart)), to: Math.max(...t.map((x, i) => x.end + i * x.L.apart + x.L.bend)) });
  }
  return trains.get(key)!;
}
/** Each clip gets this much of the trip to shrink before it sets off. */
const SHRINK = 0.09;
/** Clip i on its way, q being the whole move, 0 to 1. `off`: it has left its place. */
export function tile(l: Layout, i: number, q: number) {
  const { t, from, to } = train(l);
  const { L, land, pts, len, start, end, rise } = t[i];
  const b = slot(l, i);
  const at = from + ((q - SHRINK) / (1 - SHRINK)) * (to - from) - i * L.apart; // its place on the lane
  const small = ease(clamp((at - start) / (((to - from) * SHRINK) / (1 - SHRINK)) + 1));
  const home = ease(clamp((at - (end - rise)) / (rise + L.bend)));
  const point = (s: number): Pt => {
    let d = clamp(s - start, 0, end - start);
    let n = 0;
    while (n < len.length - 1 && d > len[n]) d -= len[n++];
    const u = len[n] ? d / len[n] : 0;
    return [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * u, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * u];
  };
  // The middle of a short stretch of the way, not one point on it: that rounds the corners.
  const near = [-1, -0.5, 0, 0.5, 1].map((n) => point(at + n * L.bend));
  const [cx, cy] = [0, 1].map((n) => near.reduce((sum, p) => sum + p[n], 0) / near.length);
  const mix = (u: number, v: number, x: number) => u + (v - u) * x;
  const w = mix(mix(b.w, L.w, small), land.w, home);
  const h = mix(mix(b.h, L.h, small), land.h, home);
  return { x: cx - w / 2, y: cy - h / 2, w, h, off: small > 0 };
}
/** The clips leave the board for the reel. */
export const CUT_AT = [0.74, 0.7845] as const;
/** From here the big download button is out of the picture (or tiny). */
export const FAR = 0.045;
