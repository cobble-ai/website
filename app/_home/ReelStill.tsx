"use client";

import { useEffect } from "react";

// Under "reduce motion" the shared LabVideo pauses the hero reel at its first
// frame, which is an empty wooden table. This moves the paused reel to a frame
// that shows the product (both screens, a caption on them). Nothing happens
// when motion is allowed; the visitor can still press play.
export function ReelStill({ selector, at }: { selector: string; at: number }) {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = document.querySelector<HTMLVideoElement>(selector);
    if (!video) return;
    const seek = () => {
      if (video.paused && video.currentTime < at) video.currentTime = at;
    };
    if (video.readyState >= 1) seek();
    else video.addEventListener("loadedmetadata", seek, { once: true });
    return () => video.removeEventListener("loadedmetadata", seek);
  }, [selector, at]);
  return null;
}
