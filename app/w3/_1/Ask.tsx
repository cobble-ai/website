"use client";

import { useEffect, useRef, useState } from "react";
import { useNear, useReducedMotion, useSeenOnce } from "../_shared/hooks";

// The same line of the same reel, before and after Peter asked for a change.
// Filmed on his phone (his demo of 25 Nov). Plays through the three once; any
// of them plays again when it's pressed.
const ASKS = [
  { id: "before", h: "Cobble’s first cut", alt: "Peter's reel in Cobble, small white captions: But this time, I'm going all in" },
  { id: "pop", h: "“Make this line pop.”", alt: "The same line with one big caption word at a time" },
  { id: "red", h: "“Use big, bold red captions.”", alt: "The same line with very big red captions" },
] as const;

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLDivElement>(0.55);
  const reduced = useReducedMotion();
  const near = useNear(root);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (!seen || (reduced && auto)) return;
    const v = vids.current[at];
    if (!v) return;
    vids.current.forEach((o, i) => i !== at && o?.pause());
    v.currentTime = 0;
    v.play().catch(() => {});
    let t = 0;
    const next = () => {
      if (auto && at < ASKS.length - 1) t = window.setTimeout(() => setAt(at + 1), 650);
    };
    v.addEventListener("ended", next);
    return () => {
      clearTimeout(t);
      v.removeEventListener("ended", next);
    };
  }, [seen, reduced, auto, at]);

  const pick = (i: number) => {
    setAuto(false);
    setAt(i);
    const v = vids.current[i];
    if (i === at && v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  };

  return (
    <div className="n1-ask" ref={root}>
      <div className="n1-ask-list" role="group" aria-label="The same line, before and after">
        {ASKS.map((a, i) => (
          <button key={a.id} type="button" aria-pressed={at === i} onClick={() => pick(i)}>
            {a.h}
          </button>
        ))}
      </div>
      <div className="n1-side">
        {ASKS.map((a, i) => (
          <video key={a.id} ref={(el) => void (vids.current[i] = el)} data-on={at === i || undefined} src={`/w3/demo/line-${a.id}.mp4`} poster={near ? `/w3/demo/line-${a.id}.jpg` : undefined} width={1060} height={596} muted playsInline preload={near ? "auto" : "none"} aria-label={a.alt} aria-hidden={at !== i} />
        ))}
      </div>
    </div>
  );
}
