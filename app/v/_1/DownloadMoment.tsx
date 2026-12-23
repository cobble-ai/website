"use client";

import { useEffect, useState } from "react";
import { Mascot } from "../_shared/Mascot";

// The download moment: pressing any download button shows the mascot's wow
// burst at the button for up to 300 ms. It never holds the link back: the
// click goes through untouched, the burst is drawn alongside it.
export function DownloadMoment() {
  const [at, setAt] = useState<{ x: number; y: number; k: number } | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as Element | null)?.closest?.(".vdl-btn");
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      setAt({ x: r.right - 28, y: r.top, k: Date.now() });
      window.clearTimeout(t);
      t = window.setTimeout(() => setAt(null), 300);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(t);
    };
  }, []);
  if (!at) return null;
  return (
    <div key={at.k} className="dm" style={{ left: at.x, top: at.y }} aria-hidden="true">
      <Mascot mood="wow" size={56} />
    </div>
  );
}
