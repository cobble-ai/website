"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const rmQuery = "(prefers-reduced-motion: reduce)";
function subscribeRM(cb: () => void) {
  const m = window.matchMedia(rmQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
/** True when the visitor asked for reduced motion. Server render assumes false. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeRM, () => window.matchMedia(rmQuery).matches, () => false);
}

/** Becomes true once the element has been on screen (then stays true). */
export function useSeenOnce<T extends Element>(threshold = 0.35, rootMargin = "0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold, rootMargin]);
  return [ref, seen] as const;
}

/** True while the element is on screen. */
export function useOnScreen<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}
