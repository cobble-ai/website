"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";

// One real line, three real versions, each filmed in the app (25 Nov 2026).
const VERSIONS = [
  { id: "before", ask: null, label: "First cut", poster: "/w3/demo/line-before.jpg", src: "/w3/demo/line-before.mp4", w: 1060 },
  { id: "pop", ask: "Make this line pop", label: "Make this line pop", poster: "/w3/dev/pop.jpg", src: "/w3/demo/line-pop.mp4", w: 1060 },
  {
    id: "red",
    ask: "Make this video fast and punchy, use big, bold red captions, zoom in on every single line",
    label: "Fast and punchy, big bold red captions, zoom in on every line",
    poster: "/w3/dev/red.jpg",
    src: "/w3/demo/line-red.mp4",
    w: 1060,
  },
] as const;
/** Where a change stops: Peter's face, mid-word, the same in both. */
const REST = 0.22;

export function Change() {
  const [ref, seen] = useSeenOnce<HTMLDivElement>(0.55);
  const reduced = useReducedMotion();
  const [pick, setPick] = useState(0);
  const touched = useRef(false);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);

  const show = (i: number) => {
    setPick(i);
    vids.current.forEach((v, k) => {
      if (!v) return;
      if (k !== i) v.pause();
      else if (!reduced) {
        v.currentTime = 0;
        v.play().catch(() => {});
      }
    });
  };

  // On first sight: the first cut plays, then each change. Once.
  useEffect(() => {
    if (!seen || reduced) return;
    const v = vids.current[0];
    v?.play().catch(() => {});
    const ts = [1, 2].map((i) => setTimeout(() => !touched.current && show(i), i * 1900));
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduced]);

  return (
    <div className="n1-change" ref={ref}>
      <div className="n1-asks" role="group" aria-label="Pick what to ask for">
        {VERSIONS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={pick === i}
            onClick={() => {
              touched.current = true;
              show(i);
            }}
          >
            {v.ask ? `“${v.ask}”` : v.label}
          </button>
        ))}
        <p className="n1-note">Real asks and real results, from the same edit. Tap one.</p>
      </div>
      <div className="n1-change-pic">
        {VERSIONS.map((v, i) => (
          <video
            key={v.id}
            ref={(el) => void (vids.current[i] = el)}
            data-on={pick === i || undefined}
            src={v.src}
            poster={v.poster}
            width={1060}
            height={596}
            onEnded={(e) => i > 0 && (e.currentTarget.currentTime = REST)}
            muted
            playsInline
            preload={seen ? "auto" : "none"}
            aria-hidden={pick !== i}
            aria-label={`Peter says “But this time I’m going all in”. ${v.label}.`}
          />
        ))}
      </div>
    </div>
  );
}
