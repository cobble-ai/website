# W2 report: three home-page variants with wow moments

## 1. In short

- Three complete, different home pages are live on the branch preview at `/v/1`, `/v/2` and `/v/3`, with a side-by-side page at `/v`. Each one shows our real reel's plan becoming the cut.
- All three pass the build, Lighthouse mobile (performance 100 / 100 / 94, accessibility 100 on all three) and both colour modes. None reaches the bar (Wow and Edge = 5): in the last round, fresh independent reviewers scored them 32, 35 and 32 out of 50 (reviews 10–12, on the final build; every fix has now had a fresh review). Wow is 2–3 on all three; Edge visible is 3 on V1 and V2 and 2 on V3. Reviewer scores move about ±3 between rounds.
- **Wildcard `/v/4`, "The script"** (Phase 5) is done too. The page is the reel's plan in giant type, one line per screen. As each line scrolls in, its clip builds up beside it out of orange characters taken from that clip's own frame, coarse to fine and left to right. Then the real clip plays, and a cut strip at the bottom fills. Two fresh reviews scored it 33 and 32 out of 50 (Wow 3, Edge 3 both times). Lighthouse is 91/100.
- The limit is the material, not the build. Adding the live site's real Cobble screen recordings lifted the scores, but reviewers then hit what is in those recordings: garbled transcript lines, the word "takes", old-brand teal. A fresh 20-second recording of the current app turning a plan into a cut is the one thing that would move Wow and Edge.

## 2. How to look

- Preview (needs your Vercel login): https://website-1oow61fua-cobble1.vercel.app/v, then `/v/1`, `/v/2`, `/v/3` and the wildcard `/v/4`.
- Or locally: `git checkout t3/w2-variants`, `npm install`, `npm run dev`, open http://localhost:3000/v.
- Static shots: `reference/w2-shots/final/grid-desktop.png` and `grid-phone.png` (first screens side by side), and `reference/w2-shots/final/<n>/` for every width, both modes, reduced motion and the moment contact sheets.
- What to do on each: on `/v/1` just watch the first screen. On `/v/2` scroll slowly through "Your plan, snapped to your clips." On `/v/3` let the reel play in "Its plan, and the parts it became." On `/v/4` scroll down one line at a time.

## 3. Each variant

### 1 · Try it — "Write the plan. Cobble makes the cut."
- **Idea:** the hero is the demo. On the first screen, the reel's six plan lines break into characters and drop into a timeline. The phone cuts to each line's clip, a playhead checks the cut ("Matches the plan: 6 of 6"), and the reel plays. It runs once on load; "Make the cut" starts it sooner, and "Replay" runs it again. Tap any line afterwards to jump to it.
- **Wow set:** the cut building itself in the hero; a drop zone (drag any file over the page on desktop: a dither floor rises and the mascot looks up; nothing is read); the mascot's wow burst on any download press.
- **Changed in the last rounds:** the other project's screen recording is gone from V1. Our own plan → cut is now the whole first screen. On phones the plan and the phone sit side by side.
- **Strongest:** clearest "what it does" (reviewers gave clarity 4). **Weakest:** the phone and footage are small next to the plan card, most of all on phones, where the timeline sits below the fold.

### 2 · The timeline — "Your plan in. · phone · Your reel out."
- **Hero:** the phone forms from dots, then plays the real app (the headline's "Your plan in." is lit), then hard-cuts to our reel ("Your reel out." is lit).
- **Idea:** the page is an edit. A section bar under the nav is a timeline with a playhead that follows your scroll. The centerpiece is pinned: the plan sits on a ruler, the clips lie in a pile in the order they were shot, and as the scroll playhead enters each line, that line's clip snaps up under it. Then the check runs and the cut plays, with the playhead following the video.
- **Wow set:** three.js dots that gather into the phone outline in the hero (lazy, desktop and capable phones only, then rendering stops); the scroll snap; dot-matrix prices.
- **Strongest:** the most "designed" first screen and the only variant where scroll itself is the mechanic. **Weakest:** the payoff is at the end of a long pinned scroll.

### 3 · Proof — "This reel was edited in Cobble."
- **Idea:** show the receipts. A centred poster hero (on desktop, three plan lines fall into the empty phone screen and become its first frame, then it cuts to the reel), then the reel playing next to its six plan lines; the current line lights up, a filmstrip under the reel fills clip by clip, and a record shows line, times, lines played and cuts so far (n of 22, measured with ffmpeg). Then "And the app it was made in.": the two real screen recordings, big, each with a one-line record. Then a dot-matrix counter: 160 first-time downloads ("Our goal: 1,000."), with source and date.
- **Wow set:** the hero's plan lines falling into the phone; the receipts; the counter counting up once.
- **Strongest:** the most honest and factual page. **Weakest:** the lowest wow; reviewers called the centerpiece "subtitles next to a video".

### 4 · Wildcard: The script — "Cobble cuts your clips to the plan you write."
- **Idea:** the whole page is the plan. Each of the six lines takes a screen, in type as big as the headline: beat, line, timecode and what is said.
  - When a line scrolls in, the frame beside it fills with orange characters. They are sampled from that line's real clip, in three passes from coarse to fine, each sweeping left to right (P6).
  - Then the characters go and the real clip plays once. Nothing is ever drawn over footage (X4).
  - A strip at the bottom of the screen ("The cut 3 of 6") fills with each line's thumbnail as it lands.
  - Then "Six lines in. One cut out.": the joined reel plays, big, and each plan line is ticked as the reel reaches it.
  - Line 1 builds on the first screen on desktop. No three.js: it's canvas 2D. Each pass is drawn once ahead of time, so a frame only copies part of an image.
- **Why it's the wildcard:** it's the boldest idea I had that didn't fit 1–3. It grew out of dropped sketch 4 ("the plan in giant type becomes footage"). Its mechanic, characters becoming the actual image, is used nowhere else.
- **Review 13** (fresh, one review as Phase 5 asks): **33/50**.
  - Scores: Wow 3, Edge 3, Clarity 4, Product 3, Craft 3, Brand 3, Restraint 4, Conversion 4, Phone 3, Light 3.
  - Fixed after the review:
    - The lede no longer says Cobble "put" these clips there.
    - The footage sits on `--footage-bg`, not a grey card with an outline.
    - The floating closing mascot is gone (K2).
    - The timecode moved out of the eyebrow spot.
    - Lines got bottom room, so the cut strip no longer covers their clips.
    - The strip stays hidden until line 1 lands.
    - The reel is bigger.
    - "Matches the plan" is large and only shows once the reel plays, counting from 1.
  - Not fixed:
    - The reviewer wanted the line's own letters to travel into the frame. That is V1's mechanic, so it would break the variance gate.
    - On phones the first clip is below the first screen.
    - Six builds in a row stop feeling special after the second.
- **Then I fixed two of those:** on phones and tablets the words and the clip now sit side by side, so line 1's clip is on the first screen. The later builds were made quicker.
- **Review 14** (fresh, on that build): **32/50**.
  - Scores: Wow 3, Edge 3, Clarity 4, Product 2, Craft 3, Brand 3, Restraint 3, Conversion 4, Phone 4, Light 3.
  - Fixed after the review:
    - The count said "Matches the plan: 1 of 6" before anything was ticked. It now says "Playing line n of 6", and "All six lines are in the cut" at the end. Nothing claims a check that doesn't happen.
    - The lede now says up front that the plan was "written from its own captions". The headline says "the plan you write".
    - Only lines 1 and 2 build from characters; lines 3–6 just cut in. That's one texture moment per line section, and the build stays special.
    - A "Skip to the finished cut" link sits in the hero.
    - The raw hex fallback is gone.
    - On phones, line 1's clip shows at once and line 2 is the first build. Before this, the clip appearing late made it the page's largest paint (5 s), and Lighthouse performance fell to 81.
  - Not fixed: "the product never appears". No Cobble screen is shown, only the finished reel. This is the same material limit as on 1–3.

## 3b. Where each variant falls short of the bar, and why

The bar is every criterion at 4 or more, with Wow and Edge at 5. None of the four reaches it. Per the brief ("if a variant can't reach it, keep the best version, and say which criteria fell short and why"), each page on the branch is its best version so far. Scores are from the latest fresh review that logged every criterion. Bold means below the bar.

| Criterion (bar) | 1 · Try it (review 6) | 2 · Timeline (review 10) | 3 · Proof (review 12) | 4 · Script (review 14) |
|---|---|---|---|---|
| Wow (5) | **3** | **3** | **2** | **3** |
| Edge visible (5) | **3** | **3** | **2** | **3** |
| 5-second clarity (4) | 4 | 4 | 4 | 4 |
| Product as hero (4) | **3** | **3** | **3** | **2** |
| Craft (4) | **3** | **3** | **3** | **3** |
| On brand (4) | 4 | 4 | 4 | **3** |
| Restraint (4) | 4 | 4 | 4 | **3** |
| Conversion (4) | 4 | 4 | 4 | 4 |
| Phone (4) | **3** | 4 | **3** | 4 |
| Light mode (4) | **3** | **3** | **3** | **3** |

Why each one fell short:

- **Wow and Edge visible (all four).** Every reviewer asks to see Cobble itself turn a plan into a cut. No recording of that exists.
  - The only app recordings are from another project. They show garbled speech-to-text, the label "Use best takes" and the old teal brand.
  - Our reel's plan was written afterwards from its captions, so no page can honestly claim the plan drove that cut.
  - Inventing app screens is ruled out (P7, and the brief's "never invent screens").
  - Over 14 reviews the ideas changed a lot, but these two scores stayed at 2–3.
- **Product as hero (all four).**
  - The only footage of our own is the reel: two phones lying on a wooden table.
  - Reviewers mark it down as "phone in a phone" or "only the finished reel".
  - On V4 the page shows no app UI at all, so it got a 2.
- **Craft (all four).** The reviews name small things that move between rounds: gaps, clips cropped by sticky bars, a very short build.
  - I fixed each one named. The next fresh reviewer found new ones, and the score stayed at 3.
- **Light mode (all four).** All four are designed dark-first. Light mode uses the tokens' own light set, and reviewers call it "a token swap".
  - The design language has no light-only treatment to add, and I didn't invent one.
- **Phone (V1, V3).**
  - V1: the plan card and the phone side by side make both small.
  - V3: the lit line and the reel never share one screen.
  - Fixing either the way reviewers asked would copy V4's or V1's layout, which breaks the variance gate.
- **On brand and Restraint (V4 only).**
  - It has six full-screen line sections, and the characters sit on the same first screen as the orange download button.
  - I cut the builds from six to two. Cutting further would remove the idea.

The one input that would most likely move Wow, Edge and Product is in section 6: 15–30 s of the current app turning a plan into a cut.

## 4. Variance scores

Pairs scored 1–5 on layout / story / centerpiece mechanic / motion model / type voice (gate: each pair ≥ 4 on average).

| Pair | First try | Final |
|---|---|---|
| 1 vs 2 | 3.6 | **4.4** |
| 1 vs 3 | 3.4 | **4.2** |
| 2 vs 3 | 3.4 | **4.2** |

The first try failed because all three heroes were "headline left, phone right". V2's hero became one sentence read through the phone; V3's became a centred poster. The review fixes kept the variants apart on purpose: V1 still needs a press, V2 is still driven by scroll, V3 still plays on its own.

### Rubric scores (independent reviewers, fresh each time)

| | Review 1 | Review 2 | Review 3 | Review 4 (real app added) | Review 5 | Review 6 (final build) |
|---|---|---|---|---|---|---|
| 1 · Try it | 33 | 32 | 33 | 33 | 33 | **34** |
| 2 · The timeline | 33 | 34 | 33 | **36** | 31 | 34 |
| 3 · Proof | 29 | 26 | 31 | **33** | 33 | 31 |

Out of 50. Per-criterion scores, worst problems and what I fixed after each review are in `reference/w2/1-plan.md`, `2-plan.md`, `3-plan.md`. My own round scores ran about 7 points higher than the reviewers'; the table uses theirs.

Review 3, per criterion (Wow · Edge · Clarity · Product · Craft · Brand · Restraint · Conversion · Phone · Light):

| | Scores | Their top complaint |
|---|---|---|
| 1 | 3 · 3 · 4 · 3 · 3 · 3 · 3 · 4 · 3 · 4 | Characters fly over other rows; the end state has too much orange; the edge only shows after a scroll and a press. |
| 2 | 3 · 3 · 4 · 3 · 3 · 4 · 4 · 4 · 2 · 3 | The phone stayed black for most of the pinned scroll; the nav button never turned orange; videos looped. |
| 3 | 3 · 3 · 3 · 3 · 3 · 3 · 4 · 4 · 2 · 3 | On phones the plan and the reel are never on screen together; it reads as "karaoke". |

After review 3 I fixed: the demo videos no longer loop (they stop on the last frame; this was a hard-constraint miss on all three); V2's nav button now turns orange while no other download button is on screen (I had wired it but left out the CSS); V2's phone shows each placed line's frame instead of black, and its pinned scroll is shorter (220vh, was 300vh); V3 says "Our goal: 1,000." instead of "of 1,000"; V1's flying characters stay closer to their path.

Every review 3 reviewer said some version of "there is no Cobble screen anywhere". So for round 4 I used the live site's own screen recordings of the app (`public/demos/best-takes.mp4` and `dead-air.mp4`, both "works today" features), each placed differently: V1's hero, V2's hero (plan in, then reel out), V3's new "And the app it was made in." section.

Review 4, per criterion:

| | Scores | Their top complaint |
|---|---|---|
| 1 | 3 · 3 · 4 · 3 · 3 · 4 · 3 · 4 · 3 · 3 | The hero recording's transcript is garbled ("with jenny eye on the rise") and says "Use best takes"; the reel is a phone on a wooden table. |
| 2 | 3 · 3 · 4 · 3 · 3 · 4 · 4 · 4 · 4 · 4 | The recording is small and letterboxed in the hero phone; the CTA sat on the fold at 1440×900. |
| 3 | 3 · 3 · 4 · 3 · 3 · 3 · 4 · 4 · 2 · 4 | The recordings show old-brand teal and "takes"; on phones the reel and its lit line never share a screen. |

After review 4 I fixed, without another review: the recordings are cropped so the "Use best takes" bar and the cut-off "Project brief" don't show; V1 keeps each plan line's text while it is placed, and empty timeline slots are dashed outlines instead of dark boxes; V3's filmstrip shows all six clips, its record keeps only "Now playing" and "Cuts so far", and its reel is smaller on phones; V2's hero caption is shorter, and the section bar says "Cobble" and "Get it" instead of "Hero" and "End".

Review 5, per criterion:

| | Scores | Their top complaint |
|---|---|---|
| 1 | 3 · 3 · 4 · 3 · 3 · 3 · 3 · 4 · 3 · 4 | Characters cross the plan text; the recording is cropped mid-row with garbled lines; too much orange at the end. |
| 2 | 3 · 3 · 3 · 3 · 2 · 3 · 4 · 3 · 4 · 3 | The playhead is drawn over the clips; clips pile up before the snap; "Use best takes" in the hero; CTA on the fold at 800–900 px. |
| 3 | 3 · 2 · 4 · 3 · 3 · 3 · 4 · 4 · 3 · 4 | The plan was written after the cut, so there is no real plan → cut moment; teal in the recordings; mono used for sentences. |

After review 5 I fixed, without another review: V2's clips wait in their own lane until they snap, the playhead sits behind them, the hero recording is cropped above "Use best takes", and the CTA and QR clear the fold at 1440×900. While checking, I found that my crop change had made V2's hero recording invisible (it showed the reel under an "In:" label) and that the reel's wood showed around the crop; both are fixed. V3's sentences are now in Geist; only the goal number is mono.

Review 6 checked the review 5 fixes on the final build, per criterion:

| | Scores | Their top complaint |
|---|---|---|
| 1 | 3 · 3 · 4 · 3 · 3 · 4 · 4 · 4 · 3 · 3 | The hero recording is garbled and from another project; the plan → cut moment needs a click below the fold. |
| 2 | 3 · 3 · 4 · 3 · 3 · 4 · 4 · 4 · 3 · 3 | The hero plays another project's plan, then an unrelated reel; black bands around the recording in the phone. |
| 3 | 2 · 2 · 3 · 3 · 3 · 4 · 4 · 4 · 3 · 3 | Nothing moves from plan to clip ("karaoke"); the plan was written after the edit; a gap under the hero on phones. |

No reviewer found a hard-constraint break. All three said Wow and Edge need this reel's own plan turning into its own clips, recorded in the app. That recording doesn't exist yet (see 6).

Reviews 7–9 were V1 only, after I rebuilt its hero round the centerpiece:

| Round | Change | Score | Their top complaint |
|---|---|---|---|
| 7 | Centerpiece moved into the hero, press to start | 32 | Two orange buttons on one screen (a hard-rule break, fixed); characters crossed plan text (fixed). |
| 8 | One orange fill; characters stay off text | 30 | Nothing happens until you press; footage tiny on phones; status sentences in mono (fixed); reduced motion didn't show the end state (fixed). |
| 9 | The cut builds itself once on load | 31 | The timeline is below the fold on phones; the button shows for a second and goes; asked for it to be visitor-started again. |

Reviewers 7 and 8 asked for the cut to run on load; reviewer 9 asked for it to wait for a press. The score stayed within 30–34 whatever the layout. I kept the load version, because it puts the plan → cut on the first screen without a click.

Reviews 10–11, all on the final build:

| | Review 10 | Review 11 | What I changed after |
|---|---|---|---|
| 1 | 31 (Edge 4) | 32 | Review 11 caught two rule breaks I had just added: on phones the timeline ran top to bottom (P6) and characters crossed placed clips (X4). I reverted it; the strip is horizontal again. |
| 2 | 35 | — | Not changed. Their fixes (the snap in the hero, no screen recording) would make its hero the same as V1's. |
| 3 | 31 | 34, then 32 (review 12, after the last fixes) | The hero's characters now land in the empty phone screen as its first frame, then it cuts to the reel (X7: ASCII must become something). On phones the lines are left out, which removes the gap under the hero. The whole moment now takes about 1.5 s (was about 3 s), and the reel loads up front so it cuts in without a black frame. |

The most common ask in the late reviews is "put the plan → cut moment in every hero". V1 already does that. Doing it in V2 and V3 too would make the three heroes the same, which the prompt's variance gate forbids, so I didn't.

V2's hero recording keeps its black bands: the recording is nearly square and the phone screen is 9:16, the design language puts letterboxed footage on `--footage-bg` (black), and filling the screen would cut off the recording's text.

Why none reaches 5 on Wow or Edge: the reviewers now score the footage itself. Our reel is phones lying on a wooden table, and the only app recordings have transcription errors, the word "takes" and the old brand colour. Code can frame that material better, but it can't change what is in it (see 6).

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
- **Real app recordings:** reused the live site's `public/demos/best-takes.mp4` and `dead-air.mp4` (both listed under "Works today" in `content/landing.ts`). Every use is labelled "screen recording, another project". I left out `learns-style.mp4`, because that feature is listed as "Coming soon". The recordings show the app's own "Use best takes" label; our copy says "clips", and I cropped the label out where I could.
- **Wildcard `/v/4` built** in Phase 5, after the twelve review rounds on 1–3 levelled off. It shares only behaviour with 1–3 (download control, mascot, theme toggle, the plan data).

## 6. Optional from Peter

- A fresh 15–30 s screen recording of the current app (brand v2 colours) turning a plan into a cut, on a project with clean speech-to-text. The current recordings got the variants to 31–36; their garbled lines, "takes" and old teal are what reviewers marked down next.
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
| /v/1 | 100 | 100 | 0.9 s | 10 ms | 0 |
| /v/2 | 100 | 100 | 0.9 s | 40 ms | 0 |
| /v/3 | 94 | 100 | 3.0 s | 0 ms | 0 |
| /v/4 (wildcard) | 91 | 100 | 3.5 s | 10 ms | 0 |

`npm run build` passes. `npm run lint` has 2 errors and 2 warnings, all in `app/api/waitlist/route.ts` and `components/IntroAnimation.tsx`, which this branch doesn't touch; `app/v` is clean.

## 9. What you do now

**Do now:**
1. Open https://website-1oow61fua-cobble1.vercel.app/v and pick one variant, the wildcard included (or say which parts to combine).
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
