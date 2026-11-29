// face_kit - shared model for the face worlds (S01 S02 S03 S11 S12): maths, colours and ONE sculpted head.
// The head is a signed-distance model ray-marched once (lazily) into (a) three light layers stored as run-length
// paths (ambient/rim, phone key light, infrared look), (b) a silhouette, (c) a frontal height field used to wrap
// dots and drape the net, (d) the projector dot list. Pure maths, no randomness (sin-hash), nothing numeric on screen.
import type {Beat} from '../../../src/kit/explainer/world';

export const RED = '#FF2E4D', REDG = '#FF6B7F', GRN = '#34E89E', GOLD = '#FFB020', CYAN = '#3DF5FF', VIO = '#7A5CFF';
export const IRW = '#F1E4D2', INK = '#05060A', ICE = '#DCE6FF', COOL = '#BCCBFF';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (q: number) => { const x = clamp01(q); return x * x * (3 - 2 * x); };
export const easeIO = (q: number) => { const x = clamp01(q); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const outC = (q: number) => 1 - Math.pow(1 - clamp01(q), 3);
export const rnd = (s: number) => { const v = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
const cleanW = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
/** design frame of the n-th beat whose word is `word` (fallback d) */
export const at = (beats: Beat[], word: string, n = 0, d = 9999) => beats.filter((b) => cleanW(b.word || b.w) === word)[n]?.t ?? d;
/** 1 -> 0 exponential flash after frame a */
export const flash = (t: number, a: number, d = 7) => (t >= a ? Math.exp(-(t - a) / d) : 0);
export const ramp = (t: number, a: number, len: number) => easeIO((t - a) / len);
export const f1 = (v: number) => Math.round(v * 10) / 10;

// ---- world layout (world px). Camera anchor zoom 1 shows ~1256 x 2233 px; safe band = anchor.y-536 .. anchor.y+893
export const WW = 1400, WH = 2400;
export const HX = 800, HY = 830, HS = 300;          // head: skull centre + px per head unit
const YAW = (-32 * Math.PI) / 180, PITCH = (9 * Math.PI) / 180;
const CYW = Math.cos(YAW), SYW = Math.sin(YAW), CP = Math.cos(PITCH), SP = Math.sin(PITCH);
/** head space (x right, y up, z out of the face) -> view space (z towards the viewer) */
export const toView = (x: number, y: number, z: number): [number, number, number] => {
  const x1 = x * CYW + z * SYW, z1 = -x * SYW + z * CYW;
  return [x1, y * CP - z1 * SP, y * SP + z1 * CP];
};
const toHead = (x: number, y: number, z: number): [number, number, number] => {
  const y1 = y * CP + z * SP, z1 = -y * SP + z * CP;
  return [x * CYW - z1 * SYW, y1, x * SYW + z1 * CYW];
};
export const viewToWorld = (vx: number, vy: number): [number, number] => [HX + HS * vx, HY - HS * vy];

// ---- the head as a signed distance field ---------------------------------------------------------------------
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
  const k0 = Math.sqrt(px * px + py * py + pz * pz);
  const qx = px / rx, qy = py / ry, qz = pz / rz;
  const k1 = Math.sqrt(qx * qx + qy * qy + qz * qz);
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
const sph = (x: number, y: number, z: number, cx: number, cy: number, cz: number, r: number) =>
  Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz)) - r;
const cap = (x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) => {
  const pax = x - ax, pay = y - ay, paz = z - az, bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = clamp01((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz));
  const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
};
const sdf = (x0: number, y: number, z: number) => {
  const x = Math.abs(x0);
  let d = ell(x, y, z, 0, 0.24, -0.1, 0.8, 0.79, 0.96);                         // cranium
  d = smin(d, ell(x, y, z, 0, -0.36, 0.16, 0.63, 0.8, 0.68), 0.22);             // face mass
  d = smin(d, ell(x, y, z, 0, -0.98, 0.42, 0.3, 0.24, 0.3), 0.22);              // chin
  d = smin(d, sph(x, y, z, 0.4, -0.24, 0.5, 0.24), 0.22);                       // cheekbone
  d = smin(d, ell(x, y, z, 0.27, 0.15, 0.66, 0.3, 0.11, 0.16), 0.14);           // brow
  d = smax(d, -sph(x, y, z, 0.31, -0.05, 0.85, 0.22), 0.14);                    // eye socket
  d = smin(d, sph(x, y, z, 0.31, -0.065, 0.505, 0.17), 0.05);                    // eyeball / lid
  d = smin(d, cap(x, y, z, 0, 0.08, 0.78, 0, -0.38, 1.03, 0.085), 0.1);         // nose bridge
  d = smin(d, sph(x, y, z, 0, -0.41, 1.04, 0.115), 0.08);                       // nose tip
  d = smin(d, sph(x, y, z, 0.115, -0.45, 0.9, 0.095), 0.07);                    // nostril wing
  d = smin(d, ell(x, y, z, 0, -0.71, 0.6, 0.34, 0.24, 0.24), 0.16);             // muzzle
  d = smin(d, ell(x, y, z, 0, -0.665, 0.8, 0.22, 0.06, 0.1), 0.06);             // upper lip
  d = smin(d, ell(x, y, z, 0, -0.79, 0.78, 0.19, 0.065, 0.1), 0.06);            // lower lip
  d = smax(d, -cap(x, y, z, 0, -0.728, 0.9, 0.23, -0.722, 0.84, 0.022), 0.03);  // mouth line
  d = smin(d, ell(x, y, z, 0.8, -0.1, -0.08, 0.07, 0.25, 0.16), 0.05);          // ear
  d = smin(d, cap(x, y, z, 0, -0.7, -0.22, 0, -2.2, -0.42, 0.45), 0.25);         // neck
  d = smin(d, ell(x, y, z, 0, -2.75, -0.4, 1.7, 0.62, 0.75), 0.35);             // shoulders
  return d;
};
const march = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, tmax: number) => {
  let t = 0;
  for (let i = 0; i < 70 && t < tmax; i++) {
    const d = sdf(ox + dx * t, oy + dy * t, oz + dz * t);
    if (d < 0.0025) return t;
    t += d * 0.85;
  }
  return -1;
};

// ---- raster: view-space render -> run-length light layers ------------------------------------------------------
export const GW = 236, VX0 = -1.45, VX1 = 1.45, VY1 = 1.25, VY0 = -2.35;
export const CELL = (VX1 - VX0) / GW;
export const GH = Math.round((VY1 - VY0) / CELL);
export const NL = 26;
const FX0 = -1.05, FY0 = -1.5, FSTEP = 0.0175, FW = 121, FH = 156, FLOOR = -0.5;
export type Kit = {
  layers: {amb: string[]; key: string[]; ir: string[]}; sil: string;
  zb: Float32Array; fz: Float32Array;
  dots: {n: number; x: Float32Array; y: Float32Array; hx: Float32Array; hy: Float32Array};
};
const norm = (x: number, y: number, z: number): [number, number, number] => { const l = Math.sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; };
const build = (): Kit => {
  const D = toHead(0, 0, -1);
  const LK = norm(-0.35, -0.8, 0.5), LR = norm(0.72, 0.5, -0.47), LF = norm(-0.2, 0.6, 0.77);
  const LIv = toView(...norm(0, -0.3, 1)), LI = norm(LIv[0], LIv[1], LIv[2]);
  const HK = norm(LK[0], LK[1], LK[2] + 1), LKh = toHead(LK[0], LK[1], LK[2]);
  const zb = new Float32Array(GW * GH).fill(-9);
  const mk = () => Array.from({length: NL + 1}, () => [] as string[]);
  const P = {amb: mk(), key: mk(), ir: mk()};
  const hitAt = (vx: number, vy: number) => { const o = toHead(vx, vy, 3); return march(o[0], o[1], o[2], D[0], D[1], D[2], 6); };
  const L: number[] = [], R: number[] = [];
  const lv = new Int16Array(GW * 3);
  for (let gy = 0; gy < GH; gy++) {
    const vy = VY1 - (gy + 0.5) * CELL;
    let first = -1, last = -1;
    for (let gx = 0; gx < GW; gx++) {
      const vx = VX0 + (gx + 0.5) * CELL;
      lv[gx * 3] = lv[gx * 3 + 1] = lv[gx * 3 + 2] = 0;
      const o = toHead(vx, vy, 3);
      const tt = march(o[0], o[1], o[2], D[0], D[1], D[2], 6);
      if (tt < 0) continue;
      if (first < 0) first = gx;
      last = gx;
      zb[gy * GW + gx] = 3 - tt;
      const px = o[0] + D[0] * tt, py = o[1] + D[1] * tt, pz = o[2] + D[2] * tt, e = 0.006;
      const a = sdf(px + e, py - e, pz - e), b = sdf(px - e, py - e, pz + e), c = sdf(px - e, py + e, pz - e), d4 = sdf(px + e, py + e, pz + e);
      const nh = norm(a - b - c + d4, -a - b + c + d4, -a + b - c + d4);
      const n = toView(nh[0], nh[1], nh[2]);
      let occ = 0, sca = 1;
      for (let i = 1; i <= 4; i++) { const h = 0.045 * i; occ += (h - sdf(px + nh[0] * h, py + nh[1] * h, pz + nh[2] * h)) * sca; sca *= 0.72; }
      const ao = clamp01(1 - 2.4 * occ);
      let sh = 1, st = 0.05;
      for (let i = 0; i < 14 && st < 1.6; i++) {
        const h = sdf(px + nh[0] * 0.02 + LKh[0] * st, py + nh[1] * 0.02 + LKh[1] * st, pz + nh[2] * 0.02 + LKh[2] * st);
        sh = Math.min(sh, (9 * h) / st);
        if (h < 0.002) { sh = 0; break; }
        st += Math.max(0.03, Math.min(0.2, h));
      }
      sh = clamp01(sh);
      const dk = Math.max(0, n[0] * LK[0] + n[1] * LK[1] + n[2] * LK[2]);
      const spc = Math.pow(Math.max(0, n[0] * HK[0] + n[1] * HK[1] + n[2] * HK[2]), 26);
      const key = (0.95 * dk * sh + 0.3 * spc * sh + 0.05) * (0.45 + 0.55 * ao);
      const rim = Math.pow(Math.max(0, n[0] * LR[0] + n[1] * LR[1] + n[2] * LR[2]), 1.3);
      const amb = (0.09 + 0.62 * rim + 0.3 * Math.pow(1 - Math.max(0, n[2]), 3) + 0.16 * Math.max(0, n[0] * LF[0] + n[1] * LF[1] + n[2] * LF[2])) * ao;
      const ir = (0.15 + 0.85 * Math.pow(Math.max(0, n[0] * LI[0] + n[1] * LI[1] + n[2] * LI[2]), 0.85)) * (0.5 + 0.5 * ao);
      lv[gx * 3] = Math.round(clamp01(amb) * NL); lv[gx * 3 + 1] = Math.round(clamp01(key) * NL); lv[gx * 3 + 2] = Math.round(clamp01(ir) * NL);
    }
    ([P.amb, P.key, P.ir] as string[][][]).forEach((lay, k) => {
      let s = 0;
      for (let gx = 1; gx <= GW; gx++) {
        if (gx === GW || lv[gx * 3 + k] !== lv[s * 3 + k]) {
          const q = lv[s * 3 + k];
          if (q > 0) lay[q].push(`M${s} ${gy}h${gx - s + 0.15}v1.15h-${gx - s + 0.15}z`);
          s = gx;
        }
      }
    });
    if (first >= 0) {
      const edge = (hit: number, miss: number) => {
        let a = VX0 + (hit + 0.5) * CELL, b = VX0 + (miss + 0.5) * CELL;
        for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (hitAt(m, vy) >= 0) a = m; else b = m; }
        return (a - VX0) / CELL;
      };
      L.push(edge(first, first - 1), gy + 0.5); R.push(edge(last, last + 1), gy + 0.5);
    }
  }
  let sil = '';
  for (let i = 0; i < L.length; i += 2) sil += `${i ? 'L' : 'M'}${f1(L[i])} ${L[i + 1]}`;
  sil += `L${f1(L[L.length - 2])} ${GH}L${f1(R[R.length - 2])} ${GH}`;
  for (let i = R.length - 2; i >= 0; i -= 2) sil += `L${f1(R[i])} ${R[i + 1]}`;
  sil += 'Z';
  // frontal height field (head space): z of the surface seen from straight in front
  const fz = new Float32Array(FW * FH);
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) {
    const tt = march(FX0 + i * FSTEP, FY0 + j * FSTEP, 1.5, 0, 0, -1, 1.5 - FLOOR);
    fz[j * FW + i] = tt < 0 ? FLOOR : 1.5 - tt;
  }
  const kit: Kit = {layers: {amb: P.amb.map((a) => a.join('')), key: P.key.map((a) => a.join('')), ir: P.ir.map((a) => a.join(''))}, sil, zb, fz,
    dots: {n: 0, x: new Float32Array(0), y: new Float32Array(0), hx: new Float32Array(0), hy: new Float32Array(0)}};
  // projector dots: jittered hex grid on the face, kept where the 3/4 camera can see them
  const xs: number[] = [], ys: number[] = [], hxs: number[] = [], hys: number[] = [];
  const stp = 0.033;
  let row = 0;
  for (let hy = -1.22; hy < 1.12; hy += stp * 0.87, row++) for (let hx = -0.84 + (row % 2) * stp * 0.5; hx < 0.84; hx += stp) {
    const k = xs.length + row * 7.1;
    const ax = hx + (rnd(k) - 0.5) * stp * 0.7, ay = hy + (rnd(k * 1.7 + 3) - 0.5) * stp * 0.7;
    const z = surfZ(kit, ax, ay);
    if (z <= FLOOR + 0.2) continue;
    const zx = surfZ(kit, ax + 0.03, ay) - z, zy = surfZ(kit, ax, ay + 0.03) - z;
    const nv = toView(...norm(-zx, -zy, 0.03));
    if (nv[2] < 0.16) continue;
    const v = toView(ax, ay, z);
    if (!visible(kit, v[0], v[1], v[2])) continue;
    const w = viewToWorld(v[0], v[1]);
    xs.push(w[0]); ys.push(w[1]); hxs.push(ax); hys.push(ay);
  }
  kit.dots = {n: xs.length, x: Float32Array.from(xs), y: Float32Array.from(ys), hx: Float32Array.from(hxs), hy: Float32Array.from(hys)};
  return kit;
};
/** surface height (head z) at frontal (hx, hy); FLOOR where the head is not there */
export const surfZ = (k: Kit, hx: number, hy: number) => {
  const fx = (hx - FX0) / FSTEP, fy = (hy - FY0) / FSTEP;
  if (fx < 0 || fy < 0 || fx >= FW - 1 || fy >= FH - 1) return FLOOR;
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, f = k.fz;
  return lerp(lerp(f[j * FW + i], f[j * FW + i + 1], u), lerp(f[(j + 1) * FW + i], f[(j + 1) * FW + i + 1], u), v);
};
export const SURF_FLOOR = FLOOR;
/** is a view-space point in front of (or on) the rendered head? */
export const visible = (k: Kit, vx: number, vy: number, vz: number, tol = 0.06) => {
  const gx = Math.floor((vx - VX0) / CELL), gy = Math.floor((VY1 - vy) / CELL);
  if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return true;
  return vz >= k.zb[gy * GW + gx] - tol;
};
let _kit: Kit | null = null;
export const kit = (): Kit => _kit ?? (_kit = build());
