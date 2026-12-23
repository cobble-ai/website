"use client";

import { useEffect, useRef, useState } from "react";
import { PLAN } from "@/content/reel-plan";
import { useReducedMotion } from "../_shared/hooks";
import { charBoxes, fly } from "./fly";
import { Resolve } from "./Resolve";

// V1 hero: a one-line teaser of the centerpiece. One plan line breaks into
// characters that fall into the phone; the screen resolves characters → dots →
// the real clip for that line, which plays. Once, on load; then still.
const LINE = PLAN[1];

export function HeroTeaser() {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<"line" | "resolving" | "clip">("line");
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only state after mount
      setStage("clip");
      return;
    }
    let gone = false;
    (async () => {
      await document.fonts?.ready;
      await new Promise((r) => setTimeout(r, 250));
      if (gone || !text.current || !screen.current || !canvas.current) return;
      const r = screen.current.getBoundingClientRect();
      const color = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
      await fly({
        canvas: canvas.current,
        from: charBoxes(text.current),
        to: { x: r.left + r.width * 0.08, y: r.top + r.height * 0.2, w: r.width * 0.84, h: r.height * 0.6 },
        color,
        font: '600 17px "Geist Mono", ui-monospace, monospace',
        duration: 620,
        spread: 200,
        lift: 30,
        aborted: () => gone,
      });
      if (gone) return;
      setStage("resolving");
      await new Promise((r) => setTimeout(r, 300));
      if (gone) return;
      setStage("clip");
    })();
    return () => {
      gone = true;
    };
  }, [reduced]);

  useEffect(() => {
    const v = video.current;
    if (!v || stage !== "clip" || reduced) return;
    v.play().catch(() => {});
  }, [stage, reduced]);

  return (
    <div className="ht-teaser" data-stage={stage}>
      <canvas ref={canvas} className="ht-fly" aria-hidden="true" />
      <p className="ht-chip">
        <span className="ht-chip-at">{LINE.at}</span>
        <span ref={text}>
          {LINE.beat}. {LINE.line}
        </span>
      </p>
      <div className="ht-phone">
        <div className="ht-screen" ref={screen}>
          <video
            ref={video}
            src={LINE.clip}
            poster={LINE.poster}
            muted
            playsInline
            loop
            preload="auto"
            controls={reduced}
            aria-label={`The clip for plan line ${LINE.n}: ${LINE.line}`}
            disablePictureInPicture
          />
          <Resolve className="ht-resolve" src={LINE.poster} go={stage === "resolving"} cols={24} rows={43} color="var(--accent-text)" step={90} />
        </div>
      </div>
      <a
        className="ht-more"
        href="#try"
        data-on={stage === "clip"}
        onClick={() => window.dispatchEvent(new Event("v1-make"))}
      >
        Now make the whole cut
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
  );
}
