"use client";

import { useEffect, useState, type ReactNode } from "react";

/** The top bar shows its download button once the big one has scrolled away,
 *  and hides it again when the closing one is on screen: one orange thing at a time. */
export function TopBar({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const vis = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => vis.set(e.target, e.isIntersecting));
      setOn(![...vis.values()].some(Boolean));
    });
    document.querySelectorAll("[data-main-cta]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <header className="n1-top" data-cta={on || undefined}>
      <a href="#top" className="n1-word" aria-label="Cobble, back to the top">
        cobble
      </a>
      <div className="n1-top-cta" inert={!on}>{children}</div>
    </header>
  );
}
