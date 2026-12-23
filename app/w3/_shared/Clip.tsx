"use client";

import { useEffect, useRef } from "react";
import { useNear, useReducedMotion } from "./hooks";

/** A silent clip that plays once while it's on screen. It never loops and
 *  never plays by itself with reduced motion (the poster stays). */
export function Clip({
  src,
  poster,
  label,
  className,
  threshold = 0.5,
  play = true,
  width,
  height,
  onEnd,
}: {
  src: string;
  poster: string;
  label: string;
  className?: string;
  threshold?: number;
  play?: boolean;
  width: number;
  height: number;
  onEnd?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const near = useNear(ref);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduced || !play) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.ended) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, play, threshold]);
  return (
    <video ref={ref} className={className} src={src} poster={near ? poster : undefined} width={width} height={height} muted playsInline preload="none" aria-label={label} onEnded={onEnd} />
  );
}
