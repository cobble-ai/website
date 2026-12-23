# W3 report: four home pages

Run: 23 Dec 22:15 to 24 Dec 06:01 (NZ time). Branch `t3/w3-variants`. Nothing went to `main`. The live home page wasn't touched.

## 1. In short

- **Ship variant 1.** It says what today's app does faster than the current home does. A blind AI judge compared the two seven times, and picked variant 1 as the one more likely to get a download every time. In the last one it won all 7 questions, 88% sure.
- **What the current home still does better:** one clear idea all the way down, one reel split into its parts (hook, joke, ask), and a stronger founder story (your age, 11,000 km apart).
- **Strongest launch concept: variant 4, the canvas.** It shows the whole Desktop product in one go: idea, script, clips, cut, check, reel. A script line that turns into the clip of that line is something only Cobble can show. It's a close call: 2, 3 and 4 got 40, 39 and 41 points out of 50, and scores moved by up to 3 from one reviewer to the next.
- **The bar wasn't fully met.** You asked for Wow 5 on 2, 3 and 4. No reviewer gave more than 4, in eighteen rounds. Variant 1's looks stayed at 3, and so did variant 3's craft. Everything else is 4 or 5.
- **The reviewers were fresh AI reviewers, not people.** Show the pages to a few real creators before you trust the scores.

## 2. How to look

- **Preview:** https://website-d1o14jjlh-cobble1.vercel.app/w3 (it asks you to log in to Vercel first)
- Or on your Mac: `git checkout t3/w3-variants && npm install && npm run dev`, then http://localhost:3000/w3

| Page | Start with | Do this |
|---|---|---|
| `/w3/1` | your phone, dark | Watch the strip at the top. It plays once. |
| `/w3/2` | a computer, dark | Scroll slowly. Scroll back too: it rewinds. |
| `/w3/3` | a computer, light | Move over the picture, then scroll. |
| `/w3/4` | a computer, dark | Press the first prompt. Then scroll to the very end. |

Every page has a light and dark switch in the footer. All four are hidden from Google and not linked from the site.

First screens side by side: [dark](w3-shots/final/grid-dark.png), [light](w3-shots/final/grid-light.png), [phone](w3-shots/final/grid-phone.png).

## 3. Material

**Instagram: worked.** Logged out, one request per post. 12 reels downloaded. Used: the "I just left school" reel (27 Oct), the "launches in 2 days" reel (13 Dec), your demo of the app (25 Nov) and the "serial underachiever" reel (9 Sep).

**Cobble Desktop: worked.** I ran a copy of the real app and recorded it: angles, script, cut, check, editing. Good to know:
- It has no light mode yet. The screens are dark on the light pages too.
- Claude's replies came from the app's own scripted stand-in. The transcript was staged. The matching, cutting, checking and export are real.
- I removed one b-roll clip by hand, so the check had something to find.
- For `/w3/2`, a script put the 58 shots on the timeline. The ticks are the app's own check.
- A possible bug: with split screen, the top half played black in headless Chrome with WebGPU on.

**iPhone simulator: failed.** Xcode isn't installed on this Mac. I used your 25 Nov demo and the App Store pictures instead.

Details: [material.md](w3/material.md).

**Pieces I rebuilt or changed (all from a real screen):**
1. V1: the "add your clips" and "it asks" screens, redrawn from your demo. V3 shows the second one as a video.
2. V1: two chat bubbles. The words are real requests from your demo.
3. V2: the "Use the plan" button, set larger. The words are the app's.
4. V2 and V4: parts of the app's empty timeline and viewer are covered until the clips land. V2 also paints over the frame's handles as the reel grows.
5. V4: the three story cards, larger than in the app. V4 on phones: a short script card.
6. V4: "7 of 7 match." under the real panel. The app says "7 lines match the plan".

## 4. The four

Scores are from the last review: a new AI reviewer for each page, who saw only screenshots, the rubric and the rules. I fixed four small things after that review. Those fixes aren't in the scores. Order: Wow, Looks, Clear in 5 seconds, Product, Texture, Craft, On brand, Conversion, Phone, Light mode.

| | Wow | Looks | Clear | Product | Texture | Craft | Brand | Convert | Phone | Light | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1. Now | 4 | 3 | 5 | 4 | 4 | 4 | 4 | 5 | 4 | 4 | **41** |
| 2. Scroll film | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | **40** |
| 3. Characters | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 4 | 4 | **39** |
| 4. Canvas | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 4 | **41** |

### 1. Now

- **Angle:** today's iPhone editor, nothing else.
- **Headline:** "You said it six times. Cobble keeps the good one."
- **Centerpiece:** (1) six of your real tries at one line stand side by side. (2) Five play, turn into dots and become a small sheet: "Five that didn't work." (3) The sixth opens into the finished reel.
- **Texture:** the dots are what's gone (the strip, and the 7 seconds that were cut). The footer wordmark.
- **Head-to-head against the current home:** seven blind rounds, seven wins. I changed which side was which between rounds. One judge gave "more special" to the current home, narrowly. The last two gave variant 1 all 7 questions. The last one saw the page one round before the final version.
- **Below the bar:** looks, 3. The reviewer likes the first screen. Below it, the change section and the prices "look like any tidy startup page", and there are too many small grey notes.
- **Next:** a clean screen recording of one change, before and after. Every reviewer asked for it. The only one that exists is filmed off a phone.

### 2. Scroll film

- **Angle:** one camera move from an idea to a posted reel. Your scroll plays it.
- **Headline:** "Watch an idea become a reel."
- **Centerpiece:** (1) one idea becomes six planned shots. (2) Your clips land, and the quick shots fill in between as the playhead passes. (3) One clip doesn't match the plan. You press "Use the plan", and the right one drops in. Then it all becomes the real app.
- **Texture:** loading is rendering, a line becomes a shot, cut progress, the posting streak (18 of your last 26 weeks, from your real post dates).
- **Rules pushed:** M8/M14/X12 (scroll drives it), X5 (two connected textures), WEB3/5/8, M3. **Also bent, and not on your list:** M7 (labels move with the timeline), X1 and X7 (loose characters on the first screen), C1 (orange buttons inside the real app window).
- **Honest note on the page:** the plan was worked back from a finished reel. The wrong clip was put there on purpose.
- **Below the bar:** Wow, 4. The reviewer says the cut starts slow and flat, and is weaker on a phone.
- **Next:** go from the clips straight into the timeline with no flat stop, and end the cut in the iPhone app.

### 3. Rendered in characters

- **Angle:** your footage arrives as characters. You develop it into the clean picture.
- **Headline:** "Your footage, developed."
- **Centerpiece:** (1) thirteen clips develop on a wall. (2) They go into the timeline one line at a time. The script stands beside it, and each line lights up. One clip never develops: it was left out. (3) The reel comes out and plays.
- **Texture:** loading is rendering (the whole page), the left-out clip stays characters. There is a lost page at `/w3/3/lost`.
- **Rules pushed:** M8/M14/X12, X5, WEB3/5/8, M3. **Also bent:** M7, X7 (the left-out clip stays characters), X8 and X15 (dense characters, large on a phone).
- **Good to know:** the first screen shows a different reel from the cut below it.
- **Below the bar:** Wow, 4, and craft, 3. The script ran over the clips for a moment, which I fixed after the review. The right side of the cut is still rather empty.
- **Next:** make the cut as strong as the first screen: fewer, larger clips, and a reel cut on an iPhone.

### 4. The canvas

- **Angle:** one big board. A line leads from your week to a finished reel.
- **Headline:** "What happened this week? Make it a reel."
- **Centerpiece:** (1) each line of the script breaks into letters and becomes your clip of that line. (2) The clips cross the board into the real app, get cut and get checked. (3) The camera pulls back from the playing reel, and you see the whole route.
- **Texture:** a line becomes a shot, the dotted route, the drop places.
- **The chat box is honest:** three prompts play real recordings. Type anything else and it says it's a recorded demo.
- **Rules pushed:** M8/M14/X12, X5, WEB3/5/8, M3. **Also bent:** WEB4 (the board is wider than 1200px), M7 (the camera moves), K3 (the app's own mascot shows beside ours for a moment).
- **Reviewers call one thing a mistake that isn't:** the script screen says "Angle: Everyone thinks I'm wrong" and "Format: Day one diary". Those are two separate fields in the app. The ringed card is the right one.
- **Below the bar:** Wow, 4. The cut is told, not shown: you see clips land, but no pause comes out.
- **Next:** a close view of the timeline with real pauses coming out as you scroll. On a phone, a real zoom out at the end instead of a list.

### Sketches I dropped

1. V1, a pile of clips round a phone: every app page looks like that.
2. V2, a tunnel of shots: it has no left to right, so it can't show an edit.
3. V3, one wide half-developed band: you couldn't tell what it was.
4. V4, five columns from Idea to Posted: a to-do board. Nothing flows.

## 5. How different they are

5 means nothing in common. The bar was 4.

| Pair | Score |
|---|---|
| 1 and 2 | 4.7 |
| 1 and 3 | 4.2 |
| 1 and 4 | 4.0 |
| 2 and 3 | 4.3 |
| 2 and 4 | 4.0 (3.7 at first; I made the chat box the biggest thing on 4) |
| 3 and 4 | 4.3 |

I scored these myself, at the first-screen stage. Since then 2, 3 and 4 each got a moment where clips become a timeline, and 3 and 4 show the same finished reel. So they are a bit closer now.

## 6. Decisions I made

1. **No yearly price.** The App Store says $119.99. The site says $149.99. Please check which is right.
2. **No age.** The current home says "We're 15". You say "I'm 16" in the reel.
3. **2, 3 and 4 say what isn't out.** Every planning step says "Coming next, on your computer". The Mac app isn't public, so their button gets the iPhone app. On launch day, a Mac button replaces those lines.
4. **Dots on rejected clips.** Your rule is no texture on footage. In V1 the dots replace a clip that's thrown away. The kept clip stays clean.
5. **"Edited in Cobble"** is said only about the reel I cut in the Desktop app myself.
6. **"7 seconds cut" (44 to 37)** comes from your App Store picture.
7. **"Question one word per cut" isn't used.** It didn't fit any of the four.
8. **"160 downloads" isn't used either.** It made the pages look smaller, not bigger.
9. **Captions on your face** are in your posted reel. I didn't move them.
10. **Brands show in your footage** (Red Bull, Siemens). One shot of a blue graph may be stock, and one shot shows another editor's timeline: please check both.
11. The build sometimes fails to fetch the Bricolage font. That happened before this run too. Running it again works.
12. `npm run lint` shows errors in `components/IntroAnimation.tsx`. They were there before. None are in W3.

## 7. Future claims

**None of the features shown are "not built".** All 8 are built in Cobble Desktop, but not public: finding ideas, the script, matching clips, cutting to the plan, the check, the Mac editor, your own Claude, and starting from past reels. The list is in [w3-future-claims.ts](../content/w3-future-claims.ts).

So 2, 3 and 4 can't go live before Desktop does.

## 8. Optional from Peter

None of this is needed to look at the four.

1. **Which reels were edited in Cobble?** 27 Oct (left school), 13 Dec (2 days; its end card says so), 25 Nov (demo), 9 Sep (underachiever).
2. **The recording that would help most:** one change in the iPhone app. Screen recording, 10 to 15 seconds, no mouse or finger marks. Show the cut, ask for one change, show the new cut. This fixes the weakest part of V1.
3. The clips of the left-school reel **without captions**.
4. A reel cut on the iPhone from start to finish, for V3.

## 9. NOT TESTED

- Safari on a real iPhone
- Instagram's in-app browser
- A cheap or old Android phone
- Firefox
- A screen reader (only the automatic check)

## 10. Speed

| | Performance | Accessibility | Layout shift | Largest paint | Size | fps, desktop / phone width |
|---|---|---|---|---|---|---|
| 1 | 89 | 100 | 0 | 3.8 s | 0.8 MB | 60 / 60 |
| 2 | 91 | 100 | 0 | 3.3 s | 1.3 MB | 60 / 60 |
| 3 | 87 | 100 | 0 | 3.9 s | 2.5 MB | 60 / 60 |
| 4 | 80 | 100 | 0 | 5.2 s | 1.7 MB | 58 / 56 |

All four pass your speed and accessibility limits. Variant 4 is a little under 60 fps, and its first big picture is slow on a slow phone.

Lighthouse 12, mobile, production build on this Mac. Frame rates are from Chrome on this Mac, while scrolling, measured just before the last small fixes. A real phone will be slower.

The current site still renders the same: 7 pages, 2 widths, 2 modes, 28 of 28 pictures identical to `t3/w2-home-v2`.

## 11. What you do now

**Do now**
1. Open https://website-d1o14jjlh-cobble1.vercel.app/w3 and log in to Vercel (V1 on your phone, the rest on a computer).
2. Look at V1 first, next to the current home. Then variant 4, to the very end.
3. Reply with which one ships and which launch concept to keep.

**Optional**
- **Putting V1 live:** `app/page.tsx` would show `app/w3/_1/Page.tsx` instead of the current home, without the "noindex" tag, and with the page title and share picture of today's home. The other three stay on the branch. It's a small change. I didn't do it in this run.
- Record the one change from section 8.

## Added 24 December: draft 5, the board (`/w3/5`)

Drafts 2 and 4 together, after Peter's notes. One board holds the whole job. Scrolling moves a camera along one line, from your reels and camera roll to a posted reel. Drag, zoom (mouse wheel, pinch, buttons) or press "Move around the board" to leave the film and look round.

- Lighthouse on the production build, phone settings: speed 88, accessibility 100, layout shift 0.
- 60 frames a second at 1440 wide; about 30 at worst on a machine slowed four times.
- Left out of the camera roll on purpose: the table of users' emails, the video call with other people, and a few screens. The "killed CapCut" cover is left out too.
- It shows planning, so it belongs to the Desktop launch. Only the end section says that planning comes later.
- Draft 4: the text box now has one border when you click it, not two.
