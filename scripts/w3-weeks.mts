// W3: one round picture per week that Peter posted, for the end of /w3/2.
// Covers of his own public posts, in assets-in/w3-app/posts/ (gitignored), cropped only.
import sharp from "sharp";
const S = 240;
// [Monday, centre x, centre y, size], measured on a 200px-wide cover.
const CROPS: [string, number, number, number][] = [
  ["2026-06-22", 152, 232, 50],
  ["2026-07-13", 92, 92, 175],
  ["2026-07-27", 100, 150, 190],
  ["2026-08-03", 100, 150, 195],
  ["2026-08-10", 100, 140, 195],
  ["2026-08-17", 100, 150, 125],
  ["2026-08-24", 100, 176, 195],
  ["2026-08-31", 100, 178, 112],
  ["2026-09-07", 100, 165, 180],
  ["2026-09-21", 100, 235, 130],
  ["2026-09-28", 100, 160, 160],
  ["2026-10-26", 70, 177, 110],
  ["2026-11-09", 100, 170, 130],
  ["2026-11-16", 100, 175, 120],
  ["2026-11-23", 95, 178, 108],
  ["2026-11-30", 105, 178, 108],
  ["2026-12-07", 100, 177, 142],
  ["2026-12-14", 100, 177, 142],
];
const parts = await Promise.all(
  CROPS.map(async ([d, cx, cy, size], i) => {
    const im = sharp(`assets-in/w3-app/posts/${d}.jpg`);
    const m = await im.metadata();
    const F = m.width! / 200;
    const s = Math.min(Math.round(size * F), m.width!, m.height!);
    const left = Math.max(0, Math.min(m.width! - s, Math.round(cx * F - s / 2)));
    const top = Math.max(0, Math.min(m.height! - s, Math.round(cy * F - s / 2)));
    return { input: await im.extract({ left, top, width: s, height: s }).resize(S, S).toBuffer(), left: (i % 6) * S, top: Math.floor(i / 6) * S };
  }),
);
await sharp({ create: { width: 6 * S, height: 3 * S, channels: 3, background: "#000" } }).composite(parts).webp({ quality: 80 }).toFile("public/w3/day/weeks.webp");
