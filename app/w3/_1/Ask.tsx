"use client";

import { useEffect, useRef, useState } from "react";
import { useNear, useReducedMotion, useSeenOnce } from "../_shared/hooks";

// The same half second of the same line, three ways: the first cut, then what
// Peter asked for, twice. Filmed on his phone (his demo of 25 Nov). They play
// left to right, once; any of them plays again when it's pressed.
const ASKS = [
  { id: "before", h: "The first cut", alt: "Peter's reel in Cobble, small white captions: But this time" },
  { id: "pop", h: "“Make this line pop.”", alt: "The same moment, now with one bigger caption word at a time" },
  { id: "red", h: "“Use big, bold red captions.”", alt: "The same moment with very big red captions" },
] as const;

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLOListElement>(0.5);
  const reduced = useReducedMotion();
  const near = useNear(root);
  const [at, setAt] = useState(0); // how many have had their turn
  const vids = useRef<(HTMLVideoElement | null)[]>([]);

  const replay = (i: number) => {
    const v = vids.current[i];
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  useEffect(() => {
    if (!seen || reduced || at >= ASKS.length) return;
    const go = setTimeout(() => replay(at), at ? 450 : 200);
    const next = setTimeout(() => setAt(at + 1), at ? 1500 : 1000);
    return () => {
      clearTimeout(go);
      clearTimeout(next);
    };
  }, [seen, reduced, at]);

  return (
    <div className="n1-change">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/w3/ui/said.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={1410} loading="lazy" decoding="async" />
      <div>
        <p>Type it, or say it out loud. Here’s one line of Peter’s reel, and what two requests did to it.</p>
    <ol className="n1-ask" ref={root}>
      {ASKS.map((a, i) => (
        <li key={a.id} data-on={reduced || at >= i || undefined}>
          <button type="button" onClick={() => replay(i)}>
            <span className={i ? "n1-said" : "n1-was"}>{a.h}</span>
            <video ref={(el) => void (vids.current[i] = el)} src={`/w3/demo/line-${a.id}.mp4`} poster={near ? `/w3/demo/line-${a.id}.jpg` : undefined} width={900} height={676} muted playsInline preload={near ? "auto" : "none"} aria-label={a.alt} />
          </button>
        </li>
      ))}
    </ol>
        <p className="n1-note">The same half second each time, filmed off his phone.</p>
      </div>
    </div>
  );
}
