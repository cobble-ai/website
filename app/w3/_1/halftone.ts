// Draws a picture as round dots on a 9px grid (docs/design tokens: dither-grid).
// Dark mode: bright parts get big dots. Light mode: dark parts do, so the
// picture still reads on the light page instead of turning into a negative.
export function halftone(canvas: HTMLCanvasElement, img: CanvasImageSource & { width: number; height: number }, iw: number, ih: number, theme: "light" | "dark", grid = 9, focus = 0.5, zoom = 1, down = 0.5) {
  const r = { width: canvas.clientWidth, height: canvas.clientHeight }; // not the moving size
  if (!r.width || !r.height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  // Phones send a resize every time their bar slides away: only draw again when something changed.
  const drawn = `${theme} ${Math.round(r.width * dpr)} ${Math.round(r.height * dpr)}`;
  if (canvas.dataset.drawn === drawn) return;
  canvas.dataset.drawn = drawn;
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const nx = Math.ceil(r.width / grid);
  const ny = Math.ceil(r.height / grid);
  const s = Math.max(nx / iw, ny / ih) * zoom;
  const small = document.createElement("canvas");
  small.width = nx;
  small.height = ny;
  const g = small.getContext("2d", { willReadFrequently: true });
  const c = canvas.getContext("2d");
  if (!g || !c) return;
  g.drawImage(img, (nx - iw * s) * focus, (ny - ih * s) * down, iw * s, ih * s);
  const d = g.getImageData(0, 0, nx, ny).data;
  c.scale(dpr, dpr);
  c.fillStyle = getComputedStyle(canvas).getPropertyValue("--dither-dot");
  // Stretch the tones first, so the face reads even at a few dots across.
  const lum = Array.from({ length: nx * ny }, (_, i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11);
  const sorted = [...lum].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.06)];
  const hi = sorted[Math.floor(sorted.length * 0.96)];
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      let l = Math.min(1, Math.max(0, (lum[y * nx + x] - lo) / (hi - lo || 1)));
      l = theme === "light" ? Math.pow(1 - l, 0.72) : Math.pow(l, 2);
      const rad = Math.sqrt(l) * grid * 0.46;
      if (rad < 0.45) continue;
      c.beginPath();
      c.arc(x * grid + grid / 2, y * grid + grid / 2, rad, 0, 7);
      c.fill();
    }
}
