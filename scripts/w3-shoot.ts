// W3 screenshot loop. Shoots one /w3 page (a server must already be running):
//   - first screen at 375×812, 768×1024, 1280×800, 1440×900, dark and light
//   - full page at 375 and 1440, both modes, after one scroll through (ordinary pages)
//   - a frame at every 10% of scroll depth, 1440 and 375, both modes
//   - 12-frame sequences (150 ms apart unless said) of each moment in MOMENTS
//   - reduced motion and no-WebGL (?still) first screens and full pages
//   - console errors, sideways overflow, and an fps sample, in report.json
//
//   npx tsx scripts/w3-shoot.ts --n 1 --round 1 [--base http://localhost:3411] [--only screens|full|depth|moments|still] [--out final]
//
// Sends nothing anywhere. Chromium is the project's own (PLAYWRIGHT_BROWSERS_PATH=0).
process.env.PLAYWRIGHT_BROWSERS_PATH = "0";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Browser, Page } from "playwright";

type Moment = { name: string; w?: number; h?: number; light?: boolean; every?: number; frames?: number; start?: (p: Page) => Promise<void>; step?: (p: Page, i: number) => Promise<void> };
const center = (sel: string) => (p: Page) => p.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior }), sel);
const depth = (a: number, b: number) => async (p: Page, i: number) =>
  p.evaluate((f) => {
    const el = document.querySelector<HTMLElement>(".n2-film, .n4-film")!;
    window.scrollTo({ top: f * (el.offsetHeight - innerHeight), behavior: "instant" as ScrollBehavior });
  }, a + ((b - a) * i) / 11);
const both = (m: Moment): Moment[] => [m, { ...m, name: `${m.name}-phone`, w: 375, h: 812 }];

const MOMENTS: Record<string, Moment[]> = {
  "1": [
    ...both({ name: "strip", every: 620, start: async () => {} }),
    { name: "strip-light", every: 620, light: true, start: async () => {} },
    { name: "change", every: 600, start: center(".n1-change") },
    { name: "seconds", start: center(".n1-clock") },
  ],
  "2": [
    ...both({ name: "ideas-to-list", step: depth(0.06, 0.29), every: 320 }),
    ...both({ name: "list-to-clips", step: depth(0.29, 0.47), every: 320 }),
    ...both({ name: "timeline", step: depth(0.47, 0.83), every: 320 }),
    { name: "weeks", step: depth(0.86, 1), every: 320 },
  ],
  "3": [
    { name: "arrive", every: 200, start: async () => {} },
    {
      name: "develop",
      every: 90,
      start: async (p) => p.waitForTimeout(1500),
      step: async (p, i) => {
        for (let k = 0; k < 8; k++) await p.mouse.move(640 + ((i * 8 + k) * 7.4) % 740, 160 + i * 52 + Math.sin(k) * 30);
      },
    },
    { name: "develop-phone", w: 375, h: 812, every: 90, start: async (p) => p.waitForTimeout(1500), step: async (p, i) => p.evaluate((y) => window.scrollTo(0, y), i * 34) },
...both({ name: "cut", every: 250, step: async (p, i) => p.evaluate((f) => { const el = document.querySelector<HTMLElement>(".n3-cut"); if (el) window.scrollTo(0, el.offsetTop + f * (el.offsetHeight - innerHeight)); }, i / 11) }),
  ],
  "4": [
    ...both({ name: "web", step: depth(0.02, 0.18), every: 320 }),
    ...both({ name: "lines", step: depth(0.385, 0.64), every: 320 }),
    ...both({ name: "cut-and-check", step: depth(0.632, 0.862), every: 320 }),
    { name: "loop", step: depth(0.852, 1), every: 320 },
  ],
};
const SCREENS = [[375, 812], [768, 1024], [1280, 800], [1440, 900]] as const;

const arg = (n: string, d = "") => {
  const i = process.argv.indexOf(`--${n}`);
  return i > -1 ? process.argv[i + 1] : d;
};
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

async function open(b: Browser, w: number, h: number, light = false, reduced = false, dpr = w < 800 ? 2 : 1) {
  const ctx = await b.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: dpr,
    colorScheme: light ? "light" : "dark",
    reducedMotion: reduced ? "reduce" : "no-preference",
    userAgent: w < 800 ? IPHONE : undefined,
    hasTouch: w < 800,
  });
  // tsx names inner functions with a helper that doesn't exist in the page.
  await ctx.addInitScript("globalThis.__name = (f) => f");
  const p = await ctx.newPage();
  const errors: string[] = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  return { ctx, p, errors };
}

/** Readable text that runs past the sides of the screen. */
const overflow = (p: Page) =>
  p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const out: string[] = [];
    for (const el of Array.from(document.querySelectorAll("h1,h2,h3,p,a,button,li,summary"))) {
      if (el.closest("[aria-hidden='true'],[inert],.n4-world,.v-sr")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || !(el.textContent ?? "").trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(el);
      const q = Array.from(r.getClientRects()).filter((x) => x.width > 0);
      if (!q.length) continue;
      const [a, b] = [Math.min(...q.map((x) => x.left)), Math.max(...q.map((x) => x.right))];
      if (a < -1 || b > W + 1) out.push(`${el.tagName} "${(el.textContent ?? "").trim().slice(0, 30)}" ${Math.round(a)}→${Math.round(b)}`);
    }
    return { sideways: document.documentElement.scrollWidth - W, text: out.slice(0, 6) };
  });

/** Frames a second while the page scrolls top to bottom at reading speed. */
const fps = (p: Page) =>
  p.evaluate(
    () =>
      new Promise<{ avg: number; p95ms: number; slow: number }>((res) => {
        const H = document.documentElement.scrollHeight - innerHeight;
        const t: number[] = [];
        let last = performance.now();
        const t0 = last;
        const f = (now: number) => {
          t.push(now - last);
          last = now;
          const k = (now - t0) / 9000;
          window.scrollTo(0, H * k);
          if (k < 1) requestAnimationFrame(f);
          else {
            const s = t.slice(2).sort((a, b) => a - b);
            res({ avg: Math.round((1000 * s.length) / s.reduce((a, b) => a + b, 0)), p95ms: Math.round(s[Math.floor(s.length * 0.95)] * 10) / 10, slow: s.filter((x) => x > 34).length });
          }
        };
        requestAnimationFrame(f);
      }),
  );

async function main() {
  const { chromium } = await import("playwright");
  const n = arg("n");
  const only = arg("only", "all");
  const out = join(process.cwd(), "reference", "w3-shots", ...(arg("out") ? [arg("out"), n] : [n, `round-${arg("round", "1")}`]));
  const url = `${arg("base", "http://localhost:3411")}${arg("route", `/w3/${n}`)}`;
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const report: Record<string, unknown> = { url, at: new Date().toISOString() };
  const problems: string[] = [];
  const note = (k: string, e: string[], o?: { sideways: number; text: string[] }) => {
    if (e.length) problems.push(`${k}: ${[...new Set(e)].slice(0, 3).join(" | ")}`);
    if (o && (o.sideways > 0 || o.text.length)) problems.push(`${k}: overflow ${JSON.stringify(o)}`);
  };
  const film = n === "2" || n === "4";
  const jobs: (() => Promise<void>)[] = [];
  const want = (k: string) => only === "all" || only.split(",").includes(k);

  if (want("screens"))
    for (const light of [false, true])
      for (const [w, h] of SCREENS)
        jobs.push(async () => {
          const { ctx, p, errors } = await open(b, w, h, light);
          await p.goto(url, { waitUntil: "load" });
          await p.waitForTimeout(n === "1" ? 700 : 2600);
          await p.screenshot({ path: join(out, `first-${w}-${light ? "light" : "dark"}.png`) });
          note(`first ${w}`, errors, await overflow(p));
          await ctx.close();
        });
  // Full pages at 1x: a phone page at 2x is taller than the GPU can capture.
  if (want("full") && !film)
    for (const light of [false, true])
      for (const [w, h] of [[375, 812], [1440, 900]])
        jobs.push(async () => {
          const { ctx, p } = await open(b, w, h, light, false, 1);
          await p.goto(url, { waitUntil: "load" });
          await p.waitForTimeout(1500);
          const H = await p.evaluate(() => document.documentElement.scrollHeight);
          for (let y = 0; y < H; y += h * 0.6) {
            await p.evaluate((yy) => window.scrollTo(0, yy), y);
            await p.waitForTimeout(500);
          }
          await p.waitForTimeout(2500);
          await p.evaluate(() => window.scrollTo(0, 0));
          // The shot is taken in a window as tall as the page: keep what is sized by the window's height as it was.
          await p.evaluate(() => document.querySelectorAll<HTMLElement>(".n1-strip").forEach((el) => { el.style.setProperty("--h", `${el.clientHeight}px`); el.querySelectorAll<HTMLElement>(".n1-cell").forEach((c) => (c.style.transition = "none")); }));
          await p.waitForTimeout(500);
          await p.screenshot({ path: join(out, `full-${w}-${light ? "light" : "dark"}.png`), fullPage: true });
          await ctx.close();
        });
  if (want("depth"))
    for (const light of [false, true])
      for (const [w, h] of [[375, 812], [1440, 900]])
        jobs.push(async () => {
          const { ctx, p, errors } = await open(b, w, h, light);
          await p.goto(url, { waitUntil: "load" });
          await p.waitForTimeout(2000);
          const mode = light ? "light" : "dark";
          for (let i = 0; i <= 10; i++) {
              await p.evaluate((f) => window.scrollTo({ top: f * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" as ScrollBehavior }), i / 10);
              await p.waitForTimeout(1500);
              await p.screenshot({ path: join(out, `depth-${w}-${mode}-${String(i * 10).padStart(3, "0")}.png`) });
            }
          note(`depth ${w} ${mode}`, errors, await overflow(p));
          if (!light && w === 1440) report.fps = await fps(p);
          if (!light && w === 375) report.fpsPhoneWidth = await fps(p);
          await ctx.close();
        });
  if (want("still"))
    for (const [w, h] of [[375, 812], [1440, 900]])
      jobs.push(async () => {
        const { ctx, p, errors } = await open(b, w, h, false, true, 1);
        await p.goto(url, { waitUntil: "load" });
        await p.waitForTimeout(1200);
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < H; y += h) {
          await p.evaluate((yy) => window.scrollTo(0, yy), y);
          await p.waitForTimeout(150);
        }
        await p.evaluate(() => window.scrollTo(0, 0));
        await p.screenshot({ path: join(out, `still-${w}.png`), fullPage: true });
        note(`still ${w}`, errors, await overflow(p));
        await ctx.close();
      });
  if (want("moments"))
    for (const m of MOMENTS[n] ?? [])
      jobs.push(async () => {
        const dir = join(out, `moment-${m.name}`);
        mkdirSync(dir, { recursive: true });
        const { ctx, p, errors } = await open(b, m.w ?? 1440, m.h ?? 900, m.light);
        await p.goto(url, { waitUntil: "load" });
        if (m.step) await p.waitForTimeout(3000);
        await m.start?.(p);
        for (let i = 0; i < (m.frames ?? 12); i++) {
          await m.step?.(p, i);
          if (m.step && !i) await p.waitForTimeout(700); // the first one is a jump, not a scroll
          await p.waitForTimeout(m.every ?? 150);
          await p.screenshot({ path: join(dir, `${String(i).padStart(2, "0")}.png`) });
        }
        note(`moment ${m.name}`, errors);
        await ctx.close();
      });

  // Three pages at a time: enough to be quick, few enough that videos still play.
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 3 }, async () => { for (let j = queue.shift(); j; j = queue.shift()) await j().catch((e) => problems.push(`shot failed: ${String(e).slice(0, 160)}`)); }));
  await b.close();
  report.problems = problems;
  writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
  console.log(out, "\nfps", JSON.stringify(report.fps), "phone width", JSON.stringify(report.fpsPhoneWidth));
  problems.forEach((x) => console.log("PROBLEM", x));
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
