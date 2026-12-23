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
