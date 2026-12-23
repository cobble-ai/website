"use client";

import { useEffect, useRef, useState } from "react";

// The page as one edit. A track of clip blocks, one per section, each as wide
// as its share of the page. A 2px playhead moves with the scroll position at
// constant speed (ease-linear: it is scroll, nothing eased). Timecodes map the
// page onto the length of the reel. Tap a block to jump to its section.
// Desktop: a strip under the nav. Phones: a slim bar across the top.
export type TrackSection = { id: string; label: string };

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Track({ sections, length }: { sections: TrackSection[]; length: number }) {
  const [widths, setWidths] = useState<number[]>(() => sections.map(() => 1));
  const [starts, setStarts] = useState<number[]>(() => sections.map(() => 0));
  const [active, setActive] = useState(0);
  const head = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight;
      const tops = sections.map((s) => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      const w = tops.map((t, i) => (i < tops.length - 1 ? tops[i + 1] : total) - t);
      setWidths(w.map((x) => Math.max(1, x)));
      setStarts(tops.map((t) => (t / total) * length));
    };
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const k = Math.min(1, Math.max(0, window.scrollY / max));
      if (head.current) head.current.style.transform = `translateX(${(k * (bar.current?.clientWidth ?? 0)).toFixed(1)}px)`;
      const y = window.scrollY + window.innerHeight * 0.4;
      let a = 0;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) a = i;
      });
      setActive(a);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    measure();
    update();
    const ro = new ResizeObserver(() => {
      measure();
      update();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [sections, length]);

  return (
    <nav className="v2t" aria-label="Sections">
      <div className="v2t-bar" ref={bar}>
        {sections.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} className="v2t-clip" style={{ flexGrow: widths[i] }} data-active={i === active} aria-current={i === active ? "true" : undefined}>
            <span className="v2t-tc">{fmt(starts[i])}</span>
            <span className="v2t-label">{s.label}</span>
          </a>
        ))}
        <span className="v2t-head" ref={head} aria-hidden="true" />
      </div>
    </nav>
  );
}
