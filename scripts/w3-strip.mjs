// Variant 3's strip: eight frames of the first clip side by side, and the same strip as dots
// (one mask for dark pages, one for light). node scripts/w3-strip.mjs <folder of the clip's frames>
import sharp from "sharp";
const [N, W, H, C] = [8, 160, 128, 8];
const dir = process.argv[2];
const crop = { left: 60, top: 180, width: 760, height: Math.round((760 * H) / W) };
const parts = await Promise.all(Array.from({ length: N }, async (_, i) => ({ left: i * W, top: 0, input: await sharp(`${dir}/${String(1 + Math.round((i * 45) / (N - 1))).padStart(3, "0")}.png`).extract(crop).resize(W, H).toBuffer() })));
const strip = await sharp({ create: { width: N * W, height: H, channels: 3, background: "#000" } }).composite(parts).png().toBuffer();
await sharp(strip).webp({ quality: 82 }).toFile("public/w3/dev/strip.webp");
const [tw, th] = [(N * W) / C, H / C];
const tone = await sharp(strip).greyscale().resize(tw, th, { kernel: "cubic" }).raw().toBuffer();
for (const [name, f] of [["dark", (v) => v ** 0.9 * 1.6], ["light", (v) => (1 - v) ** 2.2]]) {
  let dots = "";
  for (let i = 0; i < tw * th; i++) {
    const r = Math.sqrt(Math.min(1, f(tone[i] / 255))) * C * 0.5;
    if (r > 0.6) dots += `<circle cx="${((i % tw) + 0.5) * C}" cy="${(Math.floor(i / tw) + 0.5) * C}" r="${r.toFixed(1)}"/>`;
  }
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N * W}" height="${H}">${dots}</svg>`)).png({ palette: true }).toFile(`public/w3/dev/strip-${name}.png`);
}
