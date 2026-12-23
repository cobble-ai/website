"use client";

import { useSeenOnce } from "../_shared/hooks";

// Dot-matrix numbers (WEB16), for prices. Each character is a 5×7 grid of
// dither dots. When it scrolls into view the dots arrive column by column,
// left to right, once (P6, M14); then still. The real text is beside it for
// screen readers (X16).
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
};

export function DotNum({ value, cell = 9, label, className }: { value: string; cell?: number; label?: string; className?: string }) {
  const [ref, seen] = useSeenOnce<HTMLSpanElement>(0.5);
  const chars = value.split("");
  const widths = chars.map((c) => (c === "." || c === "," ? 3 : 5));
  const cols = widths.reduce((a, b) => a + b + 1, -1);
  const dots: { x: number; y: number; col: number }[] = [];
  let x0 = 0;
  chars.forEach((c, i) => {
    const g = FONT[c];
    if (g) {
      const off = c === "." || c === "," ? 1 : 0;
      g.forEach((row, y) =>
        row.split("").forEach((b, x) => {
          if (b === "1") dots.push({ x: x0 + x - off, y, col: x0 + x - off });
        }),
      );
    }
    x0 += widths[i] + 1;
  });
  const r = cell * 0.36;
  return (
    <span ref={ref} className={`v2-dotnum${className ? ` ${className}` : ""}`} data-seen={seen}>
      <span className="v-sr">{label ?? value}</span>
      <svg viewBox={`0 0 ${cols * cell} ${7 * cell}`} width={cols * cell} height={7 * cell} aria-hidden="true">
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={d.x * cell + cell / 2}
            cy={d.y * cell + cell / 2}
            r={r}
            style={{ transitionDelay: `${Math.round((d.col / cols) * 520)}ms` }}
          />
        ))}
      </svg>
    </span>
  );
}
