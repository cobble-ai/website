# W2 report: three home-page variants with wow moments

## 1. In short

- Three complete, different home pages are live on the branch preview at `/v/1`, `/v/2` and `/v/3`, with a side-by-side page at `/v`. Each one shows our real reel's plan becoming the cut.
- All three pass the build, Lighthouse mobile (performance 98 / 100 / 99, accessibility 100 on all three) and both colour modes. None reaches the bar (Wow and Edge = 5): fresh independent reviewers scored them 33, 33 and 31 out of 50, with Wow and Edge at 3 on all three.
- The biggest limit is the material, not the build: our only reel has no audio and no shot of the Cobble app. A 20-second screen recording of the app turning a plan into a cut would lift every variant more than further polish.

## 2. How to look

- Preview (needs your Vercel login): https://website-dqdkfh9kt-cobble1.vercel.app/v, then `/v/1`, `/v/2`, `/v/3`.
- Or locally: `git checkout t3/w2-variants`, `npm install`, `npm run dev`, open http://localhost:3000/v.
- Static shots: `reference/w2-shots/final/grid-desktop.png` and `grid-phone.png` (first screens side by side), and `reference/w2-shots/final/<n>/` for every width, both modes, reduced motion and the moment contact sheets.
- What to do on each: on `/v/1` press **Make the cut**. On `/v/2` scroll slowly through "Your plan, snapped to your clips." On `/v/3` let the reel play in "Its plan, and the parts it became."

## 3. Each variant

### 1 · Try it — "Write the plan. Cobble makes the cut."
- **Idea:** the page is a demo you play. Press one button and the reel's six plan lines break into characters, fly into a timeline, the phone cuts to each line's clip, a playhead checks the cut ("Matches the plan: 6 of 6"), and the reel plays. Tap any line afterwards to jump to it.
- **Wow set:** the press-to-cut centerpiece; a drop zone (drag any file over the page on desktop: a dither floor rises and the mascot looks up; nothing is read); the mascot's wow burst on any download press.
- **Hero:** words left, phone right. One plan line flies into the phone and its clip plays; a link "Now make the whole cut" scrolls to the centerpiece and presses it.
- **Strongest:** clearest "what it does" (reviewers gave clarity 4–5). **Weakest:** the payoff is the same reel the hero already shows.

### 2 · The timeline — "Your plan in. · phone · Your reel out."
- **Idea:** the page is an edit. A section bar under the nav is a timeline with a playhead that follows your scroll. The centerpiece is pinned: the plan sits on a ruler, the clips lie in a pile in the order they were shot, and as the scroll playhead enters each line, that line's clip snaps up under it. Then the check runs and the cut plays, with the playhead following the video.
- **Wow set:** three.js dots that gather into the phone outline in the hero (lazy, desktop and capable phones only, then rendering stops); the scroll snap; dot-matrix prices.
- **Strongest:** the most "designed" first screen and the only variant where scroll itself is the mechanic. **Weakest:** the payoff is at the end of a long pinned scroll.

### 3 · Proof — "This reel was edited in Cobble."
- **Idea:** show the receipts. A centred poster hero (three plan lines fall into a dither floor under the phone), then the reel playing next to its six plan lines; the current line lights up, a filmstrip under the reel fills clip by clip, and a record shows line, times, lines played and cuts so far (n of 22, measured with ffmpeg). Then a dot-matrix counter: 160 of 1,000 first-time downloads, with source and date.
- **Wow set:** the hero characters falling into the floor; the receipts; the counter counting up once.
- **Strongest:** the most honest and factual page. **Weakest:** the lowest wow; reviewers called the centerpiece "subtitles next to a video".

## 4. Variance scores

Pairs scored 1–5 on layout / story / centerpiece mechanic / motion model / type voice (gate: each pair ≥ 4 on average).

| Pair | First try | Final |
|---|---|---|
| 1 vs 2 | 3.6 | **4.4** |
| 1 vs 3 | 3.4 | **4.2** |
| 2 vs 3 | 3.4 | **4.2** |

The first try failed because all three heroes were "headline left, phone right". V2's hero became one sentence read through the phone; V3's became a centred poster. The review fixes kept the variants apart on purpose: V1 still needs a press, V2 is still driven by scroll, V3 still plays on its own.

### Rubric scores (independent reviewers, fresh each time)

| | Review 1 | Review 2 | Final review |
|---|---|---|---|
| 1 · Try it | 33 | 32 | 33 |
| 2 · The timeline | 33 | 34 | 33 |
| 3 · Proof | 29 | 26 | 31 |

Out of 50. Per-criterion scores, worst problems and what I fixed after each review are in `reference/w2/1-plan.md`, `2-plan.md`, `3-plan.md`. My own round scores ran about 7 points higher than the reviewers'; the table uses theirs.

Final review, per criterion (Wow · Edge · Clarity · Product · Craft · Brand · Restraint · Conversion · Phone · Light):

| | Scores | Their top complaint |
|---|---|---|
| 1 | 3 · 3 · 4 · 3 · 3 · 3 · 3 · 4 · 3 · 4 | Characters fly over other rows; the end state has too much orange; the edge only shows after a scroll and a press. |
| 2 | 3 · 3 · 4 · 3 · 3 · 4 · 4 · 4 · 2 · 3 | The phone stayed black for most of the pinned scroll; the nav button never turned orange; videos looped. |
| 3 | 3 · 3 · 3 · 3 · 3 · 3 · 4 · 4 · 2 · 3 | On phones the plan and the reel are never on screen together; it reads as "karaoke". |

After the final review I fixed, but did not send back for another review: the demo videos no longer loop (they stop on the last frame; this was a hard-constraint miss on all three); V2's nav button now turns orange while no other download button is on screen (I had wired it but left out the CSS); V2's phone shows each placed line's frame instead of black, and its pinned scroll is shorter (220vh, was 300vh); V3 says "Our goal: 1,000." instead of "of 1,000"; V1's flying characters stay closer to their path.

Why none reaches 5 on Wow or Edge: every reviewer said some version of "there is no Cobble screen anywhere". All three demos rebuild the app's idea out of the website's own parts, using a reel that shows phones on a table. The fix is material, not code (see 6).

## 5. Decisions I made

- **The reel's plan** (`content/reel-plan.ts`): there was no written plan for this reel, so I wrote six lines from its own captions and cut points. Every page says so in its label. Times and the 22 cuts are measured from the file.
- **Age typo caught by a reviewer:** I had first written "16 in New Zealand". The reel says "I'm 15". Fixed.
- **V3's headline** changed from "This reel was cut from its plan, in Cobble" to "This reel was edited in Cobble." (a fact from `content/landing.ts`), because the plan was reconstructed.
- **Pro offer** reads "First month $9.99 for new subscribers" (no "may"). **FAQ:** the answer that mentioned Mac was removed.
- **Shared bug fixed:** in dark mode the download buttons showed light text on orange (3:1). It came from a link rule in the variants' base CSS, not the live site.
- **Footage plays once** and stops on its last frame (I had it looping until the final review caught it); nothing moves when idle. Reduced motion shows every end state, and footage plays only from a "Play the reel" button outside the frame.
- **Reel re-encoded** with a keyframe at each plan line (2.5 MB, was 2.3 MB), so jumping to a line doesn't flash black.
- **Committed `docs/design/`** (the build needs its tokens) and copied the mascot files to `public/v/mascot/`.
- **three.js** is only in V2: 135 KB gzipped, loaded after the page, skipped on reduced motion, weak devices and no WebGL.
- **Not done:** the optional wildcard `/v/4`. I spent the time on review fixes instead.

## 6. Optional from Peter

- A 15–30 s screen recording of Cobble turning a real plan into a cut (any project). Every reviewer's top complaint was "no Cobble UI anywhere". It would replace the reconstructed demo in all three.
- The real plan for this reel, if one exists, to replace my six lines.
- Confirm "toward 1,000" is still the goal shown in V3 (it came from the brief).

## 7. NOT TESTED

- A real iPhone (Safari, Low Power Mode, autoplay rules). All checks ran in Chromium with an iPhone user agent and viewport.
- The three.js hero on a real low-end Android or older iPhone.
- The Vercel preview itself in a browser (it needs your login; I confirmed the deployment succeeded and the pages built).
- Screen readers beyond Lighthouse's checks.
- Pages other than `/v` were not re-tested, but no file outside `app/v` changed against `brand-v2`.

## 8. Lighthouse (mobile, production build, local)

| | Performance | Accessibility | LCP | TBT | CLS |
|---|---|---|---|---|---|
| /v/1 | 98 | 100 | 2.5 s | 0 ms | 0 |
| /v/2 | 100 | 100 | 0.9 s | 10 ms | 0 |
| /v/3 | 99 | 100 | 2.3 s | 0 ms | 0 |

`npm run build` passes. `npm run lint` has 2 errors and 2 warnings, all in `app/api/waitlist/route.ts` and `components/IntroAnimation.tsx`, which this branch doesn't touch; `app/v` is clean.

## 9. What you do now

**Do now:**
1. Open https://website-dqdkfh9kt-cobble1.vercel.app/v and pick one variant (or say which parts to combine).
2. If you can, send a 20-second screen recording of Cobble turning a plan into a cut.

**Optional (merge plan):** once you pick, I port that variant to `/` on a new branch off `brand-v2`, swap in your recording, and push it for a preview. `/v` stays out of production (it is noindex and can be deleted at merge).

## Appendix: Phase 1

Six sketches (`reference/w2/sketches/s1.html` … `s6.html`, grids in `grid-1440.png` and `grid-375.png`), three kept:

| # | Direction | Wow | Edge | Kept? |
|---|---|---|---|---|
| 1 | Try it: press a button, a plan becomes a cut | 4 | 5 | Kept → variant 1 |
| 2 | The timeline: scroll is time, a 3D dot phone | 4 | 3 | Kept → variant 2 |
| 3 | Proof: the reel and its receipts | 3 | 4 | Kept → variant 3 (with 4's type) |
| 4 | Script page: the plan in giant type becomes footage | 4 | 5 | Dropped; its giant plan type went into 3. |
| 5 | Two phones: the plan on one, the reel on the other | 3 | 4 | Dropped; too close to 1. |
| 6 | Contact sheet: every shot sorted into plan lines | 4 | 4 | Dropped; its 22 measured cuts became V3's "Cuts so far". |
