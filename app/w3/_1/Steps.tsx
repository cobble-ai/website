"use client";

import { useEffect, useRef, useState } from "react";
import { APP_FACTS } from "@/content/w3";
import { Clip } from "../_shared/Clip";

const STEPS = [
  { id: "add", h: "Drop it all in.", p: `The good clips, the bad ones, the b‑roll. Peter picked ${APP_FACTS.albumItems} things from his camera roll.`, alt: "Peter's phone: picking his raw clips in Cobble" },
  { id: "asks", h: "Not sure? It asks.", p: "Cobble listens to what you said and looks at your shots. When something could go two ways, you get a quick question instead of a guess.", alt: "Peter's phone: Cobble asks a question about the reel before cutting" },
  { id: "cut", h: `First cut: ${APP_FACTS.firstCut}.`, p: "Best clips kept, dead air gone, captions on. It opens in a real editor, so nothing is locked.", alt: "Peter's phone: the first cut playing in Cobble" },
] as const;

// Three moments from one real session, filmed on Peter's phone. On wide
// screens the picture stays put and the words move past it; on phones, and
// with reduced motion, each step has its own picture.
export function Steps() {
  const [at, setAt] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="n1-steps">
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.id} data-i={i} data-at={at === i || undefined} ref={(el) => void (items.current[i] = el)}>
            <div>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
            </div>
            <Clip className="n1-step-in" src={`/w3/demo/${s.id}.mp4`} poster={`/w3/demo/${s.id}.jpg`} label={s.alt} width={680} height={840} />
          </li>
        ))}
      </ol>
      <div className="n1-steps-pic" aria-hidden="true">
        {STEPS.map((s, i) => (
          <div key={s.id} data-on={at === i || undefined}>
            <Clip src={`/w3/demo/${s.id}.mp4`} poster={`/w3/demo/${s.id}.jpg`} label={s.alt} width={680} height={840} play={at === i} />
          </div>
        ))}
      </div>
    </div>
  );
}
