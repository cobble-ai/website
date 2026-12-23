// Draws a picture as round dots on a 9px grid (docs/design tokens: dither-grid).
// Dark mode: bright parts get big dots. Light mode: dark parts do, so the
// picture still reads on the light page instead of turning into a negative.
export function halftone(canvas: HTMLCanvasElement, img: CanvasImageSource & { width: number; height: number }, iw: number, ih: number, theme: "light" | "dark", grid = 9, focus = 0.5) {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const nx = Math.ceil(r.width / grid);
  const ny = Math.ceil(r.height / grid);
  const s = Math.max(nx / iw, ny / ih);
  const small = document.createElement("canvas");
  small.width = nx;
  small.height = ny;
  const g = small.getContext("2d", { willReadFrequently: true });
  const c = canvas.getContext("2d");
  if (!g || !c) return;
  g.drawImage(img, (nx - iw * s) * focus, (ny - ih * s) / 2, iw * s, ih * s);
  const d = g.getImageData(0, 0, nx, ny).data;
  c.scale(dpr, dpr);
  c.fillStyle = getComputedStyle(canvas).getPropertyValue("--dither-dot");
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const i = (y * nx + x) * 4;
      let l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      l = theme === "light" ? Math.pow(1 - l, 1.5) : Math.pow(l, 1.3);
      const rad = Math.sqrt(l) * grid * 0.46;
      if (rad < 0.45) continue;
      c.beginPath();
      c.arc(x * grid + grid / 2, y * grid + grid / 2, rad, 0, 7);
      c.fill();
    }
}
