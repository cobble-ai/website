# W3 variant 3 · "Rendered in characters"

**Headline:** "Your footage, developed." (3 words)
**Type voice:** one enormous line at a time, very few words.

## The material
A WebGL2 shader draws real video as 24px characters, 12px characters, 8px dots, then the clean picture. Every 24px cell remembers how far it has developed and only goes up, so clean footage is never covered again.

## Sections
1. Hero: Peter holds up a globe, in characters. Move over it, drag a finger, or scroll, and it develops.
2. Contact sheet: all 58 shots arrive as characters. The ones that made it develop. The rest stay as dots.
3. Before and after: drag a line across one real sentence. Left is the raw clip, right is the cut Cobble made.
4. The export: a reel that comes out left to right.
5. Mascot built of dots; turns to look while your cursor moves.
6. What you can get today, questions, download. Lost page at `/w3/3/lost`: the renderer run backwards.

## Texture
Loading is rendering (the whole page), the export resolves, signal lost. Never on a clean picture, never under text.

## Media
Globe and magnifying glass from the 9 Sep reel (used nowhere else), "2 days" shots, one line from the 25 Nov demo.

## Light mode
Dark orange characters on the light page, drawn from the shadows, so hair and hands become the picture. It reads better than dark mode at first glance.

## Dropped sketch
A full-width band with half the picture resolved: cropped the subject so hard nobody could tell what it was.

## Changed while building (23 Dec, 23:05)
- **Dark mode is a negative.** Drawing the bright parts made a wall of characters. Drawing the dark parts, like film that isn't developed yet, makes the picture readable in both modes.
- **The wall uses the 9 September reel**, day 1 of building Cobble, not the "2 days" reel (variant 2 has that). In it Peter says a 20 second reel takes three hours "and almost none of that is filming". That's the best argument for Cobble in all the footage.
- **The drag line compares two edits**, not before and after. The "before" recording has the app's own hint text across the middle.

## Round 1 (23 Dec, 23:06)
Scores: Wow 4, Great to look at 4, Clarity 4, Product as hero 3, Texture 5, Craft 3, On brand 4, Conversion 3, Phone 3, Light 4. Total 37.

Worst first:
1. The small download button sat on top of Peter's footage and on headings.
2. The drag line showed the app's hint "Drag, pinch or twist to place" next to a half-cut word.
3. On a phone the finished reel was a black box while it loaded. No wordmark on the first screen.

Fixed: a solid strip under the bar with the wordmark in it. Two edits of the same word on Peter's face. The reel develops from its poster.

## Round 2 (23 Dec, 23:08)
Scores: Wow 5, Great to look at 4, Clarity 4, Product as hero 4, Texture 5, Craft 4, On brand 4, Conversion 4, Phone 4, Light 5. Total 43.

Worst first:
1. The lost page was blank (the picture had no width).
2. Thin lines around empty cells in the wall.
3. The wordmark crossed the QR code while scrolling.

Fixed all three. Measured: 60 fps at both widths, no console errors, no sideways overflow.
