// V2 hero, the 3D part. Loaded with import() only after the first screen is
// usable. Every particle is Cobble material: an ASCII character from the ramp
// or a dither dot, drawn from a small glyph atlas. A loose cloud in depth
// pulls together into the phone outline, the characters sharpen into dots,
// then rendering stops. No lights, no textures of objects, no background.
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  NearestFilter,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

const GLYPHS = ["•", ".", ":", "-", "=", "+", "*", "#"]; // index 0 is the dot

export type DotsOptions = {
  canvas: HTMLCanvasElement;
  /** The phone outline in canvas CSS pixels. */
  phone: { x: number; y: number; w: number; h: number; r: number };
  count: number;
  dot: string; // CSS colour for dots and orange characters
  text: string; // CSS colour for the pale characters
  duration?: number;
  onDone: () => void;
};

function atlas(dot: string, text: string) {
  const cell = 64;
  const c = document.createElement("canvas");
  c.width = cell * GLYPHS.length;
  c.height = cell * 2; // row 0: orange, row 1: pale
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let row = 0; row < 2; row++) {
    g.fillStyle = row === 0 ? dot : text;
    GLYPHS.forEach((ch, i) => {
      const cx = i * cell + cell / 2;
      const cy = row * cell + cell / 2;
      if (i === 0) {
        g.beginPath();
        g.arc(cx, cy, cell * 0.16, 0, Math.PI * 2);
        g.fill();
      } else {
        g.font = `500 ${cell * 0.72}px "Geist Mono", ui-monospace, monospace`;
        g.fillText(ch, cx, cy + 2);
      }
    });
  }
  const t = new CanvasTexture(c);
  t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.minFilter = NearestFilter;
  return t;
}

/** Points along a rounded rectangle's outline, two rows deep, on a 9 px grid. */
function outline(p: DotsOptions["phone"], step = 9): [number, number][] {
  const pts: [number, number][] = [];
  for (const inset of [0, step]) {
    const x = p.x + inset, y = p.y + inset, w = p.w - inset * 2, h = p.h - inset * 2, r = Math.max(4, p.r - inset);
    const straightW = w - 2 * r, straightH = h - 2 * r;
    const arc = (Math.PI / 2) * r;
    const perim = 2 * straightW + 2 * straightH + 4 * arc;
    const n = Math.floor(perim / step);
    for (let i = 0; i < n; i++) {
      let d = (i / n) * perim;
      // top edge, right-top corner, right edge, … clockwise from top-left after the corner
      const seg = [straightW, arc, straightH, arc, straightW, arc, straightH, arc];
      let k = 0;
      while (d > seg[k]) { d -= seg[k]; k++; }
      let px = 0, py = 0;
      const a = (d / r);
      switch (k) {
        case 0: px = x + r + d; py = y; break;
        case 1: px = x + w - r + Math.sin(a) * r; py = y + r - Math.cos(a) * r; break;
        case 2: px = x + w; py = y + r + d; break;
        case 3: px = x + w - r + Math.cos(a) * r; py = y + h - r + Math.sin(a) * r; break;
        case 4: px = x + w - r - d; py = y + h; break;
        case 5: px = x + r - Math.sin(a) * r; py = y + h - r + Math.cos(a) * r; break;
        case 6: px = x; py = y + h - r - d; break;
        default: px = x + r - Math.cos(a) * r; py = y + r - Math.sin(a) * r;
      }
      pts.push([Math.round(px), Math.round(py)]);
    }
  }
  return pts;
}

export function runDots(o: DotsOptions): () => void {
  const { canvas } = o;
  const W = canvas.clientWidth, H = canvas.clientHeight;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);

  // Camera placed so one unit at z = 0 is one CSS pixel, origin top-left.
  const fov = 40;
  const dist = H / 2 / Math.tan((fov * Math.PI) / 360);
  const camera = new PerspectiveCamera(fov, W / H, 1, dist * 4);
  camera.position.set(W / 2, -H / 2, dist);
  camera.lookAt(W / 2, -H / 2, 0);

  const targets = outline(o.phone);
  const n = Math.max(targets.length, o.count);
  const start = new Float32Array(n * 3);
  const end = new Float32Array(n * 3);
  const delay = new Float32Array(n);
  const tone = new Float32Array(n); // 0 orange, 1 pale
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // Extra particles land on the outline too, doubling up on the grid (same spot = one dot).
    const t = targets[i % targets.length];
    end[i * 3] = t[0];
    end[i * 3 + 1] = -t[1];
    end[i * 3 + 2] = 0;
    const ang = Math.random() * Math.PI * 2;
    const rad = 0.35 + Math.random() * 0.75;
    start[i * 3] = W * 0.55 + Math.cos(ang) * rad * W * 0.6;
    start[i * 3 + 1] = -(H * 0.5 + Math.sin(ang) * rad * H * 0.55);
    start[i * 3 + 2] = (Math.random() - 0.5) * dist * 1.4;
    delay[i] = Math.random() * 0.35;
    tone[i] = Math.random() < 0.55 ? 0 : 1;
    seed[i] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(end, 3)); // bounding only
  geo.setAttribute("aStart", new BufferAttribute(start, 3));
  geo.setAttribute("aEnd", new BufferAttribute(end, 3));
  geo.setAttribute("aDelay", new BufferAttribute(delay, 1));
  geo.setAttribute("aTone", new BufferAttribute(tone, 1));
  geo.setAttribute("aSeed", new BufferAttribute(seed, 1));

  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uT: { value: 0 },
      uAtlas: { value: atlas(o.dot, o.text) },
      uGlyphs: { value: GLYPHS.length },
      uDpr: { value: dpr },
      uDist: { value: dist },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aStart; attribute vec3 aEnd; attribute float aDelay; attribute float aTone; attribute float aSeed;
      uniform float uT; uniform float uDpr; uniform float uDist; uniform float uGlyphs;
      varying float vGlyph; varying float vTone; varying float vAlpha;
      // ease-snap ≈ cubic-bezier(0.2, 0.8, 0.2, 1)
      float snap(float t) { float u = 1.0 - t; return 1.0 - u * u * u * u; }
      void main() {
        float t = clamp((uT - aDelay) / (1.0 - 0.35), 0.0, 1.0);
        float e = snap(t);
        vec3 p = mix(aStart, aEnd, e);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float persp = uDist / -mv.z;
        // Characters 13 px, landing as 1.6 px-radius dots on a 9 px grid.
        float size = mix(14.0, 8.0, smoothstep(0.75, 1.0, t));
        gl_PointSize = size * persp * uDpr;
        // From a dense character down the ramp to the dot as it lands.
        float g = t >= 0.97 ? 0.0 : floor(mix(uGlyphs - 1.0, 1.0, t) * (0.7 + 0.3 * aSeed));
        vGlyph = g;
        vTone = t >= 0.97 ? 0.0 : aTone;
        vAlpha = mix(0.25 + 0.5 * aSeed, 1.0, e) * (aTone > 0.5 && t < 0.97 ? 0.55 : 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas; uniform float uGlyphs;
      varying float vGlyph; varying float vTone; varying float vAlpha;
      void main() {
        vec2 uv = vec2((vGlyph + gl_PointCoord.x) / uGlyphs, (vTone + gl_PointCoord.y) / 2.0);
        vec4 c = texture2D(uAtlas, vec2(uv.x, 1.0 - uv.y));
        if (c.a < 0.1) discard;
        gl_FragColor = vec4(c.rgb, c.a * vAlpha);
      }
    `,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);

  const dur = o.duration ?? 1500;
  const t0 = performance.now();
  let raf = 0;
  let stopped = false;
  const frame = (now: number) => {
    if (stopped) return;
    const k = Math.min(1, (now - t0) / dur);
    mat.uniforms.uT.value = k;
    renderer.render(scene, camera);
    if (k < 1) raf = requestAnimationFrame(frame);
    else o.onDone(); // last frame stays on the canvas; nothing draws after this (X12)
  };
  raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
  };
}
