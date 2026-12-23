"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useScrub, useTheme } from "../_shared/hooks";
import { CUT_AT, FAR, LINES, LIT, OUT, TAIL, PHONE, WIDE, camera, clamp, ease, mapAt, slot, span, tile, turn, unroll, words, type Layout } from "./world";

type Pt = [number, number];
const RAMP = " .:-=+*#%@";
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const COLS = 40;
const ROWS = 22;
/** The two large clips get more, so their characters stay small enough to make a picture. */
const grid = (l: Layout, i: number): Pt => (l === WIDE && i === 6 ? [72, 40] : l === WIDE && i === 0 ? [54, 30] : [COLS, ROWS]);
/** The same for the reel on the first screen. */
const [OC, OR] = [30, 53];

/** Where each printed letter stands, in canvas pixels, given where the canvas's zero point is. */
function measure(el: HTMLElement, zero: DOMRect): [number, number, string][] {
  const z = el.getBoundingClientRect().width / el.offsetWidth || 1;
  const text = el.firstChild!;
  const r = document.createRange();
  return Array.from(el.textContent ?? "").flatMap((ch, n): [number, number, string][] => {
    if (ch === " ") return [];
    r.setStart(text, n);
    r.setEnd(text, n + 1);
    const q = r.getBoundingClientRect();
    return [[((q.left + q.right) / 2 - zero.left) / z, ((q.top + q.bottom) / 2 - zero.top) / z, ch]];
  });
}
/** Points every `gap` px along a line through pts that only runs straight across or down, with round corners. */
function dots(pts: Pt[], gap: number, down = false): Pt[] {
  const out: Pt[] = [];
  const c = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const on: Pt[] = [pts[0]];
  for (const b of pts.slice(1)) {
    const a = on[on.length - 1];
    if (Math.abs(a[0] - b[0]) > 1 && Math.abs(a[1] - b[1]) > 1) on.push(down ? [a[0], (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, a[1]], down ? [b[0], (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, b[1]]);
    on.push(b);
  }
  let d = `M${on[0]}`;
  for (let i = 1; i < on.length - 1; i++) {
    const [a, m, b] = [on[i - 1], on[i], on[i + 1]];
    const [la, lb] = [Math.hypot(a[0] - m[0], a[1] - m[1]), Math.hypot(b[0] - m[0], b[1] - m[1])];
    const r = Math.min(36, la / 2, lb / 2);
    const to = (q: Pt, len: number) => `${m[0] + ((q[0] - m[0]) * r) / len},${m[1] + ((q[1] - m[1]) * r) / len}`;
    if (r > 0.5) d += ` L${to(a, la)} Q${m} ${to(b, lb)}`;
  }
  d += ` L${on[on.length - 1]}`;
  c.setAttribute("d", d);
  const len = c.getTotalLength();
  for (let s = 0; s <= len; s += gap) {
    const q = c.getPointAtLength(s);
    out.push([q.x, q.y]);
  }
  return out;
}

export function Canvas({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const ink = useRef<{ theme: string; dot: string; text: string; face: string } | null>(null);
  const reduced = useReducedMotion();
  const theme = useTheme();
  const st = useRef<{ p: number; /** The last screen of scroll, 0 to 1. */ tail: number; pan: Pt; tones: number[][]; /** Where each printed letter of each line stands. */ letters: [number, number, string][][]; /** The first screen: the told line, and the frame its letters fill. */ told: { at: [number, number, string][]; box: { x: number; y: number; w: number; h: number }; fs: number; /** The right edge and the bottom of the box it was typed in. */ edge: number; foot: number } | null; intro: number; toldTones: number[]; l: Layout; paths: Pt[][]; webs: { pts: Pt[]; word: string; side: number; el: HTMLElement }[]; stops: { el: HTMLElement; x: number; w: number }[] } | null>(null);

  const paint = useCallback(() => {
    const s = st.current;
    const w = world.current;
    const c = cv.current;
    if (!s || !w || !c) return;
    const { p, l } = s;
    const [vw, vh] = [c.clientWidth, c.clientHeight];
    const fit = Math.min(vw / l.vw, vh / l.vh);
    const cam = camera(l, p);
    // At the very start the canvas is at its real size, so the first screen is ordinary page text.
    const k = cam.s * (1 + (fit - 1) * span(p, 0.03, 0.1));
    const ox = vw / 2 - cam.x * k + s.pan[0];
    const oy = vh / 2 - cam.y * k + s.pan[1];
    w.style.transform = `translate(${ox}px,${oy}px) scale(${k})`;

    const stage = c.parentElement!;
    if (stage.hasAttribute("data-far") !== p > FAR) {
      stage.toggleAttribute("data-far", p > FAR);
      window.dispatchEvent(new CustomEvent("n4-far", { detail: p > FAR }));
    }
    stage.toggleAttribute("data-out", p > 0.01);
    const map = l === WIDE ? mapAt(p) : 0;
    w.style.setProperty("--map", String(map));
    // The words beside the reel are gone before anything starts to move.
    w.style.setProperty("--said", String(1 - span(p, 0.955, 0.9595)));
    // The words under the clips are gone before the clips fly over them.
    w.style.setProperty("--lines", String(1 - span(p, 0.734, 0.7405)));
    // On the way back to the map every piece moves under its name, and grows.
    if (l === WIDE)
      w.querySelectorAll<HTMLElement>("[data-map]").forEach((el) => {
        const [x, y, wd] = el.dataset.map!.split(",").map(Number);
        const at = (n: string) => parseFloat(el.style.getPropertyValue(n));
        el.style.transform = map ? `translate(${(x - at("--x")) * map}px,${(y - at("--y")) * map}px) scale(${1 + (wd / at("--w") - 1) * map})` : "";
      });
    // The map: the line lights one step after the other, and the reel plays from the top when it gets there.
    w.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => el.toggleAttribute("data-dim", p > 0.97 && s.tail < LIT[Number(el.dataset.step)]));
    const end = s.tail >= LIT[7];
    if (end !== w.hasAttribute("data-end")) {
      w.toggleAttribute("data-end", end);
      const v = w.querySelector<HTMLVideoElement>(l === WIDE ? ".n4-reel video" : ".n4-map video");
      if (v && end) {
        v.currentTime = 0;
        v.play().catch(() => {});
      }
    }
    // At a stop only that stop is on screen: whatever belongs to the next one waits at the
    // edges of a 1440 screen. A piece stays whole for as long as any of it is inside.
    s.stops.forEach(({ el, x, w: wd }) => el.toggleAttribute("data-away", l === WIDE && !map && Math.abs(x - cam.x) > (el.classList.contains("n4-src") ? 1000 : wd / 2 + 728 / cam.s)));

    // Pieces that wait for their moment.
    w.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const on = p >= Number(el.dataset.at);
      if (on !== el.hasAttribute("data-on")) el.toggleAttribute("data-on", on);
      if (el instanceof HTMLElement && el.dataset.video !== undefined) {
        const v = el.querySelector("video");
        const live = on && p >= Number(el.dataset.play ?? 0) && p < Number(el.dataset.until ?? 2);
        if (v && live && v.paused && !v.ended) v.play().catch(() => {});
        else if (v && !live && !v.paused) v.pause();
      }
    });
    // The check is turned by the scroll itself: the press, then seven out of seven.
    w.querySelectorAll<HTMLElement>("[data-scrub]").forEach((el) => {
      const v = el.querySelector("video");
      const [a, b, t0, t1, cutA, cutB] = el.dataset.scrub!.split(",").map(Number);
      el.toggleAttribute("data-done", p >= a + (b - a) * 0.72); // the panel closes up once there's nothing left in it
      if (!v || p < a - 0.12 || p > b + 0.12) return;
      if (v.preload !== "auto") v.preload = "auto";
      // The app's own second of thinking is skipped.
      const u = t0 + (t1 - t0 - (cutB - cutA)) * span(p, a, b);
      const t = u > cutA ? u + cutB - cutA : u;
      if (v.readyState && !v.seeking && Math.abs(v.currentTime - t) > 0.04) v.currentTime = t;
    });
    // Clips: each plays in its slot on the board, then goes to the app's timeline.
    const q = span(p, CUT_AT[0], CUT_AT[1]);
    w.querySelectorAll<HTMLElement>("[data-slot]").forEach((el) => {
      const i = Number(el.dataset.slot);
      const on = turn(p, i) > 0.94;
      const box = slot(l, i);
      // A clip that has left the screen stops: phones have one decoder to spare, not five.
      const live = on && p < CUT_AT[0] && (box.y + box.h) * k + oy > 0 && box.y * k + oy < vh;
      if (on === el.hasAttribute("data-on") && live === el.hasAttribute("data-live")) return;
      el.toggleAttribute("data-on", on);
      el.toggleAttribute("data-live", live);
      const v = el.querySelector("video");
      if (live) v?.play().catch(() => {});
      else v?.pause();
    });
    w.querySelectorAll<HTMLElement>("[data-tile]").forEach((el) => {
      const i = Number(el.dataset.tile);
      const t = tile(l, i, q);
      // The clip itself goes: its place on the board is empty until the map puts it back.
      w.querySelector(`[data-slot="${i}"]`)!.toggleAttribute("data-gone", t.off && !map);
      el.style.transform = `translate(${t.x}px,${t.y}px)`;
      el.style.width = `${t.w}px`;
      el.style.height = `${t.h}px`;
      el.style.visibility = t.off && p < CUT_AT[1] + 0.02 ? "visible" : "hidden";
      el.style.opacity = String(1 - span(p, CUT_AT[1] + 0.004, CUT_AT[1] + 0.018));
    });

    // Dots and characters.
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(vw * dpr) || c.height !== Math.round(vh * dpr)) {
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
    }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    // Reading styles makes the browser lay the page out again: once per colour mode is enough.
    if (ink.current?.theme !== theme) {
      const css = getComputedStyle(c);
      ink.current = { theme, dot: css.getPropertyValue("--dither-dot"), text: css.getPropertyValue("--accent-text"), face: css.fontFamily };
    }
    const { dot: orange, text: accent, face } = ink.current;
    const X = (x: number) => x * k + ox;
    const Y = (y: number) => y * k + oy;
    const seen = (x: number, y: number) => x > -20 && x < vw + 20 && y > -20 && y < vh + 20;
    g.fillStyle = orange;
    const R = Math.max(1.1, 2.1 * Math.min(1, k * 1.2));
    const line = (pts: Pt[], t: number, gap?: { x: number; y: number; w: number }, r = R) => {
      const n = Math.floor(pts.length * t);
      const skip = k < 0.45 ? 2 : 1;
      g.beginPath();
      for (let i = 0; i < n; i += skip) {
        const [x, y] = [X(pts[i][0]), Y(pts[i][1])];
        if (!seen(x, y) || (gap && Math.abs(x - gap.x) < gap.w && Math.abs(y - gap.y) < 13)) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, 7);
      }
      g.fill();
    };
    s.paths.forEach((pts, i) => {
      const r = l.route[i];
      g.globalAlpha = r.map ? 1 : 1 - map;
      if (g.globalAlpha) line(pts, r.map ? span(s.tail, r.a, r.b) : ease(span(p, r.a, r.b)), undefined, r.map && l === WIDE ? 1.7 : R);
    });
    // The web of sources: lines come in, then words travel along them to the chat.
    // They stand further out while the camera is back, so a word has room on its line.
    const go = span(p, 0.05, 0.15);
    const out = ease(span(p, 0.03, 0.085)) * (1 - ease(span(p, 0.145, 0.175))) * (l === WIDE ? 150 : 40);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `500 ${Math.max(13, 22 * k)}px ${MONO}`;
    const shows = (l === WIDE ? vw >= 1240 : vw < 500 || vh > 899) ? 1 : span(p, 0.01, 0.03); // no pictures beside the box yet, no lines
    g.globalAlpha = shows;
    s.webs.forEach(({ pts: base, word, side, el }, i) => {
      // On a phone the pictures above the box are under the bar until it zooms out: so are their lines.
      g.globalAlpha = shows * (vw < 500 && side < 0 ? span(p, 0.03, 0.06) : 1);
      el.style.marginLeft = l === WIDE ? `${side * out}px` : "";
      el.style.marginTop = l === WIDE ? "" : `${side * out}px`;
      const n = base.length - 1;
      const far = out / 10;
      const [fx, fy] = base[0];
      // The line keeps its bend and grows a straight end.
      const pts: Pt[] = [...Array.from({ length: Math.round(far) }, (_, j): Pt => (l === WIDE ? [fx + side * (out - j * 10), fy] : [fx, fy + side * (out - j * 10)])), ...base];
      // Phones: one word above and one below at a time. Wide: all six, a beat apart.
      const t = l === WIDE ? clamp(go * 1.5 - i * 0.08) : clamp(go * 3.6 - (i % 3) * 1.3);
      if (t <= 0 || t >= 1) return line(pts, 1);
      // A word never touches the picture it comes from.
      const clear = l === WIDE ? Math.ceil((g.measureText(word).width / 2 / k + 14) / 10) : 0;
      const at = pts[Math.min(pts.length - 1, Math.max(clear, Math.floor((l === WIDE ? 0.24 + t * 0.4 : 0.2 + t * 0.55) * (n + far))))];
      const [x, y] = [X(at[0]), Y(at[1])];
      line(pts, 1, { x, y, w: g.measureText(word).width / 2 + 8 });
      g.fillStyle = accent;
      g.fillText(word, x, y);
      g.fillStyle = orange;
    });
    g.globalAlpha = 1;
    const isLight = theme === "light";
    /** Letters break up, fly across and fill a frame with a picture. t: 0 to 1. */
    const fly = (t: number, tones: number[] | undefined, at: [number, number, string][] | undefined, box: { x: number; y: number; w: number; h: number }, cols: number, rows: number, fs: number, path: "bend" | "sway" | "line" | "side" | "hop") => {
      if (t <= 0 || t >= 0.94 || !tones?.length || !at?.length) return; // the clip itself takes over at 0.94
      const [cw, ch] = [box.w / cols, box.h / rows];
      // A dark clip would be a solid block of ink on the light page: hold the average down.
      const mean = isLight ? tones.reduce((a, v) => a + Math.pow(1 - v, 1.2), 0) / tones.length : 0;
      const hold = mean > 0.5 ? 0.5 / mean : 1;
      const round = new Path2D(); // all the dots at once
      let font = "";
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const n = y * cols + x;
          let v = tones[n];
          v = isLight ? Math.pow(1 - v, 1.2) * hold : Math.pow(v, 0.8) * 1.2;
          const rnd = ((n * 7919) % 101) / 101;
          const f = ease(clamp((t - 0.09 - rnd * 0.28) / 0.45));
          // Every letter starts exactly on the printed one, in its own type.
          const [sx, sy, letter] = at[n % at.length];
          const dx = box.x + (x + 0.5) * cw;
          const dy = box.y + (y + 0.5) * ch;
          // The first line has a heading above it: its letters go sideways first, then spread.
          const [fx, fy] = path === "bend" ? [Math.pow(f, 0.6), f * f * f] : path === "side" ? [Math.pow(f, 0.4), f ** 5] : path === "hop" ? (f < 0.5 ? [0, 0] : [1, 1]) : [f, f];
          // On a phone the way down is full of words and a button: the letters go out in the box and come up in the frame.
          if (path === "hop") g.globalAlpha = Math.abs(f * 2 - 1);
          const px = X(sx + (dx - sx) * fx);
          const py = Y(sy + (dy - sy) * fy - Math.sin(f * 3.14) * (path === "sway" ? 26 : 0) * (rnd - 0.3));
          // In the dense ones the extra letters only show once they're on their way, or the words turn into a scribble.
          if (!seen(px, py) || (n >= at.length && f < (cols > COLS ? 0.3 : 0.05))) continue;
          const glyph = f < 0.6 ? letter : RAMP[Math.floor(clamp(v, 0, 0.999) * 10)];
          const toDot = span(t, 0.74, 0.9);
          if (toDot > rnd) {
            const r = Math.sqrt(clamp(v)) * cw * 0.5 * k;
            round.moveTo(px + r, py);
            round.arc(px, py, r, 0, 7);
          } else {
            const size = Math.round((fs + (Math.max(6, ch * (isLight ? 1.3 : 1.15)) - fs) * Math.min(1, f * 5)) * k * 2) / 2;
            const want = f < 0.2 ? `500 ${size}px ${face}` : `${isLight ? 700 : 500} ${size}px ${MONO}`;
            if (want !== font) g.font = font = want;
            g.fillText(glyph, px, py);
          }
        }
      g.globalAlpha = 1;
      g.fill(round);
    };
    // A line becomes a shot.
    LINES.forEach((ln, i) => {
      const t = turn(p, i);
      const el = w.querySelector<HTMLElement>(`[data-line="${i}"]`);
      if (el) {
        el.toggleAttribute("data-spent", t > 0.12);
        el.toggleAttribute("data-flying", t > 0 && t < 0.8);
      }
      fly(t, s.tones[i], s.letters[i], slot(l, i), ...grid(l, i), words(l, i).fs, l === WIDE ? (i ? "sway" : "bend") : "line");
    });
    // The same thing once on the first screen, by itself: what you told it becomes the reel.
    if (s.told) {
      const t = Math.max(s.intro, span(p, 0.004, 0.03));
      stage.dataset.told = t <= 0 ? "wait" : t < 0.94 ? "fly" : "done";
      if (t > 0 && l === WIDE) {
        const y = s.told.box.y + s.told.box.h * 0.6;
        const x1 = s.told.box.x - 8;
        g.globalAlpha = 1 - map;
        for (let x = x1; x > s.told.edge; x -= 10) {
          g.beginPath();
          g.arc(X(x), Y(y), R, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      } else if (l !== WIDE && p > 0.06 && p < 0.3) {
        // On a phone the box and the clip are joined once the button has left.
        g.globalAlpha = span(p, 0.06, 0.075);
        g.beginPath();
        for (let y = s.told.foot; y < s.told.box.y - 6; y += 10) {
          g.moveTo(X(0) + R, Y(y));
          g.arc(X(0), Y(y), R, 0, 7);
        }
        g.fill();
        g.globalAlpha = 1;
      }
      const [cols, rows] = l === WIDE ? [OC, OR] : [COLS, ROWS];
      fly(t, l === WIDE ? s.toldTones : s.tones[0], s.told.at, s.told.box, cols, rows, s.told.fs, l === WIDE ? "side" : "hop");
      const out = w.querySelector<HTMLElement>(".n4-out")!;
      if (t >= 0.94 !== out.hasAttribute("data-on")) {
        out.toggleAttribute("data-on", t >= 0.94);
        const v = out.querySelector<HTMLVideoElement>(l === WIDE ? ".n4-out-d" : ".n4-out-m");
        if (t >= 0.94 && p < 0.1) v?.play().catch(() => {});
      }
    }
  }, [theme]);

  useEffect(() => {
    if (reduced) return;
    const setup = () => {
      const hero = world.current?.querySelector<HTMLElement>(".n4-hero");
      const half = (hero?.offsetHeight ?? 560) / 2;
      const small = window.innerWidth < 1000;
      // Phones start with the words just under the bar, and a row of pictures below them.
      const y = window.innerHeight / 2 - half - 80;
      const l = small ? { ...PHONE, cams: PHONE.cams.map((c) => (c.p <= 0.03 && window.innerWidth < 500 ? { ...c, y } : c)) } : WIDE;
      // On phones the sources stand clear of whatever height the first screen has.
      if (small)
        world.current?.querySelectorAll<HTMLElement>("[data-src]").forEach((el, i) => {
          const top = i < 3 ? -half - (window.innerWidth < 500 ? 154 : 190)  : half + 34;
          // Moved with translate, so nothing counts as a layout shift.
          el.style.translate = `0px ${top - parseFloat(el.style.getPropertyValue("--my"))}px`;
        });
      else {
        // Between 1240 and 1440 the sources move in with the edges of the screen.
        const dx = clamp((window.innerWidth - 1440) / 2, -86, 90);
        world.current?.querySelectorAll<HTMLElement>("[data-src]").forEach((el, i) => {
          const dy = parseFloat(el.style.getPropertyValue("--y")) * (clamp(window.innerHeight / 900, 0.72, 1) - 1);
          el.style.translate = `${i < 3 ? -dx : dx}px ${dy}px`;
        });
      }
      const webs = Array.from(world.current?.querySelectorAll<HTMLElement>("[data-src]") ?? []).map((el) => {
        const cs = getComputedStyle(el);
        const [tx, ty] = cs.translate.split(" ").map((v) => parseFloat(v) || 0);
        const x = parseFloat(cs.left) + tx;
        const y = parseFloat(cs.top) + (ty ?? 0);
        const [w, h] = [el.offsetWidth, el.offsetHeight];
        const cx = x + w / 2;
        const cy = y + h / 2;
        const wide = l === WIDE;
        const from: Pt = wide ? [cx > 0 ? x - 10 : x + w + 10, cy] : [cx, cy > 0 ? y - 8 : y + h + 8];
        const to: Pt = wide ? [(cx > 0 ? 1 : -1) * ((hero?.querySelector<HTMLElement>(".n4-chat")?.offsetWidth ?? 750) / 2 + 10), Math.abs(cy) < 150 ? cy : cy < 0 ? -30 : 110] : [cx * 0.5, cy > 0 ? half + 16 : -half - 16];
        return { pts: dots([from, to], 10, !wide), word: el.dataset.src ?? "", side: (wide ? cx > 0 : cy > 0) ? 1 : -1, el };
      });
      const old = st.current;
      // The told line and its frame. In between phone and wide there's no room beside the box, so no flight.
      const roomy = l === WIDE ? window.innerWidth >= 1240 : window.innerWidth < 500 || window.innerHeight >= 900;
      const out = world.current?.querySelector<HTMLElement>(".n4-out");
      const say = world.current?.querySelector<HTMLElement>(".n4-told");
      let told: NonNullable<typeof st.current>["told"] = null;
      if (roomy && out && say) {
        const dx = l === WIDE ? clamp((window.innerWidth - 1440) / 2, -86, 90) : 0;
        const [bx, by, bw] = l === WIDE ? [OUT[0] + dx, OUT[1], OUT[2]] : [-167, half + 18, 334];
        const box = { x: bx, y: by, w: bw, h: l === WIDE ? (bw * 16) / 9 : (bw * 9) / 16 };
        out.style.translate = `${box.x - parseFloat(out.style.getPropertyValue(l === WIDE ? "--x" : "--mx"))}px ${box.y - parseFloat(out.style.getPropertyValue(l === WIDE ? "--y" : "--my"))}px`;
        const at = old?.told?.at.length && old.p > 0.02 ? old.told.at : measure(say, world.current!.getBoundingClientRect());
        const chat = hero!.querySelector<HTMLElement>(".n4-chat")!;
        told = { at, box, fs: parseFloat(getComputedStyle(say).fontSize), edge: chat.offsetWidth / 2 + 6, foot: chat.offsetTop + chat.offsetHeight - half + 10 };
      }
      const stops = Array.from(world.current?.querySelectorAll<HTMLElement>(":scope > .n4-at") ?? []).map((el) => ({ el, x: el.offsetLeft + el.offsetWidth / 2, w: el.offsetWidth }));
      // The printed letters, measured, in canvas pixels.
      const letters = LINES.map((_, i) => {
        const p = world.current!.querySelector<HTMLElement>(`[data-line="${i}"] p`)!;
        const box = p.getBoundingClientRect();
        const z = box.width / p.offsetWidth || 1;
        const el = p.parentElement!;
        const text = p.firstChild!;
        const r = document.createRange();
        return Array.from(p.textContent ?? "").flatMap((ch, n): [number, number, string][] => {
          if (ch === " ") return [];
          r.setStart(text, n);
          r.setEnd(text, n + 1);
          const q = r.getBoundingClientRect();
          return [[el.offsetLeft + p.offsetLeft + ((q.left + q.right) / 2 - box.left) / z, el.offsetTop + p.offsetTop + ((q.top + q.bottom) / 2 - box.top) / z, ch]];
        });
      });
      st.current = { stops, letters, told, intro: old?.intro ?? 0, toldTones: old?.toldTones ?? [], p: old?.p ?? 0, tail: old?.tail ?? 0, pan: [0, 0], tones: old?.tones ?? [], l, paths: l.route.map((r) => dots(r.pts, 10)), webs };
      paint();
    };
    setup();
    let live = true;
    const read = (src: string, cols: number, rows: number, done: (t: number[]) => void) => {
      const im = new Image();
      im.src = src;
      return im.decode().then(() => {
        const c = document.createElement("canvas");
        c.width = cols;
        c.height = rows;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(im, 0, 0, cols, rows);
        const d = g.getImageData(0, 0, cols, rows).data;
        if (live && st.current) done(Array.from({ length: cols * rows }, (_, n) => (d[n * 4] * 0.3 + d[n * 4 + 1] * 0.59 + d[n * 4 + 2] * 0.11) / 255));
      }, () => {});
    };
    const lines = LINES.map((_, i) => read(`/w3/canvas/l${i}.jpg`, ...grid(window.innerWidth < 1000 ? PHONE : WIDE, i), (t) => (st.current!.tones[i] = t)));
    // The first screen tells its story by itself, once: a moment to read, then two and a half seconds.
    let raf = 0;
    const wide = window.innerWidth >= 1000;
    const start = (wide ? read("/w3/canvas/out.jpg", OC, OR, (t) => (st.current!.toldTones = t)) : lines[0]).then(() => document.fonts.ready).then(() => {
      if (!live || st.current?.intro) return;
      const t0 = performance.now() + 1200;
      const step = () => {
        const s = st.current;
        if (!live || !s) return;
        s.intro = clamp((performance.now() - t0) / 2600);
        if (s.intro > 0) paint();
        if (s.intro < 1) raf = requestAnimationFrame(step);
      };
      step();
    });
    void start;
    document.fonts.ready.then(() => live && setup());
    const reel = world.current?.querySelector<HTMLVideoElement>(".n4-reel video");
    const said = Array.from(world.current?.querySelectorAll<HTMLElement>("[data-from]") ?? []);
    const say = () => said.forEach((el, i) => el.toggleAttribute("data-now", !!reel && !reel.ended && reel.currentTime > 0 && reel.currentTime >= Number(el.dataset.from) - 0.05 && reel.currentTime < Number(said[i + 1]?.dataset.from ?? 99) - 0.05));
    ["timeupdate", "ended"].forEach((e) => reel?.addEventListener(e, say));
    window.addEventListener("resize", setup);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ["timeupdate", "ended"].forEach((e) => reel?.removeEventListener(e, say));
      window.removeEventListener("resize", setup);
    };
  }, [reduced, paint]);

  const onScrub = useCallback(
    (at: number) => {
      if (!st.current) return;
      const raw = unroll(st.current.l, at);
      st.current.p = Math.min(1, raw / (1 - TAIL));
      st.current.tail = span(raw, 1 - TAIL, 1);
      const [x, y] = st.current.pan;
      st.current.pan = [x * 0.86, y * 0.86]; // a panned canvas drifts back as you scroll on
      if (!reduced) paint();
    },
    [paint, reduced],
  );
  useScrub(root, onScrub);

  // Free panning is a bonus for people with a mouse.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let from: Pt | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("a,button,input,textarea,form,h1,h2,p,.n4-play")) return;
      from = [e.clientX - (st.current?.pan[0] ?? 0), e.clientY - (st.current?.pan[1] ?? 0)];
      el.dataset.drag = "";
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!from || !st.current) return;
      st.current.pan = [e.clientX - from[0], e.clientY - from[1]];
      paint();
    };
    const up = () => {
      from = null;
      delete el.dataset.drag;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [paint, reduced]);

  return (
    <div className="n4-film" ref={root}>
      <div className="n4-stage">
        <div className="n4-world" ref={world}>
          {children}
        </div>
        <canvas ref={cv} aria-hidden="true" />
      </div>
    </div>
  );
}
