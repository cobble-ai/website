"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { dayShot } from "@/content/w3";
import { Later } from "./Later";

// Two screens of the iPhone app, rebuilt in HTML from Peter's filmed demo
// (25 Nov, instagram.com/p/DgKvDvxsQDm at 0:28 and 0:31): the words, the order
// and the layout are the app's, the colours are read off our App Store pictures.
// The filmed ones are a camera pointed at a phone, and too soft to use.
// Listed in reference/w3-report.md as rebuilt pieces.

const TALK = ["/w3/raw/f1.webp", "/w3/raw/f3.webp", "/w3/raw/f5.webp", "/w3/left/kept-face.webp", "/w3/raw/f2.webp", "/w3/raw/f4.webp"];
const BROLL = [4, 0, 41, 1, 29, 16].map(dayShot);

export function AddScreen({ on = true }: { on?: boolean }) {
  return (
    <div className="ps" data-on={on || undefined} role="img" aria-label="Cobble on iPhone: Hey! Add your clips here. A row of talking clips, and a row of b-roll.">
      <div className="ps-in ps-add" aria-hidden="true">
        <img className="ps-mascot" src="/v/mascot/happy.svg" alt="" width={86} height={80} />
        <strong>
          Hey! Add your
          <br />
          clips here.
        </strong>
        <div className="ps-card">
          <Row h="Talking clips" src={TALK} at={0} />
          <Row h="B-roll" note="optional" p="Shots to show over your talking." src={BROLL} at={4} />
        </div>
      </div>
    </div>
  );
}
function Row({ h, note, p, src, at }: { h: string; note?: string; p?: string; src: string[]; at: number }) {
  return (
    <>
      <div className="ps-row">
        <b>
          {h} {note && <small>{note}</small>}
        </b>
        <span>+&nbsp; Change</span>
      </div>
      {p && <p>{p}</p>}
      <div className="ps-thumbs">
        {src.map((s, i) => (
          <span key={s} style={{ "--i": i + at } as React.CSSProperties}>
            <Later src={s} />
          </span>
        ))}
      </div>
    </>
  );
}

const Q1 = { q: "How much you on camera, and how much of your shots?", o: ["Mostly me, shots as accents", "Balanced", "Mostly shots, my voice over", "Other…", "You decide"], best: 0, pick: 1 };
const Q2 = { q: "How much should the picture move?", o: ["No zooms", "A slow zoom on key lines", "Quick zooms on key words", "Other…", "You decide"], best: 1, pick: 1 };
/** How long each state stays: question, press, question, press, summary. */
const HOLD = [1100, 420, 1300, 420];

/** Answers two of the app's questions, once. */
export function AskScreen({ play = true, still, onEnd, state }: { play?: boolean; /** Reduced motion: stay on the first question. */ still?: boolean; onEnd?: () => void; state?: number }) {
  const [n, setN] = useState(0);
  const s = state ?? (still ? 0 : n);
  useEffect(() => {
    if (!play || still || state !== undefined) return;
    if (n >= HOLD.length) {
      const t = setTimeout(() => onEnd?.(), 900);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN(n + 1), HOLD[n]);
    return () => clearTimeout(t);
  }, [n, play, still, state, onEnd]);
  const ask = (a: typeof Q1, pressed: boolean) => (
    <>
      <p>{a.q}</p>
      {a.o.map((o, i) => (
        <span key={o} className="ps-opt" data-press={(pressed && i === a.pick) || undefined}>
          {o}
          {i === a.best && <small>Suggested</small>}
        </span>
      ))}
    </>
  );
  return (
    <div className="ps" role="img" aria-label="Cobble on iPhone asks: How much you on camera, and how much of your shots? Balanced. How much should the picture move? A slow zoom on key lines. Then: Make the cut.">
      <div className="ps-in ps-ask" aria-hidden="true" key={s >> 1}>
        {/* Scrolled up as the talk goes on; nothing is left cut in half at the top. */}
        {s < 2 && <p>Got your reference. I’ll match its captions and pace.</p>}
        {s < 2 && <p>Music for this one?</p>}
        <i>Decide later</i>
        {s < 2 ? (
          ask(Q1, s === 1)
        ) : (
          <>
            <p>{Q1.q}</p>
            <i>{Q1.o[Q1.pick]}</i>
            {s < 4 ? (
              ask(Q2, s === 3)
            ) : (
              <>
                <p>{Q2.q}</p>
                <i>{Q2.o[Q2.pick]}</i>
                <div className="ps-card ps-sum">
                  <p>B-roll: balanced, every shot you picked</p>
                  <p>Movement: A slow zoom on key lines</p>
                  <p>Ending: Hard stop on the last word</p>
                  <p>Music: later, add it any time</p>
                  <em>Make the cut</em>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
