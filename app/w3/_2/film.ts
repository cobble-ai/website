// The scene behind /w3/2. One camera move, driven only by the scroll position
// (render(p) with p from 0 to 1). Everything is either a character or dot from
// the ramp (one Points object), or Peter's footage on flat, unlit planes (one
// instanced quad per shot, plus one quad for the reel). Nothing moves by itself.
import * as THREE from "three";
import { DAY, DAY_CUTS, POST_WEEKS } from "@/content/w3";

const GLYPHS = "•.:-=+*#%@"; // 0 is the dot; the rest is the ramp
const K = 7; // formations
export type Theme = { bg: string; text: string; muted: string; accent: string; light: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// The six shots the shot list names (index into the reel's 58).
export const PICKED = [0, 1, 4, 11, 29, 41] as const;
const SLOT_X = 30;
const SLOT_W = 4;
const SLOT_H = 3;
const slotPos = (i: number, phone: boolean) =>
  phone ? ([SLOT_X + (i % 2) * 4.3 - 2.15, 5 - Math.floor(i / 2) * 3.35, -14] as const) : ([SLOT_X + (i % 3) * 4.7 - 4.7, 1.75 - Math.floor(i / 3) * 3.7, -14] as const);
const TL_X = 62; // timeline starts here
const TL_STEP = 3.35;
// Two clips sit out of line until the playhead has checked them.
const OFF = [33, 46] as const;
const N_SHOTS = DAY_CUTS.length;
const TL_END = TL_X + (N_SHOTS - 1) * TL_STEP;
const REEL = [TL_END + 26, 0, -14] as const;
const REEL_W = 11.2;
const REEL_H = 8.4;
const GRID_X = REEL[0] + 30;
// While the playhead runs, the camera keeps pace with it.
const RIDE = [0.565, 0.745] as const;

function textPoints(lines: { t: string; x: number; y: number; px: number; w?: string }[], W: number, H: number, scale: number, step = 2) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff";
  g.textBaseline = "middle";
  for (const l of lines) {
    g.font = `${l.w ?? "600"} ${l.px}px "Geist Mono", ui-monospace, monospace`;
    g.fillText(l.t, l.x, l.y);
  }
  const d = g.getImageData(0, 0, W, H).data;
  const out: [number, number][] = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 120) out.push([(x - W / 2) * scale, (H / 2 - y) * scale]);
  return out;
}

async function pixels(src: string, w: number, h: number) {
  const im = new Image();
  im.src = src;
  await im.decode();
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(im, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
}

export type Film = {
  render: (p: number) => void;
  resize: () => void;
  theme: (t: Theme) => void;
  dispose: () => void;
  info: () => { count: number; calls: number };
};

export async function makeFilm(canvas: HTMLCanvasElement, video: HTMLVideoElement, theme: Theme, phone: boolean): Promise<Film> {
  await document.fonts.load('600 40px "Geist Mono"').catch(() => {});
  const N = phone ? 9000 : 24000;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // ---- characters and dots -------------------------------------------------
  const side = Math.ceil(Math.sqrt(N));
  const data = new Float32Array(side * side * K * 4); // xyz + glyph.size
  const put = (k: number, i: number, x: number, y: number, z: number, glyph: number, size: number) => {
    const o = (k * side * side + i) * 4;
    data[o] = x;
    data[o + 1] = y;
    data[o + 2] = z;
    data[o + 3] = glyph + Math.min(0.99, size / 4);
  };
  const r = rng(7);
  const hide = (k: number, i: number, x: number, y: number, z: number) => put(k, i, x + (r() - 0.5) * 30, y + (r() - 0.5) * 18, z - r() * 14, 1 + Math.floor(r() * 9), 0.0);

  // 0: the field. Deep, sparse near the middle so the title has room.
  for (let i = 0; i < N; i++) {
    const z = 9 - Math.pow(r(), 0.75) * 88;
    const spread = 6 + (11 - z) * 0.62;
    put(0, i, (r() - 0.5) * 2 * spread * 1.35, (r() - 0.5) * 2 * spread * 0.8, z, 1 + Math.floor(r() * 9), 0.5 + r() * 0.7);
  }
  // 1: ideas. The first lines of three of his real posts, at three depths.
  const ideas = [
    { t: "17 days until I launch", at: phone ? [0.7, 4.8, -17] : [-3.2, 3.6, -17] },
    { t: "day 1 of leaving school", at: phone ? [0.5, 1.6, -17] : [3.6, 0.7, -19] },
    { t: "wow I’m locked in", at: phone ? [1.4, -1.6, -17] : [-1.4, -1.9, -15] },
  ].map((o) => ({ ...o, pts: textPoints([{ t: o.t, x: 10, y: 40, px: 54 }], 860, 80, phone ? 0.0112 : 0.0132, 3) }));
  let n = 0;
  const ideaPts = ideas.flatMap((o) => o.pts.map(([x, y]) => [x + o.at[0], y + o.at[1], o.at[2]] as const));
  for (const q of ideaPts.sort(() => r() - 0.5)) {
    if (n >= N * 0.82) break;
    put(1, n++, q[0], q[1], q[2], 0, phone ? 0.047 : 0.057);
  }
  for (; n < N; n++) {
    const z = 0 - r() * 70;
    if (n % 3) hide(1, n, 0, 0, -30);
    else put(1, n, (r() - 0.5) * 90, (r() - 0.5) * 50, z - 24, 1 + Math.floor(r() * 9), 0.5);
  }
  // 2: the shot list.
  const list = ["1  7:41. Alarm.", "2  Egg on.", "3  Toast, from above.", "4  Eye, close.", "5  Draw shot 2.", "6  Laptop, from above."];
  const listPts = textPoints(list.map((t, i) => ({ t, x: 10, y: 45 + i * 74, px: 46 })), 640, 480, phone ? 0.0106 : 0.0165, 3).sort(() => r() - 0.5);
  n = 0;
  for (const q of listPts) {
    if (n >= N) break;
    put(2, n++, q[0], q[1] + (phone ? 1.4 : 0.6), -14, 0, phone ? 0.045 : 0.066);
  }
  for (; n < N; n++) hide(2, n, 0, 0, -20);
  // 3 and 4: six frames as characters, then as dots.
  const cols = phone ? 40 : 66;
  const rows = Math.round((cols * SLOT_H) / SLOT_W / 1.35);
  const pics = await Promise.all(PICKED.map((s) => pixels(`/w3/day/s/${String(s).padStart(2, "0")}.jpg`, cols, rows)));
  type Dot = [number, number, number, number, number];
  const chars: Dot[] = [];
  pics.forEach((d, s) => {
    const [sx, sy, sz] = slotPos(s, phone);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const o = (y * cols + x) * 4;
        let l = (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255;
        l = theme.light ? Math.pow(1 - l, 1.4) : Math.pow(l, 0.75) * 1.25;
        const g = Math.floor(clamp(l, 0, 0.999) * 10);
        if (g < 1) continue;
        chars.push([sx + ((x + 0.5) / cols - 0.5) * SLOT_W, sy - ((y + 0.5) / rows - 0.5) * SLOT_H, sz + 0.02, g, clamp(l)]);
      }
  });
  const pick = chars.length > N ? chars.sort(() => r() - 0.5).slice(0, N) : chars.sort(() => r() - 0.5);
  for (let i = 0; i < N; i++) {
    const q = pick[i];
    const sz = (SLOT_W / cols) * 1.75;
    if (q) {
      put(3, i, q[0], q[1], q[2], Math.max(1, q[3]), sz);
      put(4, i, q[0], q[1], q[2] + 0.02, 0, sz * 1.15 * Math.sqrt(q[4]));
    } else {
      hide(3, i, SLOT_X, 0, -20);
      hide(4, i, SLOT_X, 0, -20);
    }
  }
  // 5: a dither floor under the timeline, then under the reel.
  for (let i = 0; i < N; i++) {
    if (i < N * 0.62) {
      const gx = Math.floor(r() * 560);
      const gz = Math.floor(Math.pow(r(), 1.6) * 26);
      put(5, i, TL_X - 24 + gx * 0.42, -2.35, 2.2 - gz * 0.42, 0, 0.16 * (1 - gz / 30));
    } else {
      const gx = Math.floor(r() * 90) - 45;
      const gy = Math.floor(Math.pow(r(), 1.7) * 22);
      put(5, i, REEL[0] + gx * 0.42, -6.6 + gy * 0.42, -15, 0, 0.3 * (1 - gy / 23) * (1 - Math.abs(gx) / 60));
    }
  }
  // 6: his last 26 weeks. One big dot of dots per week.
  const per = Math.floor(N / 26);
  for (let i = 0; i < N; i++) {
    const w = Math.min(25, Math.floor(i / per));
    const k = i - w * per;
    const posted = POST_WEEKS[w][1] > 0;
    const wide = phone ? 7 : 13;
    const cx = GRID_X + ((w % wide) - (wide - 1) / 2) * 1.12;
    const cy = (phone ? 3 : 0.62) - Math.floor(w / wide) * 1.25;
    const a = k * 2.39996;
    const rad = Math.sqrt(k / per) * 0.43;
    if (posted || k < 26) {
      const a2 = posted ? a : (k / 26) * Math.PI * 2;
      const r2 = posted ? rad : 0.4;
      put(6, i, cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2, -14, 0, posted ? 0.075 : 0.05);
    } else hide(6, i, GRID_X, 0, -22);
  }

  const tex = new THREE.DataTexture(data, side, side * K, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  const atlas = document.createElement("canvas");
  atlas.width = 64 * GLYPHS.length;
  atlas.height = 64;
  const ag = atlas.getContext("2d")!;
  ag.fillStyle = "#fff";
  ag.textAlign = "center";
  ag.textBaseline = "middle";
  ag.font = '600 58px "Geist Mono", ui-monospace, monospace';
  [...GLYPHS].forEach((ch, i) => {
    if (i === 0) {
      ag.beginPath();
      ag.arc(32, 32, 24, 0, 7);
      ag.fill();
    } else ag.fillText(ch, 64 * i + 32, 34);
  });
  const atlasTex = new THREE.CanvasTexture(atlas);
  atlasTex.generateMipmaps = true;
  atlasTex.minFilter = THREE.LinearMipmapLinearFilter;

  const ids = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    ids[i * 2] = i;
    ids[i * 2 + 1] = r();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute("id", new THREE.BufferAttribute(ids, 2));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const pm = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTex: { value: tex },
      uAtlas: { value: atlasTex },
      uT: { value: 0 },
      uSide: { value: side },
      uScale: { value: 1 },
      uText: { value: new THREE.Color() },
      uAccent: { value: new THREE.Color() },
      uClear: { value: new THREE.Vector4(0, 0, 0.5, 0.3) },
      uAspect: { value: 1.6 },
      uFade: { value: 1 },
      uMaxPx: { value: 60 },
      uMix: { value: 0.42 },
      uInk: { value: 0 },
      uFull: { value: new THREE.Color() },
    },
    vertexShader: `
      attribute vec2 id; uniform sampler2D uTex; uniform float uT,uSide,uScale,uFade,uAspect,uMaxPx; uniform vec4 uClear;
      varying float vG; varying float vA; varying float vM;
      vec4 at(float k){ float i=id.x; vec2 c=vec2(mod(i,uSide)+.5, floor(i/uSide)+.5+k*uSide); return texture2D(uTex, c/vec2(uSide,uSide*${K}.)); }
      void main(){
        float k = floor(uT), f = fract(uT);
        float d = id.y*.45; f = clamp((f-d)/(1.-.45),0.,1.); f = f*f*(3.-2.*f);
        vec4 a = at(k), b = at(min(k+1.,${K - 1}.));
        vec3 p = mix(a.xyz,b.xyz,f);
        float arc = sin(f*3.14159); p.z += arc*1.6*(id.y-.3); p.y += arc*.7*(fract(id.y*37.)-.5)*2.;
        float ga=floor(a.w), gb=floor(b.w); vG = f<.5?ga:gb;
        float s = mix(fract(a.w),fract(b.w),f)*4.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        float dist = -mv.z;
        vec2 n = gl_Position.xy/gl_Position.w; vec2 q=(n-uClear.xy)/max(uClear.zw,vec2(.001));
        float clear = uClear.z>0. ? smoothstep(.75,1.25,length(q)) : 1.;
        float fog = smoothstep(95.,20.,dist)*smoothstep(.6,3.,dist);
        vA = fog*clear*uFade*step(.012,s);
        gl_PointSize = min(uMaxPx, s*uScale/dist);
        vA *= smoothstep(.6,2.2,gl_PointSize);
        gl_PointSize = max(gl_PointSize, 2.);
        vM = fract(id.y*91.7);
      }`,
    fragmentShader: `
      uniform sampler2D uAtlas; uniform vec3 uText,uAccent; uniform float uMix,uInk; uniform vec3 uFull; varying float vG,vA,vM;
      void main(){ vec2 u=gl_PointCoord; float a=texture2D(uAtlas,vec2((vG+u.x)/${GLYPHS.length}.,1.-u.y)).a*vA; if(a<.02)discard;
        vec3 c = vM<uMix?uAccent:mix(uText,uFull,uInk); gl_FragColor=vec4(c,a); }`,
  });
  const points = new THREE.Points(geo, pm);
  points.frustumCulled = false;
  points.renderOrder = 2;
  scene.add(points);

  // ---- the 58 shots -------------------------------------------------------
  const sheet = new THREE.TextureLoader().load(DAY.sheet, () => (stale = true));
  sheet.generateMipmaps = true;
  const quad = new THREE.PlaneGeometry(1, 1);
  const ig = new THREE.InstancedBufferGeometry();
  ig.index = quad.index;
  ig.setAttribute("position", quad.getAttribute("position"));
  ig.setAttribute("uv", quad.getAttribute("uv"));
  const cell = new Float32Array(N_SHOTS);
  const from = new Float32Array(N_SHOTS * 3);
  const to = new Float32Array(N_SHOTS * 3);
  for (let i = 0; i < N_SHOTS; i++) {
    cell[i] = i;
    const s = (PICKED as readonly number[]).indexOf(i);
    const a = s >= 0 ? slotPos(s, phone) : ([TL_X + i * TL_STEP + (r() - 0.5) * 6, (r() > 0.5 ? 1 : -1) * (9 + r() * 8), -6 - r() * 24] as const);
    from.set(a, i * 3);
    to.set([TL_X + i * TL_STEP, 0, 0], i * 3);
  }
  ig.setAttribute("cell", new THREE.InstancedBufferAttribute(cell, 1));
  ig.setAttribute("a", new THREE.InstancedBufferAttribute(from, 3));
  ig.setAttribute("b", new THREE.InstancedBufferAttribute(to, 3));
  ig.instanceCount = N_SHOTS;
  const qm = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uSheet: { value: sheet }, uMove: { value: 0 }, uShow: { value: 0 }, uPlay: { value: -1 }, uDot: { value: new THREE.Color() }, uBg: { value: new THREE.Color() }, uLight: { value: 0 }, uOut: { value: 0 } },
    vertexShader: `
      attribute float cell; attribute vec3 a,b; uniform float uMove,uShow,uPlay; varying vec2 vUv; varying float vCell; varying float vShow; varying float vX;
      void main(){ vUv=uv; vCell=cell; float d=cell/58.*.5; float f=clamp((uMove-d)/.5,0.,1.); f=f*f*(3.-2.*f);
        float turn = f*.3; vec3 size=vec3(mix(4.,3.3,f),mix(3.,2.475,f),1.); vec3 l=position*size;
        l = vec3(l.x*cos(turn)+0., l.y, -l.x*sin(turn));
        vec3 p = mix(a,b,f)+l; p.y += sin(f*3.14159)*1.2; vX=b.x;
        float o = cell==${OFF[0]}. ? .95 : cell==${OFF[1]}. ? -.8 : 0.; p.y += o*f*(1.-smoothstep(b.x+.6,b.x+4.,uPlay)); vShow = uShow;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `
      uniform sampler2D uSheet; uniform float uPlay,uLight,uOut; uniform vec3 uDot,uBg; varying vec2 vUv; varying float vCell,vShow,vX;
      vec3 pic(vec2 u){ vec2 g=vec2(mod(vCell,8.),7.-floor(vCell/8.)); return texture2D(uSheet,(g+clamp(u,.004,.996))/8.).rgb; }
      void main(){
        vec3 clean=pic(vUv);
        vec2 n=vec2(36.,27.); vec2 c=(floor(vUv*n)+.5)/n; vec3 q=pic(c); float l=dot(q,vec3(.3,.59,.11)); if(uLight>.5) l=pow(1.-l,1.4);
        float R=sqrt(l)*.5; float dd=length(fract(vUv*n)-.5); float dot_=1.-smoothstep(R-.08,R+.08,dd);
        float ready = uPlay<0. ? vShow : smoothstep(vX-1.4,vX+.4,uPlay+(fract(sin(dot(floor(vUv*n),vec2(12.9,78.2)))*4e4)-.5)*1.6);
        float on = step(.5,ready);
        vec3 col = mix(mix(uBg,uDot,dot_),clean,on);
        float a = (uPlay<0. ? step(fract(sin(dot(floor(vUv*n),vec2(12.9,78.2)))*4e4), vShow*1.02) : 1.);
        gl_FragColor=vec4(uPlay<0.?clean:col, a*(1.-uOut)); if(gl_FragColor.a<.01)discard; }`,
  });
  const shots = new THREE.Mesh(ig, qm);
  shots.frustumCulled = false;
  shots.renderOrder = 1;
  scene.add(shots);

  // The playhead.
  const headMat = new THREE.MeshBasicMaterial({ transparent: true });
  const head = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 3.9), headMat);
  head.renderOrder = 3;
  scene.add(head);

  // The finished reel, flat to the camera.
  const vtex = new THREE.VideoTexture(video);
  const poster = new THREE.TextureLoader().load(DAY.poster, () => (stale = true));
  const reelMat = new THREE.MeshBasicMaterial({ map: poster, transparent: true });
  const reel = new THREE.Mesh(new THREE.PlaneGeometry(REEL_W, REEL_H), reelMat);
  reel.position.set(REEL[0], REEL[1], REEL[2]);
  reel.renderOrder = 4;
  scene.add(reel);

  // ---- the camera ----------------------------------------------------------
  // [p, x, y, z, lookX, lookY, lookZ]
  const zb = () => (cam.aspect < 1 ? 1 : 0);
  const path = (): number[][] => {
    const ph = zb();
    const back = ph ? 15 : 0; // phones stand further back
    const ride = ph ? 9.6 : 7.4;
    const side0 = ph ? 7.4 : 4.2;
    const side1 = ph ? -1.6 : -2.1;
    return [
      [0.0, 0, 0, 12, 0, 0, 0],
      [0.09, 0, 0, 4, 0, 0, -10],
      [0.16, 0, 0.3, 0 + back * 0.8, 0, 0.3, -14],
      [0.21, 0, 0.3, -0.6 + back * 0.8, 0, 0.3, -14],
      [0.27, 0, 0, back * 0.55, 0, 0, -14],
      [0.32, ph ? 0 : 0.4, 0, back * 0.55, ph ? 0 : 0.4, 0, -14],
      [0.4, SLOT_X, 0, 1 + back * 0.75, SLOT_X, 0, -14],
      [0.49, SLOT_X + 0.5, 0, 0.4 + back * 0.75, SLOT_X + 0.5, 0, -14],
      // Ahead of the playhead, looking back: what it has passed is film, and it trails away.
      [RIDE[0], TL_X - 3.4 + side0, 0.9, ride, TL_X - 3.4 + side1, -0.2, 0],
      [RIDE[1], TL_END + 4 + side0, 0.9, ride, TL_END + 4 + side1, -0.2, 0],
      [0.79, REEL[0], 0, 1.5 + back * 1.05, REEL[0], -0.3, -14],
      [0.87, REEL[0], 0, 0.8 + back * 1.05, REEL[0], -0.3, -14],
      [0.95, GRID_X, 0.2, 1.6 + back * 0.62, GRID_X, 0.2, -14],
      [1.0, GRID_X, 0.2, 1.6 + back * 0.62, GRID_X, 0.2, -14],
    ];
  };
  let keys = path();
  const look = new THREE.Vector3();
  const place = (p: number) => {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const [a, b] = [keys[i], keys[i + 1]];
    const t = a[0] === RIDE[0] ? clamp((p - a[0]) / (b[0] - a[0])) : ss(a[0], b[0], p);
    cam.position.set(mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t));
    look.set(mix(a[4], b[4], t), mix(a[5], b[5], t), mix(a[6], b[6], t));
    cam.lookAt(look);
  };

  let stale = true;
  let last = -1;
  // Formation index over the scroll: holds, then moves.
  const T: [number, number, number][] = [
    [0.07, 0.16, 1],
    [0.21, 0.27, 2],
    [0.325, 0.4, 3],
    [0.42, 0.455, 4],
    [0.49, 0.56, 5],
    [0.87, 0.95, 6],
  ];
  const render = (p: number) => {
    last = p;
    let t = 0;
    for (const [a, b, k] of T) if (p >= a) t = k - 1 + clamp((p - a) / (b - a)) * 0.99999;
    if (p >= T[5][1]) t = 5.99999;
    pm.uniforms.uT.value = t;
    // Grey and orange in the open field, plain ink for words, orange for pictures and dots.
    pm.uniforms.uMix.value = t < 1 ? mix(0.42, 0.06, t) : t < 2 ? 0.06 : mix(0.06, 1.01, clamp((t - 2) * 2.5));
    pm.uniforms.uInk.value = clamp(t * 1.6);
    place(p);
    const open = 1 - ss(0.03, 0.1, p);
    pm.uniforms.uClear.value.set(0, zb() ? 0.0 : -0.04, zb() ? 1.05 * open : 0.62 * open, zb() ? 0.66 * open : 0.6 * open);
    qm.uniforms.uShow.value = ss(0.455, 0.485, p);
    pm.uniforms.uFade.value = 1 - ss(0.462, 0.488, p) * (1 - ss(0.49, 0.53, p));
    qm.uniforms.uMove.value = ss(0.49, 0.57, p);
    const flying = p > 0.49;
    const px = mix(TL_X - 3.4, TL_END + 4, clamp((p - RIDE[0]) / (RIDE[1] - RIDE[0])));
    qm.uniforms.uPlay.value = flying ? px : -1;
    if (flying && p < RIDE[0]) qm.uniforms.uShow.value = 1;
    qm.uniforms.uOut.value = ss(0.76, 0.79, p);
    shots.visible = p > 0.45 && p < 0.79;
    head.position.set(px, 0, 1.4);
    head.lookAt(cam.position.x, 0, cam.position.z);
    head.visible = p > 0.55 && p < 0.765;
    reel.visible = p > 0.74 && p < 0.95;
    reelMat.opacity = ss(0.745, 0.775, p) * (1 - ss(0.89, 0.93, p));
    if (reel.visible && video.readyState >= 2 && reelMat.map !== vtex) {
      reelMat.map = vtex;
      reelMat.needsUpdate = true;
    }
    renderer.render(scene, cam);
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    pm.uniforms.uScale.value = (renderer.getPixelRatio() * h) / (2 * Math.tan((20 * Math.PI) / 180));
    pm.uniforms.uMaxPx.value = 46 * renderer.getPixelRatio();
    keys = path();
    if (last >= 0) render(last);
  };
  const setTheme = (t: Theme) => {
    pm.uniforms.uText.value.set(t.muted);
    pm.uniforms.uFull.value.set(t.text);
    pm.uniforms.uAccent.value.set(t.accent);
    qm.uniforms.uDot.value.set(t.accent);
    qm.uniforms.uBg.value.set(t.bg);
    qm.uniforms.uLight.value = t.light ? 1 : 0;
    headMat.color.set(t.accent);
    if (last >= 0) render(last);
  };
  THREE.ColorManagement.enabled = false;
  setTheme(theme);
  resize();
  const again = setInterval(() => {
    if (stale && last >= 0) {
      stale = false;
      render(last);
    }
  }, 120);
  return {
    render,
    resize,
    theme: setTheme,
    info: () => ({ count: N, calls: renderer.info.render.calls }),
    dispose: () => {
      clearInterval(again);
      renderer.dispose();
      tex.dispose();
      geo.dispose();
      ig.dispose();
      renderer.forceContextLoss();
    },
  };
}
