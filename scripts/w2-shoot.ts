// W2 screenshot loop. Shoots one /v route:
//   - first screen at 375×812, 768×1024, 1280×800, 1440×900, dark and light
//   - full page at 375 and 1440 (dark), after scrolling through once
//   - a reduced-motion first screen at 1440 and 375
//   - a frame sequence (12 frames, 150 ms apart unless the moment says
//     otherwise) of every wow moment listed in MOMENTS for the variant
//   - console errors and a horizontal-overflow check, in report.json
//
// Usage (a server must already be running):
//   npx tsx scripts/w2-shoot.ts --route /v/1 --name 1 --round 1 [--base http://localhost:3311] [--only moments|screens]
//
// Saves to reference/w2-shots/<name>/round-<n>/. Chromium is the project's own
// (PLAYWRIGHT_BROWSERS_PATH=0, installed into node_modules). Sends nothing anywhere.

process.env.PLAYWRIGHT_BROWSERS_PATH = "0";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Step =
  | { kind: "wait"; ms: number }
  | { kind: "scrollTo"; selector: string; block?: "start" | "center" }
  | { kind: "scrollBy"; y: number }
  | { kind: "click"; selector: string }
  | { kind: "hover"; selector: string }
  | { kind: "mouse"; x: number; y: number }
  | { kind: "drag" };

type Moment = {
  name: string;
  width?: number;
  height?: number;
  /** What to do before the first frame. */
  before?: Step[];
  /** What starts the moment (taken just before frame 0). */
  trigger?: Step[];
  frames?: number;
  interval?: number;
  /** Steps run between frames (for scroll-driven moments). */
  between?: Step[];
  light?: boolean;
};

// Wow moments per variant. Edited as the variants change.
const MOMENTS: Record<string, Moment[]> = {
  "1": [
    { name: "hero-load", trigger: [], frames: 12, interval: 150 },
    {
      name: "make-the-cut",
      before: [{ kind: "scrollTo", selector: "#try", block: "start" }, { kind: "wait", ms: 900 }],
      trigger: [{ kind: "click", selector: "[data-make-cut]" }],
      frames: 12,
      interval: 600,
    },
    {
      name: "make-the-cut-phone",
      width: 375,
      height: 812,
      before: [{ kind: "scrollTo", selector: "#try", block: "start" }, { kind: "wait", ms: 900 }],
      trigger: [{ kind: "click", selector: "[data-make-cut]" }],
      frames: 12,
      interval: 600,
    },
    {
      name: "tap-line",
      before: [
        { kind: "scrollTo", selector: "#try", block: "start" },
        { kind: "wait", ms: 600 },
        { kind: "click", selector: "[data-make-cut]" },
        { kind: "wait", ms: 9000 },
      ],
      trigger: [{ kind: "click", selector: "[data-plan-line='4']" }],
      frames: 6,
      interval: 200,
    },
  ],
  "2": [
    { name: "hero-load", trigger: [], frames: 12, interval: 250 },
    { name: "hero-load-phone", width: 375, height: 812, trigger: [], frames: 12, interval: 250 },
    {
      name: "scroll-snap",
      before: [{ kind: "scrollTo", selector: "#plan", block: "start" }, { kind: "wait", ms: 400 }],
      between: [{ kind: "scrollBy", y: 220 }],
      frames: 12,
      interval: 150,
    },
    {
      name: "scroll-snap-phone",
      width: 375,
      height: 812,
      before: [{ kind: "scrollTo", selector: "#plan", block: "start" }, { kind: "wait", ms: 400 }],
      between: [{ kind: "scrollBy", y: 200 }],
      frames: 12,
      interval: 150,
    },
  ],
  "3": [
    { name: "hero-load", trigger: [], frames: 12, interval: 150 },
    {
      name: "receipts",
      before: [{ kind: "scrollTo", selector: "#receipts", block: "start" }],
      trigger: [],
      frames: 12,
      interval: 700,
    },
    {
      name: "counter",
      before: [{ kind: "scrollBy", y: 0 }],
      trigger: [{ kind: "scrollTo", selector: "#count", block: "center" }],
      frames: 12,
      interval: 150,
    },
    {
      name: "counter-phone",
      width: 375,
      height: 812,
      trigger: [{ kind: "scrollTo", selector: "#count", block: "center" }],
      frames: 12,
      interval: 150,
    },
  ],
  "4": [
    { name: "hero-load", trigger: [], frames: 12, interval: 250 },
    {
      name: "scroll-resolve",
      between: [{ kind: "scrollBy", y: 300 }],
      frames: 12,
      interval: 200,
    },
  ],
};

const SCREENS = [
  { w: 375, h: 812 },
  { w: 768, h: 1024 },
  { w: 1280, h: 800 },
  { w: 1440, h: 900 },
];

function arg(name: string, fallback?: string): string {
  const i = process.argv.indexOf(`--${name}`);
  if (i > -1 && process.argv[i + 1]) return process.argv[i + 1];
  if (fallback === undefined) throw new Error(`missing --${name}`);
  return fallback;
}

async function main() {
  const { chromium } = await import("playwright");
  const route = arg("route");
  const name = arg("name");
  const round = arg("round", "1");
  const base = arg("base", "http://localhost:3311");
  const only = arg("only", "all");
  const out = join(process.cwd(), "reference", "w2-shots", name, `round-${round}`);
  mkdirSync(out, { recursive: true });
  const url = base + route;
  const browser = await chromium.launch();
  const report: Record<string, unknown> = { url, at: new Date().toISOString(), screens: [], moments: [] };

  async function page(w: number, h: number, scheme: "dark" | "light", reduced = false) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: w < 800 ? 2 : 1,
      colorScheme: scheme,
      reducedMotion: reduced ? "reduce" : "no-preference",
      // Phone widths pretend to be an iPhone so the download control shows the button.
      userAgent:
        w < 800
          ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
          : undefined,
      hasTouch: w < 800,
    });
    const p = await ctx.newPage();
    const errors: string[] = [];
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    return { ctx, p, errors };
  }

  async function overflow(p: import("playwright").Page) {
    return p.evaluate(() => {
      const doc = document.documentElement;
      const W = doc.clientWidth;
      const wide: string[] = [];
      // Readable text that runs past the screen edge (the pages clip sideways
      // overflow, so the document never scrolls; check the text itself).
      for (const el of Array.from(document.querySelectorAll("h1,h2,h3,p,a,button,li,dt,dd,summary"))) {
        if (el.closest("[aria-hidden='true']")) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none" || cs.position === "fixed") continue;
        if (!(el.textContent ?? "").trim()) continue;
        // Measure the text itself, not the box (boxes can be wider than their text).
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects()).filter((q) => q.width > 0);
        if (!rects.length) continue;
        const r = { left: Math.min(...rects.map((q) => q.left)), right: Math.max(...rects.map((q) => q.right)) };
        if (r.left < -500) continue; // visually hidden skip links
        // Text clipped by an ancestor (ellipsis rows) only shows inside that ancestor.
        let clip: Element | null = el;
        let clipped = false;
        while (clip && clip !== document.body) {
          const o = getComputedStyle(clip).overflowX;
          if (o === "hidden" || o === "clip") {
            const b = clip.getBoundingClientRect();
            if (b.right <= W + 1 && b.left >= -1) { clipped = true; break; }
          }
          clip = clip.parentElement;
        }
        if (clipped) continue;
        if (r.right > W + 1 || r.left < -1) {
          wide.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}" ${Math.round(r.left)}→${Math.round(r.right)}`);
          if (wide.length > 6) break;
        }
      }
      return { scrollWidth: doc.scrollWidth, clientWidth: W, wide };
    });
  }

  async function runSteps(p: import("playwright").Page, steps: Step[] = []) {
    for (const s of steps) {
      if (s.kind === "wait") await p.waitForTimeout(s.ms);
      else if (s.kind === "scrollTo")
        await p.evaluate(
          ([sel, block]) => document.querySelector(sel)?.scrollIntoView({ block: block as ScrollLogicalPosition, behavior: "instant" }),
          [s.selector, s.block ?? "start"],
        );
      else if (s.kind === "scrollBy") await p.mouse.wheel(0, s.y);
      else if (s.kind === "click") await p.click(s.selector);
      else if (s.kind === "hover") await p.hover(s.selector);
      else if (s.kind === "mouse") await p.mouse.move(s.x, s.y, { steps: 4 });
    }
  }

  if (only !== "moments") {
    for (const scheme of ["dark", "light"] as const) {
      for (const { w, h } of SCREENS) {
        const { ctx, p, errors } = await page(w, h, scheme);
        await p.goto(url, { waitUntil: "networkidle" });
        await p.waitForTimeout(3500);
        await p.screenshot({ path: join(out, `first-${w}-${scheme}.png`) });
        const of = await overflow(p);
        if (scheme === "dark" && (w === 375 || w === 1440)) {
          // Scroll through once so scroll-triggered moments reach their end state.
          const height = await p.evaluate(() => document.documentElement.scrollHeight);
          for (let y = 0; y < height; y += Math.round(h * 0.6)) {
            await p.evaluate((yy) => window.scrollTo(0, yy), y);
            await p.waitForTimeout(350);
          }
          await p.waitForTimeout(2500);
          await p.evaluate(() => window.scrollTo(0, 0));
          await p.waitForTimeout(600);
          await p.screenshot({ path: join(out, `full-${w}-${scheme}.png`), fullPage: true });
        }
        (report.screens as unknown[]).push({ w, h, scheme, overflow: of, errors });
        await ctx.close();
      }
    }
    for (const w of [375, 1440]) {
      const { ctx, p, errors } = await page(w, w === 375 ? 812 : 900, "dark", true);
      await p.goto(url, { waitUntil: "networkidle" });
      await p.waitForTimeout(1200);
      await p.screenshot({ path: join(out, `reduced-${w}.png`) });
      (report.screens as unknown[]).push({ w, reduced: true, errors });
      await ctx.close();
    }
  }

  if (only !== "screens") {
    for (const m of MOMENTS[name] ?? []) {
      const w = m.width ?? 1440;
      const h = m.height ?? 900;
      const { ctx, p, errors } = await page(w, h, m.light ? "light" : "dark");
      const dir = join(out, `moment-${m.name}`);
      mkdirSync(dir, { recursive: true });
      // Load-triggered moments start at navigation; the others wait for the page to settle.
      const isLoad = !m.before && (!m.trigger || m.trigger.length === 0) && !m.between;
      await p.goto(url, { waitUntil: isLoad ? "commit" : "networkidle" });
      if (!isLoad) {
        await p.waitForTimeout(1500);
        await runSteps(p, m.before);
        await runSteps(p, m.trigger);
      } else {
        await p.waitForLoadState("domcontentloaded");
      }
      const n = m.frames ?? 12;
      for (let i = 0; i < n; i++) {
        await p.screenshot({ path: join(dir, `${String(i).padStart(2, "0")}.png`) });
        await runSteps(p, m.between);
        await p.waitForTimeout(m.interval ?? 150);
      }
      (report.moments as unknown[]).push({ name: m.name, errors });
      await ctx.close();
    }
  }

  await browser.close();
  writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
  const bad = (report.screens as { overflow?: { wide: string[] }; errors: string[]; w: number; scheme?: string }[]).filter(
    (s) => (s.overflow && s.overflow.wide.length) || s.errors.length,
  );
  console.log(`shot ${url} → ${out}`);
  for (const s of bad) console.log("PROBLEM", s.w, s.scheme, JSON.stringify(s.overflow?.wide), s.errors.slice(0, 3));
  for (const m of report.moments as { name: string; errors: string[] }[]) if (m.errors.length) console.log("MOMENT ERR", m.name, m.errors.slice(0, 3));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
