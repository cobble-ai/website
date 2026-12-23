# W3 material log (Phase 0)

Raw files are in `assets-in/` (gitignored). Web cuts are made by `scripts/w3-media.sh` into `public/w3/`: trims and crops to the picture only, no filters, no sound.

## Instagram (worked)

Logged out, one request per post, 5 to 7 s apart. `yt-dlp` 2026.11.23 read every post. The profile grid came from the Desktop repo's own logged-out reader (a copy of `ig-client.ts`): 28 posts with dates.

| Post | Date | Length | Picture | Speech | What's in it | Used for |
|---|---|---|---|---|---|---|
| [De_zhchzRbR](https://www.instagram.com/p/De_zhchzRbR/) | 27 Oct | 28.98 s | 1080×1920, 16:9 band | yes | "I'm 16 and I just left school": chair on a path, close face, walking away, phone at night. 13 shots | V1 reel, V4 story |
| [Dg4pt1jvIbm](https://www.instagram.com/p/Dg4pt1jvIbm/) | 13 Dec | 20.6 s | 1080×1920, 4:3 band | no | "Pov: your app launches in 2 days": alarm, egg, keyboard, eye, sketchbook, lamp. 58 shots in 16 s. **The best-looking footage, with no text on the picture.** Its own end card says "Edited in Cobble" | V2, V3 |
| [Dg8nYsoTnaA](https://www.instagram.com/p/Dg8nYsoTnaA/) | 14 Dec | 17.64 s | 1080×1920 | yes | "launches in 1 day": silhouette, blackboard "1000 users" | not used |
| [**DgKvDvxsQDm**](https://www.instagram.com/p/DgKvDvxsQDm/) | 25 Nov | 114 s | 1080×1080 | yes | **Peter's own demo of the app.** The raw clips of the leaving-school reel (22 items), him fumbling one line five times, the app asking questions, the first cut playing (0:24.51), and two spoken changes with before and after | V1 (the whole story) |
| Dg-j91Mh8zk | 15 Dec | 30 s | 1080×1920 | yes | Launch video, old maroon brand | not used |
| DgW5UvTuK4o | 30 Nov | 51.9 s | 1080×1920 | yes | 400 waitlist emails | not used |
| DgRlDEkhoyY | 28 Nov | 31.6 s | 1080×1920 | yes | Blackboard, "17 days" | not used |
| Df_3jKTRF8z | 21 Nov | 56 s | 1080×1920 | yes | Peter and Sid | not used |
| DfwktnetwXO | 15 Nov | 24.2 s | 1080×1920 | yes | Day 2 | not used |
| Dd1P-6fhpxo | 28 Sep | 44.4 s | 1440×2560 | yes | Sid talking | not used |
| DdomvODTQ0L | 23 Sep | 30 s | 1080×1920 | yes | Timeline or no timeline | not used |
| DdDyyMxpeB0 | 9 Sep | 43.3 s | 1080×1920 | yes | "Serial underachiever": globe, magnifying glass, mirror | not used |

Speech was transcribed on this Mac with a local Whisper model. Shot changes are ffmpeg scene detection at 0.12.

## iPhone app (partly worked)

- **Simulator: failed.** Xcode isn't installed on this Mac (only the command line tools), so there is no `simctl`. The iOS project was found (`~/cobbli/Cobble`) and not touched.
- **Better than expected:** Peter's 25 Nov demo is the real app, filmed in his hand, with his footage. And the six App Store screenshots (1206×2622, from Apple's public lookup) are the app as it is on sale today. I crop to the inside of the drawn phone.
- Known flaws: the demo shows the November colours (navy and amber). App Store screen 2 is headed "Keeps your best takes" (cropped out). In the "before" clip, the app's own hint "Drag, pinch or twist to place" shows.

## Cobble Desktop (see the end of this file)

## Already in the repo

- `public/hero/main.mp4` is the phones-on-a-table reel. The brief calls it "the leaving-school reel", but the leaving-school reel is De_zhchzRbR. Variant 3 ends on it, because it's the one reel the site already says was edited in Cobble.
- `assets-in/` had no files from Peter.

## Other footage seen and left alone

`~/Desktop` holds files named like raw clips (`IMG_60xx.MOV`) and a Cobble export. They aren't in the brief's list and aren't public, so I didn't open them.

## Cobble Desktop (worked, dark only)

- All eight beats of the story were recorded in the real app, run from its own code, with Peter's public footage. Full notes: `assets-in/w3-app/NOTES.md` (local only).
- **The app has no light mode yet.** Its Light setting still draws the dark colours. So the pages show the dark app in both modes. Only the planning boards have a real light version (`public/w3/app/board-*-light.webp`).
- **Claude's replies are scripted.** The app's own stand-in agent gave them. The pages say so.
- **Transcribing was staged** with the known word timings. Matching, cutting, checking and exporting are real.
- One b-roll clip was removed on purpose so the check had something to find.
- Seen on the way: split-screen playback went black on top in headless Chrome with WebGPU on. It may be a real bug in the app.
