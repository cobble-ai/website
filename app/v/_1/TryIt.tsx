"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PLAN, REEL, secs } from "@/content/reel-plan";
import { Mascot } from "../_shared/Mascot";
import { useReducedMotion } from "../_shared/hooks";
import { charBoxes, fly } from "./fly";
import { Resolve } from "./Resolve";

// V1 centerpiece: the visitor presses "Make the cut". Each plan line breaks
// into characters that travel onto its slot in the timeline and settle into
// the real clip; a playhead checks the cut against the plan; the mascot does
// its wow; the phone plays the reel. Afterwards any plan line jumps the
// phone to its part of the reel.

type Phase = "idle" | "building" | "checking" | "done";
const N = PLAN.length;
const PER_LINE = 560;
const CHECK_MS = 1300;

// "Who we are: 16 in New Zealand, 14 in India" → ["Who we are", ": 16 in …"].
// Phones show only the first part, so six lines fit beside the phone.
function splitLine(line: string): [string, string] {
  const m = line.match(/^(.*?)([:.].*)$/);
  return m ? [m[1], m[2]] : [line, ""];
}

function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#F65A24";
}

export function TryIt({ cta }: { cta: ReactNode }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [placed, setPlaced] = useState(0);
  const [current, setCurrent] = useState(-1); // line being placed
  const [checked, setChecked] = useState(0);
  const [playing, setPlaying] = useState(-1); // line the phone is showing after done
  const [instant, setInstant] = useState(false);
  const run = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lineText = useRef<(HTMLSpanElement | null)[]>([]);
  const slots = useRef<(HTMLSpanElement | null)[]>([]);
  const video = useRef<HTMLVideoElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstLine = useRef<HTMLButtonElement>(null);

  // Total length of the slots, to place the playhead.
  const total = REEL.duration;

  const setHead = useCallback((seconds: number) => {
    const h = head.current;
    if (h) h.style.transform = `translateX(${(Math.min(total, Math.max(0, seconds)) / total) * 100}cqw)`;
  }, [total]);

  const finish = useCallback(
    (jumpTo = 0) => {
      run.current++;
      setInstant(true);
      setPlaced(N);
      setChecked(N);
      setCurrent(-1);
      setPhase("done");
      setPlaying(jumpTo);
      const v = video.current;
      if (v) {
        v.preload = "auto";
        v.currentTime = PLAN[jumpTo].start;
        setHead(PLAN[jumpTo].start);
        if (!reduced) v.play().catch(() => {});
      }
    },
    [reduced, setHead],
  );

  const make = useCallback(async () => {
    if (phase !== "idle") return;
    const id = ++run.current;
    const alive = () => run.current === id;
    if (reduced) {
      finish(0);
      return;
    }
    const v = video.current;
    if (v) v.preload = "auto";
    setPhase("building");
    // Phones: bring the whole stage (plan, timeline, phone) into view first.
    if (window.matchMedia("(max-width: 899px)").matches) {
      const top = (canvas.current?.parentElement?.getBoundingClientRect().top ?? 0) + window.scrollY - 72;
      window.scrollTo({ top, behavior: "smooth" });
      await new Promise((res) => setTimeout(res, 450));
    }
    const color = cssVar("--accent-text");
    for (let i = 0; i < N; i++) {
      if (!alive()) return;
      setCurrent(i);
      const src = lineText.current[i];
      const slot = slots.current[i];
      const c = canvas.current;
      if (src && slot && c) {
        const r = slot.getBoundingClientRect();
        await fly({
          canvas: c,
          from: charBoxes(src),
          to: { x: r.left, y: r.top, w: r.width, h: r.height },
          color,
          font: '500 15px "Geist Mono", ui-monospace, monospace',
          duration: 460,
          spread: 160,
          lift: 40,
          aborted: () => !alive(),
        });
      }
      if (!alive()) return;
      setPlaced(i + 1);
      await new Promise((res) => setTimeout(res, PER_LINE - 460 > 0 ? 120 : 60));
    }
    if (!alive()) return;
    setCurrent(-1);
    setPhase("checking");
    // The check: a playhead runs across the cut at constant speed (ease-linear),
    // ticking each plan line as it passes the end of that line's clip.
    const t0 = performance.now();
    await new Promise<void>((res) => {
      const step = (now: number) => {
        if (!alive()) return res();
        const k = Math.min(1, (now - t0) / CHECK_MS);
        const s = k * total;
        setHead(s);
        setChecked(PLAN.filter((l) => l.end <= s + 0.01).length);
        if (k < 1) requestAnimationFrame(step);
        else res();
      };
      requestAnimationFrame(step);
    });
    if (!alive()) return;
    setChecked(N);
    setPhase("done");
    setPlaying(0);
    // Phones: the phone is below the timeline; bring it into view for the payoff.
    if (window.matchMedia("(max-width: 899px)").matches) {
      v?.closest(".t-right")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (v) {
      v.currentTime = 0;
      setHead(0);
      v.play().catch(() => {});
    }
  }, [phase, reduced, finish, setHead, total]);

  // The hero's "Make the whole cut" link scrolls here and presses the button.
  useEffect(() => {
    const go = () => window.setTimeout(() => void make(), reduced ? 0 : 650);
    window.addEventListener("v1-make", go);
    return () => window.removeEventListener("v1-make", go);
  }, [make, reduced]);

  // After the cut: tap a plan line to jump the phone to it. Mid-build, a tap
  // jumps straight to the end state first (M6).
  const jump = (i: number) => {
    if (phase !== "done") return finish(i);
    const v = video.current;
    if (!v) return;
    v.currentTime = PLAN[i].start;
    setHead(PLAN[i].start);
    setPlaying(i);
    if (!reduced) v.play().catch(() => {});
  };

  // Keep the playhead and the lit plan line in step with the video.
  useEffect(() => {
    const v = video.current;
    if (!v || phase !== "done") return;
    let raf = 0;
    const tick = () => {
      setHead(v.currentTime);
      const idx = PLAN.findIndex((l) => v.currentTime >= l.start && v.currentTime < l.end);
      if (idx >= 0) setPlaying(idx);
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const onSeek = () => tick();
    v.addEventListener("play", onPlay);
    v.addEventListener("seeked", onSeek);
    if (!v.paused) onPlay();
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("seeked", onSeek);
    };
  }, [phase, setHead]);

  // Pause the reel while the section is off screen.
  useEffect(() => {
    const v = video.current;
    const el = track.current?.closest("section");
    if (!v || !el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (phase === "done" && !reduced && v.paused && v.currentTime < (v.duration || 99) - 0.1) v.play().catch(() => {});
    });
    io.observe(el);
    return () => io.disconnect();
  }, [phase, reduced]);

  const replay = () => {
    run.current++;
    setPhase("idle");
    setPlaced(0);
    setChecked(0);
    setCurrent(-1);
    setPlaying(-1);
    setInstant(false);
    setHead(0);
    video.current?.pause();
    requestAnimationFrame(() => firstLine.current?.focus());
  };

  const status =
    phase === "idle"
      ? "Six plan lines. No cut yet."
      : phase === "building"
        ? `Placing line ${Math.min(N, placed + 1)} of ${N}`
        : phase === "checking"
          ? `Checking the cut against the plan: ${checked} of ${N}`
          : `Matches the plan: ${N} of ${N}`;

  const screenLine = phase === "building" ? Math.max(0, current) : -1;
  const mood = phase === "done" ? "wow" : "focused";

  return (
    <div className="t-stage" data-phase={phase}>
      <canvas ref={canvas} className="t-fly" aria-hidden="true" />

      <div className="t-plan" role="group" aria-label="The plan">
        <div className="t-plan-head">
          <span className="t-plan-title">Plan</span>
          <span className="t-plan-meta">6 lines · {secs(REEL.duration)}</span>
        </div>
        <ol className="t-lines">
          {PLAN.map((l, i) => (
            <li key={l.n}>
              <button
                ref={i === 0 ? firstLine : undefined}
                type="button"
                className="t-line"
                data-plan-line={l.n}
                data-state={i === current ? "placing" : i < placed ? "placed" : "open"}
                data-checked={i < checked}
                data-playing={phase === "done" && playing === i}
                onClick={() => jump(i)}
                aria-label={`${l.at} ${l.beat}: ${l.line}. ${phase === "done" ? "Play this part of the reel." : ""}`}
              >
                <span className="t-at">{l.at}</span>
                <span className="t-text" ref={(el) => { lineText.current[i] = el; }}>
                  <span className="t-beat">{l.beat}.</span> {splitLine(l.line)[0]}
                  <span className="t-long">{splitLine(l.line)[1]}</span>
                </span>
                <span className="t-check" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="t-action">
          {phase === "idle" ? (
            <button type="button" className="t-make" data-make-cut onClick={make}>
              Make the cut
            </button>
          ) : (
            <p className="t-status" aria-live="polite">
              <span className="t-mono">{status}</span>
              {phase === "done" ? (
                <button type="button" className="t-replay" onClick={replay}>
                  Replay
                </button>
              ) : null}
            </p>
          )}
          <div className="t-cta" hidden={phase !== "done"}>
            {cta}
          </div>
        </div>
      </div>

      <div className="t-right">
        <div className="t-phone-wrap">
          <div className="t-floor dither" aria-hidden="true" />
          <div className="t-phone" aria-label="The cut, playing in a phone">
            <div className="t-screen">
              <video
                ref={video}
                src={REEL.src}
                poster={REEL.poster}
                muted
                playsInline
                preload="none"
                controls={reduced && phase === "done"}
                aria-label="Our reel, edited in Cobble"
                data-on={phase === "done" || phase === "checking"}
                disablePictureInPicture
              />
              {phase === "idle" ? (
                <p className="t-empty">
                  <span>Your cut</span>
                  <span className="t-mono">0 of 6 placed</span>
                </p>
              ) : null}
              {PLAN.map((l, i) => (
                <Resolve
                  key={l.n}
                  className="t-screen-line"
                  src={l.poster}
                  go={screenLine === i}
                  instant={instant}
                  cols={24}
                  rows={43}
                  color="var(--accent-text)"
                  step={140}
                />
              ))}
            </div>
          </div>
          {phase !== "idle" ? <Mascot key={mood} mood={mood} size={64} className="t-mascot" /> : null}
        </div>
        <p className="t-label">
          {phase === "done"
            ? "Replay with our real reel, edited in Cobble. Tap a plan line to jump to its part."
            : "Our real reel, edited in Cobble, split by its plan."}
        </p>
      </div>

      <div className="t-track" ref={track} aria-hidden="true">
        <div className="t-slots">
          {PLAN.map((l, i) => (
            <span
              key={l.n}
              className="t-slot"
              style={{ flexGrow: l.end - l.start }}
              ref={(el) => { slots.current[i] = el; }}
              data-filled={i < placed}
            >
              <Resolve src={l.thumb} go={i < placed} instant={instant} cols={10} rows={6} color="var(--accent-text)" className="t-slot-img" />
              <span className="t-slot-at">{l.at}</span>
            </span>
          ))}
        </div>
        <span className="t-head" ref={head} data-on={phase === "checking" || phase === "done"} />
      </div>
    </div>
  );
}
