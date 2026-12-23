"use client";

import { useEffect, useRef, useState } from "react";
import { PLAN, REEL } from "@/content/reel-plan";
import { PlayButton } from "../_shared/PlayButton";

// V3 hero product, with the WEB6 ASCII moment: three readable plan lines sit
// beside the phone; once, on load, their letters break into characters and
// fall into the dither floor under the phone. The floor fills as they land
// (light rises from below, P6). Then still. The phone plays the real reel.
const LINES = PLAN.slice(0, 3);
const RAMP = "*+=-:.";

export function AsciiFall() {
  const [state, setState] = useState<"lines" | "falling" | "floor">("lines");
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only state after mount
      setState("floor");
      return;
    }
    let raf = 0;
    let gone = false;
    const run = async () => {
      // Phones hide the lines: show the reel at once.
      if (lines.current && !lines.current.offsetParent) {
        floor.current?.style.setProperty("--fill", "1");
        setState("floor");
        return;
      }
      await document.fonts?.ready;
      await new Promise((r) => setTimeout(r, 1600));
      const c = canvas.current, w = wrap.current, f = floor.current, l = lines.current;
      if (gone || !c || !w || !f || !l) return;
      const cr = c.getBoundingClientRect();
      // X7: the characters become the reel's first frame. They land inside the
      // empty phone screen, then the screen hard-cuts to the footage.
      const sr = (screen.current ?? f).getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(cr.width * dpr);
      c.height = Math.round(cr.height * dpr);
      const g = c.getContext("2d")!;
      // Every character of the lines, where it sits now.
      const ps: { ch: string; x: number; y: number; tx: number; ty: number; d: number }[] = [];
      const walker = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const t = node.textContent ?? "";
        for (let i = 0; i < t.length; i++) {
          if (!t[i].trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          const x = r.left + r.width / 2 - cr.left;
          const y = r.top + r.height / 2 - cr.top;
          ps.push({
            ch: t[i], x, y,
            tx: sr.left - cr.left + sr.width * (0.14 + 0.72 * Math.random()),
            ty: sr.top - cr.top + sr.height * (0.12 + 0.76 * Math.random()),
            d: Math.random() * 380 + (x / cr.width) * 200,
          });
        }
      }
      if (!ps.length) {
        // Phones hide the lines: go straight to the floor.
        f.style.setProperty("--fill", "1");
        setState("floor");
        return;
      }
      const color = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
      const font = getComputedStyle(l).font;
      setState("falling");
      const dur = 900;
      const t0 = performance.now();
      const total = 600 + dur + 250;
      const frame = (now: number) => {
        if (gone) return;
        const t = now - t0;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, cr.width, cr.height);
        g.fillStyle = color;
        g.font = font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        let landed = 0;
        for (const p of ps) {
          const k = Math.min(1, Math.max(0, (t - p.d) / dur));
          if (k >= 1) {
            // Landed: it holds its place in the screen until the cut.
            landed++;
            g.globalAlpha = 0.7;
            g.fillText(p.ch, p.tx, p.ty);
            continue;
          }
          const e = k * k; // falls: gravity, ease-in
          const x = p.x + (p.tx - p.x) * (1 - (1 - k) * (1 - k));
          const y = p.y + (p.ty - p.y) * e;
          const ch = k < 0.08 ? p.ch : RAMP[Math.min(RAMP.length - 1, Math.floor(k * RAMP.length))];
          g.globalAlpha = 1 - 0.4 * k;
          g.fillText(ch, x, y);
        }
        g.globalAlpha = 1;
        f.style.setProperty("--fill", String(landed / ps.length));
        if (t < total) raf = requestAnimationFrame(frame);
        else {
          g.clearRect(0, 0, cr.width, cr.height);
          f.style.setProperty("--fill", "1");
          setState("floor");
        }
      };
      raf = requestAnimationFrame(frame);
    };
    void run();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (state !== "floor") return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [state]);

  return (
    <div className="af" ref={wrap} data-state={state}>
      <div className="af-lines" ref={lines} aria-hidden="true">
        {LINES.map((l, i) => (
          <p key={l.n} data-side={i % 2 ? "right" : "left"} style={{ ["--row" as string]: i }}>
            {l.at} {l.beat}: {l.line}
          </p>
        ))}
      </div>
      <div className="af-phone">
        <div className="af-screen" ref={screen}>
          <video ref={video} src={REEL.src} poster={REEL.poster} muted playsInline preload="metadata" aria-label="Our reel, edited in Cobble" disablePictureInPicture />
        </div>
      </div>
      <PlayButton video={video} className="af-play" />
      <div className="af-floor dither" ref={floor} aria-hidden="true" />
      <canvas ref={canvas} className="af-canvas" aria-hidden="true" />
    </div>
  );
}
