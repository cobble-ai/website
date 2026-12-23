# Variant 2 · "The timeline" (scroll is time)

**Angle:** the whole page is one edit, left to right. Scrolling moves a playhead along a track; each section is a clip on it.

**Headline:** "Your plan in. Your reel out." + line "Cobble is the iPhone video editor that cuts your clips to the plan you wrote."
(Headline 6 words; the line says what it is.)

## Sections (each a clip on the track, with its timecode)
- 0:00 Hero: words left, the 3D dot phone right.
- 0:04 Plan → clips → cut (centerpiece, a tall sticky stage)
- 0:20 Check
- 0:24 Pricing (dot-matrix prices)
- 0:28 Founders
- 0:31 FAQ, then the end card (download) and footer.

The track: desktop, a sticky bar under the nav; each section a clip block whose width matches its share of the page; a 2px orange playhead moves with scroll (linear). Phones: a slim 6px track across the top. Clicking a block jumps to it.

## Hero 3D (Three.js, lazy)
1. Headline and button render first (plain HTML). Three.js loads after.
2. 1600 points, each an ASCII character or a dot (from the ramp), scattered in depth.
3. 0–1400 ms (ease-snap): they pull into the phone outline; characters sharpen into dots.
4. 1400–1800 ms: the phone screen (an HTML video under the canvas) fades in with the real reel. No particle over the footage.
5. Still. Cursor tilts the settled phone slightly while it moves (desktop only).
Fallback: a static SVG phone outline of dots + the video (reduced motion, no WebGL, small screens with low memory).

## Centerpiece
Sticky stage 260vh. Plan lines in a row on top, the six real clips in a row below, scattered and dim. The playhead moves with scroll. When it crosses the plan (40% of the stage), in one beat (600 ms, 30 ms stagger): every plan line snaps down onto its clip; clips line up into the timeline in plan order. Then the phone at the right plays the cut. Then "Matches the plan: 6 of 6".

## Wow moments (V2's set)
- Hero 3D dot phone.
- Centerpiece snap.
- **Dot-matrix prices** in pricing.
- **The > glyph** on links.

## Light mode
Track surface-1 white blocks on off-white; characters in text at low opacity + dither-dot; footage black.

## Rounds

Rounds 1–3: first build, then the hero was rebuilt for the variance gate ("Your plan in." · phone · "Your reel out.").

### Round 4
Scores: Wow 4 · Edge 4 · Clarity 4 · Product 4 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 4.
Worst 3:
1. On phones the scattered clips fly past the screen edge before the snap.
2. The hero headline touches the dot ring at 1440.
3. The snap is quick to miss: scrolling fast past 42% fires it while the stage is moving. It needs a beat where nothing else moves.

### Round 5
Fixed: scatter scale `--k` 0.3 on phones (clips stay on screen), column gap 420 px, desktop headline `clamp(48px, 4.4vw, 80px)` so "Your reel out." no longer runs to the screen edge at 1280/1440 (caught by the new text-edge check).
Scores: Wow 4 · Edge 4 · Clarity 4 · Product 4 · Craft 4 · Brand 4 · Restraint 4 · Conversion 4 · Phone 4 · Light 4.
Worst 3:
1. The snap moment still has no held beat.
2. The hero 3D dots finish fast; after that the hero is a static phone.
3. The section tab bar under the nav is dense on phones.

## Independent reviews (fresh subagents, Phase 3)

### Review 1 (round 10 shots) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 3 · Restraint 3 · Conversion 4 · Phone 3 · Light 4.
Worst: button text 3:1 in dark mode (all variants); plan text about 11 px; permanent orange dot ring; orange dot prices; centerpiece empty while clips pile up.
Fixed (round 11): button colour (shared bug: `.v-root a` overrode it); plan text 14 px plus a "now" line at 20 px under the board; the ring fades to a plain frame once the phone has formed; prices in `text`; clips start in shot order and snap to plan order.

### Review 2 (round 11 shots) — 34/50
Wow 3 · Edge 3 · Clarity 3 · Product 2 · Craft 3 · Brand 3 · Restraint 4 · Conversion 2 · Phone 3 · Light 4.
Worst: preview footage dimmed; the snap reads as a reshuffle; no download control through the pinned section; invented section timecodes; footage too small.
Fixed (rounds 12–13): clips start as a pile below the plan and each snaps under its line as the playhead reaches it, then the cut plays; the screen stays black until then (no dimming); section timecodes removed; the nav "Get the app" turns primary whenever no other download button is on screen; desktop phone up to 300 px; head and sub side by side so it fits 1280×800.

### Final review (production build) — 33/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 2 · Light 3.
Worst: phone black for most of #plan; plan reduced to one-word labels on phones; runway too long; videos loop (M8); no orange download during #plan.
Fixed after: the phone shows each placed line's frame (no black at any point); runway 300vh → 220vh, snap at 60%; no loops; the nav promotion CSS that I had left out. Not re-reviewed.

### Review 4 (round 16, hero plays the real app then the reel) — 36/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 4 · Light 4.
Worst: hero recording small and letterboxed (~9 px UI text); clips overlap before the snap; reel preview mostly wood; CTA on the fold at 1440×900; section bar uses internal names.
Fixed after: shorter caption; section names "Cobble" and "Get it". Not re-reviewed.

### Review 5 (final build) — 31/50
Wow 3 · Edge 3 · Clarity 3 · Product 3 · Craft 2 · Brand 3 · Restraint 4 · Conversion 3 · Phone 4 · Light 3.
Worst: the playhead is drawn over the clips; the clips pile up before the snap; "Use best takes" shows in the hero; the CTA sits on the fold at 800–900 px high with the QR cut off.
Fixed after: unplaced clips wait in their own lane under the plan; the playhead sits behind the clips; the hero recording is cropped above the "Use best takes" bar; the hero phone is shorter so the CTA and QR clear the fold at 1440×900. Also found while checking: a CSS rule I added kept the hero recording invisible (it showed the reel under an "In:" label), and the reel's wood showed around the cropped recording. Both fixed. Not re-reviewed.

### Review 6 (fresh reviewer, final build, after the review 5 fixes) — 34/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 3 · Light 3.
Worst: hero plays another project's plan, then an unrelated reel; black bands around the recording; dot cloud doesn't become the footage; clip thumbs tiny on phones; section bar reads as tabs.
No hard-constraint break found. Stopped here: six rounds stayed in 31–36, and every reviewer points at the footage.

### Review 10 — 35/50
Wow 3 · Edge 3 · Clarity 4 · Product 3 · Craft 3 · Brand 4 · Restraint 4 · Conversion 4 · Phone 4 · Light 3. Not changed: the suggested fix (snap in the hero) would copy V1's hero.
