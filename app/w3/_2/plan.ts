import { DAY, DAY_CUTS } from "@/content/w3";

// Numbers the scene (film.ts, loaded later) and the page's own text both need.

/** The shot list, and which clip on the timeline each line became. */
export const PLAN = [
  { t: "7:41. Alarm.", shot: 0 },
  { t: "Egg on.", shot: 1 },
  { t: "Toast, from above.", shot: 4 },
  { t: "Eye, close.", shot: 11 },
  { t: "Draw shot 2.", shot: 29 },
  { t: "Laptop, from above.", shot: 41 },
] as const;
/** This one sits out of line until the check reaches it. */
export const OFF = 29;
/** The clip Cobble finds under line 5 at first: Peter pulling a face, not drawing. */
export const WRONG = 16;
export const SHOTS = 58;
/** The six planned clips stand full size on the timeline; the quick cuts between them are slivers. */
const PICKS: readonly number[] = PLAN.map((l) => l.shot);
export const WIDE = 3.3;
export const widthAt = (shot: number) => (PICKS.includes(shot) ? WIDE : 0.5);
/** The middle of every clip, measured from the middle of the first. */
export const XS: readonly number[] = (() => {
  const out = [0];
  for (let i = 1; i < SHOTS; i++) out.push(out[i - 1] + widthAt(i - 1) / 2 + 0.07 + widthAt(i) / 2);
  return out;
})();

/** Scroll positions (0 to 1) of every beat. */
export const AT = {
  hero: 0.05,
  pick: 0.125,
  plan: 0.17,
  slots: 0.265,
  clips: 0.33,
  cut: 0.43,
  ride: 0.47,
  fix: 0.54,
  press: 0.572,
  fixed: 0.6,
  go: 0.614,
  end: 0.66,
  app: 0.665,
  grow: 0.785,
  reel: 0.825,
  again: 0.905,
} as const;

// It eases past each planned clip, and stops at the end of the one that is off until it's right.
const HEAD: [number, number][] = [
  [AT.ride, -2.2],
  [AT.fix - 0.006, XS[OFF] + 1.67],
  [0.629, XS[OFF] + 1.67], // it moves on once the camera has stepped back
  [AT.end, XS[SHOTS - 1] + 0.27],
];
/** Where the playhead is, measured from the first clip. It stops for the clip that is off. */
export function headAt(p: number) {
  if (p <= HEAD[0][0]) return HEAD[0][1];
  for (let i = 1; i < HEAD.length; i++) {
    const [a, x] = HEAD[i - 1];
    const [b, y] = HEAD[i];
    if (p > b) continue;
    const t = (p - a) / (b - a);
    return x + (y - x) * (i === 1 ? 1 - (1 - t) ** 1.45 : i === 3 ? t ** 1.3 : t);
  }
  return HEAD[HEAD.length - 1][1];
}
/** The scroll position at which a line is ticked. */
export function passes(shot: number) {
  if (shot === OFF) return AT.press + 0.024;
  let p: number = AT.ride;
  while (p < AT.end && headAt(p) < XS[shot] + 1.4) p += 0.001;
  return Number(p.toFixed(3));
}
/** The cut and the check get more scroll than the rest: [from, to, how much more]. */
const SLOW: readonly (readonly [number, number, number])[] = [
  [0.422, AT.ride, 0.03],
  [AT.ride, AT.fix, 0.1],
  [AT.fix, AT.press, 0.035],
  [AT.press, AT.go, 0.035],
  [AT.end, 0.7, 0.03],
];
const ALL = 1 + SLOW.reduce((s, x) => s + x[2], 0);
export function toScroll(p: number) {
  let u = p;
  for (const [a, b, more] of SLOW) u += more * Math.min(1, Math.max(0, (p - a) / (b - a)));
  return u / ALL;
}
export function toFilm(scroll: number) {
  let u = scroll * ALL;
  for (const [a, b, more] of SLOW) {
    if (u <= a) return u;
    if (u < b + more) return a + ((u - a) * (b - a)) / (b - a + more);
    u -= more;
  }
  return u;
}
/** It stays close, along the clips, until the wrong one is put right. Then it steps back to where the picture and the plan stand beside them. */
export const BACK = [AT.go - 0.002, 0.632] as const;
/** Which clip a moment of the reel belongs to. */
export function shotOf(t: number) {
  let i = DAY_CUTS.length - 1;
  while (i > 0 && DAY_CUTS[i] > t + 0.012) i--;
  return i;
}
/** The moment of the reel under the playhead. Until it is put right, the wrong clip plays its own. */
export function timeAt(p: number) {
  const x = headAt(p);
  let i = 0;
  while (i < SHOTS - 1 && x > XS[i] + widthAt(i) / 2 + 0.035) i++;
  const f = Math.min(0.96, Math.max(0.04, (x - XS[i]) / widthAt(i) + 0.5));
  if (i === OFF && p < AT.press + 0.018) i = WRONG;
  return DAY_CUTS[i] + ((DAY_CUTS[i + 1] ?? DAY.duration) - DAY_CUTS[i]) * f;
}
/** Where the picture stands while the playhead runs under it, in pixels: over the timeline, beside the plan. */
export function viewer(w: number, h: number) {
  const phone = w < 761;
  const tall = phone ? Math.min(130, Math.max(88, 0.15 * h)) : 0.17 * h; // the strip
  const ph = phone ? Math.min(h - 414 - tall, (w - 40) * 0.75) : Math.min(0.83 * h - 348, 0.42 * w);
  const top = phone ? 172 : 88;
  const gap = phone ? 18 : 26;
  return { x: w / 2 + (phone ? 0 : 119), y: top + ph / 2, w: (ph * 4) / 3, h: ph, strip: top + ph + gap + tall / 2, tall };
}
