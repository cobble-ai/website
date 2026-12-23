"use client";

import { useEffect, useRef, useState } from "react";

// The page as one edit. A track of clip blocks, one per section, each as wide
// as its share of the page. A 2px playhead moves with the scroll position at
// constant speed (ease-linear: it is scroll, nothing eased). Tap a block to
// jump to its section. Desktop and tablet only; phones get the plain nav.
// It also promotes the nav's "Get the app" to the primary button while no
// other download button is on screen (one orange thing per screen).
export type TrackSection = { id: string; label: string };

export function Track({ sections }: { sections: TrackSection[] }) {
  const [widths, setWidths] = useState<number[]>(() => sections.map(() => 1));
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
  }, [sections]);

  useEffect(() => {
    const ctas = Array.from(document.querySelectorAll("#hero-dl, #end-dl"));
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      document.documentElement.toggleAttribute("data-v2-promote", seen.size === 0);
    });
    ctas.forEach((c) => io.observe(c));
    return () => {
      io.disconnect();
      document.documentElement.removeAttribute("data-v2-promote");
    };
  }, []);

  return (
    <nav className="v2t" aria-label="Sections">
      <div className="v2t-bar" ref={bar}>
        {sections.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} aria-label={s.label} className="v2t-clip" style={{ flexGrow: widths[i] }} data-active={i === active} aria-current={i === active ? "true" : undefined}>
            <span className="v2t-label">{s.label}</span>
          </a>
        ))}
        <span className="v2t-head" ref={head} aria-hidden="true" />
      </div>
    </nav>
  );
}
