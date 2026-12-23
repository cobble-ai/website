"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCtaAway } from "../_shared/useCtaAway";

export function Bar({ children }: { children: ReactNode }) {
  const on = useCtaAway();
  // Solid from the first scroll to the last screen, so nothing shows through under the name.
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > window.innerHeight * 0.5);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className="n2-bar" data-solid={solid || undefined}>
      <a href="#top" aria-label="Cobble, back to the start">
        cobble
      </a>
      <div data-on={on || undefined} inert={!on}>
        {children}
      </div>
    </header>
  );
}
