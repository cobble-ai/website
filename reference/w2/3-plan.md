# Variant 3 · "Proof" (show the receipts)

**Angle:** founder-made and honest. One real reel, its real plan, its real numbers, in big confident type.

**Headline:** "Plan it. Shoot it. Cobble cuts it." — rejected (doesn't say iPhone). Final: "The iPhone editor that cuts your reel from your plan." (10 words)

## Sections
1. Hero: giant headline (display-xl, two lines on desktop) over a wide row: the phone with the reel, and the plan lines in mono beside it. ASCII moment (WEB6): the plan lines break into characters that fall into a dither floor under the phone, once.
2. **Centerpiece `#receipts`**: the reel big on the left (sticky on desktop), the plan in giant Nunito on the right. As the reel plays, the current line is full `text`, others muted; under it a running record (mono): line n of 6, its timecode, its length, total kept. Everything comes from content/reel-plan.ts.
3. "Made by two founders": **dot-matrix counter** `#count` — 160 drawn in dither dots, counting up from 0 once, "of 1,000" beside it, the source and date in small print; Sid and Peter beside it ("11,000 km apart").
4. Pricing: one wide row, two prices in display type.
5. FAQ.
6. Close: mascot `wow` sitting on the download card.
7. Footer.

## Wow moments (V3's set)
- Centerpiece (playback drives the plan).
- Dot-matrix counter.
- Hero ASCII → dither floor.

## Light mode
Giant type in `text`; muted lines in text-muted; dither 70%; footage black.

## Rounds

Rounds 1–3: first build; then the hero was rebuilt as a centred poster for the variance gate (headline "This reel was cut from its plan, in Cobble."). Round 2 removed the "PLAN → CUT" eyebrow (T10) and put the plan lines back in their original case (T6).

### Round 4
Scores: Wow 4 · Edge 4 · Clarity 4 · Product 4 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 4.
Worst 3:
1. On phones the lede ran past the right edge (the grid track sized itself to the widest line).
2. The falling characters land on a floor that is wider than the phone shows; fine, but the hero leaves a big empty band under the button on phones.
3. The receipts timecodes are small and faint next to the giant plan.

### Round 5
Fixed: hero grid track `minmax(0,1fr)` (lede), and the same fix on `.af` (the phone sat 23 px right of centre on phones because the one-line plan rows widened the track). The shot script now flags any visible text past the screen edge.
Scores: Wow 4 · Edge 4 · Clarity 4 · Product 4 · Craft 4 · Brand 4 · Restraint 4 · Conversion 4 · Phone 4 · Light 4.
Worst 3:
1. Wow is 4: the receipts centerpiece is honest but calm; the moment the lit line changes is the only event.
2. The counter scrolls under the sticky nav on phones in the middle of its count.
3. Timecodes next to the plan are too faint to read as proof.

## Independent reviews (fresh subagents, Phase 3)

### Review 1 (round 5 shots) — 29/50
Wow 3 · Edge 2 · Clarity 4 · Product 2 · Craft 3 · Brand 4 · Restraint 3 · Conversion 4 · Phone 3 · Light 4.
Worst: the plan doesn't visibly drive the cut; footage smaller than the words; hero ASCII unreadable; record card wraps at 375; counter too orange.
Fixed (round 6): plan type 22–38 px (was 26–52), reel column up to 420 px and fits one screen; active line gets an orange bar; hero lines 16 px in `text`, held 1.6 s before they fall; record values don't wrap; counter dots in `text`.

### Review 2 (round 6 shots) — 26/50
Wow 2 · Edge 2 · Clarity 4 · Product 2 · Craft 3 · Brand 3 · Restraint 4 · Conversion 4 · Phone 2 · Light 3.
Worst: the headline claimed "cut from its plan" but the plan was rebuilt from captions; plan line said "16 in New Zealand" while the founders text says 15; sync invisible on phones; nothing turns into anything; lit line shifts sideways.
Fixed (round 12): the "16" was my transcription error — the reel says "I'm 15, from New Zealand" (checked frame by frame); fixed in `content/reel-plan.ts`. Headline now "This reel was edited in Cobble." (a fact in `content/landing.ts`), and the section says the plan was written from the reel's own captions. A filmstrip under the reel: each line's clip lands as a tile when its line starts. On phones the current line shows right under the reel. Lit line no longer moves.
Not changed: "of 1,000" stays (it is in Peter's brief: "160 downloads toward 1,000").

### Final review (production build) — 31/50
Wow 3 · Edge 3 · Clarity 3 · Product 3 · Craft 3 · Brand 3 · Restraint 4 · Conversion 4 · Phone 2 · Light 3.
Worst: on phones plan and reel never share a screen; the hero doesn't show the edge; text outweighs footage in #receipts; "of 1,000" reads like a stat; light mode can't show the playing line.
Fixed after: "Our goal: 1,000."; no loops. Not re-reviewed.

### Review 4 (round 16, "And the app it was made in." added) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 4 · Conversion 4 · Phone 2 · Light 4.
Worst: at 375 reel and lit line never share a screen; no moment where a line becomes a clip; recordings show "takes", old teal and a cut-off panel; half-empty filmstrip; four small stats.
Fixed after: recordings cropped from the top; filmstrip shows all six clips; record cut to two stats; reel smaller on phones. Not re-reviewed.

### Review 5 (final build) — 33/50
Wow 3 · Edge 2 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 4 · Conversion 4 · Phone 3 · Light 4.
Worst: the plan was written from the captions after the cut, so there is no real plan → cut moment; teal in the recordings; mono type used for whole sentences (T5).
Fixed after: the hero's falling plan lines and the counter sentence use Geist; only the goal number stays mono. Not re-reviewed.

### Review 6 (fresh reviewer, final build, after the review 5 fixes) — 31/50
Wow 2 · Edge 2 · Clarity 3 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 3.
Worst: nothing moves from plan to clip; headline doesn't say what Cobble does; gap under the hero at 375; plan written after the edit; uneven app cards.
No hard-constraint break found. Stopped here: six rounds stayed in 31–36, and every reviewer points at the footage.

### Reviews 10–11 — 31, then 34/50
R10: hero plan dissolves into the floor (X7); nothing on phones. Fixed: characters land in the empty phone screen, then cut to the reel; lines left out on phones (no gap); hold 0.9 s. R11: empty phone for ~2 s, centerpiece still reads as captions beside a video, same reel twice.

### Review 12 (after the 1.5 s hero and preload) — 32/50
Wow 2 · Edge 2 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 3. No hard-constraint break. Worst: the plan was written from the captions, so nothing shows a plan becoming a cut; phone-in-phone reel; on phones the lit line and the reel never share a screen.
