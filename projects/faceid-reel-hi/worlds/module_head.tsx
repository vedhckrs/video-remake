// module_head.tsx - the shared neutral head for agent B's scenes (S04 S05 S06): ONE parametric 3D head (cylindrical
// radius model: skull + jaw + nose + brow + sockets + lips + chin + neck + shoulders) that is projected at any yaw as
//  - a smooth sculpted bust (depth-sorted quads + a small blur clipped to the silhouette),
//  - a front height field (reliefZ) for the depth map,
//  - surface points (frontPoint) for landing dots on the skin.
// Pure math, no state: everything is a function of its arguments.
import React from 'react';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (a: number, b: number, x: number) => {
  const q = clamp01((x - a) / (b - a));
  return q * q * (3 - 2 * q);
};
export const eio = (q: number) => {
  const c = clamp01(q);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const eout = (q: number) => 1 - Math.pow(1 - clamp01(q), 3);
export const hash = (n: number) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const gs = (x: number, s: number) => Math.exp(-(x * x) / (s * s));

// ---- the model (head units: -1 = top of the skull, 0 = eye line, +1 = under the chin; x right, z towards the face) --
// [y, half width a, front depth bf, back depth bb]
const TAB: [number, number, number, number][] = [
  [-0.35, 0.68, 0.80, 0.92],
  [-0.12, 0.672, 0.80, 0.92],
  [0.0, 0.66, 0.765, 0.90],
  [0.2, 0.655, 0.765, 0.84],
  [0.4, 0.61, 0.775, 0.70],
  [0.56, 0.585, 0.765, 0.56],
  [0.76, 0.52, 0.725, 0.50],
  [0.92, 0.41, 0.645, 0.50],
  [1.0, 0.345, 0.50, 0.50],
  [1.08, 0.32, 0.27, 0.50],
  [1.3, 0.31, 0.2, 0.52],
  [1.48, 0.37, 0.24, 0.54],
  [1.62, 0.78, 0.40, 0.52],
  [1.78, 1.2, 0.50, 0.55],
  [1.98, 1.36, 0.55, 0.58],
];
const CAP = -0.35, CAPH = 0.54;
const tan = (i: number, k: 1 | 2 | 3) => {
  if (i === 0) return 0;
  if (i === TAB.length - 1) return (TAB[i][k] - TAB[i - 1][k]) / (TAB[i][0] - TAB[i - 1][0]);
  return (TAB[i + 1][k] - TAB[i - 1][k]) / (TAB[i + 1][0] - TAB[i - 1][0]);
};
/** [a, bf, bb] at height y */
export const prof = (y: number): [number, number, number] => {
  if (y <= CAP) {
    const u = clamp01((CAP - y) / CAPH);
    const s = (p: number) => Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
    return [0.68 * s(2.1), 0.80 * s(2.45), 0.92 * s(2.2)];
  }
  let i = 0;
  while (i < TAB.length - 2 && y > TAB[i + 1][0]) i++;
  const h = TAB[i + 1][0] - TAB[i][0];
  const q = clamp01((y - TAB[i][0]) / h), q2 = q * q, q3 = q2 * q;
  const f = (k: 1 | 2 | 3) =>
    (2 * q3 - 3 * q2 + 1) * TAB[i][k] + (q3 - 2 * q2 + q) * h * tan(i, k) + (-2 * q3 + 3 * q2) * TAB[i + 1][k] + (q3 - q2) * h * tan(i + 1, k);
  return [f(1), f(2), f(3)];
};
/** face relief added to the front depth at (x, y) */
export const feat = (x: number, y: number) => {
  const ax = Math.abs(x);
  // nose: ridge rising from between the brows to the tip, then tucking back under
  const up = clamp01((y + 0.16) / 0.47);
  const nh = y < 0.31 ? 0.015 + 0.245 * Math.pow(up, 1.25) : 0.26 * (1 - smooth(0.31, 0.41, y));
  const nw = 0.07 + 0.075 * smooth(0.08, 0.33, y);
  let g = (y > -0.16 ? nh * smooth(-0.16, -0.06, y) : 0) * gs(x, nw);
  g += 0.045 * gs(y + 0.135, 0.07) * (0.55 + 0.45 * gs(ax - 0.3, 0.26));                 // brow ridge
  g -= 0.085 * Math.exp(-Math.pow((ax - 0.3) / 0.145, 2) - Math.pow((y - 0.005) / 0.08, 2)); // eye sockets
  g += 0.05 * Math.exp(-Math.pow((ax - 0.3) / 0.085, 2) - Math.pow((y - 0.012) / 0.045, 2)); // closed-lid bulge
  g += 0.03 * Math.exp(-Math.pow((ax - 0.43) / 0.16, 2) - Math.pow((y - 0.2) / 0.13, 2));   // cheekbones
  g += 0.03 * Math.exp(-Math.pow(x / 0.26, 2) - Math.pow((y - 0.56) / 0.13, 2));           // muzzle
  g += 0.03 * Math.exp(-Math.pow(x / 0.17, 2) - Math.pow((y - 0.522) / 0.032, 2));         // upper lip
  g += 0.036 * Math.exp(-Math.pow(x / 0.145, 2) - Math.pow((y - 0.605) / 0.036, 2));       // lower lip
  g -= 0.02 * Math.exp(-Math.pow(x / 0.2, 2) - Math.pow((y - 0.562) / 0.014, 2));          // mouth line
  g -= 0.028 * Math.exp(-Math.pow(x / 0.16, 2) - Math.pow((y - 0.7) / 0.045, 2));          // dip under the lip
  g += 0.055 * Math.exp(-Math.pow(x / 0.24, 2) - Math.pow((y - 0.85) / 0.1, 2));           // chin
  return g;
};
export type V3 = [number, number, number];
/** surface point at angle th (0 = straight ahead, +-PI = back of the head) and height y */
export const headPoint = (th: number, y: number): V3 => {
  const [a, bf, bb] = prof(y);
  const s = Math.sin(th), c = Math.cos(th);
  let x = a * s;
  let z = c >= 0 ? bf * c * (1 + 0.16 * s * s) : bb * c;
  if (c > 0 && y > -0.5 && y < 1.1) z += feat(x, y) * smooth(0, 0.4, c);
  // ears: a soft bump just behind the widest point
  const at = Math.abs(th);
  x += Math.sign(s) * 0.05 * Math.exp(-Math.pow((at - 1.74) / 0.15, 2) - Math.pow((y - 0.17) / 0.15, 2));
  return [x, y, z];
};
/** front surface point for given x, y (null outside the silhouette) */
export const frontPoint = (x: number, y: number): V3 | null => {
  const [a, bf] = prof(y);
  if (a <= 0.001 || Math.abs(x) >= a) return null;
  const s = x / a, c = Math.sqrt(1 - s * s);
  let z = bf * c * (1 + 0.16 * s * s);
  if (y > -0.5 && y < 1.1) z += feat(x, y) * smooth(0, 0.4, c);
  return [x, y, z];
};
/** height of the front surface above the far plane (0 outside the head) - the depth-map relief */
export const reliefZ = (x: number, y: number) => {
  const p = frontPoint(x, y);
  return p ? Math.max(0, p[2]) : 0;
};

// ---- projection ----------------------------------------------------------------------------------------------------
export type View = {yaw: number; pitch: number};
/** rotate (yaw about the vertical axis, then pitch) -> [screen x, screen y, depth towards the viewer] (head units) */
export const rot = (p: V3, v: View): V3 => {
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp_ = Math.sin(v.pitch);
  const X = p[0] * cy + p[2] * sy, Z = -p[0] * sy + p[2] * cy;
  return [X, p[1] * cp - Z * sp_, p[1] * sp_ + Z * cp];
};

export type Quad = {d: string; lum: number; z: number; mz: number};
const ROWS: number[] = (() => {
  const r: number[] = [];
  for (let i = 0; i <= 11; i++) r.push(CAP - CAPH * Math.cos((i / 11) * Math.PI / 2) * (i === 0 ? 0.99 : 1));
  for (let y = CAP + 0.036; y < 1.1; y += 0.036) r.push(y);
  for (const y of [1.14, 1.22, 1.3, 1.4, 1.48, 1.55, 1.62, 1.7, 1.78, 1.88, 1.98]) r.push(y);
  return r;
})();
const NC = 52;
const TH: number[] = Array.from({length: NC + 1}, (_, i) => {
  const s = (i / NC) * 2 - 1;
  return Math.PI * (0.52 * s + 0.48 * s * s * s);
});
const nrm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Build the lit, depth-sorted, back-face-culled bust. `light` = direction TO the light in view space. */
export const buildHead = (view: View, light: V3, opt: {maxY?: number; rim?: V3; amb?: number} = {}): Quad[] => {
  const L = nrm(light), R = nrm(opt.rim ?? [-light[0], -0.2, -0.6]);
  const maxY = opt.maxY ?? 2;
  const rows = ROWS.filter((y) => y <= maxY);
  const P: V3[][] = rows.map((y) => TH.map((th) => rot(headPoint(th, y), view)));
  const out: Quad[] = [];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = 0; c < NC; c++) {
      const A = P[r][c], B = P[r][c + 1], Cc = P[r + 1][c + 1], D = P[r + 1][c];
      const ux = Cc[0] - A[0], uy = Cc[1] - A[1], uz = Cc[2] - A[2];
      const vx = D[0] - B[0], vy = D[1] - B[1], vz = D[2] - B[2];
      const n = nrm([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
      if (n[2] <= 0.0) continue;
      const dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      const rim = Math.pow(1 - n[2], 2.5) * Math.max(0, n[0] * R[0] + n[1] * R[1] + n[2] * R[2] + 0.35);
      const top = Math.max(0, -n[1]) * 0.05;
      const lum = clamp01((opt.amb ?? 0.07) + 0.9 * Math.pow(dif, 1.15) + 0.5 * rim + top);
      const f = (p: V3) => `${p[0].toFixed(4)} ${p[1].toFixed(4)}`;
      out.push({d: `M${f(A)}L${f(B)}L${f(Cc)}L${f(D)}Z`, lum, z: (A[2] + B[2] + Cc[2] + D[2]) / 4, mz: 0});
    }
  }
  out.sort((p, q) => p.z - q.z);
  return out;
};

const hex = (h: string): V3 => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** colour ramp over 0..1 through evenly spaced stops */
export const ramp = (stops: string[]) => {
  const S = stops.map(hex);
  return (l: number) => {
    const q = clamp01(l) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(q)), f = q - i;
    return `rgb(${Math.round(lerp(S[i][0], S[i + 1][0], f))},${Math.round(lerp(S[i][1], S[i + 1][1], f))},${Math.round(lerp(S[i][2], S[i + 1][2], f))})`;
  };
};
export const BUST = ramp(['#07080B', '#1D2029', '#494E5B', '#8E94A3', '#D9DDE8']);
export const IRTONE = ramp(['#0A0807', '#2E2823', '#6F655B', '#B9AB9C', '#FFF4E4']);

/** 3D crease lines on the surface (lip line, lids, nostrils, ears) in (theta, y); drawn only where they face us. */
const CREASES: {pts: [number, number][]; w: number}[] = (() => {
  const arc = (x0: number, x1: number, y: (q: number) => number, n = 10) => Array.from({length: n + 1}, (_, i): [number, number] => {
    const q = i / n, yy = y(q);
    return [Math.asin(Math.max(-1, Math.min(1, lerp(x0, x1, q) / prof(yy)[0]))), yy];
  });
  const out: {pts: [number, number][]; w: number}[] = [];
  out.push({pts: arc(-0.2, 0.2, (q) => 0.562 + 0.012 * Math.pow(Math.abs(q - 0.5) * 2, 2)), w: 1});
  for (const s of [-1, 1]) {
    out.push({pts: arc(s * 0.19, s * 0.42, (q) => -0.012 - 0.036 * Math.sin(q * Math.PI)), w: 0.9});
    out.push({pts: arc(s * 0.2, s * 0.41, (q) => 0.03 + 0.02 * Math.sin(q * Math.PI)), w: 0.55});
    out.push({pts: arc(s * 0.085, s * 0.155, (q) => 0.375 - 0.05 * Math.sin(q * Math.PI * 0.8), 6), w: 0.7});
    // ear: outer helix (open at the front-bottom) + inner fold
    out.push({pts: Array.from({length: 17}, (_, i): [number, number] => {
      const f = (-0.75 + (i / 16) * 1.55) * Math.PI;
      return [s * (1.74 + 0.17 * Math.cos(f)), 0.16 - 0.2 * Math.sin(f) * (1 + 0.12 * Math.cos(f))];
    }), w: 1.3});
    out.push({pts: Array.from({length: 9}, (_, i): [number, number] => {
      const f = (-0.5 + (i / 8) * 1.0) * Math.PI;
      return [s * (1.73 + 0.08 * Math.cos(f)), 0.17 - 0.11 * Math.sin(f)];
    }), w: 0.8});
  }
  return out;
})();
export const creasePaths = (view: View) => {
  const res: {d: string; w: number}[] = [];
  for (const c of CREASES) {
    let d = '', pen = false;
    for (const [th, y] of c.pts) {
      const a = rot(headPoint(th, y), view), b = rot(headPoint(th + 0.02, y), view), e = rot(headPoint(th, y + 0.02), view);
      const nz = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]);
      if (nz <= 0.00003) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${a[0].toFixed(4)} ${a[1].toFixed(4)}`;
      pen = true;
    }
    if (d) res.push({d, w: c.w});
  }
  return res;
};

/** The bust as a <g> in head units (scale it with a transform). Put it inside <defs> and <use> it, or draw directly.
 *  `soft` = blur radius in head units (smooths the facets; clipped back to the silhouette). */
export const HeadArt: React.FC<{id: string; view: View; light: V3; tone?: (l: number) => string; maxY?: number; soft?: number; amb?: number; creases?: boolean}> =
  ({id, view, light, tone = BUST, maxY, soft = 0.016, amb, creases = true}) => {
    const body = React.useMemo(() => {
      const quads = buildHead(view, light, {maxY, amb});
      const cr = creases ? creasePaths(view) : [];
      return (
        <>
          <g filter={soft > 0 ? `url(#${id}-soft)` : undefined}>
            {quads.map((q, i) => {
              const c = tone(q.lum);
              return <path key={i} d={q.d} fill={c} stroke={c} strokeWidth={0.008} strokeLinejoin="round" />;
            })}
          </g>
          {cr.map((c, i) => (
            <g key={`c${i}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={c.d} stroke="#000" strokeOpacity={0.5} strokeWidth={0.012 * c.w} />
              <path d={c.d} stroke="#fff" strokeOpacity={0.12} strokeWidth={0.008 * c.w} transform="translate(0 0.011)" />
            </g>
          ))}
        </>
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view.yaw, view.pitch, light[0], light[1], light[2], maxY, soft, amb, creases, tone, id]);
    return (
      <g id={id}>
        {soft > 0 ? (
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceGraphic" operator="dilate" radius={soft * 0.5} result="d" />
            <feGaussianBlur in="d" stdDeviation={soft} result="b" />
            <feComposite in="b" in2="SourceAlpha" operator="in" />
          </filter>
        ) : null}
        {body}
      </g>
    );
  };
