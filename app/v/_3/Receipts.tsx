"use client";

import { useEffect, useRef, useState } from "react";
import { CUTS, PLAN, REEL, secs } from "@/content/reel-plan";
import { PlayButton } from "../_shared/PlayButton";

// V3 centerpiece. The reel plays big beside its plan, set in display type.
// The video drives the page: the plan line it is on is lit, the others are
// muted, and a running record under the plan counts what is real and
// measurable from the files: lines matched, the cut so far, cuts so far.
// Tap a line to jump the reel to it.
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Receipts() {
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(r);
    let raf = 0;
    const tick = () => {
      setT(v.currentTime);
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    v.addEventListener("play", onPlay);
    v.addEventListener("seeked", tick);
    v.addEventListener("timeupdate", tick);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !r) {
          if (v.preload === "none") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("seeked", tick);
      v.removeEventListener("timeupdate", tick);
    };
  }, []);

  const idx = Math.max(0, PLAN.findIndex((l) => t >= l.start && t < l.end));
  const cur = PLAN[idx];
  const cutsSoFar = CUTS.filter((c) => c <= t).length;
  const jump = (i: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = PLAN[i].start + 0.01;
    setT(PLAN[i].start);
    if (!reduced) v.play().catch(() => {});
  };

  return (
    <div className="rc">
      <div className="rc-reel">
        <div className="rc-phone">
          <div className="rc-screen">
            <video
              ref={video}
              src={REEL.src}
              poster={REEL.poster}
              muted
              playsInline
              loop
              preload="none"
              aria-label="Our reel, edited in Cobble"
              disablePictureInPicture
            />
          </div>
        </div>
        <PlayButton video={video} />
        <div className="rc-bar" aria-hidden="true">
          {PLAN.map((l) => (
            <span key={l.n} style={{ flexGrow: l.end - l.start }} data-on={l.n === cur.n} data-past={l.end <= t} data-in={l.start <= t + 0.05}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.thumb} alt="" loading="lazy" decoding="async" />
            </span>
          ))}
          <i style={{ transform: `translateX(${(t / REEL.duration) * 100}cqw)` }} />
        </div>
        <p className="rc-now" aria-hidden="true">
          <span className="rc-at">{cur.at}</span> {cur.line}
        </p>
      </div>

      <div className="rc-plan">
        <ol className="rc-lines" aria-label="The plan for this reel">
          {PLAN.map((l, i) => (
            <li key={l.n}>
              <button type="button" className="rc-line" data-on={i === idx} data-past={l.end <= t} onClick={() => jump(i)}>
                <span className="rc-at">{l.at}</span>
                <span className="rc-words">{l.line}</span>
              </button>
            </li>
          ))}
        </ol>
        <dl className="rc-record" aria-live="off">
          <div>
            <dt>Now playing</dt>
            <dd>
              <span className="rc-nw">Line {cur.n} of {PLAN.length}</span> <span className="rc-nw">· {cur.beat}</span>
            </dd>
          </div>
          <div>
            <dt>This line</dt>
            <dd>
              <span className="rc-nw">{fmt(cur.start)}–{fmt(cur.end)}</span> <span className="rc-nw">· {secs(cur.end - cur.start)}</span>
            </dd>
          </div>
          <div>
            <dt>Plan lines played</dt>
            <dd>
              {PLAN.filter((l) => l.end <= t + 0.05).length} of {PLAN.length}
            </dd>
          </div>
          <div>
            <dt>Cuts so far</dt>
            <dd>
              {cutsSoFar} of {CUTS.length}
            </dd>
          </div>
        </dl>
        <p className="rc-said">
          <span className="rc-said-label">Said in this line:</span> “{cur.said}”
        </p>
      </div>
    </div>
  );
}
