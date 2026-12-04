// Shared objects of group 'console' (S01, S02, S03, S13, S16): helpers, backdrop, callout plates, year odometer,
// the PS5 console (parametric yaw, 2.5D SVG), the GTA 6 card. Everything is a pure function of its props.
import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {siPlaystation, siPlaystation5, siRockstargames} from 'simple-icons';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {alpha, mix} from '../../../src/kit/explainer/tokens';

// ---- maths ---------------------------------------------------------------------------------------------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (x: number) => { const v = clamp01(x); return v * v * (3 - 2 * v); };
export const ease = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const outC = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const inC = (x: number) => Math.pow(clamp01(x), 3);
export const rnd = (s: number) => { const v = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
/** 1 at `at`, decays to 0 over `len` frames (0 before `at`) */
export const decay = (t: number, at: number, len: number) => (t < at ? 0 : Math.max(0, 1 - (t - at) / len));
export type V2 = [number, number];
export const pts = (a: V2[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

export const COL = {
  bg0: '#04060B', bg1: '#0A1222', ps: '#2F8CFF', cpu: '#62C8FF', gpu: '#35E08A', mem: '#8FA3B8', ssd: '#B79BFF',
  amber: '#FF9A3D', red: '#FF4D3D', pink: '#FF4FA3', orange: '#FFB03D', teal: '#2EE6D6', rockstar: '#FCAF17',
};

/** eased camera keys: {t (start), d (length), then any numeric fields}. Position AND velocity continuous. */
export type CamKey = {t: number; d: number} & Record<string, number>;
export const camEase = <T extends Record<string, number>>(t: number, start: T, keys: (Partial<T> & {t: number; d: number})[], logKeys: string[] = ['k', 's']): T => {
  const v: Record<string, number> = {...start};
  for (const key of keys) {
    const p = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - key.t) / key.d));
    if (p <= 0) continue;
    for (const f of Object.keys(key)) {
      if (f === 't' || f === 'd') continue;
      const to = (key as Record<string, number>)[f];
      v[f] = logKeys.includes(f) ? v[f] * Math.pow(to / v[f], p) : lerp(v[f], to, p);
    }
  }
  return v as T;
};

/** rough text width (px) for fitting plates: Poppins bold or JetBrains Mono */
export const tw = (s: string, size: number, mono = false, ls = 0) =>
  mono ? s.length * (size * 0.6 + ls)
    : [...s].reduce((a, ch) => a + (ch === ' ' ? 0.3 : /[MW]/.test(ch) ? 0.9 : /[A-Z0-9+?]/.test(ch) ? 0.7 : /[ilj.,'·:]/.test(ch) ? 0.3 : /[mw]/.test(ch) ? 0.92 : 0.62), 0) * size + ls * s.length;

// ---- backdrop -------------------------------------------------------------------------------------------------
/** Deep night navy room that fills the WHOLE frame: ceiling with light blocks, lit wall slabs (far layer, slow
 *  parallax), a floor with tile seams, one light pool on the floor, dust. No dark band at the top. */
export const Backdrop: React.FC<{id: string; t: number; W: number; H: number; accent: string; accent2?: string; floorY?: number; pool?: {x: number; y: number; rx: number; ry: number; o?: number};
  shiftX?: number; floor?: boolean; ceilY?: number}> = ({id, t, W, H, accent, accent2, floorY = 1380, pool, shiftX = 0, floor = true, ceilY = 170}) => {
  const a2 = accent2 ?? accent;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#0C142A', accent, 0.1)} /><stop offset="0.55" stopColor={mix('#0A1222', accent, 0.06)} /><stop offset="1" stopColor="#070C18" /></linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#101C36', accent, 0.2)} /><stop offset="0.5" stopColor={mix('#0D172C', accent, 0.12)} /><stop offset="1" stopColor={mix('#0F1B33', accent, 0.18)} /></linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#0D1830', a2, 0.14)} /><stop offset="1" stopColor="#04070D" /></linearGradient>
        <linearGradient id={`${id}-ceil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050912" /><stop offset="1" stopColor={mix('#0B1428', accent, 0.1)} /></linearGradient>
        <radialGradient id={`${id}-pool`}><stop offset="0" stopColor={accent} stopOpacity="0.34" /><stop offset="0.55" stopColor={accent} stopOpacity="0.1" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}-bg)`} />
      {/* far wall: tall slabs from ceiling to floor, each with a few matte seams */}
      {Array.from({length: 7}).map((_, i) => {
        const w = 150 + rnd(i * 3.1 + 2) * 150, x = -160 + i * 205 + rnd(i * 7.7) * 60 + shiftX * 0.35 + Math.sin(t * 0.008 + i) * 6;
        const bot = floor ? floorY + 4 : H + 40;
        return (
          <g key={i} opacity={0.55 + 0.4 * rnd(i * 9.1)}>
            <rect x={x} y={-40} width={w} height={bot + 40} fill={`url(#${id}-wall)`} />
            <rect x={x} y={-40} width={3} height={bot + 40} fill="#FFFFFF" opacity={0.05} />
            {[0, 1, 2].map((q) => <rect key={q} x={x} y={ceilY + 60 + (bot - ceilY) * (0.14 + 0.3 * q + 0.1 * rnd(i * 4 + q))} width={w} height={4} fill="#04070E" opacity={0.6} />)}
          </g>
        );
      })}
      {/* ceiling: dark plane, seams running to the same vanishing point, a row of small light blocks */}
      <rect x={-200} y={-200} width={W + 400} height={ceilY + 200} fill={`url(#${id}-ceil)`} />
      <rect x={-200} y={ceilY - 3} width={W + 400} height={3} fill={mix('#1B2B4A', accent, 0.3)} opacity={0.6} />
      {Array.from({length: 9}).map((_, i) => { const x0 = 540 + (i - 4) * 170 + shiftX * 0.6, x1 = 540 + (i - 4) * 330 + shiftX * 1.2; return <polygon key={i} points={`${x0},${ceilY} ${x0 + 2},${ceilY} ${x1 + 5},-40 ${x1},-40`} fill="#FFFFFF" opacity={0.035} />; })}
      {Array.from({length: 6}).map((_, i) => { const x = 60 + i * 190 + shiftX * 0.9; return <rect key={i} x={x} y={ceilY - 70} width={64} height={22} rx={5} fill={mix('#16223C', accent, 0.3 + 0.12 * Math.sin(t * 0.07 + i * 1.3))} />; })}
      {floor ? (
        <g>
          <rect x={-200} y={floorY} width={W + 400} height={H - floorY + 200} fill={`url(#${id}-floor)`} />
          <rect x={-200} y={floorY} width={W + 400} height={3} fill={mix('#1B2B4A', accent, 0.3)} opacity={0.7} />
          {/* tile seams (matte, not emissive) */}
          {Array.from({length: 5}).map((_, i) => { const y = floorY + 26 * Math.pow(1.85, i); return <rect key={i} x={-200} y={y} width={W + 400} height={1.5 + i * 0.5} fill="#FFFFFF" opacity={0.035} />; })}
          {Array.from({length: 11}).map((_, i) => { const x0 = 540 + (i - 5) * 150 + shiftX * 0.6, x1 = 540 + (i - 5) * 520 + shiftX * 1.4; return <polygon key={i} points={`${x0},${floorY} ${x0 + 2},${floorY} ${x1 + 6},${H + 100} ${x1},${H + 100}`} fill="#FFFFFF" opacity={0.03} />; })}
          {pool ? <ellipse cx={pool.x} cy={pool.y} rx={pool.rx} ry={pool.ry} fill={`url(#${id}-pool)`} opacity={pool.o ?? 1} /> : null}
        </g>
      ) : null}
      {/* slow dust motes (depth) */}
      {Array.from({length: 22}).map((_, i) => {
        const x = (rnd(i * 2.3) * (W + 200) + t * (0.25 + rnd(i * 4.1) * 0.5) + shiftX) % (W + 200) - 100, y = 200 + rnd(i * 6.7) * 1500 + Math.sin(t * 0.03 + i * 2) * 14;
        return <rect key={i} x={x} y={y} width={3 + rnd(i) * 4} height={3 + rnd(i) * 4} rx={1} fill={i % 3 ? '#FFFFFF' : accent} opacity={0.05 + 0.1 * rnd(i * 8.3)} />;
      })}
    </g>
  );
};

export const IllTag: React.FC<{o?: number; x?: number; y?: number}> = ({o = 1, x = 54, y = 1604}) => (
  <g opacity={o}><rect x={x - 12} y={y - 27} width={236} height={36} rx={9} fill="#04060B" opacity={0.55} />
    <text x={x} y={y} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={3} fill="#FFFFFF" opacity={0.62}>ILLUSTRATION</text></g>
);

// ---- callout plate (the series' label language) ------------------------------------------------------------------
export const plateSize = (title: string, eyebrow: string | undefined, size: number, eb: number, iconW = 0) => {
  const w = Math.max(tw(title, size) + iconW, eyebrow ? tw(eyebrow, eb, true, 3) + eb * 0.5 + 12 : 0) + 48;
  const h = 22 + (eyebrow ? eb + 12 : 0) + size * 1.02 + 20;
  return {w, h};
};
export const Plate: React.FC<{x: number; y: number; title: string; eyebrow?: string; size?: number; eb?: number; p?: number; accent?: string; anchor?: 'l' | 'c' | 'r';
  border?: string; icon?: React.ReactNode; iconW?: number; o?: number; flash?: number}> = ({x, y, title, eyebrow, size = 44, eb = 28, p = 1, accent = COL.ps, anchor = 'l', border, icon, iconW = 0, o = 1, flash = 0}) => {
  if (p <= 0.001 || o <= 0.001) return null;
  const {w, h} = plateSize(title, eyebrow, size, eb, iconW);
  const x0 = anchor === 'l' ? x : anchor === 'c' ? x - w / 2 : x - w;
  const ty = 22 + (eyebrow ? eb + 12 : 0) + size * 0.82;
  return (
    <g transform={`translate(${x0 + w / 2} ${y + h / 2 + (1 - p) * 22}) scale(${0.93 + 0.07 * p}) translate(${-w / 2} ${-h / 2})`} opacity={Math.min(1, p * 1.7) * o}>
      <rect x={5} y={8} width={w} height={h} rx={14} fill="#000" opacity={0.35} />
      <rect width={w} height={h} rx={14} fill="rgba(10,14,22,0.82)" stroke={border ?? 'rgba(255,255,255,0.18)'} strokeWidth={1.5} />
      {flash > 0 ? <rect width={w} height={h} rx={14} fill={accent} opacity={0.3 * flash} /> : null}
      {eyebrow ? <g><rect x={24} y={22 + eb * 0.16} width={eb * 0.5} height={eb * 0.62} rx={2} fill={accent} />
        <text x={24 + eb * 0.5 + 12} y={22 + eb * 0.82} fontFamily={MONO} fontWeight={600} fontSize={eb} letterSpacing={3} fill={accent}>{eyebrow}</text></g> : null}
      {icon ? <g transform={`translate(24 ${ty - size * 0.78})`}>{icon}</g> : null}
      <text x={24 + iconW} y={ty} fontFamily={FONT} fontWeight={700} fontSize={size} fill="#FFFFFF">{title}</text>
    </g>
  );
};

/** Year plate: dark glass, mono eyebrow, the year as ONE whole number (never a rolling / in-between value).
 *  p = plate in (0..1); num = the number landing (0..1: scales down into place); sweep 0..1 = one specular pass. */
export const YearPlate: React.FC<{id: string; x: number; y: number; value: string; eyebrow: string; num?: number; sweep?: number; p?: number; accent: string; scale?: number; flash?: number}> = ({
  id, x, y, value, eyebrow, num = 1, sweep = -1, p = 1, accent, scale = 1, flash = 0}) => {
  if (p <= 0.001) return null;
  const size = 104, cell = 68, w = 28 + 4 * cell + 36, h = 196, n = clamp01(num);
  return (
    <g transform={`translate(${x} ${y + (1 - p) * 26}) scale(${scale * (0.9 + 0.1 * p)})`} opacity={Math.min(1, p * 1.8)}>
      <defs>
        <clipPath id={`${id}-clip`}><rect x={18} y={62} width={w - 36} height={118} rx={8} /></clipPath>
        <linearGradient id={`${id}-sw`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0" /><stop offset="0.5" stopColor="#FFF" stopOpacity="0.5" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x={6} y={9} width={w} height={h} rx={14} fill="#000" opacity={0.35} />
      <rect width={w} height={h} rx={14} fill="rgba(10,14,22,0.86)" stroke={flash > 0 ? mix('#3A4254', accent, flash) : 'rgba(255,255,255,0.18)'} strokeWidth={1.5 + 2.5 * flash} />
      <rect x={18} y={62} width={w - 36} height={118} rx={8} fill="#05080E" />
      <rect x={24} y={22} width={14} height={18} rx={2} fill={accent} />
      <text x={50} y={44} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={accent}>{eyebrow}</text>
      {n > 0.001 ? (
        <g transform={`translate(${w / 2} 121) scale(${lerp(1.7, 1, n)}) translate(${-w / 2} -121)`} opacity={Math.min(1, n * 2.5)}>
          {[...value].map((ch, i) => <text key={i} x={32 + cell * i + cell / 2} y={158} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill="#FFFFFF">{ch}</text>)}
        </g>
      ) : null}
      {sweep > -0.2 && sweep < 1.2 ? <g clipPath={`url(#${id}-clip)`}><polygon points={`${-60 + sweep * (w + 80)},62 ${10 + sweep * (w + 80)},62 ${-30 + sweep * (w + 80)},180 ${-100 + sweep * (w + 80)},180`} fill={`url(#${id}-sw)`} /></g> : null}
      <rect x={18} y={62} width={w - 36} height={118} rx={8} fill="none" stroke={accent} strokeOpacity={0.35 + 0.65 * flash} strokeWidth={1.5} />
    </g>
  );
};
export const YEAR_W = 28 + 4 * 68 + 36, YEAR_H = 196;

// ---- PS5 console ----------------------------------------------------------------------------------------------------
// Model in mm: x across the front (104), y up (390), z front -> back (260). Orthographic camera at the front-left:
// yaw 0 = front view, 90 = left side face-on; pitch looks slightly down. k = px per mm.
const HT = 390, CW = 30, GAP = 3, TH = 8, Z0 = -4, Z1 = 264, CZ0 = 8, CZ1 = 252, CY0 = 10, CY1 = 368, R1 = 26, R2 = 16;
export const PS5_INNER = {w: CZ1 - CZ0, h: CY1 - CY0};   // interior face size in mm (244 x 358)
const flare = (y: number) => 15 * Math.pow(clamp01(y / HT), 2.3);
const topY = (z: number) => HT - 11 * Math.sin(Math.PI * clamp01((z - Z0 - R1) / (Z1 - Z0 - 2 * R1)));
const WING_ZY: V2[] = (() => {
  const o: V2[] = [];
  for (let i = 0; i <= 8; i++) o.push([Z0, lerp(R2, HT - R1, i / 8)]);
  for (let i = 1; i <= 5; i++) { const a = Math.PI - (i / 5) * Math.PI / 2; o.push([Z0 + R1 + R1 * Math.cos(a), HT - R1 + R1 * Math.sin(a)]); }
  for (let i = 1; i <= 10; i++) { const z = lerp(Z0 + R1, Z1 - R1, i / 10); o.push([z, topY(z)]); }
  for (let i = 1; i <= 5; i++) { const a = Math.PI / 2 - (i / 5) * Math.PI / 2; o.push([Z1 - R1 + R1 * Math.cos(a), HT - R1 + R1 * Math.sin(a)]); }
  for (let i = 1; i <= 8; i++) o.push([Z1, lerp(HT - R1, R2, i / 8)]);
  for (let i = 1; i <= 4; i++) { const a = -(i / 4) * Math.PI / 2; o.push([Z1 - R2 + R2 * Math.cos(a), R2 + R2 * Math.sin(a)]); }
  o.push([Z0 + R2, 0]);
  for (let i = 1; i <= 4; i++) { const a = -Math.PI / 2 - (i / 4) * Math.PI / 2; o.push([Z0 + R2 + R2 * Math.cos(a), R2 + R2 * Math.sin(a)]); }
  return o;
})();

export type PS5Props = {
  id: string; cx: number; cy: number; k: number; yaw: number; pitch?: number;
  /** strip brightness 0..1 for a position u (0 = bottom, 1 = top) */
  strip?: (u: number) => number;
  lift?: number;      // 0..1 left panel unlatched (hinged at the back edge)
  offL?: number;      // 0..1 left panel slid off (towards the back)
  offR?: number;      // 0..1 right panel slid off (towards the front)
  interior?: React.ReactNode;   // drawn on the core's left face in mm (244 x 358), origin top-back corner
  sweep?: number;     // specular sweep position 0..1 across the console (omit for none)
  dim?: number;       // 0..1 pushed back into the dark (depth layer)
  shadow?: number;    // contact shadow strength
  load?: number;      // 0..1 blue light pooling on the core (under load)
  stand?: number;     // 0..1 stand visibility (hide it for top-down close-ups)
};

export const ps5Proj = (cx: number, cy: number, k: number, yaw: number, pitch = 9) => {
  const th = (yaw * Math.PI) / 180, ph = (pitch * Math.PI) / 180;
  const c = Math.cos(th), s = Math.sin(th), cp = Math.cos(ph), sn = Math.sin(ph);
  const P = (x: number, y: number, z: number): V2 => [cx + k * (x * c - (z - 130) * s), cy + k * (-(y - 195) * cp - ((z - 130) * c + x * s) * sn)];
  return {P, c, s, cp, sn};
};
/** centre (cx, cy) that puts the interior point (u, v) [mm] at the screen point (fx, fy) */
export const ps5Aim = (u: number, v: number, fx: number, fy: number, k: number, yaw: number, pitch = 9): V2 => {
  const {P} = ps5Proj(0, 0, k, yaw, pitch);
  const q = P(-CW, CY1 - v, CZ1 - u);
  return [fx - q[0], fy - q[1]];
};

export const PS5: React.FC<PS5Props> = ({id, cx, cy, k, yaw, pitch = 9, strip, lift = 0, offL = 0, offR = 0, interior, sweep, dim = 0, shadow = 1, load = 0, stand = 1}) => {
  const {P, c, s, cp, sn} = ps5Proj(cx, cy, k, yaw, pitch);
  const zf = (z: number) => (z - Z0) / (Z1 - Z0);
  const wl = (z: number, y: number, extra: number): V2 => P(-(CW + GAP + flare(y) + extra) - lift * (2.5 + 15 * (1 - zf(z))) - inC(offL) * 30, y + lift * 3 * (1 - zf(z)), z + inC(offL) * 560 + lift * 2);
  const wr = (z: number, y: number, extra: number): V2 => P(CW + GAP + flare(y) + extra + inC(offR) * 30, y, z - inC(offR) * 560);
  const Lout = WING_ZY.map(([z, y]) => wl(z, y, TH)), Lin = WING_ZY.map(([z, y]) => wl(z, y, 0));
  const Rout = WING_ZY.map(([z, y]) => wr(z, y, TH)), Rin = WING_ZY.map(([z, y]) => wr(z, y, 0));
  const yT = cy - k * 205, yB = cy + k * 200;
  const coreF: V2[] = [P(-CW, CY0, CZ0), P(CW, CY0, CZ0), P(CW, CY1, CZ0), P(-CW, CY1, CZ0)];
  const coreTop: V2[] = [P(-CW, CY1, CZ0), P(CW, CY1, CZ0), P(CW, CY1, CZ1), P(-CW, CY1, CZ1)];
  const coreL: V2[] = [P(-CW, CY1, CZ1), P(-CW, CY1, CZ0), P(-CW, CY0, CZ0), P(-CW, CY0, CZ1)];
  const N = 22, st = strip ?? (() => 0.3);
  const gapPoly = (sg: number): V2[] => {
    const a: V2[] = [], b: V2[] = [];
    for (let i = 0; i <= 10; i++) { const y = lerp(CY0 - 4, HT - 14, i / 10); a.push(P(sg * (CW - 0.5), Math.min(y, CY1), CZ0 - 1)); b.push(sg < 0 ? P(-(CW + GAP + flare(y)) - lift * 16, y, Z0 + 6) : P(CW + GAP + flare(y), y, Z0 + 6)); }
    return [...a, ...b.reverse()];
  };
  const O = P(-CW, CY1, CZ1), F = P(0, CY1, CZ0);
  const st0 = P(0, 0, 130), st1 = P(0, -9, 130);
  const rx = 62 * k, ry = Math.max(3, 62 * k * sn);
  const xL = Math.min(Lout[9][0], Lout[25][0]) - 20, xR = P(CW + GAP + 15 + TH, HT, Z0)[0] + 20;
  const showIn = offL > 0.02 && interior;
  const lg = wl(226, 348, TH), lz = wl(227, 348, TH), ly = wl(226, 349, TH), ez: V2 = [lz[0] - lg[0], lz[1] - lg[1]], ey: V2 = [ly[0] - lg[0], ly[1] - lg[1]];
  const sil = [Lout, Rout, coreF];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wing`} gradientUnits="userSpaceOnUse" x1={0} y1={yT} x2={0} y2={yB}>
          <stop offset="0" stopColor="#F4F6F9" /><stop offset="0.3" stopColor="#E6EAF0" /><stop offset="0.72" stopColor="#C3CAD6" /><stop offset="1" stopColor="#8F99AB" />
        </linearGradient>
        <linearGradient id={`${id}-wingx`} gradientUnits="userSpaceOnUse" x1={xL} y1={0} x2={F[0]} y2={0}>
          <stop offset="0" stopColor="#1A2740" stopOpacity="0.34" /><stop offset="0.55" stopColor="#1A2740" stopOpacity="0.04" /><stop offset="0.86" stopColor="#FFFFFF" stopOpacity="0.2" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-wingt`} gradientUnits="userSpaceOnUse" x1={0} y1={yT} x2={0} y2={yT + (yB - yT) * 0.34}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" /><stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.25" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-wingin`} gradientUnits="userSpaceOnUse" x1={0} y1={yT} x2={0} y2={yB}>
          <stop offset="0" stopColor="#B9C1CE" /><stop offset="0.5" stopColor="#7E8798" /><stop offset="1" stopColor="#4B5364" />
        </linearGradient>
        <linearGradient id={`${id}-core`} gradientUnits="userSpaceOnUse" x1={coreF[0][0]} y1={0} x2={coreF[1][0]} y2={0}>
          <stop offset="0" stopColor="#14171D" /><stop offset="0.2" stopColor="#2B3038" /><stop offset="0.3" stopColor="#0A0C10" /><stop offset="0.75" stopColor="#06070A" /><stop offset="1" stopColor="#1B1F27" />
        </linearGradient>
        <linearGradient id={`${id}-corey`} gradientUnits="userSpaceOnUse" x1={0} y1={yT} x2={0} y2={yB}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" /><stop offset="0.25" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="1" stopColor="#000000" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`${id}-sh`}><stop offset="0.3" stopColor="#000" stopOpacity="0.75" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-sw`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={170 * k / 2.6} y2={60 * k / 2.6}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.62" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-sil`}>{sil.map((q, i) => <polygon key={i} points={pts(q)} />)}</clipPath>
      </defs>
      {shadow > 0 ? <ellipse cx={st1[0]} cy={st1[1] + 4 * k / 2.6} rx={rx * 2.1} ry={ry * 2.1 + 8} fill={`url(#${id}-sh)`} opacity={shadow} /> : null}
      {/* stand */}
      {stand > 0.01 ? <g opacity={stand}><rect x={st0[0] - rx} y={st0[1]} width={rx * 2} height={st1[1] - st0[1]} fill="#050608" />
        <ellipse cx={st1[0]} cy={st1[1]} rx={rx} ry={ry} fill="#050608" />
        <ellipse cx={st0[0]} cy={st0[1]} rx={rx} ry={ry} fill="#0D1016" stroke="#39404D" strokeWidth={1.2} /></g> : null}
      {/* right wing (far): outer shell edge, then its shaded inner face */}
      <polygon points={pts(Rout)} fill="#DCE1E8" />
      <polygon points={pts(Rin)} fill={`url(#${id}-wingin)`} />
      {/* core: top, left face (interior), front */}
      <polygon points={pts(coreTop)} fill="#0B0D12" />
      <polygon points={pts(coreL)} fill="#0A0C10" />
      {showIn ? <g transform={`matrix(${k * s} ${k * c * sn} 0 ${k * cp} ${O[0]} ${O[1]})`}>{interior}</g> : null}
      <polygon points={pts(gapPoly(1))} fill="#020306" />
      <polygon points={pts(gapPoly(-1))} fill={lift > 0 ? mix('#020306', '#BFE2FF', Math.min(1, lift * 1.2) * (1 - offL)) : '#020306'} />
      <polygon points={pts(coreF)} fill={`url(#${id}-core)`} />
      <polygon points={pts(coreF)} fill={`url(#${id}-corey)`} />
      {load > 0 ? <polygon points={pts(coreF)} fill={COL.ps} opacity={0.16 * load} /> : null}
      {/* front details, drawn in the front plane (mm, origin = top centre of the core front) */}
      <g transform={`matrix(${k * c} ${-k * s * sn} 0 ${k * cp} ${F[0]} ${F[1]})`}>
        <rect x={-25} y={5} width={7} height={348} rx={3} fill="#FFFFFF" opacity={0.07} />
        <rect x={20} y={5} width={2.4} height={348} rx={1} fill="#FFFFFF" opacity={0.06} />
        <g transform="translate(-21 21) scale(1.75)" opacity={0.95}><path d={siPlaystation5.path} fill="#FFFFFF" /></g>
        <rect x={9} y={116} width={3} height={118} rx={1.5} fill="#000" stroke="#3A404B" strokeWidth={0.5} />
        <rect x={9} y={246} width={3} height={10} rx={1.5} fill="#1D2129" stroke="#4A5160" strokeWidth={0.4} />
        <rect x={9} y={262} width={3} height={10} rx={1.5} fill="#1D2129" stroke="#4A5160" strokeWidth={0.4} />
        <rect x={-14} y={298} width={5} height={13} rx={1} fill="#000" stroke="#4A5160" strokeWidth={0.5} /><rect x={-12.6} y={300} width={1.6} height={9} fill="#3C7BD6" />
        <rect x={2} y={300} width={3.4} height={9} rx={1.7} fill="#000" stroke="#4A5160" strokeWidth={0.5} />
        <rect x={-30} y={352} width={60} height={6} fill="#000" opacity={0.5} />
      </g>
      {/* light strips: blocks along the inner edge of each wing */}
      {[-1, 1].map((sg) => Array.from({length: N}).map((_, i) => {
        const y0 = CY0 + 3 + (i * (CY1 - CY0 - 6)) / N, y1 = y0 + (CY1 - CY0 - 6) / N - 2.4, b = clamp01(st((i + 0.5) / N));
        const q = (y: number, e: number): V2 => (sg < 0 ? P(-(CW + GAP + flare(y)) + e, y, CZ0 - 2) : P(CW + GAP + flare(y) - e, y, CZ0 - 2));
        const col = b < 0.7 ? mix('#0B2447', COL.ps, b / 0.7) : mix(COL.ps, '#DCEEFF', (b - 0.7) / 0.3);
        return (
          <g key={`${sg}-${i}`}>
            {b > 0.08 ? <polygon points={pts([q(y0, 3.6), q(y0, 10 + 12 * b), q(y1, 10 + 12 * b), q(y1, 3.6)])} fill={COL.ps} opacity={0.14 + 0.3 * b * b} /> : null}
            {b > 0.5 && sg > 0 ? <polygon points={pts([q(y0, -0.4), q(y0, -5), q(y1, -5), q(y1, -0.4)])} fill="#BFE0FF" opacity={0.55 * (b - 0.5) * 2} /> : null}
            <polygon points={pts([q(y0, 0.2), q(y0, 3.6), q(y1, 3.6), q(y1, 0.2)])} fill={col} />
          </g>
        );
      }))}
      {/* left wing (near): inner shell edge, then the matte white outer face */}
      {offL < 0.995 ? (
        <g>
          <polygon points={pts(Lin)} fill={mix('#B5BDCB', COL.ps, 0.1 + 0.1 * load)} />
          <polygon points={pts(Lout)} fill={`url(#${id}-wing)`} />
          <polygon points={pts(Lout)} fill={`url(#${id}-wingx)`} />
          <polygon points={pts(Lout)} fill={`url(#${id}-wingt)`} />
          <polygon points={pts(Lout)} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.2} />
          <g transform={`matrix(${-ez[0]} ${-ez[1]} ${-ey[0]} ${-ey[1]} ${lg[0]} ${lg[1]})`}>
            <g transform="scale(1.3)"><path d={siPlaystation.path} fill="#FFFFFF" opacity={0.9} transform="translate(0.35 0.5)" /><path d={siPlaystation.path} fill="#AAB3C1" /></g>
          </g>
        </g>
      ) : null}
      {sweep !== undefined && sweep > -0.2 && sweep < 1.2 ? (
        <g clipPath={`url(#${id}-sil)`}>
          <polygon transform={`translate(${lerp(xL - 260 * k / 2.6, xR + 60, sweep)} ${yT})`} points={`0,0 ${190 * k / 2.6},0 ${190 * k / 2.6 - 260 * k / 2.6},${yB - yT + 60} ${-260 * k / 2.6},${yB - yT + 60}`} fill={`url(#${id}-sw)`} />
        </g>
      ) : null}
      {dim > 0 ? <g opacity={dim}>{sil.map((q, i) => <polygon key={i} points={pts(q)} fill="#060A14" />)}<ellipse cx={st0[0]} cy={st0[1]} rx={rx} ry={ry} fill="#060A14" /></g> : null}
    </g>
  );
};

// ---- official GTA 6 art (real images: shown unaltered - exact aspect, no recolour, nothing drawn over the art) --------------
export const IMG = {
  poster: staticFile('ps5-gta6/img/gta6_poster.jpg'),   // 2000 x 1125, logo block centred on (1000, 600)
  box: staticFile('ps5-gta6/img/gta6_ps5_box.jpg'),     // 817 x 1000 PS5 case front
};
const LOADED = new Set<string>(), PENDING = new Map<string, Promise<void>>();
const ensure = (src: string) => {
  let p = PENDING.get(src);
  if (!p) {
    p = new Promise<void>((resolve) => {
      const im = new Image();
      im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => undefined).then(() => { LOADED.add(src); resolve(); }); };
      im.onerror = () => { LOADED.add(src); resolve(); };
      im.src = src;
    });
    PENDING.set(src, p);
  }
  return p;
};
/** hold the render until the bitmap is decoded (asset loading only - the picture itself stays a pure function of t) */
export const useImg = (src: string) => {
  const [handle] = React.useState(() => (LOADED.has(src) ? null : delayRender(`ps5-gta6 image ${src}`)));
  React.useEffect(() => { if (handle === null) return; ensure(src).then(() => continueRender(handle)); }, [handle, src]);
};

/** "Image: Rockstar Games" on a small dark pill, (x, y) = top-left. Always drawn OUTSIDE the art. */
export const CREDIT_W = 386, CREDIT_H = 40;
export const Credit: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => o <= 0.001 ? null : (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect width={CREDIT_W} height={CREDIT_H} rx={10} fill="rgba(10,14,22,0.82)" stroke="rgba(255,255,255,0.14)" strokeWidth={1.2} />
    <g transform="translate(11 8) scale(1)"><path d={siRockstargames.path} fill={COL.rockstar} /></g>
    <text x={44} y={28} fontFamily={MONO} fontWeight={600} fontSize={24} fill="#FFFFFF" opacity={0.72}>Image: Rockstar Games</text>
  </g>
);

/** The poster seen through a window (crop + slow zoom only). The logo block (1000, 600) sits at (540, yc); s = px per poster px. */
export const PosterWindow: React.FC<{id: string; top: number; bottom: number; s: number; yc: number; x0?: number; x1?: number}> = ({id, top, bottom, s, yc, x0 = 0, x1 = 1080}) => {
  useImg(IMG.poster);
  if (bottom - top < 2) return null;
  return (
    <g>
      <defs><clipPath id={`${id}-win`}><rect x={x0} y={top} width={x1 - x0} height={bottom - top} /></clipPath></defs>
      <rect x={x0} y={top + 10} width={x1 - x0} height={bottom - top} fill="#000" opacity={0.45} />
      <g clipPath={`url(#${id}-win)`}><image href={IMG.poster} x={540 - 1000 * s} y={yc - 600 * s} width={2000 * s} height={1125 * s} preserveAspectRatio="none" /></g>
      <rect x={x0 - 4} y={top - 3} width={x1 - x0 + 8} height={3} fill="#FFFFFF" opacity={0.5} />
      <rect x={x0 - 4} y={bottom} width={x1 - x0 + 8} height={3} fill="#FFFFFF" opacity={0.3} />
    </g>
  );
};

/** PS5 game case, 2.5D: the real cover face-on (never skewed), a blue-grey plastic spine + top edge, soft shadow.
 *  (cx, cy) = centre of the cover, w = cover width (<= 820). sweep 0..1 = the one specular pass of the plastic sleeve. */
export const CASE_AR = 1000 / 817;
export const GameCase: React.FC<{id: string; cx: number; cy: number; w: number; rot?: number; sweep?: number; shadow?: number; o?: number}> = ({id, cx, cy, w, rot = 0, sweep, shadow = 1, o = 1}) => {
  useImg(IMG.box);
  const h = w * CASE_AR, d = w * 0.065, m = w * 0.014, e = d * 0.5;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) translate(${-w / 2} ${-h / 2})`} opacity={o}>
      <defs>
        <linearGradient id={`${id}-sp`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3C5B8C" /><stop offset="0.5" stopColor="#7FA0D0" /><stop offset="1" stopColor="#4B6C9E" /></linearGradient>
        <linearGradient id={`${id}-tp`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#A9C3E6" /><stop offset="1" stopColor="#6F90C0" /></linearGradient>
        <linearGradient id={`${id}-sw`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0" /><stop offset="0.5" stopColor="#FFF" stopOpacity="0.42" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}-cv`}><rect width={w} height={h} rx={w * 0.012} /></clipPath>
      </defs>
      {shadow > 0 ? <g opacity={shadow}><rect x={-d + w * 0.05} y={w * 0.07} width={w + d} height={h} rx={w * 0.03} fill="#000" opacity={0.2} /><rect x={-d + w * 0.025} y={w * 0.035} width={w + d} height={h} rx={w * 0.02} fill="#000" opacity={0.3} /></g> : null}
      {/* spine (left) and top edge: an oblique box going back-left-up */}
      <polygon points={`${-m},${-m} ${-m - d},${-m - e} ${-m - d},${h + m - e} ${-m},${h + m}`} fill={`url(#${id}-sp)`} />
      <polygon points={`${-m - d * 0.62},${-m - e * 0.62} ${-m - d * 0.5},${-m - e * 0.5} ${-m - d * 0.5},${h + m - e * 0.5} ${-m - d * 0.62},${h + m - e * 0.62}`} fill="#DCE9FB" opacity={0.55} />
      <polygon points={`${-m},${-m} ${w + m},${-m} ${w + m - d},${-m - e} ${-m - d},${-m - e}`} fill={`url(#${id}-tp)`} />
      <rect x={-m} y={-m} width={w + 2 * m} height={h + 2 * m} rx={w * 0.02} fill="#6E90C2" />
      <rect x={-m} y={-m} width={w + 2 * m} height={h + 2 * m} rx={w * 0.02} fill="none" stroke="#DCE9FB" strokeWidth={Math.max(1, w * 0.004)} opacity={0.8} />
      <g clipPath={`url(#${id}-cv)`}>
        <image href={IMG.box} x={0} y={0} width={w} height={h} preserveAspectRatio="none" />
        {sweep !== undefined && sweep > -0.3 && sweep < 1.3 ? <polygon points={`${-w * 0.5 + sweep * w * 1.9},0 ${-w * 0.22 + sweep * w * 1.9},0 ${-w * 0.5 + sweep * w * 1.9},${h} ${-w * 0.78 + sweep * w * 1.9},${h}`} fill={`url(#${id}-sw)`} /> : null}
      </g>
    </g>
  );
};

export {FONT, MONO, alpha, mix};
