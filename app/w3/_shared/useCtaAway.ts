"use client";

import { useEffect, useState } from "react";

/** True while no big download button ([data-main-cta]) is on screen, so a small
 *  one can take over: always one within reach, never two at once. */
export function useCtaAway(): boolean {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const vis = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => vis.set(e.target, e.intersectionRatio > 0.25));
      setAway(![...vis.values()].some(Boolean));
    }, { rootMargin: "-68px 0px 0px", threshold: [0, 0.25] }); // under the bar counts as gone
    document.querySelectorAll("[data-main-cta]").forEach((el) => io.observe(el.querySelector(".vdl-btn") ?? el)) /* the button itself, not the code under it */;
    return () => io.disconnect();
  }, []);
  return away;
}
