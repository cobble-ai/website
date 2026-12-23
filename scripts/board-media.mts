// Media for the home page's board (app/_board): Peter's reel "I'm 16 and I just left school to
// build a startup" (27 Oct 2026), the clips it was cut from, and the iPhone app's own screens.
// Usage: npx tsx scripts/board-media.mts <reel.mp4> <folder of camera-roll tiles> <App Store screenshot 3>
// The originals are not in the repo; the results are in public/board/.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const [reel, rolls, ask] = process.argv.slice(2);
const OUT = "public/board";
const tmp = mkdtempSync(join(tmpdir(), "board-"));

/** The same picture out of focus, with room around it for its own blur (18% each side). */
async function soft(buf: Buffer, name: string) {
  const [W, H, pad] = [132, 74, 24];
  const mask = Buffer.from(`<svg width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="8" fill="#fff"/></svg>`);
  const cut = await sharp(buf).resize(W, H, { fit: "cover" }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const big = await sharp({ create: { width: W + pad * 2, height: H + pad * 2, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: cut, left: pad, top: pad }]).png().toBuffer();
  await sharp(big).blur(3.6).webp({ quality: 62, alphaQuality: 70 }).toFile(`${OUT}/${name}-soft.webp`);
}
const put = async (buf: Buffer, name: string) => {
  await sharp(buf).resize(328, 184, { fit: "cover" }).webp({ quality: 76 }).toFile(`${OUT}/${name}.webp`);
  await soft(buf, name);
};
/** A frame of the reel, only its picture (a 16:9 band), or all of it. */
const frame = (at: number, crop = "crop=1080:608:0:656") => {
  const f = join(tmp, `${at}-${crop.length}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(at), "-i", reel, "-vf", crop, "-frames:v", "1", f]);
  return f;
};

// The 20 clips: 14 from the camera roll, five tries at one line, and one shot from the reel.
for (let i = 0; i < 14; i++) await put(await sharp(join(rolls, `roll-${i}.webp`)).png().toBuffer(), `clip-${i}`);
for (let i = 0; i < 5; i++) await put(await sharp(`public/w3/raw/f${i + 1}.webp`).png().toBuffer(), `clip-${14 + i}`);
await put(await sharp(frame(25.4)).extract({ left: 0, top: 0, width: 700, height: 394 }).png().toBuffer(), "clip-19");

// The same line, six times: five that broke off, and the one that's in the reel.
for (let i = 0; i < 5; i++) await sharp(`public/w3/raw/f${i + 1}.webp`).resize(240, 180, { fit: "cover" }).webp({ quality: 60 }).toFile(`${OUT}/try-${i}.webp`);
await sharp(frame(6.1)).extract({ left: 60, top: 0, width: 810, height: 608 }).resize(720, 540).webp({ quality: 78 }).toFile(`${OUT}/try-5.webp`);

// One frame of each of the reel's 16 shots, eight to a row. The fourth has a black frame round it.
const AT = [0.5, 1.7, 3.4, 4.5, 6.1, 8.4, 13, 15.4, 17.7, 19.2, 22.4, 24.2, 25.4, 26.4, 27.3, 28.2];
const cells = await Promise.all(AT.map(async (t, i) => ({ input: await sharp(frame(t)).extract(i === 3 ? { left: 230, top: 74, width: 612, height: 459 } : { left: 135, top: 0, width: 810, height: 608 }).resize(480, 360).png().toBuffer(), left: (i % 8) * 480, top: Math.floor(i / 8) * 360 })));
await sharp({ create: { width: 3840, height: 720, channels: 3, background: "#000" } }).composite(cells).webp({ quality: 74 }).toFile(`${OUT}/shots.webp`);

// The editor with this reel open: the app's screen, with the reel's own frame in the viewer.
// The clips on its timeline are drawn by the page, and so is the time.
const view = await sharp(frame(1.5, "null")).resize(460, 817).composite([{ input: Buffer.from(`<svg width="460" height="817"><rect width="460" height="817" rx="28" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer();
const blank = (w: number, h: number) => ({ create: { width: w, height: h, channels: 3 as const, background: "#120c0e" } });
const [r, g, b] = await sharp("public/w3/ui/editor.webp").removeAlpha().extract({ left: 120, top: 1350, width: 1, height: 1 }).raw().toBuffer();
const row = { r, g, b };
await sharp("public/w3/ui/editor.webp")
  .composite([{ input: await sharp(blank(462, 820)).png().toBuffer(), left: 239, top: 264 }, { input: view, left: 240, top: 265 }, { input: await sharp(blank(280, 40)).png().toBuffer(), left: 134, top: 1122 }, { input: await sharp({ create: { width: 686, height: 154, channels: 3, background: row } }).png().toBuffer(), left: 254, top: 1282 }])
  .webp({ quality: 82 })
  .toFile(`${OUT}/editor.webp`);

// Asking for a change: the panel from App Store screenshot 3.
await sharp(ask).extract({ left: 140, top: 1786, width: 926, height: 486 }).webp({ quality: 86 }).toFile(`${OUT}/ask.webp`);

execFileSync("ffmpeg", ["-v", "error", "-y", "-i", reel, "-an", "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${OUT}/reel.mp4`]);
await sharp(frame(3.4, "null")).resize(720, 1280).jpeg({ quality: 78, mozjpeg: true }).toFile(`${OUT}/reel.jpg`);
