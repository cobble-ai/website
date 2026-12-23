// Every feature the launch drafts (/w3/2, /w3/3, /w3/4) show, and whether it
// exists. Nothing here may go public before Cobble Desktop launches.
// Status as of 23 Dec 2026, from the Desktop repo's own reports (p17-p22).
export type FutureClaim = {
  claim: string;
  status: "built" | "in progress" | "not built";
  where: readonly (2 | 3 | 4)[];
  note?: string;
};

export const FUTURE_CLAIMS: readonly FutureClaim[] = [
  { claim: "Tell it what happened; it offers angles", status: "built", where: [2, 4], note: "Desktop, not public" },
  { claim: "An angle becomes a script with a shot for every line", status: "built", where: [2, 3, 4], note: "Desktop, not public" },
  { claim: "Storyboard and shot list views of the plan", status: "built", where: [2, 4], note: "Desktop, not public" },
  { claim: "Clips are matched to the lines of the plan", status: "built", where: [2, 4], note: "Desktop, not public" },
  { claim: "The cut is built in plan order", status: "built", where: [2, 3, 4], note: "Desktop, not public" },
  { claim: "The cut is checked against the plan, line by line", status: "built", where: [2, 4], note: "Desktop, not public" },
  { claim: "Runs on your computer with your own Claude", status: "built", where: [2, 3, 4], note: "Desktop, not public" },
  { claim: "Learns from reels you study and your past videos", status: "built", where: [4], note: "Desktop, not public" },
  { claim: "A streak of the weeks you posted", status: "built", where: [2, 4], note: "Counts what you tick as posted" },
];
