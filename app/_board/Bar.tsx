"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCtaAway } from "./useCtaAway";

/** The wordmark, and the small button while no big one is on screen. */
export function Bar({ children }: { children: ReactNode }) {
  const [far, setFar] = useState(false);
  const [end, setEnd] = useState(false);
  const away = useCtaAway();
  const on = (far || away) && !end;
  useEffect(() => {
    const f = (e: Event) => setFar((e as CustomEvent<boolean>).detail);
    window.addEventListener("cb-far", f);
    const el = document.getElementById("end-dl");
    const io = new IntersectionObserver(([e]) => setEnd(e.isIntersecting), { rootMargin: "-68px 0px 0px" });
    if (el) io.observe(el);
    return () => {
      window.removeEventListener("cb-far", f);
      io.disconnect();
    };
  }, []);
  return (
    <header className="cb-bar">
      <a href="#top" aria-label="Cobble, back to the start">
        cobble
      </a>
      <div data-on={on || undefined} inert={!on}>
        {children}
      </div>
    </header>
  );
}
