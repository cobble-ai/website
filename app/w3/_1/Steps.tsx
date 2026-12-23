"use client";

import { useState } from "react";
import { APP_FACTS } from "@/content/w3";
import { Clip } from "../_shared/Clip";
import { useMedia } from "../_shared/hooks";

const STEPS = [
  { id: "add", h: "Drop it all in.", p: `The good clips, the bad ones, the b‑roll. Peter picked ${APP_FACTS.albumItems} things from his camera roll.`, alt: "Peter's phone: picking his raw clips in Cobble" },
  { id: "asks", h: "Not sure? It asks.", p: "Cobble listens to what you said and looks at your shots. When something could go two ways, you get a quick question.", alt: "Peter's phone: Cobble asks a question about the reel before cutting" },
] as const;

// Two moments filmed on Peter's phone, then the app's own "ready" screen. Side
// by side on wide screens, where they play one after the other, once.
export function Steps() {
  const [at, setAt] = useState(0);
  const wide = useMedia("(min-width: 761px)");
  return (
    <ol className="n1-steps">
      {STEPS.map((s, i) => (
        <li key={s.id}>
          <Clip src={`/w3/demo/${s.id}.mp4`} poster={`/w3/demo/${s.id}.jpg`} label={s.alt} width={680} height={840} play={!wide || at >= i} onEnd={() => setAt(i + 1)} />
          <h3>{s.h}</h3>
          <p>{s.p}</p>
        </li>
      ))}
      <li>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/w3/ui/first.webp" alt="Cobble on iPhone: Your first cut is ready. 0:44 to 0:37. 4 stumbles cut, captions on." width={940} height={1161} loading="lazy" decoding="async" />
        <h3>Open your first cut.</h3>
        <p>Best clips kept, dead air gone, captions on. It opens in a real editor, so nothing is locked.</p>
      </li>
    </ol>
  );
}
