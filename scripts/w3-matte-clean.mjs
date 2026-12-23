// Cleans the outlines found by w3-matte.m for /w3/3's first clip: paints out the chair and a
// sheet of paper, then keeps how deep inside the person each spot is (128 at the edge, 255
// well inside), so the edge can break up into dots. node scripts/w3-matte-clean.mjs <in> <out>
import { readdirSync } from "node:fs";
import sharp from "sharp";
const [from, to] = process.argv.slice(2);
const [W, H] = [500, 556];
const not = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 445" width="${W}" height="${H}"><path d="M0 185L68 200 84 236 92 258 44 300 0 330ZM267 90L320 90 320 215 272 208ZM336 298L357 349 400 345 380 285Z"/></svg>`);
for (const f of readdirSync(from).filter((n) => n.endsWith(".png"))) {
  const m = await sharp(`${from}/${f}`).resize(W, H, { fit: "fill" }).composite([{ input: not }]).greyscale().blur(1.6).raw().toBuffer({ resolveWithObject: true });
  const n = m.info.channels;
  const a = Buffer.from(Array.from({ length: W * H }, (_, i) => (m.data[i * n] > 140 ? 255 : 0)));
  const b = await sharp(a, { raw: { width: W, height: H, channels: 1 } }).blur(11).greyscale().raw().toBuffer({ resolveWithObject: true });
  const bn = b.info.channels;
  const v = Buffer.from(Array.from({ length: W * H }, (_, i) => (a[i] ? 128 + Math.max(0, Math.min(127, (b.data[i * bn] - 118) * 1)) : 0)));
  await sharp(v, { raw: { width: W, height: H, channels: 1 } }).png().toFile(`${to}/${f}`);
}
