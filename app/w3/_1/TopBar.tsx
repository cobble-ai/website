"use client";

import type { ReactNode } from "react";
import { useCtaAway } from "../_shared/useCtaAway";

/** The top bar shows its download button once the big one has scrolled away,
 *  and hides it again when the closing one is on screen: one orange thing at a time. */
export function TopBar({ children }: { children: ReactNode }) {
  const on = useCtaAway();
  return (
    <header className="n1-top" data-cta={on || undefined}>
      <a href="#top" className="n1-word" aria-label="Cobble, back to the top">
        cobble
      </a>
      <div className="n1-top-cta" inert={!on}>
        {children}
      </div>
    </header>
  );
}
