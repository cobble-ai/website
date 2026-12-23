"use client";

import type { CSSProperties } from "react";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";
import { Later } from "../_shared/Later";

// The app's own answer to one request, close up. Beside it, two more requests, from
// Peter's demo of 25 Nov.
const ASKED = ["Make this line pop.", "Use big, bold red captions."];

export function Ask() {
  const [root, seen] = useSeenOnce<HTMLUListElement>(0.6);
  const reduced = useReducedMotion();
  return (
    <div className="n1-change">
      <h2 id="change-h" className="n1-h2">
        Then just say what to change.
      </h2>
      <Later src="/w3/ui/answer.webp" alt="Cobble on iPhone. Someone asks: Make the opening punchier. Cobble answers: Cut the slow lead-in so it opens on your first line, and added a quick zoom on it." width={940} height={484} />
      <div>
        <p>Type it, or say it out loud. Cobble makes the change and tells you what it did.</p>
        <ul className="n1-ask" ref={root} data-on={seen || reduced || undefined}>
          {ASKED.map((t, i) => (
            <li key={t} style={{ "--i": i } as CSSProperties}>
              {t}
            </li>
          ))}
        </ul>
        <p className="n1-note">The screen is from the App Store. The other two are from a demo Peter posted.</p>
      </div>
    </div>
  );
}
