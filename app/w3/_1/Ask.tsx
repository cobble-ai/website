"use client";

import { useReducedMotion, useSeenOnce } from "../_shared/hooks";
import { Later } from "../_shared/Later";

// The app's own answer to one request, large. Beside it, one moment of another reel
// before and after one request, from Peter's demo of 25 Nov (a camera pointed at his
// phone, so not larger than this).
const PAIR = [
  { src: "pop", t: "Before", alt: "Peter, with a plain white caption: time," },
  { src: "red", t: "After", alt: "The same moment: the caption is now very big, bold and red" },
];

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLDivElement>(0.5);
  const reduced = useReducedMotion();
  return (
    <div className="n1-change">
      <h2 id="change-h" className="n1-h2">
        Then just say what to change.
      </h2>
      <Later src="/w3/ui/said.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={1410} />
      <div>
        <p>Type it, or say it out loud. Cobble makes the change and tells you what it did.</p>
        <div className="n1-ask" ref={root} data-on={seen || reduced || undefined}>
          <p>Use big, bold red captions.</p>
          {PAIR.map((a) => (
            <figure key={a.t}>
              <Later src={`/w3/demo/line-${a.src}.jpg`} alt={a.alt} width={900} height={676} />
              <figcaption>{a.t}</figcaption>
            </figure>
          ))}
        </div>
        <p className="n1-note">Two real requests, from two of Peter’s edits. The pair is filmed off his phone.</p>
      </div>
    </div>
  );
}
