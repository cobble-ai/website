"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion, useScrub, useTheme } from "../_shared/hooks";
import { CUT_AT, FAR, LINES, LINE_LEN, PHONE, WIDE, camera, clamp, ease, lineAt, span, tile, type Layout } from "./world";

const RAMP = " .:-=+*#%@";
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
const COLS = 40;
const ROWS = 22;

type Pt = [number, number];
/** Points every `gap` px along a smooth line through pts. */
function dots(pts: Pt[], gap: number): Pt[] {
  const out: Pt[] = [];
  const c = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    d += Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? ` C${(a[0] + b[0]) / 2},${a[1]} ${(a[0] + b[0]) / 2},${b[1]} ${b}` : ` C${a[0]},${(a[1] + b[1]) / 2} ${b[0]},${(a[1] + b[1]) / 2} ${b}`;
  }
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
  const reduced = useReducedMotion();
  const theme = useTheme();
  const st = useRef<{ p: number; pan: Pt; tones: number[][]; l: Layout; paths: Pt[][]; webs: { pts: Pt[]; word: string; side: number; el: HTMLElement }[]; stops: { el: HTMLElement; x: number }[] } | null>(null);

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
    const map = l === WIDE ? ease(span(p, 0.95, 0.978)) : 0;
    w.style.setProperty("--map", String(map));
    // On the way back to the map every piece moves under its name, and grows.
    if (l === WIDE)
      w.querySelectorAll<HTMLElement>("[data-map]").forEach((el) => {
        const [x, y, wd] = el.dataset.map!.split(",").map(Number);
        const at = (n: string) => parseFloat(el.style.getPropertyValue(n));
        el.style.transform = map ? `translate(${(x - at("--x")) * map}px,${(y - at("--y")) * map}px) scale(${1 + (wd / at("--w") - 1) * map})` : "";
      });
    // At a stop only that stop is on screen: whatever belongs to the next one waits.
    s.stops.forEach(({ el, x }) => el.toggleAttribute("data-away", l === WIDE && !map && Math.abs(x - cam.x) > (el.classList.contains("n4-src") ? 1000 : 640)));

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
      const [a, b, t0, t1] = el.dataset.scrub!.split(",").map(Number);
      if (!v || p < a - 0.12 || p > b + 0.12) return;
      if (v.preload !== "auto") v.preload = "auto";
      const t = t0 + (t1 - t0) * span(p, a, b);
      if (v.readyState && !v.seeking && Math.abs(v.currentTime - t) > 0.04) v.currentTime = t;
    });
    // Clips: each plays in its slot on the board, then a copy flies to the reel.
    const q = span(p, CUT_AT[0], CUT_AT[1]);
    w.querySelectorAll<HTMLElement>("[data-slot]").forEach((el) => {
      const i = Number(el.dataset.slot);
      const on = p > lineAt(i) + LINE_LEN * 0.94;
      if (on === el.hasAttribute("data-on")) return;
      el.toggleAttribute("data-on", on);
      const v = el.querySelector("video");
      if (on && p < CUT_AT[0]) v?.play().catch(() => {});
      else v?.pause();
    });
    w.querySelectorAll<HTMLElement>("[data-tile]").forEach((el) => {
      const i = Number(el.dataset.tile);
      const t = tile(l, i, clamp(q * 1.6 - i * 0.1));
      el.style.transform = `translate(${t.x}px,${t.y}px)`;
      el.style.width = `${t.w}px`;
      el.style.height = `${t.h}px`;
      el.style.visibility = q > 0 && p < CUT_AT[1] + 0.02 ? "visible" : "hidden";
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
    const css = getComputedStyle(c);
    const orange = css.getPropertyValue("--dither-dot");
    const X = (x: number) => x * k + ox;
    const Y = (y: number) => y * k + oy;
    const seen = (x: number, y: number) => x > -20 && x < vw + 20 && y > -20 && y < vh + 20;
    g.fillStyle = orange;
    const R = Math.max(1.1, 2.1 * Math.min(1, k * 1.2));
    const line = (pts: Pt[], t: number, gap?: { x: number; y: number; w: number }) => {
      const n = Math.floor(pts.length * t);
      const skip = k < 0.45 ? 2 : 1;
      for (let i = 0; i < n; i += skip) {
        const [x, y] = [X(pts[i][0]), Y(pts[i][1])];
        if (!seen(x, y) || (gap && Math.abs(x - gap.x) < gap.w && Math.abs(y - gap.y) < 13)) continue;
        g.beginPath();
        g.arc(x, y, R, 0, 7);
        g.fill();
      }
    };
    s.paths.forEach((pts, i) => {
      g.globalAlpha = l.route[i].map ? map : 1 - map;
      if (g.globalAlpha) line(pts, ease(span(p, l.route[i].a, l.route[i].b)));
    });
    // The web of sources: lines come in, then words travel along them to the chat.
    // They stand further out while the camera is back, so a word has room on its line.
    const go = span(p, 0.05, 0.15);
    const out = ease(span(p, 0.03, 0.085)) * (1 - ease(span(p, 0.145, 0.175))) * (l === WIDE ? 250 : 60);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `500 ${Math.max(13, 22 * k)}px ${MONO}`;
    const shows = (l === WIDE ? vw >= 1400 : vw < 500 || vh > 899) ? 1 : span(p, 0.01, 0.03); // no pictures beside the box yet, no lines
    g.globalAlpha = shows;
    s.webs.forEach(({ pts: base, word, side, el }, i) => {
      // On a phone the pictures above the box are under the bar until it zooms out: so are their lines.
      g.globalAlpha = shows * (l !== WIDE && side < 0 ? span(p, 0.03, 0.06) : 1);
      el.style.marginLeft = l === WIDE ? `${side * out}px` : "";
      el.style.marginTop = l === WIDE ? "" : `${side * out}px`;
      const n = base.length - 1;
      const far = out / 10;
      const [fx, fy] = base[0];
      // The line keeps its bend and grows a straight end.
      const pts: Pt[] = [...Array.from({ length: Math.round(far) }, (_, j): Pt => (l === WIDE ? [fx + side * (out - j * 10), fy] : [fx, fy + side * (out - j * 10)])), ...base];
      // Phones: one word above and one below at a time. Wide: all six, a beat apart.
      const t = l === WIDE ? clamp(go * 1.5 - i * 0.08) : clamp(go * 3 - (i % 3) * 0.95);
      if (t <= 0 || t >= 1) return line(pts, 1);
      const at = pts[Math.floor((l === WIDE ? 0.24 + t * 0.4 : 0.2 + t * 0.55) * (n + far))];
      const [x, y] = [X(at[0]), Y(at[1])];
      line(pts, 1, { x, y, w: g.measureText(word).width / 2 + 8 });
      g.fillStyle = css.getPropertyValue("--accent-text");
      g.fillText(word, x, y);
      g.fillStyle = orange;
    });
    g.globalAlpha = 1;
    // A line becomes a shot: its letters break up, fly across and fill the frame.
    const b = l.board;
    LINES.forEach((ln, i) => {
      const t = span(p, lineAt(i), lineAt(i) + LINE_LEN);
      const el = w.querySelector<HTMLElement>(`[data-line="${i}"]`);
      if (el) {
        el.toggleAttribute("data-spent", t > 0.12);
        el.toggleAttribute("data-flying", t > 0 && t < 0.62);
      }
      if (t <= 0 || t >= 0.94) return; // the clip itself takes over at 0.94
      const tones = s.tones[i];
      if (!tones) return;
      const [cw, ch] = [b.w / COLS, b.h / ROWS];
      const isLight = theme === "light";
      // A dark clip would be a solid block of ink on the light page: hold the average down.
      const mean = isLight ? tones.reduce((a, v) => a + Math.pow(1 - v, 1.2), 0) / tones.length : 0;
      const hold = mean > 0.5 ? 0.5 / mean : 1;
      const adv = b.fs * 0.51;
      const per = Math.floor(b.tw / adv);
      const rows = Math.ceil(ln.t.length / per);
      const y0 = b.y + i * b.step;
      // The set line leaves before its letters show, so the two never sit on top of each other.
      g.globalAlpha = span(t, 0.03, 0.07);
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const n = y * COLS + x;
          let v = tones[n];
          v = isLight ? Math.pow(1 - v, 1.2) * hold : Math.pow(v, 0.8) * 1.2;
          const rnd = ((n * 7919) % 101) / 101;
          const f = ease(clamp((t - 0.09 - rnd * 0.28) / 0.45));
          const chars = ln.t.length;
          const src = n % chars;
          const sx = b.tx + (src % per) * adv;
          const sy = y0 + b.ty + (Math.floor(src / per) - (rows - 1) / 2) * b.fs * 1.3;
          const dx = b.x + (x + 0.5) * cw;
          const dy = y0 + (y + 0.5) * ch;
          const px = X(sx + (dx - sx) * f);
          const py = Y(sy + (dy - sy) * f - Math.sin(f * 3.14) * (l === WIDE ? 26 : 0) * (rnd - 0.3));
          if (!seen(px, py) || (n >= chars * 2 && f < 0.05)) continue;
          const glyph = f < 0.6 ? ln.t[src] : RAMP[Math.floor(clamp(v, 0, 0.999) * 10)];
          const toDot = span(t, 0.74, 0.9);
          if (toDot > rnd) {
            g.beginPath();
            g.arc(px, py, Math.sqrt(clamp(v)) * cw * 0.5 * k, 0, 7);
            g.fill();
          } else {
            g.font = `${isLight ? 700 : 500} ${Math.max(6, ch * (isLight ? 1.3 : 1.15) * k)}px ${MONO}`;
            g.fillText(glyph, px, py);
          }
        }
      g.globalAlpha = 1;
    });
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
          const top = i < 3 ? -half - 154 + [16, 0, 10][i] : half + [30, 44, 22][i - 3];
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
        const to: Pt = wide ? [cx > 0 ? 400 : -400, clamp(cy * 0.16, -40, 50) + 60] : [cx * 0.5, cy > 0 ? half + 16 : -half - 16];
        return { pts: dots([from, to], 10), word: el.dataset.src ?? "", side: (wide ? cx > 0 : cy > 0) ? 1 : -1, el };
      });
      const old = st.current;
      const stops = Array.from(world.current?.querySelectorAll<HTMLElement>(":scope > .n4-at") ?? []).map((el) => ({ el, x: el.offsetLeft + el.offsetWidth / 2 }));
      st.current = { stops, p: old?.p ?? 0, pan: [0, 0], tones: old?.tones ?? [], l, paths: l.route.map((r) => dots(r.pts, 10)), webs };
      paint();
    };
    setup();
    let live = true;
    LINES.forEach((_, i) => {
      const im = new Image();
      im.src = `/w3/canvas/l${i}.jpg`;
      im.decode().then(() => {
        const c = document.createElement("canvas");
        c.width = COLS;
        c.height = ROWS;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(im, 0, 0, COLS, ROWS);
        const d = g.getImageData(0, 0, COLS, ROWS).data;
        if (live && st.current) st.current.tones[i] = Array.from({ length: COLS * ROWS }, (_, n) => (d[n * 4] * 0.3 + d[n * 4 + 1] * 0.59 + d[n * 4 + 2] * 0.11) / 255);
      }, () => {});
    });
    window.addEventListener("resize", setup);
    return () => {
      live = false;
      window.removeEventListener("resize", setup);
    };
  }, [reduced, paint]);

  const onScrub = useCallback(
    (p: number) => {
      if (!st.current) return;
      st.current.p = p;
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
