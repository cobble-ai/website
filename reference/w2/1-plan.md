# Variant 1 · "Try it" (the visitor drives)

**Angle:** the page is a product demo you play with. You press one button and watch a real plan become the real reel.

**Headline:** "Write the plan. Cobble makes the cut." (7 words)
**Line:** "Cobble is an iPhone video editor. Give it your clips and your plan, and it builds the cut line by line."

## Sections
1. Nav: wordmark, "How it works", "Pricing", download (secondary on phones, so the hero button is the one orange).
2. Hero, split: words left; right, a phone. Teaser on load: one plan line ("0:07 Stakes: we both killed our startups for this") breaks into characters that fall into the phone; the screen resolves characters → dots → the real clip. Then still.
3. **Centerpiece `#try`**: plan panel left, phone right, timeline strip under both. One orange button: **Make the cut**.
4. Three plain facts (one row, no cards).
5. Pricing: two cards.
6. Founders.
7. FAQ.
8. Close: headline + download (orange) + mascot happy on the card's top edge.
9. Footer: links, theme toggle, giant wordmark with dither behind it.

## Centerpiece, step by step (about 7 s, then the reel plays)
1. 0 ms: press. The button turns into a quiet progress line ("Placing line 1 of 6"). Mascot `focused` lands on the phone's top corner.
2. Per line, 520 ms each, in order: the line gets a 2px orange ring; its letters break into orange ASCII characters (canvas) that travel right along a curve to that line's slot on the timeline (ease-snap, 480 ms). The slot fills: characters → dots → the real thumbnail (180 ms each). The phone shows the line's clip.
3. Check sweep (1.2 s, linear): a playhead runs across the six placed clips; each plan line's check flashes orange then turns muted. "Matches the plan: 6 of 6".
4. Mascot `wow` (small hop). The phone plays the reel from 0:00; the timeline playhead follows it.
5. The orange "Make the cut" is gone; a download button (the one orange) appears under the phone: "Get Cobble". A quiet "Replay" link.
6. After: tap any plan line → the phone jumps to that segment.

Label: "Replay with our real reel, edited in Cobble. Each plan line and the part of the reel made for it."

## Wow moments (V1's set)
- Centerpiece (above).
- **Drop zone wakes up** (desktop only): drag any file over the page → a dither floor rises, mascot `interested` looks up. Nothing is read or uploaded. On drop: "Cobble does this with your clips, on your iPhone" and the page scrolls to the download.
- **The download moment**: pressing a download button bursts the mascot's wow (≤ 300 ms) without delaying the link.

## Media
Hero phone: seg-2 clip (poster seg-2.jpg). Centerpiece: seg thumbnails, reel.mp4. Founders photos.

## Light mode
Plan panel is white (surface-1) on off-white; characters use accent-text; dither 70%; phone frame surface-2; footage stays black.

## Rounds

Rounds 1–4 were the first build (shots in `reference/w2-shots/1/round-1…4`): fixed a Tailwind class clash (`h-screen`) that blew the hero phone up to 900 px, and rebuilt the phone layout of the centerpiece twice until the plan, the timeline and the phone were all in view during the build.

### Round 5
Scores: Wow 3 · Edge 4 · Clarity 4 · Product 4 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 4.
Worst 3:
1. The centerpiece is too small to wow: thin characters, small slots, a flat ending.
2. The hero doesn't lead into the centerpiece.
3. On phones the hero phone sits low and the headline is four lines.

### Round 6
Fixed:
- Two characters per letter, 15 px, slots 88 px tall.
- At "done", a dither floor rises under the phone (05-texture: "cut ready").
- Under the hero phone, a quiet "Now make the whole cut" link scrolls to the centerpiece and presses the button.
- The headline is three lines on phones and on desktop.

Scores: Wow 4 · Edge 4 · Clarity 4 · Product 4 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 4.
Worst 3:
1. At 1440×900 the centerpiece doesn't fit one screen; the timeline is cut off.
2. The dither floor runs under the caption text (X2).
3. The download button appears under the phone and pushes the timeline down.

### Round 7–8
Fixed:
- One-line section head; phone 264 px.
- The floor stops at the phone.
- The download button now appears where "Make the cut" was, so the one orange stays in the same place.

Scores: Wow 4 · Edge 5 · Clarity 4 · Product 4 · Craft 4 · Brand 4 · Restraint 4 · Conversion 5 · Phone 4 · Light 4.
Worst 3 (open):
1. Wow needs a stronger end beat. The reel playing is the payoff, but the moment it starts could land harder.
2. Between lines the phone screen goes black for about 150 ms.
3. On phones the phone is below the timeline, half off screen at the end.

## Independent reviews (fresh subagents, Phase 3)

### Review 1 (round 10 shots) — 33/50
Wow 3 · Edge 3 · Clarity 5 · Product 2 · Craft 3 · Brand 4 · Restraint 3 · Conversion 4 · Phone 2 · Light 4.
Worst: footage loses to the plan card; hero phone black while dots drift over it; black flash between lines; too many loud things in #try; plan lines cut off at 375 and native controls on footage in reduced motion.
Fixed (round 11): phone 264 → 336 px and spans the full stage height on desktop; reel re-encoded with a keyframe at each plan line (the black flash was a slow seek); earlier frames stay under the next one; slot dither dropped (thumbnails land instantly); playing row ring in `text`, not orange; plan lines wrap to two rows on phones; dither floor narrowed; shared button colour bug fixed (dark-mode button text was light on orange, 3:1).

### Review 2 (round 11 shots) — 32/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 4 · Conversion 4 · Phone 3 · Light 3.
Worst: #try is an empty phone before the press; at 375 the cut builds below the fold; dots over the hero phone (X4); native controls in reduced motion; floor beside the phone, not under it.
Fixed (round 12): the phone shows the reel's first frame before the press; on phones the phone sits above the track and plan, so the build happens in view; the hero no longer resolves dots over the screen (the line's characters fly into the phone's bottom edge, then the clip plays); the phone hard-cuts between frames like an edit; a "Play the reel" button outside the frame replaces native controls; QR tile white in light mode.
Not taken: auto-playing the build on scroll (it would erase V1's one idea, the press, and make it play like V3).

### Final review (production build) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 3 · Conversion 4 · Phone 3 · Light 4.
Worst: characters fly over other rows (X2); too much orange in the end state; the edge needs a scroll and a press; on phones lines 5–6 are placed off screen; line text vanishes while it is placed.
Fixed after: flight spread 160 → 60 px and lift 40 → 16 px; hero clip plays once, no loop. Not re-reviewed.

### Review 4 (round 16, real app recording in the hero) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 3 · Conversion 4 · Phone 3 · Light 3.
Worst: the recording's transcript is garbled and shows "Use best takes"; the reel is a phone on wood; plan text wiped while placed; too much orange mid-build; at 375 plan and cut never share a screen.
Fixed after: recording cropped above the button bar; line text stays while placed; empty slots dashed. Not re-reviewed.

### Review 5 (final build) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 3 · Conversion 4 · Phone 3 · Light 4.
Worst: flying characters cross plan text; the recording is cropped mid-row and its transcript is garbled; the reel is phones on a wooden table; too much orange at the end.
Not changed after: these come from the footage or from the core mechanic.

### Review 6 (fresh reviewer, final build, after the review 5 fixes) — 34/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 3.
Worst: garbled hero recording from another project; edge needs a click below the fold; empty dashed timeline before the press; on phones plan and cut never share a screen.
No hard-constraint break found. Stopped here: six rounds stayed in 31–36, and every reviewer points at the footage.

### Reviews 7–9 (V1 hero rebuilt round the centerpiece) — 32, 30, 31/50
R7: two orange fills (fixed), characters over text (fixed). R8: idle until pressed, tiny phone footage, mono status (fixed), reduced motion start state (fixed). R9 (builds once on load): timeline below the fold on phones, button flashes then goes, asked for press-to-start again. Kept the load version.

### Reviews 10–11 — 31 (Edge 4), then 32/50
R10: characters too faint; floor edges square (moved under the phone). R11: the phone column timeline I added ran top to bottom (P6) and characters crossed placed clips (X4). Reverted to the horizontal strip.
