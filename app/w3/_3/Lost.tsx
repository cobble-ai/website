"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useTheme, useWebGL } from "../_shared/hooks";
import { Renderer } from "./renderer";

// The lost page: the renderer run backwards, once. The picture falls apart into
// characters and stays there. Moving over it brings it back.
export function Lost() {
  const cv = useRef<HTMLCanvasElement>(null);
  const im = useRef<HTMLImageElement>(null);
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const theme = useTheme();
  useEffect(() => {
    const c = cv.current;
    const m = im.current;
    if (!c || !m || !webgl) return;
    const r = new Renderer(c, { macro: 18, focusY: 0.2 });
    r.resize();
    r.source(m);
    let raf = 0;
    const t0 = performance.now() + 500;
    let falling = true;
    const tick = () => {
      raf = 0;
      if (falling) {
        const k = reduced ? 1 : Math.min(1, Math.max(0, (performance.now() - t0) / 1800));
        r.set((x, y) => 1.5 - k * 2.1 + (1 - y) * 0.6 * (1 - k) + Math.sin(x * 9) * 0.1 * (1 - k));
        if (k >= 1) falling = false;
      }
      r.draw();
      if (falling) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (falling || reduced) return;
      const b = c.getBoundingClientRect();
      r.brush(e.clientX - b.left, e.clientY - b.top, 150, 0.14);
      ask();
    };
    const size = () => {
      r.resize();
      ask();
    };
    m.addEventListener("load", ask);
    window.addEventListener("pointermove", move);
    window.addEventListener("resize", size);
    ask();
    return () => {
      cancelAnimationFrame(raf);
      m.removeEventListener("load", ask);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", size);
      r.dispose();
    };
  }, [webgl, reduced, theme]);
  return (
    <div className="n3-pic" data-still={webgl === false || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={im} src="/w3/dev/glass.jpg" alt="Peter looking through a magnifying glass" width={1080} height={850} />
      <canvas ref={cv} key={theme} aria-hidden="true" />
    </div>
  );
}
