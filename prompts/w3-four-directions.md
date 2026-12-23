/goal Build four finished, very different versions of the cobble.video home page on branch t3/w3-variants: one ship-ready site for today's product (the iPhone editor) and three launch-day concepts for the full Cobble loop (a scroll-scrubbed Three.js film, a live ASCII/dither renderer, and an immersive canvas of the whole workflow). Use Peter's real footage. Design light and dark mode properly. Run a closed loop of build, shoot, look, review and fix for at least 6 hours and at most 10, then push the branch and write reference/w3-report.md. Never ask Peter anything.

# Website prompt W3: four directions, very high variance

(Website prompts have their own numbering. W1 = `prompts/16-brand-v2-website.md`, W2 = `prompts/w2-website-wow-variants.md`. This is W3.)

You are running unattended overnight. Peter is asleep. **Never stop to ask a question.** Make the most reasonable call, write it down under "Decisions I made" in the report, and keep going.

**Time: at least 6 hours, at most 10.** Don't come back early with something thin. If all four look done before 6 hours, they aren't: run another review round, push the weakest centerpiece further, polish light mode, fix the phone layouts, tighten the timing. Stop at 10 hours wherever you are, push, and write the report. Peter's words: "make it count. Don't just come back with some slop."

**Read first, in this order:**

1. `CLAUDE.md` (standing rules: never push `main`, never run email scripts, no env files, `rm -rf .next` before builds).
2. `docs/design/README.md`, all of `docs/design/core/` (01 to 11), `docs/design/surfaces/website.md`, `docs/design/review/checklist.md`, `docs/design/review/review-prompt.md`.
3. `reference/w2-report.md`, in full. It is the most useful thing in this repo for this run. W2 built four variants over about 12 hours, and fresh reviewers never scored above 36/50. Its finding: **the limit was the material, not the code.** Every reviewer asked to see real Cobble UI and real footage, and the only footage was one reel of phones on a wooden table plus old recordings with garbled transcripts, the word "takes" and the old teal brand. **This run fixes the material first (Phase 0) before it designs anything.**
4. The current home page: `app/page.tsx`, `app/_home/` on branch `t3/w2-home-v2`. Peter picked W2's variant 2 ("The timeline") as the home page. Don't change it. Variant 1 below has to beat it.
5. `content/landing.ts` and `content/launch.ts` (facts and links).
6. `reference/brand/texture-ideas.pdf`: Peter's texture board (see section 4). Look at all three pages.

## 1. Why this run exists

Peter's view of the site: "It looks pretty. It doesn't look super special. It's not super amazing. The video demo that it's using is from a pretty old video." He wants something "cool and nice, great to look at", with "very, extremely high variance" between versions.

He asked for four:

| # | Name | For | What it is |
|---|---|---|---|
| 1 | **Now** | Shipping next week | The best possible site for **today's public product: Cobble, the iPhone editor that edits your own footage**. Nothing about the plan step, Desktop, ideas, posting or streaks. It must be good enough to replace the current home page. |
| 2 | **Scroll film** | Launch (end of Jan) | The whole page is one Three.js scene that you scrub with scroll. The camera travels through Cobble's whole loop. |
| 3 | **Rendered in characters** | Launch | A live ASCII and dither renderer is the site's material. Real footage arrives as characters and resolves into clean video. |
| 4 | **The canvas** | Launch | The whole website is the Cobble canvas: ideas arrive from a web of sources into a chat, then a script, shots, clips, the cut, review, post, streak. Immersive and partly interactive. |

Variants 2–4 are **launch drafts for Cobble Desktop's public launch (end of January / early February 2027)**. They are never public before then: unlisted routes, `noindex`, not linked from anywhere, never merged in this run.

**What "cool" means here:** a moment a stranger would show someone else, done with craft, made of Cobble's own material (dither dots, ASCII characters from the ramp, the mascot, real footage, real UI). **What it doesn't mean:** an art site where the product disappears, effects for their own sake, an intro you have to sit through, or the same texture on every block.

**Texture: use plenty, never for its own sake.** Peter wants it to look rich. Use the moments in section 4 generously across the page, but every texture moment must show something changing (X1) and must become something (X7). The test for each one: "if I removed this, would the page lose a meaning, or only decoration?" If only decoration, remove it. Between texture moments, leave quiet, clean sections; contrast is what makes the moments land.

## 2. Hard constraints

### All four variants

- **Honest (P7).**
  - Only real facts. No testimonials, ratings, logos or made-up numbers.
  - The only download number you may show is **160 first-time downloads (App Store Connect, 19 Dec 2026)**, in one constant with its date.
  - Demos show only real output: real footage, real UI recordings, real cuts. A rebuilt UI piece (HTML that copies a real screen) is allowed only when it faithfully copies a real screen you have a recording or screenshot of, and it's listed in the report.
  - No AI-generated footage, people or images. No stock.
  - Copy uses "clips", not "takes". Pro offer: "First month $9.99 for new subscribers" (no "may").
- **Footage is the hero (P1).** When someone's video is playing as their video, nothing sits on it: no texture, no colour, no mascot. Variant 3 may show footage *as characters while it resolves* (see its section), never covered once it's clean.
- **Never:** green characters, `$` prompts, blinking cursors, falling Matrix code (X11); gradient washes, glass blur, drop shadows, non-dot glows; textured or lit 3D objects; serif type or beige backgrounds; dots under paragraphs (X2); ASCII + dither + grain together (X6).
- **One solid-orange thing per screen height.** The download (or, on 2–4, the launch CTA) is always reachable.
- **Light and dark mode, both designed** (WEB1). Peter asked for this specifically. W2's reviewers marked light mode down on every variant as "a token swap". In this run each variant gets its own light-mode treatment: dots and characters that read on bone, adjusted dither density and opacity, a light dither floor that still rises from below (X9), the light mascot set. Check each variant in both modes in every round, not only at the end.
- **Reduced motion:** end states, no movement (M11). **No WebGL or a low-power phone:** a designed still version, not a blank box.
- **Performance and access.** Lighthouse mobile: accessibility ≥ 95; performance ≥ 85 on Variant 1, ≥ 70 on 2–4. No layout shift. Keyboard reachable. ASCII is `aria-hidden` with the meaning in real text (X16). Holds 60 fps on a mid-range laptop; simplify on phones.
- WEB7 (QR desktop only, small), WEB11 (no email, no feedback form, no "send to my phone"), WEB12 (every download link goes straight to the App Store page) hold everywhere.

### Variant 1 only: strict design language

Variant 1 goes public. It follows `docs/design/` fully, including X1–X17 and M1–M14 (texture and motion play once, no loops). It may break WEB3, WEB5 and WEB8 (page order, hero layout, three cards) if that makes a better page. It mentions **only** the iPhone app and what it does today. No plan step, no Desktop, no Mac, no browser version.

### Variants 2–4: rules you may push

These are concept drafts, so they may push these rules, and only these, and must say in the report exactly where they did:

- **M8 / M14 / X12 (play once, never loop):** motion that the visitor drives continuously (scroll-scrubbed, cursor-driven, drag) is allowed, because it's a state change the visitor makes (M1). Still no idle animation: when the visitor stops, the page stops.
- **X5 (one texture moment per section):** a section may have two if they are one connected beat (characters that become dots that become a clip).
- **WEB3 / WEB5 / WEB8:** any structure.
- **M3 (one thing moving the visitor didn't start):** may be loosened inside a scroll-scrubbed scene, because the visitor started it by scrolling.
- They may describe the full launch loop (ideas → plan → plan the shoot → edit → review → post → streak). Every feature they show that isn't built yet is listed in `content/w3-future-claims.ts` with `status: "built" | "in progress" | "not built"`, and the report lists the not-built ones. They may say Cobble works with "your own Claude" and runs on your computer (that's the launch product); they still say nothing about pricing that doesn't exist.

## 3. Phase 0: get real material first (budget 1.5–2 h)

Nothing in Phases 1–4 starts until this phase has tried every source below. Log what worked in `reference/w3/material.md`.

### 3a. Peter's own Instagram (he asked for this)

Peter said to take footage from his account and any of his posts:

- Profile: https://www.instagram.com/peter__ishere/
- https://www.instagram.com/p/De_zhchzRbR/
- https://www.instagram.com/p/Dg4pt1jvIbm/
- https://www.instagram.com/p/Dg8nYsoTnaA/

Steps:
1. Download those three posts, plus up to 9 more of his recent reels from the profile, at the best quality available. Try in order: `yt-dlp` (install with pip into a project-local venv, or `brew` if present); then the logged-out Instagram reader that Cobble Desktop's bridge already has (prompt 19 built it: plain Node, works logged out), found in the Desktop repo (see 3b); then `gallery-dl`. **Logged out only.** Never sign in, never use Peter's browser cookies, keep request counts small (one request per post, a few seconds apart).
2. Keep the raw downloads in `assets-in/instagram/` and add that folder to `.gitignore`. Only web-ready cuts go into `public/w3/`.
3. For each reel, record in `material.md`: the URL, length, resolution, what's in it (one line), whether there's speech, and which segments look strongest (shot changes via ffmpeg scene detection, plus your own look at contact sheets).
4. **Which were edited in Cobble is unknown**, except `public/hero/main.mp4` (the leaving-school reel). Don't say "edited in Cobble" about any other reel. Use them as "Peter's videos", footage, clips and examples. Add each to the report's "Optional from Peter: confirm which were edited in Cobble".
5. Cut segments with ffmpeg without restyling: no filters, no colour changes, no crops beyond what a layout needs. Compress for the web (H.264, `-preset veryfast`, faststart; plus WebM if it's clearly smaller), give each a poster, and keep the whole `public/w3/` media under about 40 MB.

### 3b. Real Cobble Desktop UI (for Variants 2–4 only)

W2 had no recording of Cobble turning a plan into a cut. One can be made tonight without Peter:

1. Find the Cobble Desktop repo on this Mac (`~/.t3/projects/cobble-desktop`, or any local clone of `cobble-ai/C1`).
2. **Never write to that repo, never switch its branch, never touch its running processes.** Another overnight run (prompt 24) may be working in it. Copy it to a temp folder (`rsync -a --exclude node_modules --exclude .git`), install there, and run it on a free port.
3. Its end-to-end tests include stand-in agent runs of the full plan → clips → cut flow (prompt 21 reported "7 of 7 stand-in e2e"). Run that flow with Playwright's `recordVideo` at 1440×900, device scale 2, in dark and light mode. Also record: the start box, the plan screen, clips matching plan lines, the cut playing, the review/check, the canvas views. Use Peter's Instagram clips from 3a as the footage where the flow lets you.
4. The recordings must be the real app with a real cut. The stand-in agent is scripted, so label these "recorded from the app" (true), never "recorded with Claude live".
5. Save to `public/w3/app/`, trimmed, with posters. If the app won't run after 45 minutes of trying, stop, log why, and fall back to faithful HTML rebuilds of its screens from whatever screenshots exist in that repo's `reference/` folder.

### 3c. Real iPhone app UI (for Variant 1)

1. Look for the Cobble iOS project on this Mac (search `~/Developer`, `~/Documents`, `~/.t3/projects`, `~/Desktop` for an `.xcodeproj` or `.xcworkspace` named Cobble). Don't write to it.
2. If Xcode and a simulator are available: build to a simulator from a temp copy, and record with `xcrun simctl io booted recordVideo`. Drive it with whatever works unattended (an existing UI test, `simctl` launch arguments, a demo mode the app already has). Import a few of Peter's clips with `simctl addmedia` so the edit is of his footage.
3. Budget 45 minutes. If it doesn't work, use `public/demos/*.mp4` and the App Store screenshots, and in Variant 1 frame them so the known problems (garbled transcript lines, "Use best takes", old teal) are cropped out or not shown large. List the exact recording that would replace them under "Optional from Peter".

### 3d. Already in the repo

`public/hero/main.mp4` (leaving-school reel, edited in Cobble), `public/hero/*.jpg`, `public/demos/*.mp4`, `docs/design/assets/mascot/` (six moods, dark and light), `public/fonts/` (Nunito, Geist, Geist Mono), and anything Peter drops in `assets-in/` (his files beat everything else; check at the start of each phase).

## 4. The texture library: Peter's own ideas

Peter's brand board is in the repo: **`reference/brand/texture-ideas.pdf`** (3 pages: "Where the dots and characters work", "More ideas: iPhone, website, content", "Where they never go"). Open it and look at every page before Phase 1, and match its look (dot size and spacing, the character ramp, how the floor fades, how the mascot sits). It lists these: Use them generously across the four variants. Each variant picks its own set; no two variants share the same set of more than three.

- **Loading is rendering:** a clip arrives as characters, sharpens into dots, then becomes the real thumbnail or frame.
- **A line becomes a shot:** a script or plan line's letters break into characters and fill the clip tile. Plays once. (2–4 only; it's the plan step.)
- **Drop zone wakes up:** drag a file over the window and a dither floor rises from the bottom while the mascot looks up. Nothing is read or uploaded.
- **The export resolves:** the video fills in left to right as it exports; what isn't done yet is still dots.
- **The dots are what's gone:** a before/after timeline where the cut parts (silences, bad clips) are dither. Only with numbers you measured yourself from a real file (ffmpeg `silencedetect` on real footage), e.g. "40.77 s → 36.13 s, 5 silences cut".
- **Count the dots (pricing):** Free shows 3 dots, Pro shows 50. The difference is visible before anyone reads the number.
- **Dot-matrix counter:** 160 → 1,000 first-time downloads, drawn as orange dots, counted up once.
- **Posting streak:** weeks posted as a dot grid (2–4 only; use Peter's real posting weeks from his profile's post dates, or label it clearly as an example).
- **Screenshots with a floor:** the phone outline standing on a dither glow that rises from below. Footage inside stays clean.
- **Script in, video out:** two script lines on the left, the finished video on the right, a dither floor under both.
- **The > glyph:** the mascot's crack as a small mark on links and buttons.
- **Signal lost / This page wandered off (404):** the page dissolves into characters, sleepy mascot beside it, one link home.
- **Cut progress:** the mascot riding a dotted progress bar.
- Also from W2 (reuse the idea, not the code): characters pulling together into the phone outline; the mascot's wow burst on a download press.

And one format Peter liked from a brand film (use the format, not its content): **a question built one word per cut.** Each word of a short line appears on its own fast cut of real footage ("Can / one / person / post / every / week?"), then a clean end card. Use it in at most one variant, built only from Peter's footage.

**Never** (Peter's board, "Where they never go"): under a paragraph; on footage or the editor timeline; in someone's exported video (no watermark, glow or brand colour in what they post); green terminal with everything stacked.

## 5. The four variants

Routes on one branch, `noindex`, not linked anywhere:

- `/w3`: comparison page for Peter: the four first screens side by side, one-line angle each, links, and which mode/width to look at first.
- `/w3/1` … `/w3/4`: complete pages. Each gets its own folder (`app/w3/_1/` …) with its own layout and section components. **Share only behaviour** (download control, QR, platform detection, mascot component, video player, reduced-motion and WebGL detection). Shared visuals make variants collapse into one.

The directions below set the mechanic of each. Within them, invent freely. You may replace a direction only with one that is **more** different from the others, and you must say why.

### Variant 1 · Now: "the iPhone editor, at its best"

- **Product:** what's live today. You drop in your clips, say what you want, Cobble cuts it, you fix anything by hand. Best clips, dead air, captions, your style. Facts from `content/landing.ts`.
- **Story:** "20 clips in, one reel out", told with Peter's real footage. Suggested centerpiece: a real pile of his clips on the first screen becomes one finished reel. Clips arrive as characters (loading is rendering), the dead air becomes dots and falls away (the dots are what's gone, with measured numbers), the finished reel plays big and clean, and the export resolves left to right. Beat that if you have a better idea.
- **Quality bar beyond the rubric:** in a fresh blind head-to-head review against the current home page (`/` on `t3/w2-home-v2`), the reviewer must pick Variant 1 as the page more likely to get downloads. Record the result honestly. If it loses, say so and say why.
- Scroll-triggered moments are fine, but they play once (M14). Restrained, premium, fast.

### Variant 2 · Scroll film: "one camera move through the whole loop"

- **Mechanic:** one continuous Three.js scene behind the page, scrubbed by native scroll (no scroll-jacking; pinned sections are fine). Scrolling back rewinds: time runs left to right (P6).
- **The journey (suggested):** a deep field of characters (everything you could make a video about) → some pull together into ideas → one idea condenses into a script → script lines fly into shot slots → each slot resolves characters → dots → Peter's real clip → the clips line up into a timeline in depth → a playhead checks the cut against the plan → the finished reel plays flat and clean → it's posted → the week lights up in a dot grid streak.
- Every particle is a dither dot or a ramp character (P5). Real footage and real app recordings sit on flat planes, never textured or lit. Copy sits on the page in plain HTML beside the scene, never over busy particles (X2).
- **Performance:** lazy-load the scene after the headline and CTA render; instanced points or a single points geometry with a character atlas; cap the particle count on phones; measure and report fps and JS size. A designed still sequence for reduced motion and no WebGL.

### Variant 3 · Rendered in characters: "the site is a renderer"

- **Mechanic:** a real-time ASCII and dither renderer (a fragment shader, or canvas 2D if faster) that turns real video into characters and dots. This is the site's material. Footage always arrives through it: coarse characters → fine characters → dots → clean video. The visitor develops the image (scroll position, cursor or a drag resolves it). Once clean, the footage is never covered again.
- **Ideas to try:** a hero where Peter's reel plays as live orange characters on near-black and resolves to clean video as you scroll; the mascot assembled from dots in shallow 3D that looks at the cursor (only while the cursor moves); a "before/after" scrubber where the left side is the raw clips as characters and the right side is the clean cut; a "signal lost" 404 that runs the renderer backwards.
- **The risk:** this is the variant most likely to become an art site. Product clarity must still score ≥ 4: within 5 seconds a stranger knows it's a video editor that edits their own footage.
- Light mode: dark characters on bone, density tuned so footage still reads.

### Variant 4 · The canvas: "watch Cobble make a video, end to end"

Peter's description: "The whole website is a canvas that shows how Cobble works. You chat, and the ideas come in from a web of stuff. It comes to you, and you put in clips, edits, and stuff. Maybe the website can be interactive."

- **Mechanic:** a large 2D canvas (pan and zoom on desktop, a guided path on phones), driven by scroll by default so nobody has to learn controls; free panning is a bonus.
- **The workflow show (suggested):** a web of sources on the outer edge (reels Peter studied, past videos, a voice note, notes), connected by dotted lines → ideas travel along the lines into a chat box in the centre → the chat turns one idea into angle cards, then a script → the script becomes a shot list → clips drop in from the edge (loading is rendering) → each clip snaps under its plan line (a line becomes a shot) → the timeline builds → review ticks it against the plan → "posted" → the streak grid fills a dot.
- **Interactive, honestly:** the chat box offers 2–3 real prompt chips that each play a recorded real flow from 3b. If the visitor types freely, say plainly that this is a recorded demo and the real one runs on their own Claude. No fake live AI.
- Use the real Desktop recordings from 3b inside the canvas wherever a screen appears. Rebuilt pieces only where no recording exists, listed in the report.

## 6. The closed loop

Commit at the end of every phase and update the report every time. Push the branch after each phase so a cut-off run still leaves a preview.

### Phase 0 (1.5–2 h)

1. `git fetch`, `git checkout t3/w2-home-v2`, `git pull` if it has an upstream, then `git checkout -b t3/w3-variants` (continue on it if it exists).
2. `npm install`. Playwright with Chromium inside the project (`PLAYWRIGHT_BROWSERS_PATH=0`).
3. Write `scripts/w3-shoot.ts` (reuse `scripts/w2-shoot.ts` if it exists): first screen at 375×812, 768×1024, 1280×800, 1440×900 in dark **and** light; full page at 375 and 1440 in both modes; for scroll-driven pages, a frame at every 10% of scroll depth; a 12-frame sequence (150 ms apart) of every moment; console errors; horizontal overflow; fps sample. Saves to `reference/w3-shots/<n>/round-<r>/`. For 3D pages, step the clock and render only the frames you look at.
4. Commit `reference/brand/texture-ideas.pdf` and `prompts/w3-four-directions.md` on this branch (they're untracked files Peter added).
5. Material (section 3). Commit.

### Phase 1: sketch, then gate (≤ 2 h)

1. For each variant, two quick sketches of the first screen and centerpiece (eight in total). Keep the stronger one per variant. One line on each dropped sketch in the report.
2. Write `reference/w3/<n>-plan.md`: headline (≤ 10 words, passes the logo-swap test), sections, the centerpiece step by step with timings or scroll positions, texture moments used and why each earns its place, media placement, light-mode treatment.
3. Build a rough first screen and centerpiece for all four before polishing any of them.
4. **Variance gate:** shoot the four first screens and centerpieces side by side. Score every pair 1–5 on layout, story, centerpiece mechanic, motion model, typographic voice and rendering technique. Any pair averaging under 4: change the later one until it passes. Scores go in the report.

### Phase 2: build out (rounds)

Finish the variants in the order **1, 4, 2, 3** (most useful first). For each one, at least 4 rounds:

1. Build or fix.
2. Shoot (all widths, both modes, the sequences).
3. **Look at every image yourself**, both modes. Watch sequences in order.
4. Score against the rubric (section 7). Write scores and the 3 worst problems in `<n>-plan.md` under "Round N".
5. Fix the worst problem first.

### Phase 3: independent review

For each variant, start a **fresh subagent** that hasn't seen your work. Give it only: the screenshots and sequences (both modes), `docs/design/review/checklist.md`, `docs/design/core/`, this prompt's sections 2 and 7, and Peter's texture board summary (section 4). Ask for scores and the 5 worst things. Fix, re-shoot, then a second fresh review. For Variant 1, also run the blind head-to-head against the current home page. W2 found its own scores ran about 7 points above the reviewers': **use the reviewers' scores** in the report.

### Phase 4: finish

- The `/w3` comparison page.
- `rm -rf .next && npm run lint && npm run build`. Fix anything in your code.
- Lighthouse mobile for `/w3/1`–`/w3/4`.
- Final shots in `reference/w3-shots/final/<n>/` plus `grid-dark.png`, `grid-light.png` and `grid-phone.png` (four first screens side by side).
- Confirm `/` and every existing page still render exactly as on `t3/w2-home-v2`.
- Push `t3/w3-variants` (never `main`) and find the Vercel preview URL.

### Time rules

- **Minimum 6 hours, maximum 10.** Before 6 hours, a "done" variant gets more rounds, not a finish. Good uses of spare time: another fresh review on the weakest variant, light mode, phone layouts, better footage choices, motion timing, performance on 2 and 3.
- A phase far over budget: finish its smallest complete form and move on. Four finished variants beat two perfect ones and two halves.
- One blocker never ends the run: work around it, log it, keep going.
- If you hit a usage limit, commit, push and make sure the report says where you stopped.

## 7. The rubric (score 1–5 each, per variant, both modes)

| # | Criterion | 5 means |
|---|---|---|
| 1 | **Wow** | A stranger would show someone else the centerpiece. |
| 2 | **Great to look at** | Every screen, in both modes, looks considered and beautiful as a still frame. |
| 3 | **5-second clarity** | From the first screen alone you know what Cobble is and does (V1: an iPhone app that edits your own clips; V2–4: makes your videos with you, from idea to post). |
| 4 | **Product as hero** | Real footage and real UI are the biggest, most alive things. |
| 5 | **Texture with meaning** | Plenty of texture, and every moment shows something changing; none is wallpaper. |
| 6 | **Craft** | Spacing, type and timing feel deliberate; nothing jitters, clips or shifts. |
| 7 | **On brand** | Passes the checklist (with the section 2 allowances for 2–4) and the logo-swap test. |
| 8 | **Conversion** | The CTA is obvious, reachable at every moment, never delayed. |
| 9 | **Phone** | Works as well at 375 wide; the centerpiece still lands. |
| 10 | **Light mode** | Designed on its own terms; as good as dark. |

**The bar:** every criterion ≥ 4 from the last independent review, plus Wow = 5 for Variants 2–4, and for Variant 1, Clarity and Conversion = 5 and a win in the head-to-head. If a variant can't reach it, keep the best version and say which criteria fell short and why.

## 8. The report: `reference/w3-report.md`

For Peter reading on his phone when he wakes up: short sentences, conclusions first.

1. **In short:** four lines. Which variant to ship now (V1 vs the current home, honestly), and which launch concept is strongest.
2. **How to look:** the preview URL (`/w3`), or `git checkout t3/w3-variants && npm install && npm run dev`, open http://localhost:3000/w3. What to do on each page (scroll slowly, drag, try light mode).
3. **Material:** what came from Instagram, the Desktop app and the iOS simulator, what failed and why.
4. **Each variant:** angle, headline, centerpiece in 3 steps, texture moments used, rules pushed (2–4), final reviewer scores, what you'd do next.
5. **Variance scores.**
6. **Decisions I made:** numbered.
7. **Future claims** (2–4): the not-built features they show.
8. **Optional from Peter:** which reels were edited in Cobble; any recording that would beat what you used, with its exact spec. Nothing here may be needed to look at the four.
9. **NOT TESTED:** e.g. real iPhone Safari, Instagram's in-app browser, low-end Android.
10. **Lighthouse and fps** per variant.
11. **What you do now** (required, as short as possible):
    - **Do now:** at most 3 steps: the link, what to look at first, "reply with which one ships and which launch concept to keep".
    - **Optional:** e.g. how V1 would replace the home page (one paragraph, not done in this run).

End your final message with the same **What you do now** part.
