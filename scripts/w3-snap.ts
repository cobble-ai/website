// Small helper: screenshot any local URL. npx tsx scripts/w3-snap.ts <url> <out.png> [w] [h] [dark|light] [waitMs] [scrollY]
process.env.PLAYWRIGHT_BROWSERS_PATH = "0";
async function main() {
  const { chromium } = await import("playwright");
  const [url, out, w = "1440", h = "900", scheme = "dark", wait = "900", y = "0"] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, colorScheme: scheme as "dark" | "light", deviceScaleFactor: +w < 800 ? 2 : 1 });
  p.on("console", (m) => m.type() === "error" && console.log("ERR", m.text().slice(0, 300)));
  p.on("pageerror", (e) => console.log("PAGEERR", String(e).slice(0, 300)));
  await p.goto(url, { waitUntil: "load" });
  if (+y) await p.evaluate((yy) => window.scrollTo(0, yy), +y);
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out });
  await b.close();
}
main();
