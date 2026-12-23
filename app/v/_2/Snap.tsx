"use client";

import { useEffect, useRef, useState } from "react";
import { PLAN, REEL } from "@/content/reel-plan";
import { PlayButton } from "../_shared/PlayButton";

// V2 centerpiece. A tall section with a sticky stage (native scroll, nothing
// hijacked). The plan sits on a time ruler; the six real clips lie scattered
// below it. Scrolling moves the playhead across the plan, lighting each line
// as it passes. When it reaches the end of the plan, in one beat, every clip
// snaps under its plan line. Then the phone plays the cut, and the playhead
// follows the video. The snap plays once (M14) and stays.

const total = REEL.duration;
// Before the playhead reaches them, the clips sit in a pile below the plan, in
// the order they were shot (not the plan's order). As the playhead enters each
// line, that line's clip snaps up under it; at the end the cut plays.
const SHOT_ORDER = [3, 0, 5, 1, 4, 2];
const BEFORE: number[] = (() => {
  const left: number[] = [];
  let x = 0;
  for (const i of SHOT_ORDER) {
    left[i] = (x / total) * 100;
    x += PLAN[i].end - PLAN[i].start;
  }
  return left;
})();
const SNAP_AT = 0.6;

export function Snap() {
  const section = useRef<HTMLElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [snapped, setSnapped] = useState(false);
  const [lit, setLit] = useState(0);
  const [checked, setChecked] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only state after mount
    setReduced(r);
    if (r) {
      setSnapped(true);
      setLit(PLAN.length);
      setChecked(true);
    }
  }, []);

  // Scroll drives the playhead until the snap.
  useEffect(() => {
    if (snapped) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = section.current;
      const b = board.current;
      if (!el || !b) return;
      const r = el.getBoundingClientRect();
      const run = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      const k = Math.min(1, p / SNAP_AT);
      const s = k * total;
      if (head.current) head.current.style.transform = `translateX(${(k * b.clientWidth).toFixed(1)}px)`;
      setLit(PLAN.filter((l) => l.start <= s + 0.01).length);
      if (p >= SNAP_AT) setSnapped(true);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [snapped]);

  // After the snap: the check, then the phone plays the cut and the playhead follows it.
  useEffect(() => {
    if (!snapped) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the snap lights every line at once
    setLit(PLAN.length);
    const t = window.setTimeout(() => setChecked(true), reduced ? 0 : 700);
    const v = video.current;
    const b = board.current;
    if (!v || !b) return () => window.clearTimeout(t);
    let raf = 0;
    const follow = () => {
      if (head.current) head.current.style.transform = `translateX(${((v.currentTime / total) * b.clientWidth).toFixed(1)}px)`;
      const idx = PLAN.findIndex((l) => v.currentTime >= l.start && v.currentTime < l.end);
      if (idx >= 0) setNow(idx);
      if (!v.paused) raf = requestAnimationFrame(follow);
    };
    const onPlay = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(follow);
    };
    v.addEventListener("play", onPlay);
    v.addEventListener("seeked", follow);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduced) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.3 });
    const start = window.setTimeout(() => {
      v.currentTime = 0;
      follow();
      io.observe(v);
    }, reduced ? 0 : 650);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("seeked", follow);
    };
  }, [snapped, reduced]);

  const ticks = [0, 5, 10, 15, 20, 25, 30];

  return (
    <section className="v2-snap" id="plan" ref={section} data-snapped={snapped} data-checked={checked} aria-labelledby="plan-h">
      <div className="sn-sticky">
        <div className="sn-head">
          <h2 id="plan-h" className="v2-h2">
            Your plan, snapped to your clips.
          </h2>
          <p className="v2-sub">
            Scroll the playhead across a real plan. At its end, Cobble puts every clip you shot under the line it belongs to, and the cut plays.
          </p>
        </div>

        <div className="sn-body">
          <div className="sn-board" ref={board}>
            <div className="sn-ruler" aria-hidden="true">
              {ticks.map((t) => (
                <span key={t} style={{ left: `${(t / total) * 100}%` }}>
                  0:{String(t).padStart(2, "0")}
                </span>
              ))}
            </div>
            <ol className="sn-plan" aria-label="The plan">
              {PLAN.map((l, i) => (
                <li
                  key={l.n}
                  className="sn-line"
                  style={{ left: `${(l.start / total) * 100}%`, width: `${((l.end - l.start) / total) * 100}%` }}
                  data-lit={i < lit}
                >
                  <span className="sn-at">{l.at}</span>
                  <span className="sn-beat">{l.beat}</span>
                  <span className="sn-text">{l.line}</span>
                  <svg className="sn-check" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </li>
              ))}
            </ol>
            <div className="sn-clips" aria-hidden="true">
              {PLAN.map((l, i) => (
                <span
                  key={l.n}
                  className="sn-clip"
                  data-in={snapped || i < lit}
                  style={{
                    width: `${((l.end - l.start) / total) * 100}%`,
                    ["--l0" as string]: `${BEFORE[i]}%`,
                    ["--l1" as string]: `${(l.start / total) * 100}%`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.thumb} alt="" loading="lazy" decoding="async" />
                </span>
              ))}
            </div>
            <span className="sn-playhead" ref={head} aria-hidden="true" />
          </div>

          <div className="sn-right">
            <div className="sn-phone">
              <div className="sn-screen">
                {lit > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="sn-shot" src={PLAN[lit - 1].poster} alt="" />
                ) : null}
                <video
                  ref={video}
                  src={REEL.src}
                  poster={REEL.poster}
                  muted
                  playsInline
                  preload="none"
                  aria-label="The cut: our reel, edited in Cobble"
                  disablePictureInPicture
                />
              </div>
            </div>
            <PlayButton video={video} />
            <p className="sn-status" aria-live="polite">
              {checked ? "Matches the plan: 6 of 6" : snapped ? "Snapping clips to the plan" : `Playhead on line ${Math.max(1, lit)} of 6`}
            </p>
          </div>
        </div>
        <p className="sn-now" aria-hidden="true">
          <span className="sn-now-at">{(snapped ? PLAN[now] : PLAN[Math.max(0, lit - 1)]).at}</span>
          <span>
            <b>{(snapped ? PLAN[now] : PLAN[Math.max(0, lit - 1)]).beat}.</b> {(snapped ? PLAN[now] : PLAN[Math.max(0, lit - 1)]).line}
          </span>
        </p>
        <p className="sn-label">Our real reel, edited in Cobble, split by its plan. The clips are its real parts.</p>
      </div>
    </section>
  );
}
