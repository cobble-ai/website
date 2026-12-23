"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

export { useReducedMotion } from "../v/_shared/hooks";

function readTheme(): "light" | "dark" {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
function subTheme(cb: () => void) {
  const m = window.matchMedia("(prefers-color-scheme: light)");
  const o = new MutationObserver(cb);
  m.addEventListener("change", cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    m.removeEventListener("change", cb);
    o.disconnect();
  };
}
/** The colour mode on screen now, for canvases (CSS uses the tokens). */
export function useTheme(): "light" | "dark" {
  return useSyncExternalStore(subTheme, readTheme, () => "dark" as const);
}

/** How far the visitor has scrolled through a tall element: 0 when its top
 *  reaches the top of the screen, 1 when its bottom reaches the bottom.
 *  Calls back at most once a frame, and only when the number changed. */
export function useScrub(ref: RefObject<HTMLElement | null>, cb: (p: number) => void) {
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / span));
      if (p !== last) {
        last = p;
        cb(p);
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [ref, cb]);
}

/** True once the page has loaded and the browser is idle (for heavy scenes). */
export function useIdle(): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const go = () => setIdle(true);
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const start = () => (w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 1200 }) : window.setTimeout(go, 300));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);
  return idle;
}
