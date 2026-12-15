"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// The desktop QR tile, with a bit of character: it runs away from the mouse.
// It only ever moves with a transform, so nothing on the page shifts, and it
// only moves into empty space (checked against what is actually on screen),
// so it never covers text, buttons, pictures or cards. Now and then it says
// "Scan here on your phone to download." Reduced motion: it stays put.

const NEAR = 120; // px from the tile's edge at which it starts to run
const RANGE = 340; // how far from home it may wander
const PAD = 14; // empty margin it keeps around itself (covers the tilt)
const SAY = "Scan here on your phone to download.";

type Pt = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

const SOLID = new Set([
  "IMG", "VIDEO", "SVG", "CANVAS", "PICTURE", "IFRAME", "BUTTON", "INPUT", "TEXTAREA", "SELECT", "A",
]);

const hits = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

const seen = (el: Element) =>
  typeof el.checkVisibility === "function"
    ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    : true;

// Everything on screen it must not cover, inside `area`: every bit of text,
// every picture, video, link and control, and every card (anything with its
// own fill or border that is narrower than the page). Full-width bands are
// page background. Decoration that is aria-hidden and click-through is too.
function obstacles(area: Box, self: Element): Box[] {
  const out: Box[] = [];
  const vw = window.innerWidth;
  const skip = (el: Element) => self.contains(el) || !!el.closest('[aria-hidden="true"].pointer-events-none');
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || !hits(r, area)) continue;
    if (skip(el)) continue;
    const tag = el.tagName.toUpperCase();
    if (SOLID.has(tag)) {
      if (seen(el)) out.push(r);
      continue;
    }
    if (r.width >= vw * 0.9) continue;
    const cs = getComputedStyle(el);
    const filled =
      (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") ||
      cs.backgroundImage !== "none" ||
      parseFloat(cs.borderTopWidth) > 0 ||
      cs.boxShadow !== "none";
    if (filled && seen(el)) out.push(r);
  }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent || !n.textContent.trim()) continue;
    const parent = n.parentElement;
    if (!parent || skip(parent) || !seen(parent)) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width > 0 && hits(r, area)) out.push(r);
    }
  }
  return out;
}

function boxIsEmpty(b: Box, obs: Box[]): boolean {
  if (b.left < PAD || b.top < PAD || b.right > window.innerWidth - PAD || b.bottom > window.innerHeight - PAD) {
    return false;
  }
  const grown = { left: b.left - PAD, top: b.top - PAD, right: b.right + PAD, bottom: b.bottom + PAD };
  return !obs.some((o) => hits(grown, o));
}

// The area it could ever reach from home, plus its own size and margin.
const reach = (home: Box): Box => ({
  left: home.left - RANGE - 200,
  top: home.top - RANGE - 200,
  right: home.right + RANGE + 200,
  bottom: home.bottom + RANGE + 200,
});

const shift = (b: Box, d: Pt): Box => ({ left: b.left + d.x, right: b.right + d.x, top: b.top + d.y, bottom: b.bottom + d.y });

export default function RunawayQr({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const [off, setOff] = useState<Pt>({ x: 0, y: 0 });
  const [tilt, setTilt] = useState(0);
  const [talking, setTalking] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [instant, setInstant] = useState(false);
  const offRef = useRef<Pt>({ x: 0, y: 0 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let lastMove = 0;
    let lastSaid = -Infinity;
    let homeTimer: number | undefined;
    let talkTimer: number | undefined;
    let tiltTimer: number | undefined;

    const moveTo = (d: Pt) => {
      setTalking(false);
      const cur = offRef.current;
      setTilt(Math.max(-6, Math.min(6, (d.x - cur.x) * 0.05)));
      window.clearTimeout(tiltTimer);
      tiltTimer = window.setTimeout(() => setTilt(0), 320);
      offRef.current = d;
      setOff(d);
    };

    // Where the bubble would be if the tile moved by `d`.
    const bubbleBox = (d: Pt): Box | null => {
      const b = bubble.current;
      if (!b) return null;
      // offsetLeft/Top are layout positions inside the tile, untouched by
      // the transform, so this is where the bubble will be at offset d.
      const anchor = el.parentElement!.getBoundingClientRect();
      const left = anchor.left + b.offsetLeft + d.x;
      const top = anchor.top + b.offsetTop + d.y;
      return { left, top, right: left + b.offsetWidth, bottom: top + b.offsetHeight };
    };

    // Speak only once it has stopped, and only if the words land on empty
    // space. Any move hides them at once (no fade), so they never trail over
    // anything.
    let sayTimer: number | undefined;
    const maybeSay = (d: Pt) => {
      window.clearTimeout(sayTimer);
      const now = performance.now();
      if (now - lastSaid < 7000 || Math.random() > 0.45) return;
      sayTimer = window.setTimeout(() => {
        const cur = offRef.current;
        if (cur.x !== d.x || cur.y !== d.y) return;
        const bb = bubbleBox(d);
        if (!bb || !boxIsEmpty(bb, obstacles(reach(bb), el))) return;
        lastSaid = performance.now();
        setTalking(true);
        window.clearTimeout(talkTimer);
        talkTimer = window.setTimeout(() => setTalking(false), 2600);
      }, 450);
    };

    // Back to the start. Slide if the way is clear; otherwise fade out, jump
    // and fade back in, so it never passes over anything.
    let hopTimer: number | undefined;
    const goHome = (mustHop: boolean) => {
      const cur = offRef.current;
      if (cur.x === 0 && cur.y === 0) return;
      setTalking(false);
      const anchor = el.parentElement!.getBoundingClientRect();
      const home: Box = { left: anchor.left, top: anchor.top, right: anchor.left + el.offsetWidth, bottom: anchor.top + el.offsetHeight };
      const obs = mustHop ? [] : obstacles(reach(home), el);
      const clear = !mustHop && [0.25, 0.5, 0.75].every((t) => boxIsEmpty(shift(home, { x: cur.x * (1 - t), y: cur.y * (1 - t) }), obs));
      if (clear) {
        moveTo({ x: 0, y: 0 });
        return;
      }
      setHidden(true);
      window.clearTimeout(hopTimer);
      hopTimer = window.setTimeout(() => {
        setInstant(true);
        offRef.current = { x: 0, y: 0 };
        setOff({ x: 0, y: 0 });
        setTilt(0);
        hopTimer = window.setTimeout(() => {
          setInstant(false);
          setHidden(false);
        }, 40);
      }, 430);
    };

    const goHomeLater = () => {
      window.clearTimeout(homeTimer);
      homeTimer = window.setTimeout(() => goHome(false), 3500);
    };

    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastMove < 60) return;
      // Work from where it is heading, not where the animation has got to:
      // home is the untransformed spot (its parent anchor never moves).
      const anchor = el.parentElement!.getBoundingClientRect();
      const home: Box = { left: anchor.left, top: anchor.top, right: anchor.left + el.offsetWidth, bottom: anchor.top + el.offsetHeight };
      const cur = offRef.current;
      const box = shift(home, cur);
      const dx = Math.max(box.left - e.clientX, 0, e.clientX - box.right);
      const dy = Math.max(box.top - e.clientY, 0, e.clientY - box.bottom);
      if (Math.hypot(dx, dy) > NEAR) return;
      lastMove = now;

      const cx = (box.left + box.right) / 2;
      const cy = (box.top + box.bottom) / 2;
      const away = Math.atan2(cy - e.clientY, cx - e.clientX || 0.01);

      // Try running straight away first, then at wider and wider angles,
      // at a few distances. Keep the free spot that ends up farthest from
      // the cursor.
      const obs = obstacles(reach(home), el);
      let best: { d: Pt; score: number } | null = null;
      for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) {
        for (const step of [170, 120, 240, 80]) {
          const a = away + turn;
          let d = { x: cur.x + Math.cos(a) * step, y: cur.y + Math.sin(a) * step };
          const dist = Math.hypot(d.x, d.y);
          if (dist > RANGE) d = { x: (d.x / dist) * RANGE, y: (d.y / dist) * RANGE };
          const cand = shift(home, d);
          if (!boxIsEmpty(cand, obs)) continue;
          // The trip there must be clear too, or it would slide over things.
          let clear = true;
          for (const t of [0.25, 0.5, 0.75]) {
            const mid = { x: cur.x + (d.x - cur.x) * t, y: cur.y + (d.y - cur.y) * t };
            if (!boxIsEmpty(shift(home, mid), obs)) {
              clear = false;
              break;
            }
          }
          if (!clear) continue;
          const ccx = (cand.left + cand.right) / 2;
          const ccy = (cand.top + cand.bottom) / 2;
          const score = Math.hypot(ccx - e.clientX, ccy - e.clientY) - Math.abs(turn) * 30;
          if (!best || score > best.score) best = { d, score };
        }
        if (best && Math.abs(turn) >= 1) break;
      }
      if (!best) return;
      moveTo(best.d);
      maybeSay(best.d);
      goHomeLater();
    };

    // Scrolling moves things under it (the fixed nav, for one). If its spot
    // is no longer empty, go home.
    const onScroll = () => {
      const cur = offRef.current;
      if (cur.x === 0 && cur.y === 0) return;
      const anchor = el.parentElement!.getBoundingClientRect();
      const box = shift({ left: anchor.left, top: anchor.top, right: anchor.left + el.offsetWidth, bottom: anchor.top + el.offsetHeight }, cur);
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      if (!boxIsEmpty(box, obstacles(reach(box), el))) goHome(true);
    };
    const onResize = () => goHome(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(homeTimer);
      window.clearTimeout(talkTimer);
      window.clearTimeout(tiltTimer);
      window.clearTimeout(hopTimer);
      window.clearTimeout(sayTimer);
    };
  }, []);

  return (
    <div
      ref={root}
      className={`relative flex flex-col items-center gap-1.5 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${instant ? "" : "transition-[transform,opacity] duration-[420ms]"} ${hidden ? "opacity-0" : "opacity-100"}`}
      style={{ transform: `translate(${off.x}px, ${off.y}px) rotate(${tilt}deg)` }}
    >
      <p
        ref={bubble}
        aria-hidden={!talking}
        className={`pointer-events-none absolute bottom-full left-[calc(50%-90px)] mb-2 w-[180px] text-center text-[0.85rem] leading-tight font-bold text-[#FFB224] [text-shadow:0_1px_10px_rgba(30,8,12,0.6)] ${talking ? "opacity-100 transition-opacity duration-200" : "opacity-0"}`}
      >
        {SAY}
      </p>
      {children}
    </div>
  );
}
