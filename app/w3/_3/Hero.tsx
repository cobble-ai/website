"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

// The first picture. It arrives as characters. Then it develops from the top down, as far
// as his chin. The rest is the visitor's: moving over it or scrolling finishes it. When most
// of it is clean, the rest follows and the clip plays once more.
/** His head in the clip, as shares of its width and height. */
const FACE = { x: 0.42, y: 0.5, w: 0.24, h: 0.33 };

/** How far down the clip it is clean before anyone touches the page: just past his chin. */
const CHIN = 0.72;

/** The picture is pinned while it develops, so it's seen whole and clean before the
 *  page moves on. The words beside it come in as children. */
export function Hero({ children }: { children?: ReactNode }) {
  const pin = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const strip = useRef<HTMLDivElement>(null);
  const kick = useRef<() => void>(() => {});
  const live = webgl === true && !reduced;

  useEffect(() => {
    const cv = canvas.current;
    const v = video.current;
    const box = wrap.current;
    if (!live || !cv || !v || !box) return;
    let r: Renderer;
    try {
      r = new Renderer(cv, { gain: 1.7, focusY: -0.9 });
    } catch {
      return;
    }
    // A wide, low picture is cropped around the face.
    const fit = () => {
      r.resize();
      r.opt.focusY = r.w > r.h * 1.2 ? -0.15 : -0.9;
    };
    fit();
    r.source(v);
    const rest = () => (Math.min(0.84, r.down(CHIN)) + 0.18) / 1.18;
    let raf = 0;
    let dirty = true;
    let finishing = 0;
    let t0 = 0;
    let done = false;
    let intro = performance.now() + 700; // the person develops by themselves, once
    v.pause();
    const frame = () => {
      raf = 0;
      if (finishing && !done) {
        const k = Math.min(1, (performance.now() - finishing) / 1100);
        r.raise((x) => k * 2.2 - x * 1.2);
        dirty = true;
        if (k >= 1) {
          done = true;
          if (pin.current) pin.current.dataset.done = "";
        }
      }
      if (intro) {
        const k = Math.min(1, Math.max(0, (performance.now() - intro) / 1500));
        if (k > 0.1 && v.paused && !v.ended) v.play().catch(() => {});
        r.me = Math.max(r.me, k * rest());
        dirty = true;
        if (k >= 1) intro = 0;
      }
      if (dirty || !v.paused) {
        dirty = false;
        r.draw();
        strip.current?.style.setProperty("--at", String(v.duration ? Math.min(1, v.currentTime / v.duration) : 0));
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
      r.brush(x - b.left, y - b.top, Math.max(150, b.width * 0.24), by * (dt / 16));
      if (r.average() > 0.6) finish();
      paint();
    };
    const onMove = (e: PointerEvent) => move(e.clientX, e.clientY, 0.2);
    const onScroll = () => {
      const el = pin.current ?? box;
      const b = el.getBoundingClientRect();
      const room = pin.current ? Math.max(1, (b.height - window.innerHeight) * 0.72) : b.height * 0.55;
      const p = Math.min(1, Math.max(0, -b.top / room));
      if (p <= 0) return;
      // From the face outwards.
      r.raisePic((x, y) => p * 2.9 - Math.hypot((x - FACE.x) / FACE.w, (y - FACE.y) / FACE.h) * (1.3 - p * 0.55));
      r.me = Math.max(r.me, rest() + Math.min(1, p * 1.6) * (1 - rest()));
      if (p >= 1) finish();
      paint();
    };
    const onSize = () => {
      fit();
      paint();
    };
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

  const still = webgl === false || reduced || undefined;
  const pic = (
    <div className="n3-pic" ref={wrap} data-still={still}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/w3/dev/chair.jpg" width={1000} height={1112} alt="Peter looks up at the camera from his desk chair: a clip from one of his reels" />
      <video ref={video} src="/w3/dev/chair.mp4" muted playsInline preload={still ? "none" : "auto"} width={1000} height={1112} aria-hidden="true" tabIndex={-1} />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
  if (!children) return pic;
  return (
    <div className="n3-pin" ref={pin} data-still={still}>
      <div className="n3-hero">
        {pic}
        {children}
        <div className="n3-strip" ref={strip} aria-hidden="true">
          <i />
          <b />
        </div>
      </div>
    </div>
  );
}
