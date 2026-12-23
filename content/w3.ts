// W3: every fact and media path the four /w3 variants may use. Prices, links
// and the FAQ come from the live home page (app/v/_shared/facts.ts).
//
// Where the material comes from: reference/w3/material.md.

/** Peter's reel "Pov: your app launches in 2 days", 13 Dec 2026.
 *  Its own end card says "Edited in Cobble", but the brief says not to claim
 *  that about any reel except public/hero/main.mp4 until Peter confirms. */
export const DAY = {
  title: "Pov: your app launches in 2 days",
  posted: "2026-12-13",
  src: "/w3/day/reel.mp4",
  poster: "/w3/day/reel.jpg",
  sheet: "/w3/day/sheet.jpg",
  duration: 16,
} as const;

/** The shot changes ffmpeg finds in it (scene detection at 0.12), in seconds. 58 clips.
 *  It misses about seven quick ones, so never write "58 shots" as a fact. */
export const DAY_CUTS: readonly number[] = [
  0, 0.48, 0.84, 1.16, 1.52, 1.84, 2.16, 2.4, 2.68, 2.92, 3.4, 3.8, 4.04, 4.28, 4.6, 4.88, 5.36, 5.6, 5.84, 6.12, 6.36, 6.6, 6.84, 7.12,
  7.32, 7.56, 7.8, 8.04, 8.28, 8.76, 9, 9.24, 9.72, 9.92, 10.12, 10.56, 10.92, 11.08, 11.28, 11.48, 11.88, 12.08, 12.28, 12.48, 12.68,
  12.88, 13.08, 13.48, 13.68, 13.88, 14.08, 14.28, 14.48, 14.68, 14.88, 15.36, 15.68, 15.88,
];
export const dayShot = (i: number) => `/w3/day/s/${String(i).padStart(2, "0")}.jpg`;

/** Peter's reel "I'm 16 and I just left school to build a startup", 27 Oct 2026. */
export const LEFT = {
  poster: "/w3/left/reel.jpg",
  duration: 28.6,
  /** The reel from the kept line to the end (23.5 s), and a still of the line. */
  on: "/w3/left/on.mp4",
  onPoster: "/w3/left/kept-face.webp",
  /** The same line, whole, for the page that stands still. */
  onStill: "/w3/left/kept-still.webp",
  /** When the kept line starts in the reel. */
  keptAt: 5.1,
} as const;

/** The raw footage of one line of that reel, from Peter's own demo of the app
 *  (25 Nov 2026, instagram.com/p/DgKvDvxsQDm). He says it: "a clip of me
 *  saying the same line and stuttering like 10 times". Five of them. */
export const FUMBLES = [
  { src: "/w3/raw/f1.mp4", poster: "/w3/raw/f1.webp", said: "worst decision I’ve ev–", s: 1.14 },
  { src: "/w3/raw/f2.mp4", poster: "/w3/raw/f2.webp", said: "decision I’ve…", s: 0.7 },
  { src: "/w3/raw/f3.mp4", poster: "/w3/raw/f3.webp", said: "is the worst…", s: 0.56 },
  { src: "/w3/raw/f4.mp4", poster: "/w3/raw/f4.webp", said: "most of… my friend", s: 1.02 },
  { src: "/w3/raw/f5.mp4", poster: "/w3/raw/f5.webp", said: "most of m–", s: 0.47 },
] as const;
export const KEPT_LINE = "Most of my friends think this is the worst decision I’ve ever made.";

/** Read off the app's own screens. */
export const APP_FACTS = {
  /** The album he picks from, on his phone's screen in the demo. */
  albumItems: 22,
  /** The length of Cobble's first cut, on the app's screen in the demo. */
  firstCut: "0:24",
  /** App Store screenshot 2: "0:44 to 0:37. 4 stumbles cut, captions on." */
  before: 44,
  after: 37,
  stumbles: 4,
} as const;

/** Real posting weeks: the dates of Peter's 28 public posts on
 *  instagram.com/peter__ishere, read 23 Dec 2026. Monday of each week, and how
 *  many videos went up. The last 26 weeks. */
export const POST_WEEKS: readonly [string, number][] = [
  ["2026-06-22", 1], ["2026-06-29", 0], ["2026-07-06", 0], ["2026-07-13", 1], ["2026-07-20", 0], ["2026-07-27", 1], ["2026-08-03", 1],
  ["2026-08-10", 1], ["2026-08-17", 2], ["2026-08-24", 2], ["2026-08-31", 1], ["2026-09-07", 1], ["2026-09-14", 0], ["2026-09-21", 1],
  ["2026-09-28", 1], ["2026-10-05", 0], ["2026-10-12", 0], ["2026-10-19", 0], ["2026-10-26", 1], ["2026-11-02", 0], ["2026-11-09", 1],
  ["2026-11-16", 1], ["2026-11-23", 2], ["2026-11-30", 1], ["2026-12-07", 1], ["2026-12-14", 2],
];
