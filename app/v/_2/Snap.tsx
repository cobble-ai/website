"use client";

import { useEffect, useRef, useState } from "react";
import { PLAN, REEL } from "@/content/reel-plan";

// V2 centerpiece. A tall section with a sticky stage (native scroll, nothing
// hijacked). The plan sits on a time ruler; the six real clips lie scattered
// below it. Scrolling moves the playhead across the plan, lighting each line
// as it passes. When it reaches the end of the plan, in one beat, every clip
// snaps under its plan line. Then the phone plays the cut, and the playhead
// follows the video. The snap plays once (M14) and stays.

const total = REEL.duration;
// Where each clip lies before the snap (px offsets from its slot, and its
// order in the pile). Fixed numbers, so the server and browser agree.
const SCATTER = [
  { x: 210, y: 64 },
  { x: -96, y: 120 },
  { x: 140, y: 150 },
  { x: -230, y: 70 },
  { x: 40, y: 104 },
  { x: -300, y: 140 },
];
const SNAP_AT = 0.42;

export function Snap() {
  const section = useRef<HTMLElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [snapped, setSnapped] = useState(false);
  const [lit, setLit] = useState(0);
  const [checked, setChecked] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    setLit(PLAN.length);
    const t = window.setTimeout(() => setChecked(true), reduced ? 0 : 700);
    const v = video.current;
    const b = board.current;
    if (!v || !b) return () => window.clearTimeout(t);
    let raf = 0;
    const follow = () => {
      if (head.current) head.current.style.transform = `translateX(${((v.currentTime / total) * b.clientWidth).toFixed(1)}px)`;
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
                  style={{
                    left: `${(l.start / total) * 100}%`,
                    width: `${((l.end - l.start) / total) * 100}%`,
                    ["--sx" as string]: `${SCATTER[i].x}px`,
                    ["--sy" as string]: `${SCATTER[i].y}px`,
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
                <video
                  ref={video}
                  src={REEL.src}
                  poster={REEL.poster}
                  muted
                  playsInline
                  loop
                  preload="none"
                  controls={reduced}
                  aria-label="The cut: our reel, edited in Cobble"
                  disablePictureInPicture
                />
                <p className="sn-empty">
                  <span>No cut yet</span>
                </p>
              </div>
            </div>
            <p className="sn-status" aria-live="polite">
              {checked ? "Matches the plan: 6 of 6" : snapped ? "Snapping clips to the plan" : `Playhead on line ${Math.max(1, lit)} of 6`}
            </p>
          </div>
        </div>
        <p className="sn-label">Our real reel, edited in Cobble, split by its plan. The clips are its real parts.</p>
      </div>
    </section>
  );
}
