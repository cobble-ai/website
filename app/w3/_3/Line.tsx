"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";

// The same line of the same reel, edited twice, each time by one sentence said to
// the iPhone app. The slider is a real range input, so it works with a keyboard.
const REST = 0.22;

export function Line() {
  const [ref, seen] = useSeenOnce<HTMLDivElement>(0.5);
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const [x, setX] = useState(50);
  const reduced = useReducedMotion();
  const play = () => {
    [a.current, b.current].forEach((v) => {
      if (!v) return;
      v.currentTime = 0;
      v.onended = () => (v.currentTime = REST); // stop on the same word in both
      v.play().catch(() => {});
    });
  };
  useEffect(() => {
    if (seen && !reduced) play();
  }, [seen, reduced]);
  return (
    <div className="n3-line" ref={ref}>
      <div className="n3-pair" style={{ "--x": `${x}%` } as React.CSSProperties}>
        <video ref={a} src="/w3/demo/line-pop.mp4" poster="/w3/dev/pop.jpg" muted playsInline preload="none" width={1060} height={596} aria-label="Edited by the words: make this line pop" />
        <video ref={b} className="n3-after" src="/w3/demo/line-red.mp4" poster="/w3/dev/red.jpg" muted playsInline preload="none" width={1060} height={596} aria-label="Edited by the words: big, bold red captions" />
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Drag between the two edits" />
        <span className="n3-bar-x" aria-hidden="true">
          <svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 1 1 6l5 5M16 1l5 5-5 5" />
          </svg>
        </span>
      </div>
      <div className="n3-ends">
        <span>“Make this line pop”</span>
        <button type="button" onClick={play}>
          Replay
        </button>
        <span>“Big, bold red captions”</span>
      </div>
    </div>
  );
}
