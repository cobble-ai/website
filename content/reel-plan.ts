// NEEDS PETER: confirm this matches the plan you wrote for this reel.
//
// The reel is public/hero/main.mp4 (32.8 s, 720×1280, no audio track). There
// was no plan file and no sound to transcribe, so this plan was rebuilt from
// the reel itself:
//   - the words are the reel's own on-screen captions, read frame by frame;
//   - the start and end of each line sit on a real shot change in the reel
//     (ffmpeg scene detection), at the end of a spoken sentence;
//   - each line's clip is that exact stretch of main.mp4, cut with ffmpeg
//     (scaled to 540 wide, no filters, no crop) into public/v/reel/.
// Captions with a word hidden behind a cut ("for", "we're") are filled in
// [in brackets] in `said`.
//
// Used by the /v variants only. Nothing on the live home page reads it.

export type PlanLine = {
  /** Plan line number, 1-based. */
  n: number;
  /** Where the line starts in the reel, as the creator would write it. */
  at: string;
  /** The beat, in the creator's words. */
  beat: string;
  /** What the line is about, in the creator's words. */
  line: string;
  /** What is actually said (the reel's captions). */
  said: string;
  /** Exact start and end in main.mp4, in seconds. */
  start: number;
  end: number;
  /** This line's clip, its poster, and a small thumbnail. */
  clip: string;
  poster: string;
  thumb: string;
};

export const REEL = {
  title: "Our reveal teaser",
  src: "/v/reel/reel.mp4",
  poster: "/v/reel/seg-1.jpg",
  endPoster: "/v/reel/reel-end.jpg",
  duration: 32.83,
  width: 540,
  height: 960,
} as const;

/**
 * Every cut in main.mp4, in seconds: ffmpeg scene detection at score 0.1,
 * minus the phones being set down in the first half second and with doubles
 * less than 0.15 s apart merged. 22 cuts, so 23 shots.
 */
export const CUTS: readonly number[] = [
  0.57, 1.6, 2.17, 3.17, 3.83, 4.93, 7.07, 8.63, 9.73, 10.7, 11.33, 12.7, 14.3, 18.5, 19.77, 20.77, 22.7, 24.23, 25.53,
  26.83, 29.27, 30.6,
];

const seg = (n: number) => ({
  clip: `/v/reel/seg-${n}.mp4`,
  poster: `/v/reel/seg-${n}.jpg`,
  thumb: `/v/reel/seg-${n}-s.jpg`,
});

export const PLAN: readonly PlanLine[] = [
  {
    n: 1,
    at: "0:00",
    beat: "Hook",
    line: "Who we are: 16 in New Zealand, 14 in India",
    said: "I'm 16, from New Zealand. And I'm 14, from India. We've never met (irl), but [we're] building a startup together.",
    start: 0,
    end: 7.07,
    ...seg(1),
  },
  {
    n: 2,
    at: "0:07",
    beat: "Stakes",
    line: "We both killed our startups for this",
    said: "One week ago we both killed our startups [for] this. Mine worked, and his had 23 customers.",
    start: 7.07,
    end: 12.7,
    ...seg(2),
  },
  {
    n: 3,
    at: "0:12",
    beat: "Why",
    line: "The idea we couldn't stop thinking about",
    said: "Shut them down anyway, to build something [we] couldn't stop thinking about.",
    start: 12.7,
    end: 16.9,
    ...seg(3),
  },
  {
    n: 4,
    at: "0:16",
    beat: "Joke",
    line: "If this doesn't work…",
    said: "So if this doesn't work… then [we] just killed two [of] our own startups [for] no reason :p",
    start: 16.9,
    end: 22.7,
    ...seg(4),
  },
  {
    n: 5,
    at: "0:22",
    beat: "Tease",
    line: "Don't say what it is. It's for creators",
    said: "We're not saying what it is (yet), but just know it's made [for] creators.",
    start: 22.7,
    end: 26.9,
    ...seg(5),
  },
  {
    n: 6,
    at: "0:26",
    beat: "Ask",
    line: "Guess in the comments. Reveal in 3 days",
    said: "Comment what [we're] building, and [the] closest guess gets early access. Reveal is in three days.",
    start: 26.9,
    end: 32.83,
    ...seg(6),
  },
] as const;

/** Seconds, as the site shows them: 7.07 → "7.07 s". */
export const secs = (s: number) => `${s.toFixed(2)} s`;

/** 12.7 → "0:12". */
export const tc = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
