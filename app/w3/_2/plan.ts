// Numbers the scene (film.ts, loaded later) and the page's own text both need.

/** The shot list, and which of the reel's 58 shots each line became. */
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
export const STEP = 3.35;
/** While the playhead runs (scroll 0 to 1), the camera keeps pace with it. */
export const RIDE = [0.56, 0.745] as const;
const LEAD = 0.8;
const TAIL = 2;
/** Where the playhead is, measured from the first clip. */
export const headAt = (p: number) => -LEAD + Math.min(1, Math.max(0, (p - RIDE[0]) / (RIDE[1] - RIDE[0]))) * ((SHOTS - 1) * STEP + LEAD + TAIL);
/** The scroll position at which the playhead has passed a shot. */
export const passes = (shot: number) => RIDE[0] + ((shot * STEP + 1.4 + LEAD) / ((SHOTS - 1) * STEP + LEAD + TAIL)) * (RIDE[1] - RIDE[0]);
