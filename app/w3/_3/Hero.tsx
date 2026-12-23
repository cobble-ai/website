"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

// The first picture: six clips of one of Peter's reels. Each arrives as characters and
// develops from the top down while it plays; the strip beside it fills up clip by clip.
// It runs once. Moving over the picture develops it sooner, and scrolling moves on to the
// next clip. A clip that is clean is never covered again.
const CLIPS = 6;
const SEG = 1.3; // seconds of each, in six.mp4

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
      r = new Renderer(cv, { gain: 1.7, macro: cv.clientWidth < 600 ? 11 : 15 });
    } catch {
      return;
    }
    // A wide, low picture is cropped around the faces.
    const fit = () => {
      r.resize();
      r.opt.focusY = r.w > r.h * 1.2 ? 0.1 : 0;
    };
    fit();
    r.source(v);
    let raf = 0;
    let dirty = true;
    let t0 = 0;
    let at = 0; // the clip on screen
    let born = 0; // when it arrived; 0 until the first one starts
    const starts = performance.now() + 700;
    v.pause();
    // Which frame is really showing: a clip only turns into characters once its own first
    // frame is there, never the last frame of the one before it.
    let shown = -1;
    let vf = 0;
    const exact: boolean = typeof (v as Partial<HTMLVideoElement>).requestVideoFrameCallback === "function";
    const onFrame = (_: number, m: { mediaTime: number }) => {
      shown = m.mediaTime;
      ask();
      vf = v.requestVideoFrameCallback(onFrame);
    };
    const frame = () => {
      raf = 0;
      const now = performance.now();
      if (!born && now > starts && v.readyState > 1) {
        born = now;
        r.level();
        v.play().catch(() => {});
      }
      const i = exact ? Math.max(at, Math.min(CLIPS - 1, Math.floor((shown + 0.008) / SEG))) : v.seeking ? at : Math.min(CLIPS - 1, Math.floor((v.currentTime + 0.03) / SEG));
      if (i > at) {
        at = i;
        born = now;
        r.dev.fill(0);
        r.level();
        r.me = 0;
      }
      if (born) r.me = Math.max(r.me, Math.min(1, (now - born) / (at ? 720 : 1000)));
      // The clip is changing over: hold the last clean picture until the new one is there.
      const hold = exact && i === at && at < CLIPS - 1 && v.currentTime > (at + 1) * SEG - 0.03;
      if (!hold && (dirty || !v.paused || r.me < 1)) {
        dirty = false;
        r.draw();
        strip.current?.style.setProperty("--at", String(v.duration ? Math.min(1, v.currentTime / v.duration) : 0));
        box.dataset.ready = "";
      }
      if (v.ended && r.me >= 1 && pin.current) pin.current.dataset.done = "";
      if (!v.paused || !born || r.me < 1) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const paint = () => {
      dirty = true;
      ask();
    };
    const first = () => {
      r.level();
      paint();
    };
    kick.current = paint;
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const now = performance.now();
      const dt = Math.min(50, now - t0);
      t0 = now;
      r.brush(e.clientX - b.left, e.clientY - b.top, Math.max(150, b.width * 0.24), 0.24 * (dt / 16));
      paint();
    };
    const onScroll = () => {
      const el = pin.current;
      if (!el || !v.duration) return;
      const b = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -b.top / Math.max(1, (b.height - window.innerHeight) * 0.86)));
      const next = Math.min(CLIPS - 1, Math.floor(p * CLIPS));
      if (next <= at || v.seeking) return;
      if (!born) born = performance.now();
      v.currentTime = next * SEG + 0.01;
      v.play().catch(() => {});
      paint();
    };
    const onSize = () => {
      fit();
      paint();
    };
    if (exact) vf = v.requestVideoFrameCallback(onFrame);
    v.addEventListener("playing", ask);
    v.addEventListener("ended", paint);
    v.addEventListener("loadeddata", first);
    v.addEventListener("seeked", paint);
    cv.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onSize);
    if (v.readyState > 1) r.level();
    paint();
    return () => {
      cancelAnimationFrame(raf);
      if (exact) v.cancelVideoFrameCallback(vf);
      v.removeEventListener("playing", ask);
      v.removeEventListener("ended", paint);
      v.removeEventListener("loadeddata", first);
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
      <img src="/w3/dev/chair.jpg" width={1000} height={1112} alt="Peter looks up at the camera from his desk chair: the first of six clips from one of his reels" />
      {/* Without motion the picture stays half developed: that is the idea. */}
      {["dark", "light"].map((m) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={m} className={`n3-half n3-half-${m}`} src={`/w3/dev/still-${m}.webp`} width={1021} height={1350} alt="Peter holds up a globe. The lower part of the picture is still characters" loading="lazy" />
      ))}
      <video ref={video} src="/w3/dev/six.mp4" muted playsInline preload={still ? "none" : "auto"} width={900} height={1000} aria-hidden="true" tabIndex={-1} />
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
