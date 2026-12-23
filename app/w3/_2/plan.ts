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
  go: 0.622,
  end: 0.66,
  app: 0.665,
  grow: 0.785,
  reel: 0.825,
  again: 0.905,
} as const;

// It eases past each planned clip, waits on the one that is off, and waits again once it's right.
const HEAD: [number, number][] = [
  [AT.ride, -2.2],
  [AT.fix, XS[OFF] + 0.95],
  [AT.fixed, XS[OFF] + 1.15],
  [AT.go, XS[OFF] + 1.3],
  [AT.end, XS[SHOTS - 1] + 1.2],
];
/** Where the playhead is, measured from the first clip. It stops for the clip that is off. */
export function headAt(p: number) {
  if (p <= HEAD[0][0]) return HEAD[0][1];
  for (let i = 1; i < HEAD.length; i++) {
    const [a, x] = HEAD[i - 1];
    const [b, y] = HEAD[i];
    if (p > b) continue;
    const t = (p - a) / (b - a);
    return x + (y - x) * (i === 1 ? 1 - (1 - t) ** 1.35 : i === 4 ? t ** 1.5 : t);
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
