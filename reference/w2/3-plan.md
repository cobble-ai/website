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
