// The material of /w3/3: a WebGL2 fragment shader that draws a video (or a
// picture) as big characters, small characters, dots, then the clean picture.
// How far each spot has "developed" lives in a small grid (one value per 24px
// cell) that only ever goes up: once footage is clean it is never covered again.

const RAMP = " .:-=+*#%@";
const MACRO = 18; // css px; small characters are 9, dots are 6

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; uv.y = 1.-uv.y; gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D vid, atlas, dev;
uniform vec2 res;      // css px
uniform vec2 fit;      // cover scale
uniform vec2 focus;    // cover offset
uniform vec2 grid;     // dev grid size
uniform float light;   // 1 = light mode
uniform vec2 levels;    // the darkest and the brightest tone worth telling apart
uniform vec3 ink, bg;
uniform float macro;
uniform vec2 cells;    // a board of pictures: how many across and down (1, 1 = one picture)
uniform float me;       // how far the picture has come down on its own: clean above, characters below
uniform float faint;   // how strong the ink is before anything has developed
vec2 cover(vec2 u){ return (u-.5)*fit + .5 + focus; }
vec3 pic(vec2 u){ vec2 c = clamp(cover(u),0.001,.999); return texture(vid, c).rgb; }
float lum(vec2 u){ return dot(pic(u), vec3(.3,.59,.11)); }
float avg(vec2 c, float s){ // four taps across the cell
  vec2 d = s*.25/res; return .25*(lum(c+d)+lum(c-d)+lum(c+vec2(d.x,-d.y))+lum(c+vec2(-d.x,d.y)));
}
// Tone for a cell: stretched, and sharpened against its neighbours so shapes read.
float tone(vec2 c, float s){
  float a = avg(c, s);
  vec2 d = s*2.2/res;
  float n = .25*(lum(c+vec2(d.x,0.))+lum(c-vec2(d.x,0.))+lum(c+vec2(0.,d.y))+lum(c-vec2(0.,d.y)));
  float v = smoothstep(levels.x, levels.y, a + (a-n)*1.3);
  return light>.5 ? pow(1.-v, 1.55)*.88 : pow(v, 1.4); // ink where the picture is dark on a light page, where it's bright on a dark one
}
float hash(vec2 q){ return fract(sin(dot(q, vec2(41.3,289.1)))*43758.5453); }
float glyph(vec2 px, float s, float l){
  vec2 cell = vec2(s*.5, s); // two to a square, so no character is ever cut by the next stage
  vec2 g = floor(px/cell); vec2 f = fract(px/cell);
  float v = tone((g+.5)*cell/res, s);
  float k = floor(clamp(v,0.,.999)*10.);
  float a = texture(atlas, vec2((k+clamp(f.x,.02,.98))/10., f.y)).r;
  return a * mix(.55,1.,v) * l;
}
// Development at a point, smoothed between cells, so the clean edge is a curve and not steps.
float devAt(vec2 px){
  vec2 q = px/macro - .5; vec2 i = floor(q), f = q-i;
  vec2 a = clamp(i, vec2(0.), grid-1.), b = clamp(i+1., vec2(0.), grid-1.);
  return mix(mix(texture(dev,(a+.5)/grid).r, texture(dev,(vec2(b.x,a.y)+.5)/grid).r, f.x), mix(texture(dev,(vec2(a.x,b.y)+.5)/grid).r, texture(dev,(b+.5)/grid).r, f.x), f.y);
}
// A spot that is d developed: big characters, small ones, dots, then the picture in dots that
// grow until they touch.
vec3 stage(float d, vec2 px, float edge){
  if(d < .26) return mix(bg, ink, glyph(px, macro, mix(faint, 1., smoothstep(0., .2, d))));
  if(d < .52) return mix(bg, ink, glyph(px, macro*.5, 1.));
  vec3 clean = pic(uv);
  if(d >= 1.) return clean;
  float s = macro/3.; vec2 g = floor(px/s); vec2 f = fract(px/s)-.5;
  float v = tone((g+.5)*s/res, s);
  float r = sqrt(v)*.5; float aa = 1./s;
  vec3 c = mix(bg, ink, smoothstep(r+aa*.6, r-aa*.6, length(f)) * step(.08,r));
  float R = smoothstep(.62, .98, edge<0. ? devAt((g+.5)*s) : edge) * .78;
  return mix(c, clean, smoothstep(R+aa*.6, R-aa*.6, length(f)) * step(.04,R));
}
void main(){
  vec2 px = uv*res;
  vec2 m = floor(px/macro);
  float d = texture(dev, (m+.5)/grid).r;
  float j = (hash(m)-.5)*.10;            // a ragged front, not a line
  d = d<=0. ? 0. : d>=1. ? 1. : clamp(d+j, .001, .999);
  vec3 c = stage(d, px, -1.);
  if(me>0. && d<1.){
    float m1 = clamp((me*1.18 - (m.y+.5)/grid.y)/.18 + j*2., 0., 1.);
    if(m1>d) c = stage(m1, px, clamp((me*1.18 - uv.y)/.18, 0., 1.));
  }
  o = vec4(c,1.);
}`;

export type Source = HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;
export type RendererOptions = { gain?: number; focusX?: number; focusY?: number; macro?: number; faint?: number; cells?: [number, number]; /** Draw on black in both modes: for the app's own dark screens. */ dark?: boolean };

export class Renderer {
  readonly gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private vidTex: WebGLTexture;
  private devTex: WebGLTexture;
  private src: Source | null = null;
  private sent = false;
  cols = 1;
  rows = 1;
  /** Develop value per cell, 0 to 1. Only goes up. */
  dev = new Float32Array(1);
  private bytes = new Uint8Array(1);
  w = 1;
  h = 1;
  macro: number;
  private levels: [number, number] | null = null;
  /** Sets the tones by what is on screen now, so a bright room and a dark one both read. */
  level() {
    if (!this.src) return;
    const c = document.createElement("canvas");
    c.width = c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(this.src, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    const l = Array.from({ length: 576 }, (_, i) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255).sort((a, b) => a - b);
    const lo = l[60];
    this.levels = [lo, Math.max(l[568], lo + 0.2)];
  }
  /** 0 to 1: everything, from the top down. */
  me = 0;
  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly opt: RendererOptions = {},
  ) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    this.macro = opt.macro ?? MACRO;
    const sh = (t: number, s: string) => {
      const x = gl.createShader(t)!;
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader");
      return x;
    };
    this.prog = gl.createProgram()!;
    gl.attachShader(this.prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(this.prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(this.prog);
    gl.useProgram(this.prog);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["vid", "atlas", "dev", "res", "fit", "focus", "grid", "light", "levels", "ink", "bg", "macro", "faint", "me", "cells"]) this.u[n] = gl.getUniformLocation(this.prog, n);
    const tex = (filter: number) => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.vidTex = tex(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    this.devTex = tex(gl.NEAREST);
    const atlas = tex(gl.LINEAR);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    const a = document.createElement("canvas");
    const CW = 40;
    const CH = 64;
    a.width = CW * RAMP.length;
    a.height = CH;
    const c = a.getContext("2d")!;
    c.fillStyle = "#000";
    c.fillRect(0, 0, a.width, a.height);
    c.fillStyle = "#fff";
    c.font = `700 ${CH}px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    [...RAMP].forEach((ch, i) => c.fillText(ch, CW * (i + 0.5), CH * 0.53));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, a);
    gl.uniform1i(this.u.vid, 0);
    gl.uniform1i(this.u.atlas, 1);
    gl.uniform1i(this.u.dev, 2);
  }

  resize(maxDpr = 1.5) {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    const cols = Math.ceil(r.width / this.macro);
    const rows = Math.ceil(r.height / this.macro);
    if (cols !== this.cols || rows !== this.rows) {
      const old = this.dev;
      const [oc, or] = [this.cols, this.rows];
      this.dev = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) this.dev[y * cols + x] = old[Math.min(or - 1, Math.floor((y / rows) * or)) * oc + Math.min(oc - 1, Math.floor((x / cols) * oc))] ?? 0;
      this.cols = cols;
      this.rows = rows;
      this.bytes = new Uint8Array(cols * rows);
    }
  }

  source(el: Source) {
    this.src = el;
    this.sent = false;
  }

  /** Develops everything within r css px of (x, y) by up to `by`. */
  brush(x: number, y: number, r: number, by: number) {
    const M = this.macro;
    const x0 = Math.max(0, Math.floor((x - r) / M));
    const x1 = Math.min(this.cols - 1, Math.ceil((x + r) / M));
    const y0 = Math.max(0, Math.floor((y - r) / M));
    const y1 = Math.min(this.rows - 1, Math.ceil((y + r) / M));
    for (let cy = y0; cy <= y1; cy++)
      for (let cx = x0; cx <= x1; cx++) {
        const d = Math.hypot((cx + 0.5) * M - x, (cy + 0.5) * M - y) / r;
        if (d < 1) {
          const i = cy * this.cols + cx;
          this.dev[i] = Math.min(1, this.dev[i] + by * (1 - d * d));
        }
      }
  }

  /** Raises every cell to at least f(u, v). */
  raise(f: (u: number, v: number) => number) {
    for (let y = 0; y < this.rows; y++)
      for (let x = 0; x < this.cols; x++) {
        const i = y * this.cols + x;
        const v = f((x + 0.5) / this.cols, (y + 0.5) / this.rows);
        if (v > this.dev[i]) this.dev[i] = Math.min(1, v);
      }
  }

  /** Sets every cell (for things the visitor scrubs both ways, before they're clean). */
  set(f: (u: number, v: number) => number) {
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) this.dev[y * this.cols + x] = Math.min(1, Math.max(0, f((x + 0.5) / this.cols, (y + 0.5) / this.rows)));
  }

  /** Raises cells by where they are in the picture (0 to 1), however it's cropped. */
  raisePic(f: (x: number, y: number) => number) {
    const src = this.src;
    if (!src) return;
    const va = src instanceof HTMLVideoElement ? src.videoWidth / (src.videoHeight) : src.width / src.height;
    if (!va) return;
    const ca = this.w / this.h;
    const fx = ca > va ? 1 : ca / va;
    const fy = ca > va ? va / ca : 1;
    const ox = ((1 - fx) / 2) * (this.opt.focusX ?? 0);
    const oy = ((1 - fy) / 2) * (this.opt.focusY ?? 0);
    this.raise((u, v) => f((u - 0.5) * fx + 0.5 + ox, (v - 0.5) * fy + 0.5 + oy));
  }

  /** How far down the canvas (0 to 1) a height in the picture is. */
  down(y: number) {
    const src = this.src;
    if (!(src instanceof HTMLVideoElement) || !src.videoWidth) return y;
    const fy = Math.min(1, src.videoWidth / src.videoHeight / (this.w / this.h));
    return (y - 0.5 - ((1 - fy) / 2) * (this.opt.focusY ?? 0)) / fy + 0.5;
  }

  average() {
    let s = 0;
    for (const v of this.dev) s += v;
    return s / this.dev.length;
  }

  draw() {
    const { gl, u, src } = this;
    if (!src) return;
    const sw = src instanceof HTMLVideoElement ? src.videoWidth : src instanceof HTMLImageElement ? src.naturalWidth : src.width;
    const sh = src instanceof HTMLVideoElement ? src.videoHeight : src instanceof HTMLImageElement ? src.naturalHeight : src.height;
    if (!sw) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.vidTex);
    // Pictures go up once. Video goes up every frame that's drawn.
    if (!this.sent) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    this.sent = !(src instanceof HTMLVideoElement);
    for (let i = 0; i < this.dev.length; i++) this.bytes[i] = Math.round(this.dev[i] * 255);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.devTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.cols, this.rows, 0, gl.RED, gl.UNSIGNED_BYTE, this.bytes);
    const cs = getComputedStyle(this.canvas);
    const hex = (n: string) => {
      let v = cs.getPropertyValue(n).trim();
      if (v.length === 4) v = `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
      return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number];
    };
    const bg = hex(this.opt.dark ? "--footage-bg" : "--bg");
    const isLight = bg[0] > 0.5;
    const ca = this.w / this.h;
    const va = sw / sh;
    const fit: [number, number] = ca > va ? [1, va / ca] : [ca / va, 1];
    gl.uniform2f(u.res, this.w, this.h);
    gl.uniform2f(u.fit, ...fit);
    gl.uniform2f(u.focus, ((1 - fit[0]) / 2) * (this.opt.focusX ?? 0), ((1 - fit[1]) / 2) * (this.opt.focusY ?? 0));
    gl.uniform2f(u.grid, this.cols, this.rows);
    gl.uniform1f(u.macro, this.macro);
    gl.uniform1f(u.faint, this.opt.faint ?? 1);
    gl.uniform1f(u.me, this.me);
    gl.uniform2f(u.cells, ...(this.opt.cells ?? [1, 1]));
    // The grid may not divide the picture exactly; sample it in cells, not in uv.
    gl.uniform1f(u.light, isLight ? 1 : 0);
    gl.uniform2f(u.levels, ...(this.levels ?? [0.05, 0.82 / (this.opt.gain ?? 1.25)]));
    gl.uniform3f(u.ink, ...hex(isLight ? "--accent-text" : "--accent"));
    gl.uniform3f(u.bg, ...bg);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
