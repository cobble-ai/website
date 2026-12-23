// V1's character engine: letters break into ASCII characters that travel to a
// target and arrive as dots. Canvas 2D, one requestAnimationFrame loop that
// stops when the last particle lands (no idle drawing, X12).

export const RAMP = " .:-=+*#%@";
const SOFT = "=+*-:.";

export type Box = { x: number; y: number; w: number; h: number };

/** Viewport rectangles of every visible character inside el (spaces skipped). */
export function charBoxes(el: Element): { box: Box; ch: string }[] {
  const out: { box: Box; ch: string }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const clip = el.getBoundingClientRect();
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width && r.height && r.left >= clip.left - 1 && r.right <= clip.right + 1) out.push({ box: { x: r.left, y: r.top, w: r.width, h: r.height }, ch: text[i] });
    }
  }
  return out;
}

// ease-snap: cubic-bezier(0.2, 0.8, 0.2, 1), solved numerically.
export function easeSnap(t: number) {
  const x1 = 0.2, y1 = 0.8, x2 = 0.2, y2 = 1;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    u -= x / dx;
    u = Math.min(1, Math.max(0, u));
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

type P = {
  ch: string;
  sx: number; sy: number;
  cx: number; cy: number;
  tx: number; ty: number;
  delay: number;
  dur: number;
};

export type FlyOptions = {
  canvas: HTMLCanvasElement;
  from: { box: Box; ch: string }[];
  to: Box;
  color: string;
  font: string;
  duration?: number;
  spread?: number;
  /** Bend of the path: positive arcs upward. */
  lift?: number;
  /** Return true to stop at once (the visitor acted, M6). */
  aborted?: () => boolean;
};

/** Fly characters from their letters to the target box. Resolves when all have landed. */
export function fly({ canvas, from, to, color, font, duration = 520, spread = 260, lift = 60, aborted }: FlyOptions): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cr = canvas.getBoundingClientRect();
  if (canvas.width !== Math.round(cr.width * dpr) || canvas.height !== Math.round(cr.height * dpr)) {
    canvas.width = Math.round(cr.width * dpr);
    canvas.height = Math.round(cr.height * dpr);
  }
  const doubled = from.flatMap((f) => [f, { box: f.box, ch: SOFT[Math.floor(Math.random() * SOFT.length)] }]);
  const ps: P[] = doubled.map(({ box, ch }, i) => {
    const sx = box.x + box.w / 2 - cr.left;
    const sy = box.y + box.h / 2 - cr.top;
    const tx = to.x - cr.left + 4 + Math.random() * Math.max(1, to.w - 8);
    const ty = to.y - cr.top + 4 + Math.random() * Math.max(1, to.h - 8);
    return {
      ch,
      sx, sy, tx, ty,
      cx: (sx + tx) / 2 + (Math.random() - 0.5) * 40,
      cy: Math.min(sy, ty) - lift - Math.random() * 30,
      delay: (i / Math.max(1, doubled.length)) * spread + (i % 2) * 40,
      dur: duration * (0.8 + Math.random() * 0.4),
    };
  });
  const start = performance.now();
  const total = spread + duration * 1.2;
  return new Promise((resolve) => {
    const frame = (now: number) => {
      const t0 = now - start;
      if (aborted?.()) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        resolve();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cr.width, cr.height);
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const p of ps) {
        const raw = (t0 - p.delay) / p.dur;
        if (raw <= 0) {
          ctx.fillText(p.ch, p.sx, p.sy);
          continue;
        }
        const t = easeSnap(Math.min(1, raw));
        const x = (1 - t) * (1 - t) * p.sx + 2 * (1 - t) * t * p.cx + t * t * p.tx;
        const y = (1 - t) * (1 - t) * p.sy + 2 * (1 - t) * t * p.cy + t * t * p.ty;
        if (raw >= 1) {
          // Landed: a dot.
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // The letter becomes a character from the soft half of the ramp, then lighter.
          const ch = t < 0.12 ? p.ch : SOFT[Math.min(SOFT.length - 1, Math.floor(t * SOFT.length))];
          ctx.fillText(ch, x, y);
        }
      }
      if (t0 < total) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, cr.width, cr.height);
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

/** ASCII picture of an image, cols × rows, from the ramp (for characters → dots → clip). */
export async function asciiOf(src: string, cols: number, rows: number): Promise<{ text: string; lum: number[] }> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return { text: "", lum: [] };
  g.drawImage(img, 0, 0, cols, rows);
  const d = g.getImageData(0, 0, cols, rows).data;
  const lum: number[] = [];
  let text = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      lum.push(l);
      text += RAMP[Math.min(RAMP.length - 1, Math.floor(l * 0.85 * RAMP.length))];
    }
    text += "\n";
  }
  return { text, lum };
}
