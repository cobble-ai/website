"use client";

import { useRef, useState } from "react";
import { useIdle, useReducedMotion } from "../_shared/hooks";

/** A real recording on the canvas. Cobble's Mac app is dark in both modes today,
 *  so it's dark on the light page too. The canvas plays it once when the camera
 *  arrives (data-video, data-at). With reduced motion it waits for a press. */
export function Film({ name, w, h, alt, ready, still }: { name: string; w: number; h: number; alt: string; /** Scrubbed by the scroll, so it has to be there. */ ready?: boolean; /** The picture to show with reduced motion. */ still?: string }) {
  const reduced = useReducedMotion();
  const open = useIdle(); // the first screen comes first
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const press = () => {
    const v = video.current;
    if (v?.paused) v.play().catch(() => {});
    else v?.pause();
  };
  return (
    <>
      <video ref={video} src={`/w3/canvas/${name}.mp4`} poster={open ? `/w3/canvas/${(reduced && still) || name}.jpg` : undefined} width={w} height={h} muted playsInline preload={ready && !reduced ? "metadata" : "none"} aria-label={alt} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      {reduced && (
        <button type="button" className="n4-press" onClick={press}>
          {on ? "Pause" : "Play"}
        </button>
      )}
    </>
  );
}
