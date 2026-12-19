"use client";

import { useEffect, useState } from "react";
import { CTA_LABEL, LINKS } from "./constants";
import { usePlatform } from "./DownloadCta";
import type { Platform } from "./platform";

// Phones only: a slim download bar that appears at the bottom after the hero
// has scrolled out of view, and hides again while the page's closing button
// (closeId) is on screen, so two orange buttons never show at once.
// Class names: .sdb (data-show="true|false")  .sdb-name  .sdb-btn
export function StickyDownloadBar({
  heroId,
  closeId,
  initialPlatform,
  className,
}: {
  heroId: string;
  closeId?: string;
  initialPlatform: Platform;
  className?: string;
}) {
  const platform = usePlatform(initialPlatform);
  const [heroGone, setHeroGone] = useState(false);
  const [closeShown, setCloseShown] = useState(false);
  const show = heroGone && !closeShown;

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setHeroGone(!entry.isIntersecting), { threshold: 0 });
    io.observe(hero);
    const close = closeId ? document.getElementById(closeId) : null;
    const io2 = close
      ? new IntersectionObserver(([entry]) => setCloseShown(entry.isIntersecting), { threshold: 0 })
      : null;
    if (close && io2) io2.observe(close);
    return () => {
      io.disconnect();
      io2?.disconnect();
    };
  }, [heroId, closeId]);

  if (platform !== "ios") return null;

  return (
    <div className={`sdb${className ? ` ${className}` : ""}`} data-show={show} aria-hidden={!show}>
      <span className="sdb-name">cobble</span>
      <a className="sdb-btn" href={LINKS.appStore} tabIndex={show ? 0 : -1}>
        {CTA_LABEL}
      </a>
    </div>
  );
}
