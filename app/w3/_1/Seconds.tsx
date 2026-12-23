"use client";

import { useEffect, useState, type ReactNode } from "react";
import { APP_FACTS } from "@/content/w3";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";

const CUT = APP_FACTS.before - APP_FACTS.after;

// One mark a second. The seconds Cobble cut come apart into dots, one by one,
// and the clock runs down with them. Once.
export function Seconds({ children }: { children: ReactNode }) {
  const [ref, seen] = useSeenOnce<HTMLDivElement>(0.6);
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  const cut = reduced ? CUT : n;
  useEffect(() => {
    if (!seen || reduced || n >= CUT) return;
    const t = setTimeout(() => setN(n + 1), n ? 190 : 500);
    return () => clearTimeout(t);
  }, [seen, reduced, n]);
  return (
    <div className="n1-clock" ref={ref}>
      <div className="n1-clock-top">
        <span aria-hidden="true">0:{APP_FACTS.before - cut}</span>
        {children}
      </div>
      <div className="n1-secs" aria-hidden="true">
        {Array.from({ length: APP_FACTS.before }, (_, i) => (
          <i key={i} data-cut={i >= APP_FACTS.before - cut || undefined} />
        ))}
      </div>
    </div>
  );
}
