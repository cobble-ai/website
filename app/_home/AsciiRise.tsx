// The hero's one ASCII moment (docs/brand/brand.md, section 5): two prompts
// that work in the app today, "cut the pauses" and "add my b-roll", break up
// into the character ramp and settle, densest in the middle, on the top edge
// of the phone below. Words become video. Drawn once on the server with a
// fixed seed, so it's the same on every visit; aria-hidden, decoration only.

const RAMP = " .:-=+*#%@"; // light to dense; the heavy end only at the brightest point
const COLS = 72;
const ROWS = 9;

function draw(): string {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const grid: string[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const t = (r + 1) / ROWS; // 0 at the top, 1 at the phone's edge
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      const dx = (c - (COLS - 1) / 2) / ((COLS - 1) / 2);
      const base = Math.pow(t, 1.5) * Math.max(0, 1 - dx * dx * 0.92);
      const v = base * 1.05 + rand() * 0.32 * t - 0.14;
      if (v < 0.06) {
        row.push(" ");
        continue;
      }
      // keep to the soft half (" .:-=+*") except at the very brightest point
      const soft = Math.min(6, Math.floor(v * 7.5));
      const heavy = v > 0.92 ? Math.min(RAMP.length - 1, 7 + Math.floor((v - 0.92) * 20)) : soft;
      row.push(RAMP[Math.max(1, heavy)]);
    }
    grid.push(row);
  }
  // The words, in the sparse top rows; the second is already breaking up.
  const put = (r: number, c: number, text: string) => {
    for (let i = 0; i < text.length; i++) grid[r][c + i] = text[i];
  };
  put(1, 5, "cut the pauses");
  put(3, 27, "add my b-r:=+");
  return grid.map((row) => row.join("").replace(/\s+$/, "")).join("\n");
}

const ART = draw();

export function AsciiRise({ className }: { className?: string }) {
  return (
    <pre className={className} aria-hidden="true">
      {ART}
    </pre>
  );
}
