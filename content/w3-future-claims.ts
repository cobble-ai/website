// Every feature the launch drafts (/w3/2, /w3/3, /w3/4) show, and whether it
// exists. Nothing here may go public before Cobble Desktop launches.
// Status as of 24 Dec 2026, from the Desktop repo's own reports (p17-p22) and
// from running it to record the screens on these pages.
export type FutureClaim = {
  claim: string;
  status: "built" | "in progress" | "not built";
  where: readonly (2 | 3 | 4)[];
  note?: string;
};

export const FUTURE_CLAIMS: readonly FutureClaim[] = [
  { claim: "Tell it what happened; it finds ideas (angles) worth posting", status: "built", where: [2, 4], note: "Desktop, not public. The angles come from your own Claude" },
  { claim: "An idea becomes a script or shot list, with a shot for every line", status: "built", where: [2, 4], note: "Desktop, not public" },
  { claim: "Clips are matched to the lines of the plan", status: "built", where: [2, 4], note: "Desktop, not public. Matched by what is said; for silent shots (all of /w3/2) you pick the clip yourself" },
  { claim: "The cut is built in plan order", status: "built", where: [2, 3, 4], note: "Desktop, not public" },
  { claim: "The cut is checked against the plan, line by line, and fixed", status: "built", where: [2, 4], note: "Desktop, not public. The fix is one press, not automatic" },
  { claim: "A real editor on a Mac: timeline, viewer, inspector, export", status: "built", where: [2, 3, 4], note: "Desktop, not public. Dark mode only" },
  { claim: "Runs on your computer with your own Claude", status: "built", where: [2, 3, 4], note: "Desktop, not public. In the recordings a stand-in played Claude's part" },
  { claim: "Starts from your past reels, your notes and what you filmed", status: "built", where: [4], note: "Past videos and media: built. Notes: you type or paste them" },
];
