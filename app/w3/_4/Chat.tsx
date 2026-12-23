"use client";

import { useEffect, useRef, useState } from "react";

// The box in the middle of the canvas. Each prompt plays a real recording. If
// someone types their own words, it says plainly that this page is a recording.
type Flow = { id: string; ask: string; w: number; h: number; parts: { src: string; poster: string; label: string }[]; where: string };

const FLOWS: Flow[] = [
  {
    id: "left",
    ask: "I left school to build a startup",
    w: 1200,
    h: 764,
    where: "Recorded in Cobble on a Mac. Claude’s lines were written for the recording",
    parts: [{ src: "/w3/canvas/flow.mp4", poster: "/w3/canvas/flow.jpg", label: "It finds three ways in" }],
  },
  {
    id: "pop",
    ask: "Make this line pop",
    w: 1060,
    h: 596,
    where: "Filmed in the iPhone app",
    parts: [
      { src: "/w3/demo/line-before.mp4", poster: "/w3/demo/line-before.jpg", label: "Before" },
      { src: "/w3/demo/line-pop.mp4", poster: "/w3/demo/line-pop.jpg", label: "After" },
    ],
  },
  {
    id: "red",
    ask: "Big, bold red captions",
    w: 1060,
    h: 596,
    where: "Filmed in the iPhone app",
    parts: [
      { src: "/w3/demo/line-before.mp4", poster: "/w3/demo/line-before.jpg", label: "Before" },
      { src: "/w3/demo/line-red.mp4", poster: "/w3/demo/line-red.jpg", label: "After" },
    ],
  },
];

export function Chat() {
  const [on, setOn] = useState<string | null>(null);
  const [part, setPart] = useState(0);
  const [text, setText] = useState("");
  const [note, setNote] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  const last = useRef<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const flow = FLOWS.find((f) => f.id === on);

  useEffect(() => {
    if (on) back.current?.focus({ preventScroll: true });
    else if (last.current) document.getElementById(`n4-chip-${last.current}`)?.focus({ preventScroll: true });
    last.current = on;
  }, [on]);
  useEffect(() => {
    video.current?.play().catch(() => {});
  }, [on, part]);

  return (
    <div className="n4-chat" data-playing={flow ? "" : undefined}>
      <form
        inert={!!flow}
        onSubmit={(e) => {
          e.preventDefault();
          setNote(true);
        }}
      >
        <label className="v-sr" htmlFor="n4-in">
          What happened this week?
        </label>
        {/* An example, already told. Its letters fly out and become the reel (Canvas.tsx); then the box is yours. */}
        <p className="n4-told" aria-hidden="true">
          I just dropped out to build a startup.
        </p>
        <textarea
          id="n4-in"
          rows={2}
          value={text}
          placeholder="A DM, a bug, a win, a number…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              setNote(true);
            }
          }}
        />
        <div className="n4-chat-row">
          <p role="status">{note ? "This page is a recorded demo, so nobody read that. The real one runs on your own Claude, on your computer." : "Or play a recording:"}</p>
          <button type="submit" className="n4-send" aria-label="Send">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M10 16V4M4.5 9.5L10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="n4-chips">
          {FLOWS.map((f) => (
            <button
              key={f.id}
              id={`n4-chip-${f.id}`}
              type="button"
              onClick={() => {
                setPart(0);
                setOn(f.id);
              }}
            >
              <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                <path d="M2.5 1.2v9.6L10.5 6z" fill="currentColor" />
              </svg>
              {f.ask}
            </button>
          ))}
        </div>
      </form>
      {flow ? (
        <div className="n4-play" role="group" aria-label={`Recording: ${flow.ask}`}>
          <p className="n4-play-ask">“{flow.ask}”</p>
          <div className="n4-play-pic" style={{ aspectRatio: `${flow.w} / ${flow.h}` }}>
            <video
              key={flow.parts[part].src}
              ref={video}
              src={flow.parts[part].src}
              poster={flow.parts[part].poster}
              width={flow.w}
              height={flow.h}
              muted
              playsInline
              aria-label={flow.parts[part].label}
              onEnded={() => part < flow.parts.length - 1 && setTimeout(() => setPart((n) => Math.min(n + 1, flow.parts.length - 1)), 500)}
            />
          </div>
          <div className="n4-play-foot">
            <p>
              <strong>{flow.parts[part].label}.</strong> {flow.where}.
            </p>
            <button ref={back} type="button" onClick={() => setOn(null)}>
              Back to the box
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
