"use client";

import { useEffect, useRef } from "react";
import { PlayButton } from "../_shared/PlayButton";
import { useReducedMotion } from "../_shared/hooks";

// V1 hero, right side: the real app. A screen recording of Cobble matching each
// line of a script to the clips shot for it and picking the best one (from
// another project; the label says so). Plays once, then holds its last frame.
// Under it, the way into the centerpiece: "Now make the whole cut".
const APP = { src: "/demos/best-takes.mp4", poster: "/home/best-takes.jpg" };

export function HeroTeaser() {
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    const t = window.setTimeout(() => v.play().catch(() => {}), 400);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="ht-teaser">
      <figure className="ht-app">
        <div className="ht-app-screen">
          <video
            ref={video}
            src={APP.src}
            poster={APP.poster}
            muted
            playsInline
            preload="auto"
            aria-label="Screen recording of Cobble: lines of a script, each with the clips shot for it, and the best clip picked"
            disablePictureInPicture
          />
        </div>
        <figcaption className="ht-app-label">
          Cobble on iPhone. Each line of your script gets the clips you shot for it, and the best one is picked. Screen recording, another project.
        </figcaption>
      </figure>
      <PlayButton video={video} />
      <a className="ht-more" href="#try" data-on="true" onClick={() => window.dispatchEvent(new Event("v1-make"))}>
        Now make a whole cut with our reel
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
  );
}
