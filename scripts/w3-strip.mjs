// Variant 3's strip: its six clips side by side, and the same strip as dots (one mask for
// dark pages, one for light). node scripts/w3-strip.mjs <folder of the clips' frames>
import sharp from "sharp";
const [N, W, H, C, GAP] = [6, 168, 128, 8, 4];
const dir = process.argv[2];
// Which frame of each clip, and the crop of it: left, top, width (of 900 x 1000).
const PICK = [[20, 130, 270, 600], [20, 60, 180, 780], [34, 230, 290, 560], [8, 280, 380, 620], [30, 230, 180, 620], [30, 60, 330, 760]];
const parts = await Promise.all(PICK.map(async ([f, left, top, width], i) => ({ left: i * W + (i ? GAP / 2 : 0), top: 0, input: await sharp(`${dir}/${i}-${String(f).padStart(2, "0")}.png`).extract({ left, top, width, height: Math.round((width * H) / (W - GAP)) }).resize(W - GAP, H).toBuffer() })));
const strip = await sharp({ create: { width: N * W, height: H, channels: 4, background: "#0000" } }).composite(parts).png().toBuffer();
await sharp(strip).webp({ quality: 82 }).toFile("public/w3/dev/strip.webp");
const [tw, th] = [(N * W) / C, H / C];
const tone = await sharp(strip).flatten({ background: "#000" }).greyscale().resize(tw, th, { kernel: "cubic" }).raw().toBuffer();
for (const [name, f] of [["dark", (v) => v ** 0.9 * 1.6], ["light", (v) => (1 - v) ** 2.2]]) {
  let dots = "";
  for (let i = 0; i < tw * th; i++) {
    const r = Math.sqrt(Math.min(1, f(tone[i] / 255))) * C * 0.5;
    if (r > 0.6 && (i % (W / C)) !== W / C - 1) dots += `<circle cx="${((i % tw) + 0.5) * C}" cy="${(Math.floor(i / tw) + 0.5) * C}" r="${r.toFixed(1)}"/>`;
  }
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N * W}" height="${H}">${dots}</svg>`)).png({ palette: true }).toFile(`public/w3/dev/strip-${name}.png`);
}
