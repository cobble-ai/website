"use client";

import { useReducedMotion } from "../_shared/hooks";

/** A real recording on the canvas. Cobble's Mac app is dark in both modes today,
 *  so it's dark on the light page too. The canvas plays it once when the camera
 *  arrives (data-video, data-at). With reduced motion it waits for a press. */
export function Film({ name, w, h, alt, ready }: { name: string; w: number; h: number; alt: string; /** Scrubbed by the scroll, so it has to be there. */ ready?: boolean }) {
  const reduced = useReducedMotion();
  return <video src={`/w3/canvas/${name}.mp4`} poster={`/w3/canvas/${name}.jpg`} width={w} height={h} muted playsInline preload={ready ? "metadata" : "none"} controls={reduced} aria-label={alt} />;
}
