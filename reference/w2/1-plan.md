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
