"use client";

import { useReducedMotion, useSeenOnce } from "../_shared/hooks";

// The app's own answer to one request, large. Beside it, three things people
// have asked it: the one on the screen, and two from Peter's demo of 25 Nov.
const ASKS = ["Make the opening punchier.", "Make this line pop.", "Use big, bold red captions."];

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLUListElement>(0.6);
  const reduced = useReducedMotion();
  return (
    <div className="n1-change">
      <h2 id="change-h" className="n1-h2">
        Then just say what to change.
      </h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/w3/ui/said.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={1410} loading="lazy" decoding="async" />
      <div>
        <p>Type it, or say it out loud. Cobble makes the change and tells you what it did.</p>
        <ul className="n1-ask" ref={root} data-on={seen || reduced || undefined} aria-label="Things people have asked Cobble">
          {ASKS.map((a, i) => (
            <li key={a} style={{ "--i": i } as React.CSSProperties}>
              {a}
            </li>
          ))}
        </ul>
        <p className="n1-note">The first is the one on the screen. The other two are from Peter’s own edit.</p>
      </div>
    </div>
  );
}
