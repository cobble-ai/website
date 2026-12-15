"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// Every product video on the home page goes through this. Behaviour only:
// muted, inline, poster, loads when near the viewport, plays only while on
// screen, and under "reduce motion" it stays paused with controls.
export function LabVideo({
  src,
  poster,
  className,
  style,
  eager = false,
  loop = true,
  label,
  playing = true,
  onTime,
}: {
  src: string;
  poster: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  loop?: boolean;
  label?: string;
  playing?: boolean;
  onTime?: (seconds: number, duration: number) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const wanted = useRef(playing);

  useEffect(() => {
    wanted.current = playing;
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      video.controls = true;
      // An eager video may already have started on its own. Stop it and
      // reload, so the poster shows again instead of a frozen first frame.
      if (!video.paused || video.currentTime > 0) {
        video.autoplay = false;
        video.pause();
        video.load();
      }
      return;
    }
    let visible = false;
    const sync = () => {
      if (visible && wanted.current) video.play().catch(() => {});
      else video.pause();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && video.preload === "none") video.preload = "auto";
        sync();
      },
      { threshold: 0.2, rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [playing, src]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !onTime) return;
    const tick = () => onTime(video.currentTime, video.duration || 0);
    video.addEventListener("timeupdate", tick);
    return () => video.removeEventListener("timeupdate", tick);
  }, [onTime]);

  return (
    <video
      ref={ref}
      className={className}
      style={style}
      src={src}
      poster={poster}
      muted
      playsInline
      loop={loop}
      autoPlay={eager}
      preload={eager ? "auto" : "none"}
      aria-label={label}
      disablePictureInPicture
    />
  );
}
