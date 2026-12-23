"use client";

import { useEffect, useRef, useState } from "react";
import { REEL } from "@/content/reel-plan";

// V2 hero product: the phone outline made of dots, with the real reel inside.
// First paint: just the words (the stage is empty and reserved, no shift).
// Then three.js loads (import(), so it never blocks the first screen) and a
// cloud of characters in depth pulls together into the outline. The reel
// fades in inside it. Reduced motion, no WebGL or a weak phone: the finished
// state at once, drawn with CSS dots.
export function HeroPhone() {
  const [state, setState] = useState<"pending" | "playing" | "done">("pending");
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.deviceMemory !== undefined && nav.deviceMemory < 3) || (navigator.hardwareConcurrency ?? 8) < 4;
    const gl = (() => {
      try {
        return !!document.createElement("canvas").getContext("webgl");
      } catch {
        return false;
      }
    })();
    if (reduce || weak || !gl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only state after mount
      setState("done");
      return;
    }
    let stop: (() => void) | undefined;
    let cancelled = false;
    // Safety: if three.js never arrives, show the finished state.
    const fallback = window.setTimeout(() => setState((s) => (s === "pending" ? "done" : s)), 4000);
    const go = async () => {
      const [{ runDots }] = await Promise.all([import("./dots3d"), document.fonts?.ready]);
      if (cancelled || !canvas.current || !screen.current || !stage.current) return;
      window.clearTimeout(fallback);
      const c = canvas.current.getBoundingClientRect();
      const s = stage.current.querySelector(".v2p-outline")!.getBoundingClientRect();
      const css = getComputedStyle(document.documentElement);
      const small = window.innerWidth < 768;
      setState("playing");
      stop = runDots({
        canvas: canvas.current,
        phone: { x: s.left - c.left, y: s.top - c.top, w: s.width, h: s.height, r: small ? 30 : 44 },
        count: small ? 520 : 1300,
        dot: css.getPropertyValue("--dither-dot").trim() || "#F65A24",
        text: css.getPropertyValue("--text").trim() || "#F3EFEA",
        duration: small ? 1300 : 1600,
        onDone: () => setState("done"),
      });
    };
    // After the first screen has painted and the main thread is free.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(() => void go(), { timeout: 900 });
    else window.setTimeout(() => void go(), 300);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      stop?.();
    };
  }, []);

  useEffect(() => {
    if (state !== "done") return;
    const v = video.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, [state]);

  // Desktop: the settled phone tilts a little toward the cursor, only while it moves.
  useEffect(() => {
    if (state !== "done") return;
    const el = stage.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = el.closest("section") ?? el;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        el.style.transform = `perspective(1400px) rotateY(${(dx * 10).toFixed(2)}deg) rotateX(${(-dy * 6).toFixed(2)}deg)`;
      });
    };
    host.addEventListener("pointermove", move as EventListener);
    return () => {
      host.removeEventListener("pointermove", move as EventListener);
      cancelAnimationFrame(raf);
    };
  }, [state]);

  return (
    <div className="v2p" data-state={state}>
      <div className="v2p-stage" ref={stage}>
        <div className="v2p-outline" aria-hidden="true" />
        <div className="v2p-screen" ref={screen}>
          <video
            ref={video}
            src={REEL.src}
            poster={REEL.poster}
            muted
            playsInline
            loop
            preload="metadata"
            aria-label="Our reel, edited in Cobble"
            disablePictureInPicture
          />
        </div>
      </div>
      <canvas ref={canvas} className="v2p-canvas" aria-hidden="true" />
    </div>
  );
}
