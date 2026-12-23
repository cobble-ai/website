"use client";

import { useEffect, useRef, useState } from "react";
import { PLAN, REEL, tc } from "@/content/reel-plan";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";

// The six clips, joined: the real reel. It plays once when it scrolls into
// view (never under reduced motion). While it plays, the plan line it is on
// is ticked, so the check reads left to right with the cut (P6).
export function TheCut() {
  const reduced = useReducedMotion();
  const [ref, seen] = useSeenOnce<HTMLDivElement>(0.5);
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || !seen) return;
    v.preload = "auto";
    if (reduced) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [seen, reduced]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const time = () => setT(v.currentTime);
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    const end = () => {
      setPlaying(false);
      setT(REEL.duration);
    };
    v.addEventListener("timeupdate", time);
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    v.addEventListener("ended", end);
    return () => {
      v.removeEventListener("timeupdate", time);
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
      v.removeEventListener("ended", end);
    };
  }, []);

  // Reduced motion: the end state, every line matched.
  const at = reduced && !playing && t < 0 ? REEL.duration : t;
  const done = PLAN.filter((l) => at >= l.end - 0.05).length;
  const now = PLAN.find((l) => at >= l.start && at < l.end - 0.05);

  return (
    <div ref={ref} className="v4-cut">
      <div className="v4-cut-frame">
        <video
          ref={video}
          src={REEL.src}
          poster={REEL.poster}
          muted
          playsInline
          preload="metadata"
          width={REEL.width}
          height={REEL.height}
          aria-label="Our reel, edited in Cobble"
        />
      </div>
      <div className="v4-cut-side">
        <ol className="v4-check">
          {PLAN.map((l) => {
            const state = at >= l.end - 0.05 ? "done" : at >= l.start ? "now" : "todo";
            return (
              <li key={l.n} data-state={state}>
                <span className="v4-check-mark" aria-hidden="true" />
                <span className="v4-check-at">{tc(l.start)}</span>
                <span className="v4-check-line">
                  {l.beat}. {l.line}
                  <span className="v-sr">{state === "done" ? ", in the cut" : ""}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="v4-check-sum" data-on={at > 0}>
          {done === 6 ? (
            <>All six lines are in the cut.</>
          ) : (
            <>
              Playing line <span className="v4-num">{now ? now.n : done + 1} of 6</span>
            </>
          )}
        </p>
        <button
          type="button"
          className="v4-play"
          onClick={() => {
            const v = video.current;
            if (!v) return;
            if (playing) return v.pause();
            if (v.ended) v.currentTime = 0;
            v.play().catch(() => {});
          }}
        >
          {playing ? "Pause the cut" : t >= REEL.duration ? "Play the cut again" : "Play the cut"}
        </button>
      </div>
    </div>
  );
}
