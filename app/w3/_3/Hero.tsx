"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

// The first picture. It arrives as characters. Moving over it (or dragging a
// finger, or scrolling) develops it. When most of it is clean, the rest
// follows and the clip plays once more, clean.
export function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const kick = useRef<() => void>(() => {});
  const live = webgl === true && !reduced;

  useEffect(() => {
    const cv = canvas.current;
    const v = video.current;
    const box = wrap.current;
    if (!live || !cv || !v || !box) return;
    let r: Renderer;
    try {
      r = new Renderer(cv, { gain: 1.35, focusY: 0.1 });
    } catch {
      return;
    }
    r.resize();
    r.source(v);
    let raf = 0;
    let dirty = true;
    let finishing = 0;
    let t0 = 0;
    let done = false;
    let intro = performance.now() + 500; // one small spot develops by itself, once, to show what's under there
    const frame = () => {
      raf = 0;
      if (finishing && !done) {
        const k = Math.min(1, (performance.now() - finishing) / 1100);
        r.raise((x) => k * 2.2 - x * 1.2);
        dirty = true;
        if (k >= 1) done = true;
      }
      if (intro) {
        const k = Math.min(1, Math.max(0, (performance.now() - intro) / 1300));
        const R = (r.w < 600 ? 0.36 : 0.3) * k;
        r.raise((x, y) => 1.5 - (Math.hypot((x - 0.4) * (r.w / r.h), y - 0.27) / Math.max(0.001, R)) * 1.2);
        dirty = true;
        if (k >= 1) intro = 0;
      }
      if (dirty || !v.paused) {
        dirty = false;
        r.draw();
        box.dataset.ready = "";
      }
      if (!v.paused || intro || (finishing && !done)) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const paint = () => {
      dirty = true;
      ask();
    };
    kick.current = paint;
    const finish = () => {
      if (finishing) return;
      finishing = performance.now();
      v.currentTime = 0;
      v.play().catch(() => {});
      paint();
    };
    const move = (x: number, y: number, by: number) => {
      const b = cv.getBoundingClientRect();
      const now = performance.now();
      const dt = Math.min(50, now - t0);
      t0 = now;
      r.brush(x - b.left, y - b.top, Math.max(110, b.width * 0.13), by * (dt / 16));
      if (r.average() > 0.6) finish();
      paint();
    };
    const onMove = (e: PointerEvent) => move(e.clientX, e.clientY, 0.11);
    const onScroll = () => {
      const b = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -b.top / (b.height * 0.55)));
      if (p <= 0) return;
      r.raise((x, y) => p * 1.9 - (1 - y) * 0.9);
      if (p >= 1) finish();
      paint();
    };
    const onSize = () => {
      r.resize();
      paint();
    };
    v.play().catch(() => paint());
    v.addEventListener("playing", ask);
    v.addEventListener("loadeddata", paint);
    v.addEventListener("seeked", paint);
    cv.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onSize);
    paint();
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("playing", ask);
      v.removeEventListener("loadeddata", paint);
      v.removeEventListener("seeked", paint);
      cv.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onSize);
      r.dispose();
    };
  }, [live]);
  useEffect(() => kick.current(), [theme]);

  return (
    <div className="n3-pic" ref={wrap} data-still={webgl === false || reduced || undefined}>
      <video ref={video} src="/w3/dev/globe.mp4" poster="/w3/dev/globe.jpg" muted playsInline preload="auto" width={1080} height={980} aria-label="Peter holds up a globe: a clip from one of his reels" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
