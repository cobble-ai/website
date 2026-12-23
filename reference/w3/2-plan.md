# W3 variant 2 · "Scroll film"

**Headline:** "Watch an idea become a reel." (6 words)
**Type voice:** a film. One title card, then subtitles in Geist, one at a time, low and centred.

## One shot, eleven screens of scroll (p = 0 to 1; scrolling back rewinds)
| p | Beat |
|---|---|
| 0 to .07 | Title card in a clearing in a deep field of characters |
| .07 to .21 | Fly in; characters pull into the first lines of three of Peter's real posts |
| .21 to .32 | One becomes a six-line shot list |
| .32 to .42 | The camera moves right; the letters fly into six frames and draw them |
| .42 to .49 | Characters become dots, dots become the real clips |
| .49 to .57 | All 58 real shots of the reel fly into a timeline in depth |
| .57 to .75 | The camera rides the playhead. Ahead of it: dots. Behind it: clean footage. |
| .75 to .89 | It turns, and the finished reel plays flat and clean on a dither floor |
| .89 to 1 | His last 26 weeks, one mark a week, filled if he posted |

After the film, ordinary page: what you can get today, questions, download.

## Texture
Loading is rendering; a line becomes a shot; posting streak (real weeks). One connected beat, so X5's "two if connected" applies.

## Media
"Pov: your app launches in 2 days" (13 Dec), all 58 shots. The shot list was written back from the finished reel, and the page says so.

## Light mode
No swap: dark ink characters on the light page, pictures drawn from their shadows, deeper orange dots, less fog so distance reads as paler ink.

## Still version
Reduced motion or no WebGL: the same story as a printed storyboard, real frames in order with the same subtitles.

## Dropped sketch
A tunnel of shots around the headline: pretty, but a tunnel has no left to right, so it can't show an edit.

## Round 1 (23 Dec, 22:58)

First full build: top bar, stage rail, still version, credits, questions, close, footer.

Scores: Wow 4, Great to look at 3, Clarity 4, Product as hero 3, Texture 4, Craft 3, On brand 4, Conversion 3, Phone 2, Light 4. Total 34.

Worst first:
1. The timeline showed dots where it should show film. The camera looked ahead of the playhead, so finished clips were off screen.
2. The phone used the desktop layout: words cut off, two of six clips cropped, 13 weeks in a row too wide.
3. The idea lines and shot list were grey on a busy field and hard to read.

Fixed: the camera now looks back, so what the playhead has passed trails away as clean film. Phones have their own layout (2 columns of clips, 7 weeks a row). Words are full ink and the field thins out behind them.

## Round 2 (23 Dec, 23:05)

Scores: Wow 5, Great to look at 4, Clarity 4, Product as hero 4, Texture 5, Craft 4, On brand 4, Conversion 3, Phone 4, Light 4. Total 41.

Worst first:
1. No download button in reach during the film: the hidden title still counted as "on screen".
2. "It checks the cut" was words only. Nothing on screen was wrong.
3. On a phone the wordmark sat on top of passing text after the film.

Fixed: the button leaves with the title, so the small one takes over. Two clips now sit out of line until the playhead has passed them, then slide in. The bar gets a solid strip.

Measured: 58 fps average at 1440 (95% of frames in 16.7 ms), 60 fps at phone width. No console errors, no sideways overflow at 1440, 1280, 768 and 375.
