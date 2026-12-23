// Variant 3's phone clip: the rebuilt ask screen (app/w3/_shared/PhoneScreen.tsx) shot in its
// five states, then the real "Your first cut is ready" screen. Needs a dev server with a page
// at /w3/cap that shows <AskScreen state={0..4} /> in #s0..#s4, 360px wide (removed after use).
process.env.PLAYWRIGHT_BROWSERS_PATH = "0";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = await import("playwright");
const T = "assets-in/t/ask";
mkdirSync(T, { recursive: true });
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 400, height: 900 }, deviceScaleFactor: 3, colorScheme: "dark" })).newPage();
await p.goto(`${process.argv[2] ?? "http://localhost:3411"}/w3/cap`, { waitUntil: "networkidle" });
await p.waitForTimeout(800);
for (let i = 0; i < 5; i++) await p.locator(`#s${i} .ps`).screenshot({ path: `${T}/${i}.png` });
await b.close();
const hold = [0.9, 0.35, 1.3, 0.35, 1.7, 2.2];
const f = (i: number) => (i < 5 ? `${i}.png` : "../../../public/w3/ui/first.webp");
const args = ["-nostdin", "-v", "error", "-y"];
hold.forEach((s, i) => args.push("-loop", "1", "-framerate", "30", "-t", String(s), "-i", `${T}/${f(i)}`));
const each = hold.map((_, i) => `[${i}]scale=1020:1260:flags=lanczos,setsar=1,format=yuv420p[v${i}]`).join(";");
args.push("-filter_complex", `${each};${hold.map((_, i) => `[v${i}]`).join("")}concat=n=${hold.length}[o]`, "-map", "[o]", "-an", "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-tune", "animation", "-movflags", "+faststart", "public/w3/dev/ask.mp4");
execFileSync("ffmpeg", args);
execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", "public/w3/dev/ask.mp4", "-frames:v", "1", "-q:v", "3", "public/w3/dev/ask.jpg"]);
writeFileSync(`${T}/done`, "");
