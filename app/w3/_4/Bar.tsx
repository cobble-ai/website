"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCtaAway } from "../_shared/useCtaAway";

export function Bar({ children }: { children: ReactNode }) {
  // On the canvas the big button shrinks away long before it leaves the screen.
  const [far, setFar] = useState(false);
  const away = useCtaAway();
  const on = away || far;
  useEffect(() => {
    const f = (e: Event) => setFar((e as CustomEvent<boolean>).detail);
    window.addEventListener("n4-far", f);
    return () => window.removeEventListener("n4-far", f);
  }, []);
  return (
    <header className="n4-bar">
      <a href="#top" aria-label="Cobble, back to the start">
        cobble
      </a>
      <div data-on={on || undefined} inert={!on}>
        {children}
      </div>
    </header>
  );
}
