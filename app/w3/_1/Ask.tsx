"use client";

import { useReducedMotion, useSeenOnce } from "../_shared/hooks";
import { Later } from "../_shared/Later";

// The app's own answer to one request, large. Beside it, one line of another reel
// before and after two requests, from Peter's demo of 25 Nov (a camera pointed at his
// phone, so small here).
const ASKS = [
  { src: "before", t: "Before.", alt: "Peter, with the small caption: But this time," },
  { src: "pop", t: "Make this line pop.", ask: true, alt: "The same line: closer, and the word “time,” is larger, in the middle" },
  { src: "red", t: "Use big, bold red captions.", ask: true, alt: "The same line: the word “time,” is now very big, bold and red" },
];

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLUListElement>(0.5);
  const reduced = useReducedMotion();
  return (
    <div className="n1-change">
      <h2 id="change-h" className="n1-h2">
        Then just say what to change.
      </h2>
      <Later src="/w3/ui/said.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={1410} />
      <div>
        <p>Type it, or say it out loud. Cobble makes the change and tells you what it did.</p>
        <ul className="n1-ask" ref={root} data-on={seen || reduced || undefined}>
          {ASKS.map((a, i) => (
            <li key={a.t} style={{ "--i": i } as React.CSSProperties}>
              <Later src={`/w3/demo/line-${a.src}.jpg`} alt={a.alt} width={900} height={676} />
              <p data-ask={a.ask}>{a.t}</p>
            </li>
          ))}
        </ul>
        <p className="n1-note">Real requests. These two are from Peter’s own edit, filmed off his phone.</p>
      </div>
    </div>
  );
}
