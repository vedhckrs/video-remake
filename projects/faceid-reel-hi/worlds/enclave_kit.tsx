// enclave kit (agent C): shared helpers for S07-S10 - maths, the neutral 3/4 head (one lathe-sculpted bust, drawn as a
// depth mesh or an infrared / sculpted shaded portrait), a premium CSS-3D phone slab, glass label plates, batched dots.
import React from 'react';
import type {Beat} from '../../../src/kit/explainer/world';
import {MONO} from '../../../src/kit/explainer/stage';

export const RED = '#FF2E4D', REDG = '#FF6B7F', CYAN = '#3DF5FF', VIO = '#7A5CFF', GOLD = '#FFB020', GRN = '#34E89E', FAIL = '#FF4D5E';
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / Math.max(0.001, b - a));
export const rnd = (s: number) => { const v = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
export const flash = (t: number, a: number, decay = 7) => (t < a ? 0 : Math.exp(-(t - a) / decay));
const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
/** design frame of a spoken word's beat (n-th match), or the fallback */
export const at = (beats: Beat[], word: string, fb: number, n = 0) => beats.filter((b) => clean(b.word || b.w || '') === word)[n]?.t ?? fb;
export const hexMix = (a: string, b: string, p: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), q = clamp01(p);
  const c = (s: number) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, q));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};
/** depth colour: 1 = near (cyan) .. 0 = far (violet) */
export const depthCol = (k: number) => hexMix(VIO, CYAN, k);

// ---- the head: a lathe surface (rows = height, columns = angle, denser at the face) with sculpted features ----------
export const NI = 52, NJ = 50;
const Y0 = -1.04, Y1 = 1.72;
export type P3 = [number, number, number];
const g = (x: number, s: number) => Math.exp(-(x * x) / (2 * s * s));
const el = (y: number) => Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.18) / 0.86, 2)));
const headObj = (i: number, j: number): P3 => {
  const u = (i / NI) * 2 - 1, th = Math.PI * Math.sign(u) * Math.pow(Math.abs(u), 1.45), a = Math.abs(th);
  const y = Y0 + ((Y1 - Y0) * j) / NJ, q = clamp01(y / 0.72);
  let rx: number, rf: number, rb: number;
  if (y < 0) { rx = 0.66 * el(y); rf = 0.8 * el(y); rb = 0.88 * el(y); }
  else if (y < 0.72) { rx = 0.645 - 0.255 * Math.pow(q, 1.9); rf = lerp(0.782, 0.66, Math.pow(q, 1.6)); rb = lerp(0.86, 0.46, smooth(q)); }
  else if (y < 1.1) { const k = smooth((y - 0.72) / 0.16); rx = lerp(0.39, 0.3, k) + 0.03 * clamp01((y - 0.9) / 0.2); rf = lerp(0.66, 0.2, k); rb = lerp(0.46, 0.4, k); }
  else { const k = smooth((y - 1.1) / 0.55); rx = 0.33 + 0.98 * k; rf = 0.2 + 0.3 * k; rb = 0.4 + 0.16 * k; }
  let d = 0;
  if (y < 0.9) {
    const nt = y < 0.2 ? Math.pow(clamp01((y + 0.17) / 0.37), 1.25) : 1 - smooth((y - 0.2) / 0.09);
    d += 0.25 * nt * g(th, 0.085 + 0.075 * nt);                                         // nose
    d += 0.05 * g(y + 0.25, 0.06) * g(th, 0.8);                                         // brow ridge
    d -= 0.085 * g(y + 0.11, 0.07) * g(a - 0.4, 0.17);                                  // eye sockets
    d += 0.032 * g(y + 0.1, 0.034) * g(a - 0.4, 0.1);                                   // closed lids
    d += 0.035 * g(y - 0.1, 0.12) * g(a - 0.68, 0.2);                                   // cheekbones
    d += 0.045 * g(y - 0.43, 0.045) * g(th, 0.22) - 0.03 * g(y - 0.535, 0.035) * g(th, 0.25);   // lips, dip under them
    d -= 0.02 * g(y - 0.33, 0.03) * g(th, 0.12);                                        // philtrum
    d += 0.055 * g(y - 0.645, 0.07) * g(th, 0.3);                                       // chin
    d += 0.1 * g(y - 0.02, 0.13) * g(a - 1.56, 0.1);                                    // ears
  }
  const c = Math.cos(th), s = Math.sin(th);
  return [(rx + d) * s, y, ((c >= 0 ? rf : rb) + d) * c - (y > 0.72 ? 0.1 * smooth((y - 0.72) / 0.2) : 0)];
};
const OBJ: P3[][] = Array.from({length: NJ + 1}, (_, j) => Array.from({length: NI + 1}, (_, i) => headObj(i, j)));

export type Quad = {j: number; i: number; z: number; sh: number; nx: number; ny: number; nz: number};
export type Head = {P: P3[][]; quads: Quad[]; zMin: number; zMax: number};
/** project the bust: yaw (rad, + = looks to screen right), pitch; light = view-space direction TO the light */
export const buildHead = (yaw = 0.5, pitch = 0.06, light: P3 = [0.18, 0.2, 1]): Head => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), spp = Math.sin(pitch);
  const P = OBJ.map((row) => row.map(([x, y, z]): P3 => {
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    return [x1, y * cp + z1 * spp, -y * spp + z1 * cp];
  }));
  const ll = Math.hypot(light[0], light[1], light[2]);
  const quads: Quad[] = [];
  let zMin = 9, zMax = -9;
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const n = Math.hypot(nx, ny, nz) || 1;
    nx /= n; ny /= n; nz /= n;
    if (nz <= 0.02) continue;
    const z = (a[2] + b[2] + c[2] + d[2]) / 4;
    if (j < NJ * 0.66) { zMin = Math.min(zMin, z); zMax = Math.max(zMax, z); }
    quads.push({j, i, z, nx, ny, nz, sh: Math.max(0, (nx * light[0] + ny * light[1] + nz * light[2]) / ll)});
  }
  quads.sort((p, q) => p.z - q.z);
  return {P, quads, zMin, zMax};
};
export const HEAD = buildHead();

/** depth mesh as `bins` batched paths (far .. near). `map` moves a vertex to world px. */
export const meshPaths = (H: Head, map: (p: P3, j: number, i: number) => [number, number], bins = 8, stepJ = 1): string[] => {
  const out: string[] = Array.from({length: bins}, () => '');
  const f = (n: number) => n.toFixed(1);
  for (const q of H.quads) {
    if (q.j % stepJ) continue;
    const k = Math.min(bins - 1, Math.max(0, Math.floor(((q.z - H.zMin) / (H.zMax - H.zMin)) * bins)));
    const a = map(H.P[q.j][q.i], q.j, q.i), b = map(H.P[q.j][q.i + 1], q.j, q.i + 1), d = map(H.P[q.j + 1][q.i], q.j + 1, q.i);
    out[k] += `M${f(d[0])} ${f(d[1])}L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
  }
  return out;
};

const shadeCache = new Map<string, React.ReactNode>();
/** the bust as shaded facets (static, cached). tone 'ir' = warm-grey infrared portrait, 'bust' = cool sculpted grey. Unit head -> s px. */
export const HeadShaded: React.FC<{s: number; tone?: 'ir' | 'bust'; head?: Head; ck?: string}> = ({s, tone = 'ir', head = HEAD, ck = 'h'}) => {
  const key = `${ck}-${s}-${tone}`;
  let node = shadeCache.get(key);
  if (!node) {
    const lo = tone === 'ir' ? [22, 17, 15] : [16, 19, 26], hi = tone === 'ir' ? [246, 232, 216] : [214, 222, 236];
    const f = (n: number) => (n * s).toFixed(1);
    node = head.quads.map((q) => {
      const P = head.P, a = P[q.j][q.i], b = P[q.j][q.i + 1], c = P[q.j + 1][q.i + 1], d = P[q.j + 1][q.i];
      const v = 0.05 + 0.95 * Math.pow(q.sh, tone === 'ir' ? 1.5 : 1.15) * (0.82 + 0.18 * clamp01((q.z - head.zMin) / (head.zMax - head.zMin)));
      const col = `rgb(${lo.map((l, k) => Math.round(lerp(l, hi[k], v))).join(',')})`;
      return <polygon key={q.j * 100 + q.i} points={`${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1])} ${f(d[0])},${f(d[1])}`} fill={col} stroke={col} strokeWidth={0.7} />;
    });
    shadeCache.set(key, node);
  }
  return <g>{node}</g>;
};

// coarse depth raster of the static head (unit space) - for dots that shift with depth and profile read-outs
const RC = 0.035, RX0 = -1.5, RY0 = -1.1, RW = 86, RH = 82;
const RAST = (() => {
  const r = new Float32Array(RW * RH).fill(-9);
  for (const q of HEAD.quads) {
    const pts = [HEAD.P[q.j][q.i], HEAD.P[q.j][q.i + 1], HEAD.P[q.j + 1][q.i + 1], HEAD.P[q.j + 1][q.i]];
    const x0 = Math.floor((Math.min(...pts.map((p) => p[0])) - RX0) / RC), x1 = Math.floor((Math.max(...pts.map((p) => p[0])) - RX0) / RC);
    const y0 = Math.floor((Math.min(...pts.map((p) => p[1])) - RY0) / RC), y1 = Math.floor((Math.max(...pts.map((p) => p[1])) - RY0) / RC);
    for (let y = Math.max(0, y0); y <= Math.min(RH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(RW - 1, x1); x++) r[y * RW + x] = Math.max(r[y * RW + x], q.z);
  }
  return r;
})();
/** depth (0 far .. 1 near) of the static head at a unit-space point, or -1 outside the silhouette */
export const headDepthAt = (x: number, y: number) => {
  const cx = Math.floor((x - RX0) / RC), cy = Math.floor((y - RY0) / RC);
  if (cx < 0 || cy < 0 || cx >= RW || cy >= RH) return -1;
  const z = RAST[cy * RW + cx];
  return z < -8 ? -1 : clamp01((z - HEAD.zMin) / (HEAD.zMax - HEAD.zMin));
};

/** many round dots as ONE path (stroke it with strokeLinecap="round") */
export const dotPath = (pts: ArrayLike<number>[]) => { let s = ''; for (const p of pts) s += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h.01`; return s; };

/** label on a glass plate (SVG, world px) */
export const Plate: React.FC<{x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; ink?: string}> = ({x, y, text, size = 30, color = '#FFFFFF', o = 1, anchor = 'middle', fill = 'rgba(12,15,24,0.84)', ink}) => {
  if (o <= 0.01) return null;
  const w = text.length * size * 0.72 + size * 1.5, h = size * 1.95;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return (
    <g opacity={o}>
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h * 0.28} fill={fill} stroke={color} strokeOpacity={0.55} strokeWidth={2} />
      <rect x={x0 + 3} y={y - h / 2 + 3} width={w - 6} height={h * 0.42} rx={h * 0.22} fill="#FFFFFF" opacity={0.06} />
      <text x={x0 + w / 2 + size * 0.06} y={y + size * 0.35} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={size} letterSpacing={size * 0.12} fill={ink ?? color}>{text}</text>
    </g>
  );
};

// ---- the phone: dark-glass slab, titanium rim, pill cut-out, lit screen (children drawn in screen px, sw x sh) -----------
export const phoneGeo = (w: number, h: number) => {
  const bz = w * 0.034, r = w * 0.135;
  return {bz, r, sw: w - 2 * bz, sh: h - 2 * bz, pill: {x: w / 2 - w * 0.135 - bz, y: w * 0.03, w: w * 0.27, h: w * 0.078}};
};
const TI = 'linear-gradient(100deg,#8C8E96 0%,#3A3C43 22%,#D2D4DA 48%,#2A2C32 72%,#84868E 100%)';
export const Phone3D: React.FC<React.PropsWithChildren<{uid: string; cx: number; cy: number; w: number; h: number; rx?: number; ry?: number; rz?: number; glow?: string; glowA?: number; opacity?: number; dim?: number}>> = ({uid, cx, cy, w, h, rx = 0, ry = 0, rz = 0, glow = '#FFFFFF', glowA = 0, opacity = 1, dim = 0, children}) => {
  const G = phoneGeo(w, h), T = w * 0.085, N = 9;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, perspective: w * 4.4, opacity}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`}}>
        <div style={{position: 'absolute', inset: -w * 0.01, borderRadius: G.r, transform: `translateZ(${-T - 2}px)`, background: '#020203', boxShadow: `0 ${w * 0.05}px ${w * 0.16}px rgba(0,0,0,0.75)${glowA > 0.01 ? `, 0 0 ${w * 0.22}px ${glow}` : ''}`, opacity: 0.55 + 0.45 * glowA}} />
        {Array.from({length: N}).map((_, k) => (
          <div key={k} style={{position: 'absolute', inset: k === 0 || k === N - 1 ? w * 0.004 : 0, borderRadius: G.r, transform: `translateZ(${-((k + 0.5) / N) * T}px)`, background: TI, filter: `brightness(${0.62 + 0.3 * Math.sin((k / (N - 1)) * Math.PI)})`}} />
        ))}
        <div style={{position: 'absolute', inset: 0, borderRadius: G.r, background: TI, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.35)'}} />
        <div style={{position: 'absolute', inset: w * 0.011, borderRadius: G.r - w * 0.011, background: '#020204'}} />
        <svg width={G.sw} height={G.sh} viewBox={`0 0 ${G.sw} ${G.sh}`} style={{position: 'absolute', left: G.bz, top: G.bz, transform: 'translateZ(0.5px)', borderRadius: G.r - G.bz, overflow: 'hidden'}}>
          <defs>
            <linearGradient id={`${uid}-gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" /><stop offset="0.28" stopColor="#FFFFFF" stopOpacity="0.03" /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="0.86" stopColor="#FFFFFF" stopOpacity="0.05" /></linearGradient>
            <radialGradient id={`${uid}-ln`} cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#3B4A78" /><stop offset="0.5" stopColor="#0B0E1C" /><stop offset="1" stopColor="#020204" /></radialGradient>
          </defs>
          <rect width={G.sw} height={G.sh} fill="#05060B" />
          {children}
          <rect width={G.sw} height={G.sh} fill={`url(#${uid}-gl)`} />
          {dim > 0.01 ? <rect width={G.sw} height={G.sh} fill="#000" opacity={dim} /> : null}
          <rect x={G.pill.x} y={G.pill.y} width={G.pill.w} height={G.pill.h} rx={G.pill.h / 2} fill="#000" stroke="#1B1D26" strokeWidth={1.5} />
          <circle cx={G.pill.x + G.pill.w - G.pill.h * 0.5} cy={G.pill.y + G.pill.h / 2} r={G.pill.h * 0.27} fill={`url(#${uid}-ln)`} />
          <circle cx={G.pill.x + G.pill.h * 0.55} cy={G.pill.y + G.pill.h / 2} r={G.pill.h * 0.13} fill="#2A0A12" />
        </svg>
      </div>
    </div>
  );
};
