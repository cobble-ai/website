// Media for /w3/5: Peter's camera roll and reel covers (from the screenshots Peter sent,
// 24 Dec 2026, and his posted reels), plus a soft copy of each for the edges of the board.
// Usage: npx tsx scripts/w5-media.mts <roll.png> <cover.png...>
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const OUT = "public/w3/board";
const tmp = mkdtempSync(join(tmpdir(), "w5-"));
const [roll, ...covers] = process.argv.slice(2);

/** The same picture out of focus, edges and all: a soft copy with room around it (18% each side). */
async function soft(buf: Buffer, name: string, w: number, h: number) {
  const W = 132;
  const H = Math.round((W * h) / w);
  const pad = Math.round(W * 0.18);
  const mask = Buffer.from(`<svg width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="8" fill="#fff"/></svg>`);
  const cut = await sharp(buf).resize(W, H, { fit: "cover" }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const big = await sharp({ create: { width: W + pad * 2, height: H + pad * 2, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: cut, left: pad, top: pad }]).png().toBuffer();
  await sharp(big).blur(3.6).webp({ quality: 62, alphaQuality: 70 }).toFile(`${OUT}/${name}-soft.webp`);
}
async function put(buf: Buffer, name: string, w: number, h: number) {
  await sharp(buf).resize(w, h, { fit: "cover" }).webp({ quality: 74 }).toFile(`${OUT}/${name}.webp`);
  await soft(buf, name, w, h);
}
const frame = (id: string, at: number, vf = "null") => {
  const f = join(tmp, `${id}-${at}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(at), "-i", `assets-in/instagram/${id}.mp4`, "-vf", vf, "-frames:v", "1", f]);
  return sharp(f).png().toBuffer();
};

// The camera roll: left edges and tops of the tiles in the screenshot. Left out: photos with other
// people or their details in them, other companies' screens, and one shot that is only a pair of jeans.
const [X, Y] = [[22, 386, 750, 1114, 1478], [16, 380, 744]];
const TILES: [number, number][] = [...X.map((x): [number, number] => [x, Y[0]]), ...X.map((x): [number, number] => [x, Y[1]]), [X[0], Y[2]], [X[2], Y[2]], [X[3], 1108], [X[4], 1108]];
for (const [i, [x, y]] of TILES.entries()) await put(await sharp(roll).extract({ left: x + 1, top: y + 1, width: 328, height: 184 }).png().toBuffer(), `roll-${i}`, 328, 184);

// Reel covers, as they stand on the profile.
for (const [i, c] of covers.entries()) {
  const m = await sharp(c).metadata();
  const h = Math.min(m.height!, Math.round((m.width! * 16) / 10.4));
  await put(await sharp(c).extract({ left: 2, top: m.height! - h, width: m.width! - 4, height: h - 2 }).png().toBuffer(), `reel-${i}`, 312, 480);
}
for (const [i, [id, at]] of ([["DgW5UvTuK4o", 2.2], ["DgRlDEkhoyY", 2.2], ["DdDyyMxpeB0", 1]] as [string, number][]).entries()) await put(await frame(id, at), `reel-${covers.length + i}`, 312, 480);

// Notes: pages from the "2 days" reel.
for (const [i, s] of [12, 20, 9].entries()) await put(await sharp("public/w3/day/sheet-l.webp").extract({ left: (s % 8) * 480, top: Math.floor(s / 8) * 360, width: 480, height: 360 }).png().toBuffer(), `note-${i}`, 400, 300);

// The six planned shots, large (from the posted reel itself).
for (const [i, at] of [0.3, 0.62, 1.68, 3.92, 8.88, 12.2].entries()) await sharp(await frame("Dg4pt1jvIbm", at, "crop=1064:798:8:566")).resize(880, 660).webp({ quality: 76 }).toFile(`${OUT}/shot-${i}.webp`);
