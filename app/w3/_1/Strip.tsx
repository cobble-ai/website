"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FUMBLES, KEPT_LINE, LEFT } from "@/content/w3";
import { useReducedMotion, useSeenOnce, useTheme } from "../_shared/hooks";
import { halftone } from "./halftone";

// The centerpiece. Six real clips of one line, side by side. The five fumbles
// play in turn, each turns into dots and folds up; the good one opens out into
// the reel it ended up in. Plays once. Before the script runs, and with
// reduced motion, the picture already makes sense as a still.
const MOVE = 620;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function Strip() {
  const [root, seen] = useSeenOnce<HTMLDivElement>(0.3);
  const reduced = useReducedMotion();
  const theme = useTheme();
  const [now, setNow] = useState(-1); // which clip is playing
  const [gone, setGone] = useState(0); // how many have turned into dots
  const [open, setOpen] = useState(false); // the good one has opened out
  const [raw, setRaw] = useState(true); // the good one still shows its own still, not the reel
  const [ended, setEnded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const dots = useRef<(HTMLCanvasElement | null)[]>([]);
  const faces = useRef<(HTMLCanvasElement | null)[]>([]); // the same picture again, whole, for the small tile it ends up in
  const reel = useRef<HTMLVideoElement>(null);
  const run = useRef(0);
  const paused = useRef(false); // the visitor pressed Pause

  const goneNow = reduced ? 5 : gone;
  const openNow = reduced || open;

  // The dot pictures, from each clip's own still. Each is drawn while its clip
  // plays, so the page isn't busy drawing five of them while it loads.
  const need = Math.max(now + 1, goneNow);
  useEffect(() => {
    let live = true;
    const draw = () =>
      FUMBLES.slice(0, need).forEach((f, i) => {
        const c = dots.current[i];
        if (!c) return;
        const im = new Image();
        im.src = f.poster;
        im.decode().then(() => {
          if (!live) return;
          halftone(c, im, im.naturalWidth, im.naturalHeight, theme, c.clientWidth < 140 ? 3.4 : 4.6);
          const s = faces.current[i];
          if (s) {
            // It is small: come in closer on the face.
            const tiny = s.clientWidth < 100;
            halftone(s, im, im.naturalWidth, im.naturalHeight, theme, tiny ? 2.2 : 2.9, 0.5, tiny ? 1.6 : 1.7, tiny ? 0.72 : 0.78);
          }
        }, () => {});
      });
    draw();
    window.addEventListener("resize", draw);
    return () => {
      live = false;
      window.removeEventListener("resize", draw);
    };
  }, [theme, need]);

  const play = useCallback(async () => {
    const me = ++run.current;
    paused.current = false;
    const mine = () => me === run.current;
    setOpen(false);
    setGone(0);
    setEnded(false);
    const r = reel.current;
    if (r) {
      r.pause();
      if (r.readyState) r.currentTime = 0.9;
    }
    await wait(500);
    for (let i = 0; i < FUMBLES.length; i++) {
      if (!mine()) return;
      const v = vids.current[i];
      setNow(i);
      // The long clip is only fetched once the page has settled.
      if (r && i === 1) r.preload = "auto";
      if (v) {
        v.currentTime = 0;
        await Promise.race([v.play().catch(() => {}), wait(700)]);
        await Promise.race([new Promise<void>((res) => v.addEventListener("ended", () => res(), { once: true })), wait(FUMBLES[i].s * 1000 + 350)]);
        v.pause();
      }
      if (!mine()) return;
      setGone(i + 1);
    }
    setNow(5);
    await wait(620); // the fifth has turned into dots before anything moves
    if (!mine()) return;
    setOpen(true);
    setRaw(false);
    if (r) {
      r.currentTime = 0;
      await wait(MOVE); // its captions only start once the frame has its shape
      if (mine()) r.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!seen || reduced) return;
    let t = 0;
    const go = () => (t = window.setTimeout(play, 700));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    const r = run;
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", go);
      r.current++;
    };
  }, [seen, reduced, play]);

  // The reel stops when it leaves the screen, and carries on when it's back.
  useEffect(() => {
    const el = root.current;
    const v = reel.current;
    if (!el || !v || !open || reduced) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!v.ended && v.currentTime > 0 && !paused.current) v.play().catch(() => {});
    });
    io.observe(el);
    return () => io.disconnect();
  }, [open, reduced, root]);

  const toggle = () => {
    const v = reel.current;
    if (!v) return;
    if (ended && !reduced) return void play();
    paused.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="n1-strip-wrap" ref={root}>
      <div className="n1-strip" data-open={openNow || undefined}>
        {FUMBLES.map((f, i) => (
          <figure key={f.src} className="n1-cell" data-gone={i < goneNow || undefined} data-now={(now === i && i >= goneNow) || undefined} style={{ "--i": i } as React.CSSProperties}>
            <div className="n1-pic">
              <canvas ref={(el) => void (dots.current[i] = el)} aria-hidden="true" />
              <canvas className="n1-face" ref={(el) => void (faces.current[i] = el)} aria-hidden="true" />
              <video ref={(el) => void (vids.current[i] = el)} src={f.src} poster={f.poster} muted playsInline preload="none" width={640} height={640} aria-label={`Peter, on camera, gets as far as: ${f.said}`} />
            </div>
            <figcaption>“{f.said}”</figcaption>
          </figure>
        ))}
        <figure className="n1-cell n1-kept" data-raw={(raw && !openNow) || undefined} data-now={openNow || undefined}>
          <div className="n1-pic">
            <video ref={reel} src={LEFT.on} poster={reduced ? LEFT.onStill : LEFT.onPoster} muted playsInline preload="none" width={1080} height={608} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setEnded(true)} aria-label={`The good one, playing on into the finished reel. Peter says: ${KEPT_LINE}`} />
          </div>
          <figcaption>
            <b aria-hidden={!openNow}>The good one, in the finished reel.</b>
            <span className="n1-line">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M2.5 8.6l3.6 3.6 7.4-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              “…I’ve ever made.”
            </span>
          </figcaption>
        </figure>
        <p className="n1-five" aria-hidden="true">
          Five that didn’t work.
        </p>
        {/* Phones have no room for a line under each clip: one line for all six. */}
        <p className="n1-saying" aria-hidden="true">
          {openNow ? "Five didn’t work. The good one is in the reel." : `“${now === 5 ? "I’ve ever made." : FUMBLES[Math.max(0, now)].said}”`}
        </p>
      </div>
      <div className="n1-strip-foot">
        <p>Six of Peter’s tries at one line: “Most of my friends think this is the worst decision I’ve ever made.” Picking the good one is the job Cobble does for you.</p>
        <button type="button" className="n1-quiet" data-on={openNow || undefined} disabled={!openNow} onClick={toggle}>
          {playing ? "Pause" : ended ? "Watch it again" : "Play"}
        </button>
      </div>
    </div>
  );
}
