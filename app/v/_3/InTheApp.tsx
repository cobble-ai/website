"use client";

import { useEffect, useRef } from "react";
import { PlayButton } from "../_shared/PlayButton";
import { useReducedMotion } from "../_shared/hooks";

// The receipts, from inside the app: screen recordings of Cobble on iPhone
// (another project; the label says so). Each plays once in view.
const SHOTS = [
  {
    src: "/demos/best-takes.mp4",
    poster: "/home/best-takes.jpg",
    ratio: "720 / 740",
    what: "The plan, in Cobble",
    said: "Each line of the script, with every clip shot for it. Cobble picks the best one.",
    aria: "Screen recording of Cobble: lines of a script, each with the clips shot for it, and the best clip picked",
  },
  {
    src: "/demos/dead-air.mp4",
    poster: "/home/dead-air.jpg",
    ratio: "840 / 560",
    what: "A fix, in words",
    said: "“Cut dead air.” Five silences cut, 4.64 s shorter.",
    aria: "Screen recording of Cobble: typing Cut dead air in the chat, and the silences being cut",
  },
];

function Shot({ s }: { s: (typeof SHOTS)[number] }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && v.paused && !v.ended) v.play().catch(() => {});
        else if (!e.isIntersecting) v.pause();
      },
      { threshold: 0.6 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <li className="ia-shot">
      <div className="ia-screen" style={{ aspectRatio: s.ratio }}>
        <video ref={video} src={s.src} poster={s.poster} muted playsInline preload="metadata" aria-label={s.aria} disablePictureInPicture />
      </div>
      <PlayButton video={video} />
      <dl className="ia-record">
        <dt>{s.what}</dt>
        <dd>{s.said}</dd>
      </dl>
    </li>
  );
}

export function InTheApp() {
  return (
    <ul className="ia">
      {SHOTS.map((s) => (
        <Shot key={s.src} s={s} />
      ))}
    </ul>
  );
}
