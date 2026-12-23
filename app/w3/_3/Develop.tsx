"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { useIdle, useReducedMotion, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

/** Cobble's own screens (`dark`) aren't footage and are full of words, so they come in
 *  clean: nothing to read is ever made of characters.
 *  A picture or a clip that develops as it scrolls up the screen, then stays
 *  clean. A clip is held on its first frame until it's clean, then plays once.
 *  `order` says which side comes out first. Nothing covers it afterwards. */
export function Develop({
  src,
  light,
  poster,
  alt,
  width,
  height,
  order = "right",
  from = 0.95,
  to = 0.3,
  dark,
  pin,
  replay,
  className,
}: {
  src: string;
  /** Picture for light mode, if there is one. */
  light?: string;
  /** Set for a clip. */
  poster?: string;
  alt: string;
  width: number;
  height: number;
  order?: "right" | "down";
  /** Where the top edge is (share of the screen height) when it starts and when it's done. */
  from?: number;
  to?: number;
  /** One of the app's own screens: dark in both modes, and clean from the start. */
  dark?: boolean;
  /** Develops over the scroll of the pinned block around it ([data-pin]) instead. */
  pin?: boolean;
  /** Offers to play a clip again once it has ended. */
  replay?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const media = useRef<HTMLVideoElement & HTMLImageElement>(null);
  const [clean, setClean] = useState(false);
  const [ended, setEnded] = useState(false);
  const open = useIdle(); // the first screen comes first
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const still = webgl === false || reduced;
  const file = theme === "light" && light ? light : src;

  useEffect(() => {
    const el = box.current;
    const c = cv.current;
    const m = media.current;
    if (dark && !reduced && !clean && el && m) {
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          setClean(true);
          if (poster) m.play().catch(() => {});
        },
        { threshold: 0.45 },
      );
      io.observe(el);
      return () => io.disconnect();
    }
    if (!webgl || reduced || clean || !el || !c || !m) return;
    let r: Renderer | null = null;
    let raf = 0;
    let still0: HTMLImageElement | null = null;
    const front = 0.4;
    const paint = () => {
      raf = 0;
      if (!r) return;
      const h = window.innerHeight;
      const held = pin ? el.closest("[data-pin]")?.getBoundingClientRect() : null;
      const p = Math.min(1, Math.max(0, held ? (0.45 * h - held.top) / (0.45 * h + (held.height - h) * 0.6) : (from * h - el.getBoundingClientRect().top) / ((from - to) * h)));
      r.raise((x, y) => (p * (1 + front) - (order === "right" ? x : y)) / front);
      r.draw();
      el.dataset.ready = "";
      if (p >= 1 && (still0 ?? m).complete) {
        setClean(true);
        if (poster) m.play().catch(() => {});
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const size = () => {
      r?.resize();
      ask();
    };
    // The renderer starts only when it's about to be seen.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || r) return;
        try {
          r = new Renderer(c, { macro: el.clientWidth < 600 ? 12 : 18 });
        } catch {
          setClean(true);
          return;
        }
        r.resize();
        // A clip develops from its poster, which is its first frame.
        if (poster) {
          still0 = new Image();
          still0.onload = ask;
          still0.src = poster;
          r.source(still0);
        } else r.source(m);
        ask();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    m.addEventListener("load", ask);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      m.removeEventListener("load", ask);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", size);
      r?.dispose();
    };
  }, [webgl, reduced, clean, order, from, to, poster, theme, dark, pin]);

  return (
    <div ref={box} className={`n3-dev${className ? ` ${className}` : ""}`} data-clean={clean || still || dark || undefined} data-dark={dark || undefined} style={{ aspectRatio: `${width} / ${height}` }}>
      {poster && still ? (
        <img src={poster.replace(".jpg", "-end.jpg")} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      ) : poster ? (
        <video ref={media} src={src} poster={open ? poster : undefined} width={width} height={height} muted playsInline preload="none" aria-label={alt} onEnded={() => setEnded(true)} />
      ) : (
        <img ref={media} src={file} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      )}
      {replay && clean && !still ? (
        <button
          type="button"
          className="n3-again"
          data-on={ended || undefined}
          tabIndex={ended ? 0 : -1}
          aria-hidden={!ended}
          onClick={() => {
            const v = media.current;
            if (!v) return;
            v.currentTime = 0;
            v.play().catch(() => {});
            setEnded(false);
          }}
        >
          {replay}
        </button>
      ) : null}
      {clean || still || dark ? null : <canvas ref={cv} key={theme} aria-hidden="true" />}
    </div>
  );
}
