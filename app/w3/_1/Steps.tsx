"use client";

import { APP_FACTS } from "@/content/w3";
import { useReducedMotion, useSeenOnce } from "../_shared/hooks";
import { AddScreen, AskScreen } from "../_shared/PhoneScreen";

// The app, three screens: your clips go in, it asks, the cut is ready. They play
// one after the other, once. Sources and what is rebuilt: _shared/PhoneScreen.tsx.
export function Steps() {
  const reduced = useReducedMotion();
  const [a, seenA] = useSeenOnce<HTMLLIElement>(0.5);
  const [b, seenB] = useSeenOnce<HTMLLIElement>(0.5);
  return (
    <ol className="n1-steps">
      <li ref={a}>
        <AddScreen on={seenA || reduced} />
        <h3>Drop it all in.</h3>
        <p>The good clips, the bad ones, the b‑roll. Peter picked {APP_FACTS.albumItems} things from his camera roll for one reel.</p>
      </li>
      <li ref={b}>
        <AskScreen play={seenB} still={reduced} />
        <h3>Not sure? It asks.</h3>
        <p>Cobble listens to what you said and looks at your shots. When something could go two ways, you get a quick question.</p>
      </li>
      <li>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/w3/ui/first.webp" alt="A first cut open in Cobble on iPhone: Peter waves, the caption says Hey, I'm Peter, and the timeline is under it" width={940} height={1161} loading="lazy" decoding="async" />
        <h3>Open your first cut.</h3>
        <p>Best clips kept, dead air gone, captions on. It opens in a real editor, so nothing is locked. (This one is another reel of Peter’s.)</p>
      </li>
    </ol>
  );
}
