"use client";

import { useRef, useState } from "react";

const CHIPS = [
  { id: "left", t: "I left school to build a startup" },
  { id: "pop", t: "Make this line pop" },
  { id: "red", t: "Fast and punchy, big bold red captions" },
];

export function Chat() {
  const [text, setText] = useState("");
  const [note, setNote] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  return (
    <form
      className="n4-chat"
      onSubmit={(e) => {
        e.preventDefault();
        setNote(true);
      }}
    >
      <label className="v-sr" htmlFor="n4-in">
        What happened this week?
      </label>
      <div className="n4-in">
        <input id="n4-in" ref={box} value={text} onChange={(e) => setText(e.target.value)} placeholder="A DM, a bug, a win, a number." autoComplete="off" />
        <button type="submit" aria-label="Send">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M10 16V4M4.5 9.5L10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="n4-chips">
        {CHIPS.map((c) => (
          <button key={c.id} type="button" onClick={() => setText(c.t)}>
            {c.t}
          </button>
        ))}
      </div>
      <p className="n4-note" role="status">
        {note ? "This page is a recorded demo, so nobody read that. The real one runs on your own Claude, on your computer." : ""}
      </p>
    </form>
  );
}
