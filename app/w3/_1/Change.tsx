"use client";

import { useEffect, useRef, useState } from "react";
import { useNear, useReducedMotion, useSeenOnce } from "../_shared/hooks";

// One real line, two real asks, each result filmed in the app (25 Nov 2026).
const ASKS = [
  { id: "pop", ask: "Make this line pop", got: "The line gets big, bold captions", poster: "/w3/dev/pop.jpg", src: "/w3/demo/line-pop.mp4" },
  {
    id: "red",
    ask: "Make this video fast and punchy, use big, bold red captions, zoom in on every single line",
    got: "Big red captions and a zoom",
    poster: "/w3/dev/red.jpg",
    src: "/w3/demo/line-red.mp4",
  },
] as const;
/** Where a change stops: Peter's face, mid-word, the same in both. */
const REST = 0.22;

export function Change() {
  const [ref, seen] = useSeenOnce<HTMLDivElement>(0.55);
  const near = useNear(ref);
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

  // On first sight each ask plays its result. Once.
  useEffect(() => {
    if (!seen || reduced) return;
    vids.current[0]?.play().catch(() => {});
    const t = setTimeout(() => !touched.current && show(1), 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduced]);

  return (
    <div className="n1-change" ref={ref}>
      <div className="n1-asks" role="group" aria-label="Pick what to ask for">
        {ASKS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={pick === i}
            onClick={() => {
              touched.current = true;
              show(i);
            }}
          >
            “{v.ask}”
          </button>
        ))}
      </div>
      <div className="n1-change-side">
        <div className="n1-change-pic">
          {ASKS.map((v, i) => (
            <video
              key={v.id}
              ref={(el) => void (vids.current[i] = el)}
              data-on={pick === i || undefined}
              src={v.src}
              poster={near ? v.poster : undefined}
              width={1060}
              height={596}
              onEnded={(e) => (e.currentTarget.currentTime = REST)}
              muted
              playsInline
              preload={seen ? "auto" : "none"}
              aria-hidden={pick !== i}
              aria-label={`Peter says “But this time I’m going all in”. ${v.got}.`}
            />
          ))}
        </div>
        <p className="n1-note">Two things Peter asked for on one line of his reel, and what Cobble did. Filmed off his phone’s screen.</p>
      </div>
    </div>
  );
}
