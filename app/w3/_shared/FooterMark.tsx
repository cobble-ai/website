"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "./hooks";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CHARS = ".:-=+*#";

/** The footer's big lowercase wordmark (WEB10), on a dither floor that thins out
 *  as it rises. Drawn once; nothing moves. */
export function FooterMark({ as = "dots" }: { as?: "dots" | "chars" }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const draw = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (!w) return;
      const s = Math.min(2, window.devicePixelRatio || 1);
      c.width = w * s;
      c.height = h * s;
      const g = c.getContext("2d")!;
      g.scale(s, s);
      g.fillStyle = getComputedStyle(c).color;
      const cell = as === "dots" ? 9 : 11;
      if (as === "chars") {
        g.font = `600 ${cell}px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace`;
        g.textAlign = "center";
        g.textBaseline = "middle";
      }
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const word = c.nextElementSibling!.getBoundingClientRect().width * 1.02;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          // Strong at the bottom centre, gone by the edges of the word and by 70% of the height.
          const v = 1 - Math.hypot(((x + 0.5) / cols - 0.5) * 2 * (w / word), (1 - (y + 0.5) / rows) / 0.72);
          const t = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
          if (v < t) continue;
          const [px, py] = [(x + 0.5) * cell, h - (rows - y - 0.5) * cell];
          if (as === "chars") g.fillText(CHARS[Math.min(CHARS.length - 1, Math.floor((v - t) * 9))], px, py);
          else {
            g.beginPath();
            g.arc(px, py, theme === "light" ? 1.4 : 1.6, 0, 7);
            g.fill();
          }
        }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [as, theme]);
  return (
    <div className="w3-mark" aria-hidden="true">
      <canvas ref={cv} />
      <span>cobble</span>
    </div>
  );
}
