"use client";

import { useEffect, useState } from "react";
import { CTA_LABEL, LINKS } from "./constants";
import { usePlatform } from "./DownloadCta";
import type { Platform } from "./platform";

// Phones only: a slim download bar that appears at the bottom after the hero
// has scrolled out of view, and hides again near the page's closing button so
// two buttons never sit on top of each other.
// Class names: .sdb (data-show="true|false")  .sdb-name  .sdb-btn
export function StickyDownloadBar({
  heroId,
  initialPlatform,
  className,
}: {
  heroId: string;
  initialPlatform: Platform;
  className?: string;
}) {
  const platform = usePlatform(initialPlatform);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting), { threshold: 0 });
    io.observe(hero);
    return () => io.disconnect();
  }, [heroId]);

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
