"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCtaAway } from "../_shared/useCtaAway";

export function Bar({ children }: { children: ReactNode }) {
  const on = useCtaAway();
  // The strip is solid as soon as the first screen lets go and starts to pass under it.
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const pin = document.querySelector<HTMLElement>(".n3-pin");
    if (!pin) return;
    const f = () => setSolid(pin.getBoundingClientRect().bottom < window.innerHeight - 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className="n3-top" data-solid={solid || undefined}>
      <a href="#top" aria-label="Cobble, back to the start">
        cobble
      </a>
      <div data-on={on || undefined} inert={!on}>
        {children}
      </div>
    </header>
  );
}
