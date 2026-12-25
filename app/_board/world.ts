// The board on the home page: where everything stands, in board pixels, and the film that runs
// over it. One line runs through all of it. p is the scroll, 0 to 1.
//
// It tells how one real reel was made with the iPhone app: "I'm 16 and I just left school to
// build a startup" (27 Oct 2026), 20 clips in, 5 minutes of editing.

export type Pt = [number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The clips that go in, all 20. Middle of each on a wide screen and on a phone.
 *  Two columns a side: the lines of the far one run through the gaps of the near one. */
export type Source = { src: string; w: number; h: number; at: Pt; m: Pt; mw: number; /** Out at the edge: only dots until the headline has gone. */ far?: boolean };
const clip = (i: number, at: Pt, m: Pt, far?: boolean): Source => ({ src: `clip-${i}`, w: 204, h: 114, at, m, mw: 190, far });
export const SOURCES: Source[] = [
  clip(1, [-612, -290], [-236, 500]),
  clip(13, [-640, -146], [0, 470]),
  clip(5, [-606, 0], [236, 500]),
  clip(12, [-638, 146], [-236, -500]),
  clip(4, [-610, 290], [0, -470]),
  clip(3, [610, -286], [236, -500]),
  clip(9, [636, -136], [-236, -640], true),
  clip(0, [606, 136], [0, -610], true),
  clip(19, [634, 288], [236, -640], true),
  clip(2, [-862, -372], [-236, 640], true),
  clip(14, [-878, -73], [0, 610], true),
  clip(8, [-856, 218], [236, 640], true),
  clip(7, [860, -211], [-118, -756], true),
  clip(15, [876, 212], [118, -756], true),
  clip(6, [846, -372], [-354, -770], true),
  clip(16, [852, 374], [354, -770], true),
  clip(10, [-340, -430], [-118, 756], true),
  clip(17, [338, 436], [118, 756], true),
  clip(11, [336, -434], [-354, 770], true),
  clip(18, [-344, 432], [354, 770], true),
];
/** What you ask for. */
export const BOX = { x: -330, y: -72, w: 660, h: 144 } as const;
export const TOLD = "Cut these 20 clips into a reel.";

/** From the style card on the App Store, screenshot 5. */
export const STYLE = ["A cut about every three seconds", "Captions three words at a time", "Dead air out, room to breathe in"] as const;
export const IDEA = { x: 1180, w: 860, h: 116, step: 168 } as const;

/** One line of the reel, six times: five that broke off (the raw clips in Peter's demo of the app,
 *  instagram.com/p/DgKvDvxsQDm) and the one that is in the reel. */
export const TRIES: readonly (readonly string[])[] = [
  ["“worst decision I’ve ev–”"],
  ["“decision I’ve…”"],
  ["“is the worst…”"],
  ["“most of… my friend”"],
  ["“most of m–”"],
  ["“Most of my friends think this is", "the worst decision I’ve ever made.”"],
];
export const KEPT = 5;
export const LIST = { x: 2200, y: -290, w: 600, row: 88, pad: 26 } as const;
export const rowY = (i: number) => LIST.y + LIST.pad + (i + 0.5) * LIST.row;
/** Six clips, in two columns set like bricks: the line of every clip in the second runs through a gap in the first. */
export const clipBox = (i: number) => ({ x: i % 2 ? 3296 : 2976, y: -370 + i * 140, w: 240, h: 180 });

/** The app's screen (940×2036), the question you ask it, and the reel. */
export const APP = { x: 2440, y: 690, w: 360, h: 780 } as const;
export const ASK = { x: 3010, y: 933, w: 560, h: 294 } as const;
export const REEL = { x: 3800, y: 730, w: 394, h: 700 } as const;
const MID = ASK.y + ASK.h / 2;
/** All of it, for the whole-board view. */
export const ALL = { x0: -1040, y0: -540, x1: 4260, y1: 1500 } as const;

/** The parts of the board: where each stands, when the film is on it, and the moment a click on it goes to. */
export const PARTS: { box: [x0: number, y0: number, x1: number, y1: number]; from: number; to: number; p: number }[] = [
  { box: [-980, -430, 980, 430], from: 0, to: 0.142, p: 0.11 },
  { box: [IDEA.x, -IDEA.step - IDEA.h / 2 - 78, IDEA.x + IDEA.w, IDEA.step + IDEA.h / 2], from: 0.142, to: 0.246, p: 0.215 },
  { box: [LIST.x, LIST.y, LIST.x + LIST.w, LIST.y + LIST.pad * 2 + LIST.row * 6], from: 0.246, to: 0.365, p: 0.335 },
  { box: [2976, -370, 3536, 510], from: 0.365, to: 0.528, p: 0.495 },
  { box: [APP.x, APP.y, APP.x + APP.w, APP.y + APP.h], from: 0.528, to: 0.828, p: 0.812 },
  { box: [ASK.x, ASK.y, ASK.x + ASK.w, ASK.y + ASK.h], from: 0.828, to: 0.886, p: 0.868 },
  { box: [REEL.x, REEL.y, REEL.x + REEL.w, REEL.y + REEL.h], from: 0.886, to: 0.95, p: 0.922 },
];

// The timeline on that screen, and how many board pixels a second is there.
const U = APP.w / 940;
export const TL = { x: APP.x + 260.7 * U, y: APP.y + 1285 * U, h: 147 * U, sec: 140.2 * U } as const;
/** Where the screen's playhead stands, in seconds. */
const NOW = 1.5;
/** The + at the end of the timeline. */
export const PLUS = { x: APP.x + 818 * U, y: APP.y + 1306 * U, w: 103 * U } as const;

/** The reel's shots: where each starts, in seconds (ffmpeg finds 15 cuts). */
const CUTS = [0, 0.97, 2.57, 4.1, 5.03, 7.8, 11.63, 14.5, 16.73, 18.6, 21.73, 23.27, 24.83, 25.9, 26.97, 27.7, 28.97];
export const SHOTS = CUTS.length - 1;
/** What is said on some of them. The kept line gets a tick. */
export const SAID: Record<number, string> = { 0: "“I’m 16…”", 4: "The good one", 6: "“But this time I’m going all in”", 11: "“So I’ll be documenting everything”" };
export const GOOD = 4;
/** After this shot there is a pause, until it's cut. */
export const HUSH = 4;
export const PAUSE = 42;
const GAP = 1.6;
const NEAR: [number, number][] = (() => {
  let x: number = TL.x;
  return Array.from({ length: SHOTS }, (_, i): [number, number] => {
    const at: [number, number] = [x, i === GOOD ? 48 : clamp((CUTS[i + 1] - CUTS[i]) * 13, 17, 40)];
    x += at[1] + GAP;
    return at;
  });
})();
/** Left edge and width of a clip on the timeline. m = 1: exactly where the app has it. `cut`: how much of the pause is gone. */
export function place(i: number, m: number, cut: number): [number, number] {
  const near = NEAR[i][0] + (i > HUSH ? (PAUSE + GAP) * (1 - cut) : 0);
  return [mix(near, TL.x + CUTS[i] * TL.sec, m), mix(NEAR[i][1], (CUTS[i + 1] - CUTS[i]) * TL.sec - 0.8, m)];
}
export const HUSH_AT = NEAR[HUSH][0] + NEAR[HUSH][1] + GAP;
const END = NEAR[SHOTS - 1][0] + NEAR[SHOTS - 1][1];

/** Every beat of the film. */
export const T = {
  hero: [0.022, 0.05],
  box: [0.03, 0.048],
  type: [0.046, 0.092],
  flow: [0.05, 0.142],
  toStyle: [0.13, 0.176],
  split: [0.17, 0.198],
  follow: [0.206, 0.236],
  toList: [0.24, 0.284],
  rows: [0.28, 0.33],
  fly: [0.37, 0.474],
  drop: [0.482, 0.502],
  bus: [0.512, 0.602],
  ride: [0.612, 0.672],
  check: [0.686, 0.712],
  on: [0.72, 0.762],
  app: [0.766, 0.806],
  toAsk: [0.822, 0.848],
  toReel: [0.876, 0.9],
  map: [0.94, 0.978],
} as const;
export const at = (p: number, k: keyof typeof T) => span(p, T[k][0], T[k][1]);
/** How much of the pause has been cut out: it's wiped first, then it closes. */
export const closed = (p: number) => ease(span(at(p, "check"), 0.45, 1));

/** Where the playhead is on the timeline. It runs over the pause, and comes back as that closes. */
export function headAt(p: number, m: number) {
  const stop = HUSH_AT + PAUSE * (1 - closed(p));
  const x = p < T.on[0] ? mix(TL.x - 6, stop, 1 - Math.pow(1 - at(p, "ride"), 1.35)) : mix(stop, END, Math.pow(at(p, "on"), 1.2));
  return mix(x, TL.x + NOW * TL.sec, m);
}

const BUS = 3650;
const JOIN: Pt = [2340, 606];
const port = TL.y + TL.h / 2;
/** The way of the line: straight, with round corners, from one side of a thing to the side of the next.
 *  It never goes under anything. */
export const WAY = {
  toStyle: [[BOX.x + BOX.w, 0], [IDEA.x - 96, 0]] as Pt[],
  split: STYLE.map((_, i): Pt[] => [[IDEA.x - 96, 0], [IDEA.x - 96, (i - 1) * IDEA.step], [IDEA.x, (i - 1) * IDEA.step]]),
  // All three rules go along to what comes next.
  follow: STYLE.map((_, i): Pt[] => [[IDEA.x + IDEA.w, (i - 1) * IDEA.step], [IDEA.x + IDEA.w + 70, (i - 1) * IDEA.step], [IDEA.x + IDEA.w + 70, 0]]),
  toList: [[IDEA.x + IDEA.w + 70, 0], [LIST.x, 0]] as Pt[],
  fan: TRIES.map((_, i): Pt[] => {
    const c = clipBox(i);
    const y = c.y + c.h / 2;
    const bend = 2888 - Math.abs(i - 2.5) * 14;
    return [[LIST.x + LIST.w, rowY(i)], [bend, rowY(i)], [bend, y], [c.x, y]];
  }),
  // The good one goes down into the cut, and meets your other shots on the way.
  kept: (() => {
    const c = clipBox(KEPT);
    const y = c.y + c.h / 2;
    return [[c.x + c.w, y], [BUS, y], [BUS, JOIN[1]], JOIN, [JOIN[0], port], [APP.x, port]] as Pt[];
  })(),
  rest: [[0, BOX.y + BOX.h], [0, JOIN[1]], JOIN, [JOIN[0], port], [APP.x, port]] as Pt[],
  toAsk: [[APP.x + APP.w, MID], [ASK.x, MID]] as Pt[],
  toReel: [[ASK.x + ASK.w, MID], [REEL.x, MID]] as Pt[],
};
/** Your other shots, in the order they ride in. */
export const RIDERS = [2, 1, 12, 5, 9] as const;

export type Cam = { x: number; y: number; s: number; /** How far it is turned along the timeline, in radians. */ turn: number };
type Key = [p: number, x: number, y: number, s: number];
const RIDE = 0.56;
const WIDE_KEYS: Key[] = [
  [0, 0, 0, 1], [0.026, 0, 0, 1], [0.072, 0, 22, 0.74], [0.13, 0, 22, 0.74],
  [0.182, 1600, 0, 0.96], [0.236, 1600, 0, 0.96],
  [0.288, 2470, 0, 1.08], [0.338, 2470, 0, 1.08],
  [0.372, 2880, 60, 0.82], [0.506, 2900, 60, 0.82],
  [0.546, 2920, 540, 0.8], [0.58, 2560, 900, 0.95],
];
const PHONE_KEYS: Key[] = [
  [0, 0, 0, 0.5], [0.026, 0, 0, 0.5], [0.072, 0, 40, 0.41], [0.13, 0, 40, 0.41],
  [0.182, 1600, 0, 0.405], [0.236, 1600, 0, 0.405],
  [0.288, 2500, 0, 0.57], [0.345, 2500, 0, 0.57],
  [0.395, 3080, 70, 0.5], [0.43, 3246, 70, 0.5], [0.506, 3246, 70, 0.5],
  [0.546, 3060, 540, 0.45], [0.58, 2480, 900, 0.5],
];
const to = (a: Cam, b: Cam, t: number): Cam => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), s: a.s * Math.pow(b.s / a.s, t), turn: mix(a.turn, b.turn, t) });
const walk = (keys: Key[], p: number, fit: number): Cam => {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const cam = ([, x, y, s]: Key): Cam => ({ x, y, s: s * fit, turn: 0 });
  return to(cam(keys[i]), cam(keys[i + 1]), ease(span(p, keys[i][0], keys[i + 1][0])));
};
/** The camera on the app's screen. */
export const appCam = (phone: boolean, fit: number): Cam => ({ x: APP.x + APP.w / 2, y: APP.y + APP.h / 2, s: (phone ? 0.74 : 0.9) * fit, turn: 0 });
/** `whole` is the zoom at which the whole board fits. Everything comes out in screen pixels per board pixel. */
export function camera(p: number, phone: boolean, fit: number, whole: number): Cam {
  const near = phone ? 3.9 : 5;
  const cy = TL.y + TL.h / 2 + (phone ? 2 : 4);
  // While the pause is cut, the camera stands back from the playhead so you see all of it.
  const back = (q: number) => span(q, 0.652, 0.68) * (1 - span(q, T.on[0], 0.75));
  const seat = (q: number): Cam => ({ x: headAt(q, 0) + (phone ? 3 - 44 * back(q) : mix(16, -14, span(q, 0.66, 0.68))), y: cy, s: near * fit, turn: RIDE * (1 - 0.72 * span(q, 0.655, 0.682)) });
  const keys = phone ? PHONE_KEYS : WIDE_KEYS;
  if (p < 0.58) return walk(keys, p, fit);
  if (p < 0.614) return to(walk(keys, 0.58, fit), seat(0.614), ease(span(p, 0.58, 0.614)));
  if (p < T.app[0]) return seat(p);
  const app = appCam(phone, fit);
  if (p < T.toAsk[0]) return to(seat(T.app[0]), app, ease(at(p, "app")));
  const ask: Cam = { x: ASK.x + ASK.w / 2 - (phone ? 0 : 20), y: MID, s: (phone ? 0.6 : 1.05) * fit, turn: 0 };
  if (p < T.toReel[0]) return to(app, ask, ease(span(p, T.toAsk[0], 0.856)));
  const reel: Cam = { x: REEL.x + REEL.w / 2, y: REEL.y + REEL.h / 2, s: (phone ? 0.68 : 0.8) * fit, turn: 0 };
  if (p < T.map[0]) return to(ask, reel, ease(span(p, T.toReel[0], 0.908)));
  const end: Cam = phone ? { x: 3300, y: 690, s: 0.2 * fit, turn: 0 } : { x: (ALL.x0 + ALL.x1) / 2, y: (ALL.y0 + ALL.y1) / 2, s: whole, turn: 0 };
  return to(reel, end, ease(at(p, "map")));
}
