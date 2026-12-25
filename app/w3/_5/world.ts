// The board: where everything stands, in board pixels, and the film that runs over it.
// One line runs through all of it. p is the scroll, 0 to 1.
import { DAY, DAY_CUTS } from "@/content/w3";
import { PLAN } from "../_2/plan";

export { PLAN };
export type Pt = [number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** What goes in. Middle of each picture and its width, on a wide screen and on a phone.
 *  Two columns a side: the lines of the far one run through the gaps of the near one. */
export type Source = { src: string; w: number; h: number; at: Pt; m: Pt; mw: number; /** Out at the edge: only dots until the headline has gone. */ far?: boolean };
const reel = (i: number, at: Pt, m: Pt, far?: boolean): Source => ({ src: `reel-${i}`, w: 124, h: 191, at, m, mw: 112, far });
const roll = (i: number, at: Pt, m: Pt, far?: boolean): Source => ({ src: `roll-${i}`, w: 204, h: 114, at, m, mw: 190, far });
const note = (i: number, at: Pt, m: Pt): Source => ({ src: `note-${i}`, w: 176, h: 132, at, m, mw: 150 });
export const SOURCES: Source[] = [
  reel(0, [-612, -246], [-290, 520]),
  reel(2, [-586, 4], [-145, 548]),
  reel(3, [-616, 252], [0, 520]),
  reel(1, [-812, -122], [145, 548], true),
  reel(6, [-838, 128], [290, 520], true),
  reel(4, [-806, 372], [-215, 742], true),
  reel(5, [-830, -372], [-72, 770], true),
  note(0, [-352, -418], [94, 750]),
  note(1, [-356, 420], [262, 742]),
  roll(3, [606, -286], [-236, -500]),
  roll(9, [628, -136], [0, -470]),
  roll(12, [604, 136], [236, -500]),
  roll(2, [630, 288], [-236, -640], true),
  roll(4, [858, -208], [0, -610], true),
  roll(5, [872, 212], [236, -640], true),
  roll(7, [842, -372], [-118, -756], true),
  roll(13, [850, 374], [118, -756], true),
  roll(10, [330, -434], [-354, -770], true),
  roll(11, [336, 436], [354, -770], true),
];
/** The box it all goes into. */
export const BOX = { x: -330, y: -72, w: 660, h: 144 } as const;

export const IDEAS = ["day 1 of leaving school", "pov: your app launches in 2 days", "wow I’m locked in"] as const;
export const IDEA = { x: 1180, w: 860, h: 116, step: 168 } as const;
export const LIST = { x: 2200, y: -290, w: 500, row: 88, pad: 26 } as const;
export const rowY = (i: number) => LIST.y + LIST.pad + (i + 0.5) * LIST.row;
/** The six clips, in two columns set like bricks: the line of every clip in the second runs through a gap in the first. */
export const clipBox = (i: number) => ({ x: i % 2 ? 3196 : 2876, y: -370 + i * 140, w: 240, h: 180 });
/** The real app (a 2880×1800 recording, drawn at 1120 wide) and the reel. */
export const APP = { x: 2420, y: 700, w: 1120, h: 700 } as const;
export const REEL = { x: 3764, y: 700, w: 394, h: 700 } as const;
/** All of it, for the whole-board view. */
export const ALL = { x0: -1080, y0: -540, x1: 4260, y1: 1580 } as const;

/** The parts of the board: where each stands, when the film is on it, and the moment a click on it goes to. */
export const PARTS: { box: [x0: number, y0: number, x1: number, y1: number]; from: number; to: number; p: number }[] = [
  { box: [-970, -485, 975, 490], from: 0, to: 0.142, p: 0.11 },
  { box: [IDEA.x, -IDEA.step - IDEA.h / 2, IDEA.x + IDEA.w, IDEA.step + IDEA.h / 2], from: 0.142, to: 0.262, p: 0.24 },
  { box: [LIST.x, LIST.y, LIST.x + LIST.w, LIST.y + LIST.pad * 2 + LIST.row * 6], from: 0.262, to: 0.36, p: 0.335 },
  { box: [2876, -370, 3436, 510], from: 0.36, to: 0.51, p: 0.484 },
  { box: [APP.x, APP.y, APP.x + APP.w, APP.y + APP.h], from: 0.51, to: 0.85, p: 0.815 },
  { box: [REEL.x, REEL.y, REEL.x + REEL.w, REEL.y + REEL.h], from: 0.85, to: 0.935, p: 0.895 },
];

// The app's own timeline inside that recording.
const U = APP.w / 1600;
export const TL = { x: APP.x + 518.5 * U, y: APP.y + 726 * U, w: 896.5 * U, h: 156 * U } as const;
export const SHOTS = DAY_CUTS.length;
const PICKS: readonly number[] = PLAN.map((l) => l.shot);
/** Which line of the plan a clip on the timeline is, or -1. */
export const lineOf = (shot: number) => PICKS.indexOf(shot);
/** The clip that is wrong at first (line 5), and what lies there until the check. */
export const OFF = PICKS[4];
export const WRONG = 18;
/** Close up the planned clips are pictures and the quick ones slivers. */
const wide = (i: number) => (i === 11 ? 74 : lineOf(i) >= 0 ? (TL.h * 4) / 3 : 19);
const NEAR: [number, number][] = (() => {
  let x: number = TL.x;
  return Array.from({ length: SHOTS }, (_, i): [number, number] => {
    const at: [number, number] = [x, wide(i)];
    x += at[1] + 2.4;
    return at;
  });
})();
/** Left edge and width of a clip on the timeline. m = 1: exactly where the app has it. */
export function place(i: number, m: number): [number, number] {
  const a = TL.x + (DAY_CUTS[i] / DAY.duration) * TL.w;
  const b = TL.x + ((DAY_CUTS[i + 1] ?? DAY.duration) / DAY.duration) * TL.w;
  return [mix(NEAR[i][0], a, m), mix(NEAR[i][1], b - a - 1, m)];
}
const END = NEAR[SHOTS - 1][0] + NEAR[SHOTS - 1][1];

/** Every beat of the film. */
export const T = {
  hero: [0.022, 0.05],
  box: [0.03, 0.048],
  type: [0.046, 0.092],
  flow: [0.05, 0.142],
  toIdeas: [0.13, 0.176],
  split: [0.17, 0.198],
  pick: 0.232,
  toList: [0.244, 0.282],
  rows: [0.276, 0.325],
  fly: [0.368, 0.486],
  bus: [0.486, 0.592],
  ride: [0.602, 0.672],
  check: [0.684, 0.716],
  on: [0.722, 0.762],
  app: [0.766, 0.806],
  toReel: [0.838, 0.868],
  loop: [0.93, 0.982],
  map: [0.925, 0.972],
} as const;
export const at = (p: number, k: Exclude<keyof typeof T, "pick">) => span(p, T[k][0], T[k][1]);

/** Where the playhead is on the timeline. It stops at the clip that is wrong. */
export function headAt(p: number, m: number) {
  const stop = NEAR[OFF][0] + NEAR[OFF][1] + 1.2;
  const x = p < T.on[0] ? mix(TL.x - 6, stop, 1 - Math.pow(1 - at(p, "ride"), 1.35)) : mix(stop, END, Math.pow(at(p, "on"), 1.2));
  // In the recording it stands at 0:08.64.
  return mix(x, TL.x + (8.64 / DAY.duration) * TL.w, m);
}

const BUS = 3560;
const portY = TL.y + TL.h / 2;
/** The way of the line: straight, with round corners, from one side of a thing to the side of the next.
 *  It never goes under anything. */
export const WAY = {
  toIdeas: [[BOX.x + BOX.w, 0], [IDEA.x - 96, 0]] as Pt[],
  split: IDEAS.map((_, i): Pt[] => [[IDEA.x - 96, 0], [IDEA.x - 96, (i - 1) * IDEA.step], [IDEA.x, (i - 1) * IDEA.step]]),
  toList: [[IDEA.x + IDEA.w, 0], [LIST.x, 0]] as Pt[],
  fan: PLAN.map((_, i): Pt[] => {
    const c = clipBox(i);
    const y = c.y + c.h / 2;
    const bend = 2786 - Math.abs(i - 2.5) * 14;
    return [[LIST.x + LIST.w, rowY(i)], [bend, rowY(i)], [bend, y], [c.x, y]];
  }),
  out: PLAN.map((_, i): Pt[] => {
    const c = clipBox(i);
    return [[c.x + c.w, c.y + c.h / 2], [BUS, c.y + c.h / 2]];
  }),
  bus: [[BUS, -280], [BUS, 606], [2336, 606], [2336, portY], [APP.x, portY]] as Pt[],
  toReel: [[APP.x + APP.w, 1050], [REEL.x, 1050]] as Pt[],
  // What you posted goes back in with the reels you started from.
  loop: [[REEL.x + REEL.w / 2, REEL.y + REEL.h], [REEL.x + REEL.w / 2, 1500], [-1010, 1500], [-1010, 128], [-900, 128]] as Pt[],
};

export type Cam = { x: number; y: number; s: number; /** How far it is turned along the timeline, in radians. */ turn: number };
type Key = [p: number, x: number, y: number, s: number, turn?: number];
const mapCam = (fit: number): Key => [0, (ALL.x0 + ALL.x1) / 2, (ALL.y0 + ALL.y1) / 2, fit];
const RIDE = 0.56;
const WIDE_KEYS: Key[] = [
  [0, 0, 0, 1], [0.026, 0, 0, 1], [0.072, 0, 22, 0.74], [0.13, 0, 22, 0.74],
  [0.182, 1600, 0, 0.96], [0.25, 1600, 0, 0.96],
  [0.285, 2440, 0, 1.12], [0.335, 2440, 0, 1.12],
  [0.368, 2830, 60, 0.82], [0.492, 2860, 60, 0.82],
  [0.53, 3120, 560, 0.8], [0.566, 2640, 860, 0.95],
];
const PHONE_KEYS: Key[] = [
  [0, 0, 0, 0.5], [0.026, 0, 0, 0.5], [0.072, 0, 60, 0.4], [0.13, 0, 60, 0.4],
  [0.182, 1600, 0, 0.405], [0.25, 1600, 0, 0.405],
  [0.285, 2450, 0, 0.68], [0.345, 2450, 0, 0.68],
  [0.395, 2990, 70, 0.5], [0.43, 3150, 70, 0.5], [0.492, 3150, 70, 0.5],
  [0.53, 3240, 560, 0.5], [0.566, 2560, 900, 0.5],
];
const walk = (keys: Key[], p: number): Cam => {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  const t = ease(span(p, a[0], b[0]));
  return { x: mix(a[1], b[1], t), y: mix(a[2], b[2], t), s: a[3] * Math.pow(b[3] / a[3], t), turn: mix(a[4] ?? 0, b[4] ?? 0, t) };
};
/** The camera on the whole app. */
export const appCam = (phone: boolean, fit: number): Cam => ({ x: APP.x + APP.w / 2, y: APP.y + APP.h / 2, s: (phone ? 0.318 : 0.98) * fit, turn: 0 });
/** `whole` is the zoom at which the whole board fits. Everything comes out in screen pixels per board pixel. */
export function camera(p: number, phone: boolean, fit: number, whole: number): Cam {
  const near = phone ? 2.35 : 3.5;
  const cy = TL.y + TL.h / 2 + (phone ? 4 : 8);
  const seat = (q: number): Cam => ({ x: headAt(q, 0) + (phone ? 6 - 76 * span(q, 0.655, 0.68) * (1 - span(q, 0.722, 0.752)) : 26 * (q < T.on[0] ? 1 - span(q, 0.66, 0.68) * 1.9 : -0.9)), y: cy, s: near * fit, turn: RIDE * (1 - 0.72 * span(q, 0.655, 0.682)) });
  if (p < 0.566) {
    const c = walk(phone ? PHONE_KEYS : WIDE_KEYS, p);
    return { ...c, s: c.s * fit };
  }
  const to = (a: Cam, b: Cam, t: number): Cam => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), s: a.s * Math.pow(b.s / a.s, t), turn: mix(a.turn, b.turn, t) });
  const start = walk(phone ? PHONE_KEYS : WIDE_KEYS, 0.566);
  if (p < 0.604) return to({ ...start, s: start.s * fit }, seat(0.604), ease(span(p, 0.566, 0.604)));
  if (p < T.app[0]) return seat(p);
  const app = appCam(phone, fit);
  if (p < T.toReel[0]) return to(seat(T.app[0]), app, ease(at(p, "app")));
  const reelCam: Cam = { x: REEL.x + REEL.w / 2, y: REEL.y + REEL.h / 2, s: (phone ? 0.68 : 0.8) * fit, turn: 0 };
  if (p < T.map[0]) return to(app, reelCam, ease(span(p, T.toReel[0], 0.878)));
  const m = mapCam(whole);
  const end: Cam = phone ? { x: 3080, y: 540, s: 0.165 * fit, turn: 0 } : { x: m[1], y: m[2], s: m[3], turn: 0 };
  return to(reelCam, end, ease(at(p, "map")));
}
