// The scene behind /w3/2. One camera move, driven only by the scroll position
// (render(p) with p from 0 to 1). Everything is either a character or dot from
// the ramp (one Points object), or Peter's footage on flat, unlit planes (one
// instanced quad per shot, plus one quad for the reel). Nothing moves by itself.
import * as THREE from "three";
import { DAY, DAY_CUTS, POST_WEEKS } from "@/content/w3";
import { AT, BACK, OFF, PLAN, SHOTS as N_SHOTS, WIDE, WRONG, XS, headAt, shotOf, timeAt, viewer, widthAt } from "./plan";

const GLYPHS = "•.:-=+*#%@"; // 0 is the dot; the rest is the ramp
const K = 7; // formations
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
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

const PICKED = PLAN.map((l) => l.shot);
const SLOT_W = 4;
const SLOT_H = 3;
const TL_X = 46; // the timeline starts here
// The six frames stand right over the start of the timeline, so the clips only have to slide into it.
const slotX = (phone: boolean) => TL_X + (phone ? 1.7 : 4.2);
const slotPos = (i: number, phone: boolean) =>
  phone ? ([slotX(phone) + (i % 2) * 4.3 - 2.15, 5.1 - Math.floor(i / 2) * 3.85, 0] as const) : ([slotX(phone) + (i % 3) * 4.7 - 4.7, 1.75 - Math.floor(i / 3) * 3.95, 0] as const);
const TL_END = TL_X + XS[N_SHOTS - 1];
// The finished reel stands at the end of the timeline, on the same floor.
const REEL = [TL_END + 24, 1.6, 0] as const;
// The week grid, around the same spot: nine to a row (half a year), or six on a phone.
const weekPos = (w: number, phone: boolean) => {
  const wide = phone ? 6 : 9;
  const step = phone ? 1.96 : 1.78;
  return [REEL[0] + ((w % wide) - (wide - 1) / 2) * step, (phone ? 5.4 : 3.25) - Math.floor(w / wide) * (phone ? step : 1.86)] as const;
};
// The real app (public/w3/day/app.webp, 2880 wide as recorded): where things are on it.
const APP = { w: 2880, h: 1800, view: [1280, 276.5, 855, 641.5], row: [934, 1304, 283], pps: 101.125, phone: [1128, 160, 1160, 1624], plan: [592, 232, 1566, 880] } as const;
/** Which week the reel at the end went up in, and the covers of the others. */
const REEL_WEEK = POST_WEEKS.findIndex(([d]) => d === "2026-12-07");
const POSTED = POST_WEEKS.flatMap(([, n], w) => (n > 0 ? [w] : []));
// What floats past at the start: frames from the reel with no brands in them.
// [shot, x, y (both -1 to 1 on the screen), width as a share of the screen, how clean]
type Float = [number, number, number, number, number];
const CLOUD_WIDE: Float[] = [
  [0, 0.83, 0.44, 0.3, 0.52], [16, -0.8, -0.44, 0.31, 1], [5, -0.88, 0.45, 0.25, 1], [12, 0.88, -0.42, 0.26, 1],
];
const CLOUD_PHONE: Float[] = [
  [16, -0.46, 0.63, 0.432, 1], [0, 0.46, 0.63, 0.432, 0.5], [1, -0.46, -0.73, 0.432, 1], [5, 0.46, -0.73, 0.432, 1],
];


function textPoints(font: string, lines: { t: string; x: number; y: number; px: number; right?: boolean }[], W: number, H: number, scale: number, step = 2) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff";
  g.textBaseline = "middle";
  for (const l of lines) {
    g.font = `600 ${l.px}px ${font}`;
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
  await document.fonts.load('600 40px "Geist"').catch(() => {});
  const SANS = getComputedStyle(canvas).fontFamily;
  const N = phone ? 9000 : 24000;
  const DOT = phone ? 0.8 : 0.77; // half as wide as a week
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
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

  // 0: the field. Sparse and soft; the clips do the talking.
  for (let i = 0; i < N; i++) {
    if (i % (phone ? 11 : 16)) {
      hide(0, i, 0, 0, -20);
      continue;
    }
    const z = 9 - Math.pow(r(), 0.75) * 88;
    const spread = 6 + (11 - z) * 0.62;
    put(0, i, (r() - 0.5) * 2 * spread * 1.35, (r() - 0.5) * 2 * spread * 0.8, z, 1 + Math.floor(r() * 5), 0.34 + r() * 0.36);
  }
  // 1: ideas. The first lines of three of his real posts. The middle one is the
  // reel this page ends on, so it is the one that gets picked.
  const ruler = document.createElement("canvas").getContext("2d")!;
  ruler.font = `600 72px ${SANS}`;
  const wide = (t: string) => ruler.measureText(t).width;
  const TS = phone ? 0.0094 : 0.0142;
  const ideas = (
    phone
      ? [["day 1 of leaving school", 0, 5.2], ["pov: your app", 0, 2.35], ["launches in 2 days", 0, 1.55], ["wow I’m locked in", 0, -1.3]]
      : (["day 1 of leaving school", "pov: your app launches in 2 days", "wow I’m locked in"] as const).map((t, i) => [t, ((wide(t) - wide("pov: your app launches in 2 days")) / 2) * TS, 3.7 - i * 2.5])
  ).map(([t, x, y]) => {
    const line = { t: t as string, x: 700 - wide(t as string) / 2, y: 50, px: 72 };
    return { at: [x as number, y as number, -17], line, pts: textPoints(SANS, [line], 1400, 100, TS, phone ? 3 : 2) };
  });
  let n = 0;
  const ideaPts = ideas.flatMap((o) => o.pts.map(([x, y]) => [x + o.at[0], y + o.at[1], o.at[2]] as const));
  for (const q of ideaPts.sort(() => r() - 0.5)) {
    if (n >= N * 0.82) break;
    put(1, n++, q[0], q[1], q[2], 0, phone ? 0.036 : 0.036);
  }
  for (; n < N; n++) {
    hide(1, n, 0, 0, -30);
  }
  // 2: the shot list.
  const LIST_Y = phone ? 1.2 : 0.55;
  const LIST_X = phone ? 0.75 : 1.2;
  const LS = phone ? 0.0062 : 0.0104;
  const LIST_STEP = phone ? 158 : 104;
  const LIST_H = LIST_STEP * 5 + 140;
  const listLines = PLAN.flatMap((l, i) => [
    { t: `${i + 1}`, x: 10, y: 60 + i * LIST_STEP, px: 64 },
    { t: l.t, x: 78, y: 60 + i * LIST_STEP, px: 64 },
  ]);
  const listPts = textPoints(
    SANS,
    listLines,
    900,
    LIST_H,
    LS,
    phone ? 3 : 2,
  ).sort(() => r() - 0.5);
  n = 0;
  for (const q of listPts) {
    if (n >= N) break;
    put(2, n++, q[0] + LIST_X, q[1] + LIST_Y, -14, 0, phone ? 0.031 : 0.034);
  }
  for (; n < N; n++) hide(2, n, 0, 0, -20);
  // 3 and 4: six frames as characters, then as dots.
  const cols = phone ? 34 : 48;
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
      put(4, i, q[0], q[1], q[2] + 0.02, 0, sz * (theme.light ? 0.7 : 0.9) * Math.sqrt(q[4]));
    } else {
      hide(3, i, slotX(phone), 0, -6);
      hide(4, i, slotX(phone), 0, -6);
    }
  }
  // 5: a dither floor under the timeline and the reel, one dot to a cell.
  const cell5 = phone ? 0.5 : 0.36;
  const deep = phone ? 22 : 30;
  const long = Math.ceil((TL_END + 16 - (TL_X - 24)) / cell5);
  const order = Array.from({ length: N }, (_, i) => i).sort(() => r() - 0.5);
  for (let j = 0; j < N; j++) {
    const i = order[j];
    const gx = Math.floor(j / deep);
    const gz = j % deep;
    if (gx < long) put(5, i, TL_X - 24 + gx * cell5, -2.35, 2.2 - gz * cell5, 0, cell5 * (theme.light ? 0.2 : 0.3) * (1 - gz / (deep * 1.15)));
    else hide(5, i, REEL[0], -2, -8);
  }
  // 6: his last 26 weeks. One big dot of dots per week; the reel becomes the last.
  const per = Math.floor(N / 26);
  for (let i = 0; i < N; i++) {
    const w = Math.min(25, Math.floor(i / per));
    const k = i - w * per;
    const posted = POST_WEEKS[w][1] > 0 && w !== REEL_WEEK;
    const [cx, cy] = weekPos(w, phone);
    if (posted) {
      // The last 72 sit on the rim, so the edge is clean.
      const rim = k >= per - 72;
      const rad = rim ? DOT - 0.04 : Math.sqrt(k / (per - 72)) * (DOT - 0.06);
      const an = rim ? ((k - per + 72) / 72) * 6.2832 : k * 2.39996;
      put(6, i, cx + Math.cos(an) * rad, cy + Math.sin(an) * rad, 0, 0, phone ? 0.15 : 0.085);
    } else if (k < 36 && w !== REEL_WEEK) put(6, i, cx + Math.cos((k / 36) * 6.2832) * (DOT - 0.05), cy + Math.sin((k / 36) * 6.2832) * (DOT - 0.05), 0, 0, phone ? 0.08 : 0.055);
    else hide(6, i, REEL[0], 1, -8);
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
  ag.font = `600 58px ${MONO}`;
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
      uBand: { value: 0 },
      uPick: { value: 0 },
      uLow: { value: -0.58 },
      uGap: { value: PLAN.map(() => new THREE.Vector4(9, 9, 0.01, 0.01)) },
    },
    vertexShader: `
      attribute vec2 id; uniform vec4 uGap[6]; uniform float uLow; uniform sampler2D uTex; uniform float uT,uSide,uScale,uFade,uAspect,uMaxPx,uBand,uPick; uniform vec4 uClear;
      varying float vP; varying float vG; varying float vA; varying float vM;
      vec4 at(float k){ float i=id.x; vec2 c=vec2(mod(i,uSide)+.5, floor(i/uSide)+.5+k*uSide); return texture2D(uTex, c/vec2(uSide,uSide*${K}.)); }
      void main(){
        float k = floor(uT), f = fract(uT);
        float d = id.y*.45; f = clamp((f-d)/(1.-.45),0.,1.); f = f*f*(3.-2.*f);
        vec4 a = at(k), b = at(min(k+1.,${K - 1}.));
        vec3 p = mix(a.xyz,b.xyz,f);
        float arc = sin(f*3.14159); p.z += arc*1.6*(id.y-.3); p.y += arc*.7*(fract(id.y*37.)-.5)*2.;
        float ga=floor(a.w), gb=floor(b.w); vG = f<.5?ga:gb;
        float s = mix(fract(a.w),fract(b.w),smoothstep(0.,.6,f))*4.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        float dist = -mv.z;
        vec2 n = gl_Position.xy/gl_Position.w; vec2 q=(n-uClear.xy)/max(uClear.zw,vec2(.001));
        float clear = uClear.z>0. ? smoothstep(.75,1.25,length(q)) : 1.;
        float fog = smoothstep(95.,20.,dist)*smoothstep(1.4,5.,dist);
        vA = fog*clear*uFade*step(.012,s)*mix(1.,smoothstep(uLow,uLow+.28,n.y),uBand);
        gl_PointSize = min(uMaxPx, s*uScale/dist);
        // No dots under a clip's words.
        for(int g=0;g<6;g++){ vec2 o=abs(n-uGap[g].xy)-uGap[g].zw; vA*=smoothstep(0.,.07,max(o.x,o.y)); }
        vA *= smoothstep(.6,2.2,gl_PointSize);
        gl_PointSize = max(gl_PointSize, 2.);
        vM = fract(id.y*91.7);
        float mine = ${phone ? "step(1.,b.y)*step(b.y,3.)" : "step(.4,b.y)*step(b.y,2.)"};
        vP = k<1. ? 0. : uPick*mine; vA *= 1.-uPick*(1.-mine)*.36;
      }`,
    fragmentShader: `
      uniform sampler2D uAtlas; uniform vec3 uText,uAccent; uniform float uMix,uInk; uniform vec3 uFull; varying float vG,vA,vM,vP;
      void main(){ vec2 u=gl_PointCoord; float a=texture2D(uAtlas,vec2((vG+u.x)/${GLYPHS.length}.,1.-u.y)).a*vA; if(a<.02)discard;
        vec3 c = vM<uMix?uAccent:mix(mix(uText,uFull,uInk),uAccent,vP); gl_FragColor=vec4(c,a); }`,
  });
  const points = new THREE.Points(geo, pm);
  points.frustumCulled = false;
  points.renderOrder = 2;
  scene.add(points);

  // ---- the 58 shots -------------------------------------------------------
  const sheet = new THREE.TextureLoader().load(canvas.clientWidth < 600 ? DAY.sheet : "/w3/day/sheet-l.webp", () => (stale = true));
  sheet.generateMipmaps = true;
  sheet.anisotropy = 4;
  // The six, and the wrong one, at full size: the camera gets close to them. The sheet stands in until they're here.
  const picks = new THREE.TextureLoader().load("/w3/day/picks.webp", () => {
    qm.uniforms.uSharp.value = 1;
    stale = true;
  });
  picks.generateMipmaps = true;
  picks.anisotropy = 4;
  const quad = new THREE.PlaneGeometry(1, 1);
  const ig = new THREE.InstancedBufferGeometry();
  ig.index = quad.index;
  ig.setAttribute("position", quad.getAttribute("position"));
  ig.setAttribute("uv", quad.getAttribute("uv"));
  const cell = new Float32Array(N_SHOTS);
  const from = new Float32Array(N_SHOTS * 3);
  const to = new Float32Array(N_SHOTS * 3);
  const inApp = new Float32Array(N_SHOTS * 4); // where each one sits in the real app
  const how = new Float32Array(N_SHOTS * 2); // its width on the timeline, and its turn to fly there
  for (let i = 0; i < N_SHOTS; i++) {
    cell[i] = i;
    const s = (PICKED as readonly number[]).indexOf(i);
    const a = s >= 0 ? slotPos(s, phone) : ([TL_X + XS[i], 0, 0] as const);
    from.set(a, i * 3);
    to.set([TL_X + XS[i], 0, 0], i * 3);
    // The later ones slide away to the right first, then the first row settles where it is.
    // The quick cuts come up in between once the six are down.
    how.set([widthAt(i), s >= 0 ? (s < (phone ? 2 : 3) ? 0.21 : (5 - s) * 0.03) : 0.43 + (i / 57) * 0.24], i * 2);
  }
  ig.setAttribute("cell", new THREE.InstancedBufferAttribute(cell, 1));
  ig.setAttribute("a", new THREE.InstancedBufferAttribute(from, 3));
  ig.setAttribute("b", new THREE.InstancedBufferAttribute(to, 3));
  ig.setAttribute("how", new THREE.InstancedBufferAttribute(how, 2));
  ig.setAttribute("c", new THREE.InstancedBufferAttribute(inApp, 4));
  ig.instanceCount = N_SHOTS;
  const qm = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uSheet: { value: sheet }, uPicks: { value: picks }, uSharp: { value: 0 }, uMove: { value: 0 }, uShow: { value: 0 }, uPlay: { value: -1 }, uDot: { value: new THREE.Color() }, uBg: { value: new THREE.Color() }, uLight: { value: 0 }, uOut: { value: 0 }, uTurn: { value: 0.3 }, uFix: { value: 0 }, uFocus: { value: 0 }, uFrame: { value: new THREE.Color() }, uPack: { value: 0 }, uKeep: { value: 1 }, uApp: { value: new THREE.Matrix4() }, uWin: { value: new THREE.Vector4(9, -9, 9, 0) }, uLane: { value: -9 } },
    vertexShader: `
      attribute float cell; attribute vec3 a,b; attribute vec4 c; attribute vec2 how; uniform mat4 uApp; uniform float uMove,uShow,uPlay,uTurn,uFix,uPack,uFocus,uKeep; varying vec2 vUv,vAll; varying float vCell; varying float vShow; varying float vX,vPick,vY,vG,vWrong,vOff,vSix,vF,vSx;
      void main(){ vCell=cell; vOff=cell==${OFF}.?1.:0.; vSix=how.x>1.?1.:0.; float f=clamp((uMove-how.y)/.46,0.,1.); f=f*f*(3.-2.*f);
        vF=vSix>.5?1.:clamp((uMove-how.y)/.18,0.,1.);
        float g=clamp((uPack-(1.-cell/57.)*.25)/.75,0.,1.); g=1.-pow(1.-g,3.); vG=g;
        float turn = f*uTurn*(1.-g); vec2 size=mix(vec2(mix(vSix>.5?4.:how.x,how.x,f),mix(3.,2.475,f)),c.zw,g); vec3 l=vec3(position.xy*size,0.);
        // Narrower than 4:3 shows the middle of the picture, not a squeezed one.
        vAll=uv; vUv=vec2(.5+(uv.x-.5)*min(1.,size.x/size.y*.75),uv.y);
        l = vec3(l.x*cos(turn), l.y, -l.x*sin(turn));
        vec3 q = mix(a,b,f); q.y = mix(a.y,b.y,how.y>.2?f:smoothstep(.72,1.,f)); vX=b.x+(uv.x-.5)*size.x;
        float up=vOff*f*(1.-smoothstep(.5,1.,uFix)); q.y += .2*up; q.z += .7*vOff*max(up,uFocus)*(1.-g); q=mix(q,(uApp*vec4(c.xy,.03,1.)).xyz,g); l=mix(l,mat3(uApp)*l,g); vShow = uShow; vPick = vSix*uKeep;
        vWrong=vOff*step(.985,f);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q+l,1.); vY=gl_Position.y/gl_Position.w; vSx=gl_Position.x/gl_Position.w; }`,
    fragmentShader: `
      uniform vec4 uWin; uniform float uLane; varying float vSx; uniform sampler2D uSheet,uPicks; uniform float uSharp; uniform float uPlay,uLight,uOut; uniform vec3 uDot,uBg,uFrame; uniform float uFocus,uFix; varying vec2 vUv,vAll; varying float vCell,vShow,vX,vPick,vY,vG,vWrong,vOff,vSix,vF;
      // The wrong clip leaves clean, wiped from left to right; what is behind the edge is the right one.
      bool old(){ return vWrong>.5 && vAll.x>uFix*2.4; }
      vec3 pic(vec2 u){ bool w=old(); float id=w?${WRONG}.:vCell;
        if(uSharp>.5 && vSix>.5){ float k=w?6.:${PICKED.map((s, i) => `id==${s}.?${i}.:`).join("")}0.; return texture2D(uPicks,(vec2(mod(k,4.),1.-floor(k/4.))+clamp(u,.002,.998))/vec2(4.,2.)).rgb; }
        vec2 g=vec2(mod(id,8.),7.-floor(id/8.)); return texture2D(uSheet,(g+clamp(u,.004,.996))/8.).rgb; }
      void main(){
        // Once the app has opened, clips only show in its timeline, never over its other panels.
        if(vY<uWin.y || (vSx>uWin.x && vSx<uWin.z && vSx<uLane) || (uWin.w>.5 && (vSx<uWin.x || vSx>uWin.z))) discard;
        vec3 clean=pic(vUv);
        vec2 n=vec2(36.,27.); vec2 c=(floor(vUv*n)+.5)/n; vec3 q=pic(c); float l=dot(q,vec3(.3,.59,.11)); if(uLight>.5) l=pow(1.-l,1.3)*.6;
        float R=sqrt(l)*.46; float dd=length(fract(vUv*n)-.5); float dot_=1.-smoothstep(R-.08,R+.08,dd);
        float h=fract(sin(dot(floor(vUv*n),vec2(12.9,78.2)))*4e4);
        // A clip is dots until the playhead reaches it. The change runs across it, left to right.
        float ready = uPlay<0. ? vShow : smoothstep(vX-.5,vX+.1,uPlay+(h-.5)*.7);
        if(uPlay>=0.) ready = max(ready, step(fract(sin(dot(floor(vUv*n)+1.,vec2(39.3,11.1)))*4e4)+.001, vPick*1.02));
        ready = max(ready, vOff*smoothstep(.2,1.,uFocus)*1.02);
        // The right one starts as dots, like every clip.
        if(vOff>.5 && uFix>0.) ready = old() ? 1. : step(h+.02, (uFix-.46)*2.1);
        vec3 col = mix(mix(uBg,mix(uDot,mix(q,uDot,.25),uLight),dot_),clean,step(.5,ready));
        // The quick cuts stay behind the six. While the check has stopped on one clip, all
        // the rest step back and it gets a line around it.
        col = mix(col, uBg, (1.-vSix)*.2*(1.-vG)*step(0.,uPlay)*(1.-uLight));
        vec2 e=min(vAll,1.-vAll)*vec2(4.,3.); float w=fwidth(e.x)+fwidth(e.y);
        // Its neighbours go altogether, so nothing sticks out from behind the frame.
        col = mix(mix(col,uBg,uFocus*(abs(vCell-${OFF}.)<4.5?1.:.72)*(1.-vOff)), uFrame, uFocus*vOff*(1.-smoothstep(.055,.055+w,min(e.x,e.y))));
        float a = (uPlay<0. ? step(h, vShow*1.02) : 1.)*step(h+.001, vF*1.02);
        float band = smoothstep(${phone ? "-.62,-.5" : "-.66,-.5"},vY);
        gl_FragColor=vec4(uPlay<0.?clean:col, a*(1.-uOut)*(uPlay<0.?1.:band)); if(gl_FragColor.a<.01)discard; }`,
  });
  const shots = new THREE.Mesh(ig, qm);
  shots.frustumCulled = false;
  shots.renderOrder = 1;
  scene.add(shots);

  // The clips that float past at the start. Placed by where they fall on the
  // screen, around the title, then set at their own depth.
  const FL = phone ? CLOUD_PHONE : CLOUD_WIDE;
  const M = FL.length;
  const cg = new THREE.InstancedBufferGeometry();
  cg.index = quad.index;
  cg.setAttribute("position", quad.getAttribute("position"));
  cg.setAttribute("uv", quad.getAttribute("uv"));
  const cc = new Float32Array(M * 2);
  const ca = new Float32Array(M * 3);
  const tan = Math.tan((20 * Math.PI) / 180);
  const placeCloud = (asp: number) => {
    const push = phone ? clamp(1 + (812 - canvas.clientHeight) / 480, 1, 1.13) : 1; // out of the way of the title
    FL.forEach(([shot, x, y, w, clean], i) => {
      // The two above it shrink on a short phone, so the bar never cuts them.
      const d = 4 / (2 * tan * asp * w * (phone && y > 0 ? clamp((canvas.clientHeight - 460) / 350, 0.5, 1) : 1));
      ca.set([x * d * tan * asp, y * (y > 0 ? 1 : push) * d * tan, 12 - d], i * 3);
      cc.set([shot, clean === 1 ? 1.02 : clean], i * 2);
    });
  };
  placeCloud(canvas.clientWidth / Math.max(1, canvas.clientHeight));
  cg.setAttribute("cell", new THREE.InstancedBufferAttribute(cc, 2));
  cg.setAttribute("a", new THREE.InstancedBufferAttribute(ca, 3));
  cg.instanceCount = M;
  const cm = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSheet: { value: sheet }, uShow: { value: 1 }, uBand: pm.uniforms.uBand, uBg: qm.uniforms.uBg, uLight: qm.uniforms.uLight, uLine: qm.uniforms.uDot, uDot: { value: new THREE.Color() } },
    vertexShader: `
      attribute vec2 cell; attribute vec3 a; varying vec2 vUv,vCell; varying float vDist,vY;
      void main(){ vUv=uv; vCell=cell; vec4 mv=modelViewMatrix*vec4(a+position*vec3(4.,3.,1.),1.); vDist=-mv.z; gl_Position=projectionMatrix*mv; vY=gl_Position.y/gl_Position.w; }`,
    fragmentShader: `
      uniform sampler2D uSheet; uniform float uShow,uBand,uLight; uniform vec3 uBg,uDot,uLine; varying vec2 vUv,vCell; varying float vDist,vY;
      void main(){
        vec2 g=vec2(mod(vCell.x,8.),7.-floor(vCell.x/8.)); vec3 c=texture2D(uSheet,(g+clamp(vUv,.004,.996))/8.).rgb;
        vec2 n=vec2(28.,21.); vec2 k=floor(vUv*n); float h=fract(sin(dot(k,vec2(12.9,78.2)))*4e4);
        // One of them is half way: dots on the right of the playhead, the picture on the left.
        float on=step(h,uShow*1.02)*(vCell.y>1.?1.:step(vUv.x+(h-.5)*.09,vCell.y)); float line=vCell.y>1.?0.:1.-smoothstep(.004,.006,abs(vUv.x-vCell.y));
        float d=1.-smoothstep(.2,.28,length(fract(vUv*n)-.5));
        float near=smoothstep(1.2,3.4,vDist);
        vec3 col=mix(uBg,mix(mix(uDot,c,on),uLine,line),mix(.8,1.,smoothstep(74.,10.,vDist)));
        float R=vCell.y>1.?1.:0.; if(R<.5&&on<.5){ float l=dot(texture2D(uSheet,(g+(k+.5)/n)/8.).rgb,vec3(.3,.59,.11)); if(uLight>.5) l=pow(1.-l,1.3)*.7; float q=sqrt(l)*.5; d=1.-smoothstep(q-.1,q+.1,length(fract(vUv*n)-.5)); col=mix(uLine,uBg,0.); }
        float a=max(line*uShow,(on>.5?1.:d*step(h,uShow*1.02)))*near*mix(1.,smoothstep(-.6,-.38,vY),uBand); if(a<.02)discard; gl_FragColor=vec4(col,a); }`,
  });
  const cloud = new THREE.Mesh(cg, cm);
  cloud.frustumCulled = false;
  cloud.renderOrder = 1;
  scene.add(cloud);

  // The six shots of the plan, not filmed yet, so still dots: a small one beside each
  // line, until every line gets its place.
  const TH = phone ? 0.78 : 0.86; // how tall one is
  const gg = cg.clone() as THREE.InstancedBufferGeometry;
  const gc = new Float32Array(PLAN.length * 2);
  PLAN.forEach((l, i) => gc.set([l.shot, i], i * 2));
  gg.setAttribute("cell", new THREE.InstancedBufferAttribute(gc, 2));
  gg.setAttribute("a", new THREE.InstancedBufferAttribute(new Float32Array(PLAN.flatMap((_, i) => [LIST_X - 450 * LS + 10 * LS - (phone ? 0.34 : 0.62) - TH * 0.667, LIST_Y + (LIST_H / 2 - 60 - i * LIST_STEP) * LS, -14])), 3));
  gg.setAttribute("to", new THREE.InstancedBufferAttribute(new Float32Array(PLAN.flatMap((_, i) => slotPos(i, phone))), 3));
  gg.instanceCount = PLAN.length;
  const gm = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSheet: { value: sheet }, uShow: { value: 0 }, uGo: { value: 0 }, uLight: qm.uniforms.uLight, uDot: { value: new THREE.Color() } },
    vertexShader: `
      attribute vec2 cell; attribute vec3 a,to; uniform float uGo; varying vec2 vUv,vCell;
      void main(){ vUv=uv; vCell=cell; float g=clamp(uGo*1.4-cell.y*.08,0.,1.); g=g*g*(3.-2.*g); gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(a,to,g)+position*mix(${(TH / 3).toFixed(4)},1.,g)*vec3(4.,3.,1.),1.); }`,
    fragmentShader: `
      uniform sampler2D uSheet; uniform float uShow,uLight; uniform vec3 uDot; varying vec2 vUv,vCell;
      void main(){
        vec2 g=vec2(mod(vCell.x,8.),7.-floor(vCell.x/8.)); vec2 n=vec2(${phone ? "20.,15." : "28.,21."}); vec2 k=floor(vUv*n);
        vec3 q=texture2D(uSheet,(g+clamp((k+.5)/n,.004,.996))/8.).rgb; float l=dot(q,vec3(.3,.59,.11)); if(uLight>.5) l=pow(1.-l,1.6)*.7;
        float R=sqrt(l)*.5; float d=1.-smoothstep(R-.12,R+.12,length(fract(vUv*n)-.5));
        float h=fract(sin(dot(k,vec2(12.9,78.2)))*4e4);
        float a=d*step(h,uShow*1.9-vCell.y*.15); if(a<.02)discard; gl_FragColor=vec4(uDot,a); }`,
  });
  const ghosts = new THREE.Mesh(gg, gm);
  ghosts.frustumCulled = false;
  ghosts.renderOrder = 0;
  scene.add(ghosts);

  // The words, once the dots have settled into them: solid, sharp letters.
  const words = (lines: { t: string; x: number; y: number; px: number; right?: boolean }[], W: number, H: number, scale: number, at: readonly number[], font = SANS, res = 1.25, also?: (g: CanvasRenderingContext2D) => void) => {
    // Drawn at about the size it is shown, so it stays sharp.
    const c = document.createElement("canvas");
    c.width = Math.round(W * res);
    c.height = Math.round(H * res);
    const g = c.getContext("2d")!;
    g.scale(res, res);
    g.fillStyle = "#fff";
    g.textBaseline = "middle";
    for (const l of lines) {
      g.font = `600 ${l.px}px ${font}`;
      g.textAlign = l.right ? "right" : "left";
      g.fillText(l.t, l.right ? W : l.x, l.y);
    }
    also?.(g);
    const map = new THREE.CanvasTexture(c);
    map.anisotropy = 4;
    map.generateMipmaps = res === 1;
    if (!map.generateMipmaps) map.minFilter = THREE.LinearFilter;
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * scale, H * scale), m);
    mesh.position.set(at[0], at[1], at[2] + 0.01);
    mesh.renderOrder = 3;
    scene.add(mesh);
    return mesh;
  };
  const ideaWords = ideas.map((o) => words([o.line], 1400, 100, TS, o.at));
  const listWords = words(listLines, 900, LIST_H, LS, [LIST_X, LIST_Y, -14]);
  // Under each clip, the line of the plan it answers.
  const CS = phone ? 0.0054 : 0.0046;
  const lineWords = PLAN.map((l, i) => {
    const [x, y, z] = slotPos(i, phone);
    return words([{ t: `${i + 1}  ${l.t}`, x: 0, y: 40, px: 64 }], 900, 80, CS, [x - SLOT_W / 2 + 450 * CS, y - SLOT_H / 2 - (phone ? 0.42 : 0.38), z], SANS, 0.5);
  });
  // And again on the timeline, so the order can be read off it.
  const RK = 0.0044;
  const rideWords = PLAN.map((l, i) => {
    const m = words([{ t: `${i + 1}  ${l.t}`, x: 0, y: 40, px: 64 }], 900, 80, RK, [0, 0, 0], SANS, 1);
    m.material.depthTest = false; // the quick cuts beside it never cut into it
    return m;
  });
  // Put right, line 5 gets its tick there and then.
  const tick = words([], 80, 80, RK, [0, 0, 0], SANS, 1, (g) => {
    g.strokeStyle = "#fff";
    g.lineWidth = 9;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    g.moveTo(14, 42);
    g.lineTo(31, 59);
    g.lineTo(65, 21);
    g.stroke();
  });
  const isPicked = (i: number) => (phone ? i === 1 || i === 2 : i === 1);

  // The covers of what he posted, one per week, in place of the dots.
  const cover = new THREE.TextureLoader().load("/w3/day/weeks.webp", () => (stale = true));
  cover.anisotropy = 4;
  const wg = new THREE.InstancedBufferGeometry();
  wg.index = quad.index;
  wg.setAttribute("position", quad.getAttribute("position"));
  wg.setAttribute("uv", quad.getAttribute("uv"));
  const others = POSTED.map((w, i) => [w, i] as const).filter(([w]) => w !== REEL_WEEK);
  wg.setAttribute("a", new THREE.InstancedBufferAttribute(new Float32Array(others.flatMap(([w, i]) => [...weekPos(w, phone), i])), 3));
  wg.instanceCount = others.length;
  const wm = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { map: { value: cover }, uShow: { value: 0 } },
    vertexShader: `attribute vec3 a; varying vec2 vUv; varying float vI; void main(){ vUv=uv; vI=a.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position*${(DOT * 2).toFixed(2)}+vec3(a.xy,.02),1.); }`,
    fragmentShader: `
      uniform sampler2D map; uniform float uShow; varying vec2 vUv; varying float vI;
      void main(){ float d=length(vUv-.5)*2.; float w=fwidth(d); vec2 g=vec2(mod(vI,6.),2.-floor(vI/6.));
        float h=fract(sin(dot(floor(vUv*18.),vec2(12.9,78.2)))*4e4); float on=step(h+vI*.03,uShow*1.55);
        gl_FragColor=vec4(texture2D(map,(g+clamp(vUv,.004,.996))/vec2(6.,3.)).rgb,on*(1.-smoothstep(1.-w,1.,d))); if(gl_FragColor.a<.02)discard; }`,
  });
  const weeks = new THREE.Mesh(wg, wm);
  weeks.frustumCulled = false;
  weeks.renderOrder = 3;
  scene.add(weeks);

  // The first and the last week, by date.
  const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  const WS = phone ? 0.0068 : 0.0048;
  const dates = [0, 25].map((w) => {
    const [x, y] = weekPos(w, phone);
    const off = w ? DOT - 450 * WS : 450 * WS - DOT;
    const c = [x + (phone && w ? 450 * WS - DOT : off), y + (w ? -1 : 1) * (DOT + 0.42), 0.02] as const;
    const t = day(POST_WEEKS[w][0]);
    return words([{ t, x: 0, y: 40, px: 64, right: !!w && !phone }], 900, 80, WS, c, SANS, 0.5);
  });

  // The playhead.
  const headMat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false });
  const head = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 2.74), headMat);
  head.renderOrder = 3;
  scene.add(head);

  // The real app, with this reel in it. The clips fly into its timeline.
  const appTex = new THREE.TextureLoader().load("/w3/day/app.webp", () => (stale = true));
  appTex.anisotropy = 8;
  const appMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: appTex }, uO: { value: 0 }, uFill: { value: 0 }, uView: { value: 0 }, uSeat: { value: 0 }, uBox: { value: new THREE.Vector4() }, uCorner: { value: 30 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `
      uniform sampler2D map; uniform float uO,uFill,uView,uSeat; uniform vec4 uBox; uniform float uCorner; varying vec2 vUv;
      void main(){ vec2 px=vec2(vUv.x,1.-vUv.y)*vec2(${APP.w}.,${APP.h}.); vec3 c=texture2D(map,vUv).rgb;
        // Its Main track is empty until the clips have landed in it.
        float lane=step(${APP.row[0] - 1}.,px.x)*step(px.x,2560.)*step(${APP.row[1] - 2}.,px.y)*step(px.y,${APP.row[1] + APP.row[2] + 3}.);
        c=mix(c,vec3(20.,18.,17.)/255.,lane*(1.-uFill));
        // Its viewer is empty until the picture has settled there.
        float seat=step(${(APP.view[0] - 1).toFixed(1)},px.x)*step(px.x,${(APP.view[0] + APP.view[2] + 1).toFixed(1)})*step(${(APP.view[1] - 1).toFixed(1)},px.y)*step(px.y,${(APP.view[1] + APP.view[3] + 1).toFixed(1)});
        c=mix(c,vec3(0.),seat*(1.-uView));
        // Once the picture leaves to become the reel, its seat and the handles round it go.
        vec2 sv=abs(px-vec2(${(APP.view[0] + APP.view[2] / 2).toFixed(1)},${(APP.view[1] + APP.view[3] / 2).toFixed(1)}))-vec2(${(APP.view[2] / 2 + 14).toFixed(1)},${(APP.view[3] / 2 + 14).toFixed(1)}); c=mix(c,vec3(27.,25.,23.)/255.,uSeat*step(max(sv.x,sv.y),0.));
        vec2 q=abs(px-uBox.xy)-uBox.zw+uCorner; float d=length(max(q,0.))-uCorner; float w=fwidth(d);
        c=mix(c,vec3(.22,.21,.2),smoothstep(-3.-w,-3.,d));
        gl_FragColor=vec4(c,uO*(1.-smoothstep(-w,w,d))); }`,
  });
  const app = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), appMat);
  app.renderOrder = 0;
  scene.add(app);
  const view = { x: 0, y: 0, w: 1, h: 1 };
  const frame = { x: 0, y: 0, w: 1, h: 1, box: [0, 0, 1, 1], corner: 30 }; // the whole app, and the part of it that shows
  const onApp = new THREE.Matrix4();
  const uApp = qm.uniforms.uApp.value as THREE.Matrix4;
  const big = { y: 0, w: 1, h: 1 }; // the reel at its largest
  /** Fit the app between the bar and the caption, and find each clip's place on it. */
  const fitApp = (w: number, h: number, zoom = 0) => {
    const ph = cam.aspect < 1;
    const visH = 2 * tan * (ph ? 37 : 17);
    const visW = visH * cam.aspect;
    const u = visH / h; // world units to a screen pixel
    const top = ph ? 168 : 76;
    const free = (h - top - (ph ? 236 : 188)) * u;
    const cy = (ph ? 0.6 : 0.97) + (h / 2 - top) * u - free / 2;
    // A narrow phone gets the viewer and the timeline under it; everyone else the whole
    // window first, then closer in on the plan and the viewer.
    const whole = w < 600 ? APP.phone : ([0, 0, APP.w, APP.h] as const);
    const part = w < 600 ? whole : whole.map((v, i) => mix(v, APP.plan[i], zoom));
    const k = Math.min((visW * (w < 600 ? 0.95 : 0.94)) / part[2], free / part[3]);
    frame.box = [part[0], part[1], part[0] + part[2], part[1] + part[3]];
    frame.corner = mix(30, 18, zoom);
    const ox = REEL[0] - (part[0] + part[2] / 2) * k;
    const oy = cy + (part[1] + part[3] / 2) * k;
    Object.assign(frame, { x: ox + (APP.w / 2) * k, y: oy - (APP.h / 2) * k, w: APP.w * k, h: APP.h * k });
    Object.assign(view, { x: ox + (APP.view[0] + APP.view[2] / 2) * k, y: oy - (APP.view[1] + APP.view[3] / 2) * k, w: APP.view[2] * k, h: APP.view[3] * k });
    if (zoom > 0) return;
    const room = (h - 76 - (ph ? 190 : 132)) * u;
    big.h = Math.min(room, (visW * 0.95 * 3) / 4);
    big.w = (big.h * 4) / 3;
    big.y = (ph ? 0.6 : 0.97) + (h / 2 - 76) * u - room / 2;
    for (let i = 0; i < N_SHOTS; i++) {
      const cw = ((DAY_CUTS[i + 1] ?? DAY.duration) - DAY_CUTS[i]) * APP.pps - 4;
      inApp.set([ox + (APP.row[0] + DAY_CUTS[i] * APP.pps + cw / 2) * k, oy - (APP.row[1] + APP.row[2] / 2) * k, cw * k, APP.row[2] * k], i * 4);
    }
    (ig.getAttribute("c") as THREE.InstancedBufferAttribute).needsUpdate = true;
  };

  // The finished reel, flat to the camera.
  const vtex = new THREE.VideoTexture(video);
  const poster = new THREE.TextureLoader().load(DAY.poster, () => (stale = true));
  const reelMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { map: { value: poster as THREE.Texture }, uSheet: { value: sheet }, uCell: { value: -1 }, uO: { value: 0 }, uR: { value: 0 }, uA: { value: 4 / 3 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `
      uniform sampler2D map,uSheet; uniform float uO,uR,uA,uCell; varying vec2 vUv;
      void main(){ vec2 u=vUv-.5; float rr=mix(.02,.5,uR); vec2 q=abs(u*vec2(uA,1.))-vec2(uA*.5,.5)+rr; float d=length(max(q,0.))-rr; float w=fwidth(d);
        vec2 f=u*vec2(uA/${(4 / 3).toFixed(4)},1.)+.5; vec3 c=uCell<0. ? texture2D(map,f).rgb : texture2D(uSheet,(vec2(mod(uCell,8.),7.-floor(uCell/8.))+clamp(f,.004,.996))/8.).rgb;
        gl_FragColor=vec4(c,uO*(1.-smoothstep(-w,w,d))); }`,
  });
  let shown = -1; // the frame the video is really on
  const onSeeked = () => (shown = video.currentTime);
  video.addEventListener("seeked", onSeeked);
  const reel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), reelMat);
  reel.renderOrder = 4;
  scene.add(reel);

  // ---- the camera ----------------------------------------------------------
  // [p, x, y, z, lookX, lookY, lookZ]
  const zb = () => (cam.aspect < 1 ? 1 : 0);
  const path = (): number[][] => {
    const ph = zb();
    // How far back the camera stands: phones to fit two columns, short windows to clear the bar.
    const tall = canvas.clientHeight || 900;
    const back = ph ? 15 * clamp(1 - (cam.aspect - 0.46) * 1.6, 0.5, 1) : clamp((880 - tall) / 70, 0, 3);
    const mid = ph ? 0.6 : 0.97;
    const grid = ph ? 0.55 : -1.1;
    return [
      [0.0, 0, 0, 12, 0, 0, 0],
      [AT.hero, 0, 0, 7, 0, 0, -8],
      [0.1, 0, 0.1, back * 0.85, 0, 0.1, -14],
      [0.165, 0, 0.1, -0.8 + back * 0.85, 0, 0.1, -14],
      [0.2, 0, 0, back * 0.55, 0, 0, -14],
      [AT.slots, 0, 0, -0.5 + back * 0.55, 0, 0, -14],
      [0.3, slotX(!!ph), grid, 15.7 + back * 0.9, slotX(!!ph), grid, 0],
      [0.422, slotX(!!ph), grid, 15.1 + back * 0.9, slotX(!!ph), grid, 0],
      [0.445, ...row(!!ph)],
      [0.462, ...row(!!ph)],
      [AT.ride, ...row(!!ph)],
      [AT.end, ...ride(TL_X + headAt(1))],
      // It stands still while the app opens around the picture and the clips drop into it. By
      // then nothing on the screen is tied to the timeline, so the move to the end isn't seen.
      [0.6995, ...ride(TL_X + headAt(1))],
      [0.69951, REEL[0], mid, ph ? 37 : 17, REEL[0], mid, 0],
      [1.0, REEL[0], mid, ph ? 37 : 17, REEL[0], mid, 0],
    ];
  };
  // First close, just ahead of the playhead and looking back along the clips. Then square
  // on to the strip, with the playhead under the middle of the picture above it.
  // In between it stops, square on to the clip that is off.
  const row = (ph: boolean) => (ph ? [TL_X + 1.1, 0.8, 17.5, TL_X + 1.1, -0.3, 0] : [TL_X + 5, 0.9, 11.4, TL_X + 4.4, -0.3, 0]);
  const ride = (x: number, back = 1, stop = 0) => {
    const [w, h] = [canvas.clientWidth || 1440, canvas.clientHeight || 900];
    const v = viewer(w, h);
    const u = 2.475 / v.tall; // a clip on the strip is this tall
    const far = (u * h) / (2 * tan);
    const [cx, cy] = [x - (v.x - w / 2) * u, (v.strip - h / 2) * u];
    const close = w < 761 ? [x + 2.6, 1.1, 10.2, x - 1.1, -0.25, 0] : [x + 3.6, 0.9, 6.4 + clamp((880 - h) / 200, 0, 1), x - 1.9, -0.45, 0];
    const ox = TL_X + XS[OFF];
    const at = w < 761 ? [ox + 0.7, 0.2, 11.6 * clamp(0.47 / cam.aspect, 0.8, 1.05), ox, -0.75, 0] : [ox + 0.9, 0.05, Math.max(6.9 + clamp((880 - h) / 200, 0, 1), 6.5 / cam.aspect), ox, -0.42, 0];
    return [cx + 1.2, cy + 1.1, far, cx, cy, 0].map((to, i) => mix(mix(close[i], at[i], stop), to, back));
  };
  let keys = path();
  const look = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  const place = (p: number) => {
    if (p >= AT.ride && p <= AT.end) {
      // It starts from the row it was looking at, so the same clips stay in the picture.
      const e = ss(AT.ride, AT.ride + 0.034, p);
      const from = row(!!zb());
      const v = ride(TL_X + headAt(p), ss(BACK[0], BACK[1], p), ss(AT.fix - 0.02, AT.fix, p)).map((to, i) => mix(from[i], to, e));
      cam.position.set(v[0], v[1], v[2]);
      cam.lookAt(look.set(v[3], v[4], v[5]));
      return;
    }
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const [a, b] = [keys[i], keys[i + 1]];
    const t = ss(a[0], b[0], p);
    cam.position.set(mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t));
    look.set(mix(a[4], b[4], t), mix(a[5], b[5], t), mix(a[6], b[6], t));
    cam.lookAt(look);
  };

  let stale = true;
  let zoomed = 0;
  let light = theme.light;
  let last = -1;
  // Formation index over the scroll: holds, then moves.
  const T: [number, number, number][] = [
    [0.045, 0.1, 1],
    [AT.plan - 0.005, 0.2, 2],
    [AT.slots - 0.005, 0.3, 3],
    [0.318, 0.336, 4],
    [AT.cut, 0.475, 5],
    [0.903, 0.938, 6],
  ];
  const render = (p: number) => {
    last = p;
    let t = 0;
    for (const [a, b, k] of T) if (p >= a) t = k - 1 + clamp((p - a) / (b - a)) * 0.99999;
    if (p >= T[5][1]) t = 5.99999;
    pm.uniforms.uT.value = t;
    // Grey in the open field, ink for words, orange for pictures and (in the dark) the floor.
    const floor = clamp(t - 4);
    pm.uniforms.uMix.value = t < 1 ? mix(0.1, 0.03, t) : t < 2 ? mix(0.03, 0, t - 1) : t < 5 ? clamp((t - 2) * 6) * 1.01 * (light ? 1 - floor : 1) : light ? 0 : (1 - clamp((t - 5) * 1.6)) * 1.01;
    pm.uniforms.uBand.value = ss(0.038, 0.056, p) ;
    // Nothing under the words at the bottom: on the ride they start higher up.
    pm.uniforms.uLow.value = p > 0.44 && p < 0.9 ? (canvas.clientWidth < 761 ? 436 : 384) / canvas.clientHeight - 1 : -0.58;
    pm.uniforms.uPick.value = ss(AT.pick, AT.pick + 0.012, p) * (1 - ss(0.178, 0.195, p));
    cloud.visible = p < 0.1;
    points.renderOrder = p < 0.16 ? 0 : 2; // no specks on the footage
    cm.uniforms.uShow.value = 1 - ss(0.052, 0.09, p);
    gm.uniforms.uShow.value = ss(0.196, 0.218, p) * (1 - ss(0.294, 0.306, p));
    gm.uniforms.uGo.value = ss(0.264, 0.294, p);
    ghosts.visible = p > 0.19 && p < 0.31;
    pm.uniforms.uInk.value = clamp(t * 1.6);
    place(p);
    const open = 1 - ss(0.044, 0.07, p);
    pm.uniforms.uClear.value.set(0, zb() ? 0.0 : -0.04, zb() ? 1.5 * open : 0.72 * open, zb() ? 0.95 * open : 0.8 * open);
    qm.uniforms.uShow.value = ss(0.332, 0.356, p);
    // The dots go as the clips arrive, come back as the floor, and go again before the app.
    pm.uniforms.uFade.value = 1 - ss(0.334, 0.352, p) * (1 - ss(0.455, 0.475, p)) - ss(AT.end - 0.005, 0.672, p) * (1 - ss(0.902, 0.915, p));
    // Settled words are letters, not dots.
    const idea = ss(0.098, 0.108, p) * (1 - ss(0.16, 0.167, p));
    const list = ss(0.199, 0.209, p) * (1 - ss(0.254, 0.261, p));
    const chosen = pm.uniforms.uPick.value;
    ideaWords.forEach((m, i) => {
      m.visible = idea > 0;
      m.material.opacity = idea * (isPicked(i) ? 1 : 1 - chosen * 0.36);
      m.material.color.copy(pm.uniforms.uFull.value).lerp(pm.uniforms.uAccent.value, isPicked(i) ? chosen : 0);
    });
    const under = ss(0.345, 0.36, p) * (1 - ss(0.418, 0.425, p));
    lineWords.forEach((m) => {
      m.visible = under > 0;
      m.material.opacity = under;
      m.material.color.copy(pm.uniforms.uFull.value);
    });
    // On a phone the plan above says it, once it's there.
    const riding = (canvas.clientWidth < 761 ? 1 - ss(BACK[0], BACK[1], p) : 1) * ss(0.468, 0.478, p) * (1 - ss(AT.end - 0.006, AT.end + 0.002, p));
    rideWords.forEach((m, i) => {
      const l = PLAN[i];
      m.visible = riding > 0;
      // The one the camera stops at is nearer, so its words are set smaller.
      const small = PICKED[i] === OFF ? mix(0.66, 1, ss(BACK[0], BACK[1], p)) : 1;
      m.scale.setScalar(small);
      const [wx, wt] = [450 * RK * small - WIDE / 2, qm.uniforms.uTurn.value];
      m.position.set(TL_X + XS[PICKED[i]] + wx * Math.cos(wt), PICKED[i] === OFF ? -1.46 : -1.62, -wx * Math.sin(wt) + (PICKED[i] === OFF ? 0.72 : 0.02));
      m.rotation.y = wt;
      const met = ss(XS[PICKED[i]] - 1.7, XS[PICKED[i]] - 0.7, headAt(p));
      // On its way out to the left it holds on to the page's margin, then goes as a whole.
      let there = 1;
      if (riding > 0) {
        cam.updateMatrixWorld();
        const [W, unit] = [canvas.clientWidth, canvas.clientHeight / (2 * tan)];
        const v = v3.set(TL_X + XS[PICKED[i]] - WIDE / 2, m.position.y, 0).applyMatrix4(cam.matrixWorldInverse);
        const px = W / 2 + (v.x / -v.z) * unit;
        const slide = clamp(((W < 761 ? 20 : 40) - px) / (unit / -v.z), 0, WIDE);
        m.position.x += slide * Math.cos(wt);
        m.position.z -= slide * Math.sin(wt);
        there = 1 - ss(0.24, 0.42, slide / WIDE);
      }
      m.material.opacity = there * riding * met * (PICKED[i] === OFF ? 1 : 1 - 0.72 * qm.uniforms.uFocus.value);
      // The floor stays clear of it.
      const g = pm.uniforms.uGap.value[i];
      if (riding > 0) {
        cam.updateMatrixWorld();
        const [px, py] = [2 / canvas.clientWidth, 2 / canvas.clientHeight];
        const end = (d: number) => v3.set(m.position.x + d * Math.cos(wt), m.position.y, m.position.z - d * Math.sin(wt)).project(cam).x;
        const [x0, x1] = [end(-450 * RK * small), end((wide(`${i + 1}  ${l.t}`) * (64 / 72) - 450) * RK * small)];
        // On a wide screen it waits until all of it is on the page.
        if (canvas.clientWidth > 760) m.material.opacity *= 1 - ss(0.96, 1.06, x1);
        g.set(there < 0.05 ? 9 : (x0 + x1) / 2, v3.y, (x1 - x0) / 2 + 24 * px, 46 * py);
      } else g.set(9, 9, 0.01, 0.01);
      m.material.color.copy(pm.uniforms.uFull.value);
    });
    {
      const five = rideWords[PICKED.indexOf(OFF)];
      const s = five.scale.x;
      const done = ss(0.72, 0.92, qm.uniforms.uFix.value);
      tick.visible = riding > 0 && done > 0;
      tick.material.opacity = five.material.opacity * done;
      tick.material.color.copy(pm.uniforms.uAccent.value);
      const off = (-450 + wide(`5  ${PLAN[PICKED.indexOf(OFF)].t}`) * (64 / 72) + 62) * RK * s;
      tick.scale.setScalar(s * mix(0.6, 1, done));
      tick.position.set(five.position.x + off * Math.cos(five.rotation.y), five.position.y, five.position.z - off * Math.sin(five.rotation.y));
      tick.rotation.y = five.rotation.y;
    }
    listWords.visible = list > 0;
    listWords.material.opacity = list;
    listWords.material.color.copy(pm.uniforms.uFull.value);
    pm.uniforms.uFade.value *= 1 - Math.max(idea, list);
    wm.uniforms.uShow.value = ss(0.945, 0.975, p);
    weeks.visible = p > 0.93;
    dates.forEach((m) => {
      m.visible = p > 0.94;
      m.material.opacity = ss(0.95, 0.965, p);
      m.material.color.copy(pm.uniforms.uText.value);
    });
    qm.uniforms.uMove.value = clamp((p - 0.422) / 0.036);
    const flying = p > 0.42;
    const px = TL_X + headAt(p);
    // It stops on the last clip's edge, and that one still turns all the way.
    qm.uniforms.uPlay.value = flying ? px + 0.6 * ss(AT.end - 0.008, AT.end, p) : -1;
    const turn = mix(phone ? 0.16 : 0.3, 0.1, ss(AT.fix - 0.02, AT.fix, p));
    qm.uniforms.uTurn.value = turn;
    if (flying && p < AT.ride) qm.uniforms.uShow.value = 1;
    qm.uniforms.uFix.value = clamp((p - AT.press - 0.004) / 0.028);
    qm.uniforms.uFocus.value = ss(AT.fix - 0.006, AT.fix + 0.008, p) * (1 - ss(AT.go - 0.004, AT.go + 0.006, p));
    const pack = clamp((p - AT.end - 0.008) / 0.03);
    qm.uniforms.uPack.value = pack;
    qm.uniforms.uKeep.value = 1; // what he filmed stays clean: only the quick shots in between are still dots
    qm.uniforms.uOut.value = ss(0.7, 0.71, p);
    shots.visible = p > 0.33 && p < 0.725;
    head.position.set(px, 0.13, -0.1); // down to the clips' lower edge, clear of their words
    head.lookAt(cam.position.x, 0.13, cam.position.z);
    head.visible = p > 0.455 && p < AT.end + 0.01;
    headMat.opacity = (1 - qm.uniforms.uFocus.value) * ss(0.455, 0.47, p) * (1 - ss(AT.end - 0.01, AT.end + 0.008, p));
    const zoom = ss(0.722, 0.736, p);
    if (zoom !== zoomed) fitApp(canvas.clientWidth, canvas.clientHeight, (zoomed = zoom));
    app.visible = p > AT.end + 0.003 && p < 0.84;
    appMat.uniforms.uO.value = 1 - ss(AT.grow + 0.006, AT.grow + 0.024, p);
    appMat.uniforms.uFill.value = p >= 0.699 ? 1 : 0;
    appMat.uniforms.uView.value = p >= 0.69 ? 1 : 0;
    // The picture in the app's viewer grows into the reel, plays, then shrinks into this week's dot.
    // Before that it stands over the timeline, on whatever is under the playhead, and
    // settles into the app's viewer. It is placed on the screen, so the camera can move behind it.
    const g = ss(AT.grow, AT.reel, p);
    const over = p < 0.7;
    reel.visible = over ? p > BACK[0] : p > AT.grow - 0.006;
    const s = ss(0.903, 0.953, p);
    const [wx, wy] = weekPos(REEL_WEEK, !!zb());
    const dot = DOT * 2;
    const mid = zb() ? 0.6 : 0.97;
    const far = zb() ? 37 : 17;
    const u = (2 * tan * far) / canvas.clientHeight;
    const v = viewer(canvas.clientWidth, canvas.clientHeight);
    const into = over ? ss(AT.end + 0.008, 0.694, p) : 1;
    appMat.uniforms.uSeat.value = p > AT.grow ? 1 : 0;
    const vx = mix(REEL[0] + (v.x - canvas.clientWidth / 2) * u, view.x, into);
    const vy = mix(mid - (v.y - canvas.clientHeight / 2) * u, view.y, into);
    const rw0 = mix(v.w * u, view.w, into);
    const rw = mix(rw0, big.w, g);
    const rh = mix(mix(v.h * u, view.h, into), big.h, g);
    cam.updateMatrixWorld();
    if (app.visible) {
      // The app opens out from behind the picture, its viewer always exactly under it, and
      // draws back until the whole window shows. It never covers the bar or the words below.
      const k = rw0 / view.w;
      const px = frame.w / APP.w; // a pixel of the recording
      onApp.makeTranslation(-REEL[0], -mid, -far).premultiply(cam.matrixWorld);
      uApp.makeScale(k, k, 1).setPosition(vx - view.x * k, vy - view.y * k, 0).premultiply(onApp);
      app.matrixAutoUpdate = false;
      app.matrix.makeScale(frame.w, frame.h, 1).setPosition(frame.x, frame.y, 0).premultiply(uApp);
      const o = over ? ss(AT.end + 0.003, AT.end + 0.013, p) : 1;
      const [H, W] = [canvas.clientHeight, canvas.clientWidth];
      const sx = (x: number) => (REEL[0] + (x - W / 2) * u - (vx - view.x * k)) / k; // from the screen to the app's own place
      const sy = (y: number) => (mid - (y - H / 2) * u - (vy - view.y * k)) / k;
      const left = frame.x - frame.w / 2;
      const top = frame.y + frame.h / 2;
      const side = W * (zb() ? 0.025 : 0.03);
      const safe = [(sx(side) - left) / px, (top - sy(zb() ? 168 : 76)) / px, (sx(W - side) - left) / px, (top - sy(H - (zb() ? 236 : 188))) / px];
      const seat = [APP.view[0], APP.view[1], APP.view[0] + APP.view[2], APP.view[1] + APP.view[3]];
      const b = frame.box.map((e, i) => mix(seat[i], i < 2 ? Math.max(e, safe[i] - 1) : Math.min(e, safe[i] + 1), o));
      // Its two top bars come in as a whole at the end, never cut in half.
      if (over && W >= 600) b[1] = Math.max(b[1], mix(168, frame.box[1], ss(0.86, 1, into)));
      appMat.uniforms.uBox.value.set((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2);
      appMat.uniforms.uCorner.value = frame.corner / k;
      const nx = (x: number) => ((left + x * px) * k + (vx - view.x * k) - REEL[0]) / ((W * u) / 2);
      qm.uniforms.uWin.value.set(nx(b[0]), 1 - (2 * (H - (zb() ? 236 : 188))) / H, nx(b[2]), o < 1 ? 0 : 1);
      qm.uniforms.uLane.value = nx(APP.row[0] - 2);
    }
    if (!app.visible) qm.uniforms.uWin.value.set(9, -9, 9, 0);
    reel.position.set(mix(mix(vx, REEL[0], g), wx, s) - REEL[0], mix(mix(vy, big.y, g), wy, s) - mid, 0.05 - far).applyMatrix4(cam.matrixWorld);
    reel.quaternion.copy(cam.quaternion);
    reel.scale.set(mix(rw, dot, s), mix(rh, dot, s), 1);
    reelMat.uniforms.uA.value = reel.scale.x / reel.scale.y;
    reelMat.uniforms.uR.value = ss(0.55, 1, s);
    reelMat.uniforms.uO.value = over ? ss(BACK[1] - 0.008, BACK[1], p) : ss(AT.grow - 0.006, AT.grow, p);
    if (reel.visible && video.readyState >= 2 && reelMat.uniforms.map.value !== vtex) {
      reelMat.uniforms.map.value = vtex;
    }
    // Until the video has caught up with the playhead, the clip's still stands in.
    const want = shotOf(p < AT.end ? timeAt(p) : 8.64);
    reelMat.uniforms.uCell.value = over && (reelMat.uniforms.map.value !== vtex || shotOf(shown) !== want) ? want : -1;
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
    fitApp(w, h);
    zoomed = 0;
    placeCloud(cam.aspect);
    (cg.getAttribute("a") as THREE.InstancedBufferAttribute).needsUpdate = true;
    if (last >= 0) render(last);
  };
  const setTheme = (t: Theme) => {
    light = t.light;
    pm.uniforms.uText.value.set(t.muted);
    pm.uniforms.uFull.value.set(t.text);
    pm.uniforms.uAccent.value.set(t.accent);
    qm.uniforms.uDot.value.set(t.accent);
    qm.uniforms.uFrame.value.set(t.text);
    cm.uniforms.uDot.value.set(t.muted);
    gm.uniforms.uDot.value.set(t.muted);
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
      video.removeEventListener("seeked", onSeeked);
      renderer.dispose();
      tex.dispose();
      geo.dispose();
      ig.dispose();
      cg.dispose();
      renderer.forceContextLoss();
    },
  };
}
