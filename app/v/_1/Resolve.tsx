"use client";

import { useEffect, useRef } from "react";
import { asciiOf } from "./fly";

// A clip arriving: characters → dots → the real frame (05-texture: "App
// loading of a clip"). Draws once when `go` turns true, then the canvas
// clears and only the real image is left. Hidden from screen readers (X16).
export function Resolve({
  src,
  go,
  cols,
  rows,
  color,
  instant = false,
  className,
  step = 170,
}: {
  src: string;
  go: boolean;
  cols: number;
  rows: number;
  color: string;
  instant?: boolean;
  className?: string;
  step?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const im = img.current;
    if (!c || !im) return;
    if (!go) {
      im.style.opacity = "0";
      const g = c.getContext("2d");
      g?.clearRect(0, 0, c.width, c.height);
      return;
    }
    if (instant) {
      im.style.opacity = "1";
      return;
    }
    let cancelled = false;
    (async () => {
      const { text, lum } = await asciiOf(src, cols, rows);
      if (cancelled) return;
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      const g = c.getContext("2d");
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cw = r.width / cols;
      const ch = r.height / rows;
      const lines = text.split("\n");
      // 1. Characters.
      g.fillStyle = color;
      g.font = `500 ${Math.max(6, Math.min(cw * 1.6, ch * 1.05))}px "Geist Mono", ui-monospace, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.fillText(lines[y]?.[x] ?? " ", x * cw + cw / 2, y * ch + ch / 2);
      await new Promise((res) => setTimeout(res, step));
      if (cancelled) return;
      // 2. Dots, sized by brightness.
      g.clearRect(0, 0, r.width, r.height);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const l = lum[y * cols + x] ?? 0;
          const rad = Math.max(0.4, Math.min(cw, ch) * 0.42 * l);
          g.beginPath();
          g.arc(x * cw + cw / 2, y * ch + ch / 2, rad, 0, Math.PI * 2);
          g.fill();
        }
      await new Promise((res) => setTimeout(res, step));
      if (cancelled) return;
      // 3. The real frame.
      im.style.opacity = "1";
      g.clearRect(0, 0, r.width, r.height);
    })().catch(() => {
      if (im) im.style.opacity = "1";
    });
    return () => {
      cancelled = true;
    };
  }, [go, src, cols, rows, color, instant, step]);

  return (
    <span className={className} style={{ position: "relative", display: "block" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt="" style={{ opacity: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} decoding="async" />
      <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </span>
  );
}
