"use client";

import type { ReactNode } from "react";
import { useCtaAway } from "../_shared/useCtaAway";

export function Bar({ children }: { children: ReactNode }) {
  const on = useCtaAway();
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
