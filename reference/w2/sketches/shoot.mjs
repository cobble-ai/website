process.env.PLAYWRIGHT_BROWSERS_PATH="0";
const { chromium } = await import("/Users/PZYH/website/node_modules/playwright/index.mjs");
const b = await chromium.launch();
import { mkdirSync } from "node:fs";
mkdirSync("shots",{recursive:true});
for (let i=1;i<=6;i++) for (const [w,h] of [[1440,900],[375,812]]) {
  const p = await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  await p.goto(`file://${process.cwd()}/s${i}.html`); await p.waitForTimeout(400);
  await p.screenshot({path:`shots/s${i}-${w}.png`}); await p.close();
}
await b.close();
