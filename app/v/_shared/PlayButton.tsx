"use client";

import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "./hooks";

// Reduced motion: footage never plays by itself, and nothing sits on top of it
// (no native controls over the frame). This button, outside the frame, plays it.
export function PlayButton({ video, className }: { video: RefObject<HTMLVideoElement | null>; className?: string }) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    return () => {
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
    };
  }, [video, reduced]);
  if (!reduced) return null;
  return (
    <button
      type="button"
      className={`v-play${className ? ` ${className}` : ""}`}
      onClick={() => {
        const v = video.current;
        if (!v) return;
        if (v.paused) v.play().catch(() => {});
        else v.pause();
      }}
    >
      {playing ? "Pause the reel" : "Play the reel"}
    </button>
  );
}
