// Act 2 group "chip": S05 A20 Pro (hero macro, die floorplan on the real kit die, memory beside, vapor chamber 3x)
// and S09 Face ID (dot projector -> relief, IR camera under the screen, depth map, Secure Enclave math, match, stays inside).
// Design frames @30. One eased camera move per phrase + a slow drift; shot changes are hard cuts between different pictures.
import React from 'react';
import type {InternalsState, OrbitKey, V3} from '../../../src/kit/cine3d';
import {SiLens} from '../../../src/kit/explainer/silicon';
import type {DieBlock} from '../../../src/kit/explainer/silicon_die';
import {FONT, MONO} from '../../../src/kit/explainer/stage';

// ---- maths ---------------------------------------------------------------------------------------------------------
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const sm = (q: number) => { const c = cl(q); return c * c * (3 - 2 * c); };
export const q5 = (q: number) => { const c = cl(q); return c * c * c * (c * (6 * c - 15) + 10); };
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const hash = (s: number) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** 1 at the onset, settling to `rest` - a part "lights" and stays lit */
export const lit = (t: number, at: number, rest = 0.6, rise = 4, tau = 14) => (t < at ? 0 : sm((t - at) / rise) * (rest + (1 - rest) * Math.exp(-(t - at - rise) / tau)));
export const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(k))).toString(16).padStart(2, '0')).join('');
};

export type O = {yaw: number; pitch: number; dist: number; tgt: V3; fov: number};
export const mixO = (a: O, b: O, k: number): O => ({yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), fov: lerp(a.fov, b.fov, k), tgt: [lerp(a.tgt[0], b.tgt[0], k), lerp(a.tgt[1], b.tgt[1], k), lerp(a.tgt[2], b.tgt[2], k)]});
/** a chain of eased moves (each starts and ends at rest) */
export const moves = (t: number, start: O, list: [number, number, O][]): O => list.reduce((o, [a, b, to]) => (t <= a ? o : mixO(o, to, q5(seg(t, a, b)))), start);
export const key = (t: number, o: O, dYaw = 0, dDist = 0, dPitch = 0): OrbitKey[] => [{t, yaw: o.yaw + dYaw, pitch: o.pitch + dPitch, dist: o.dist * (1 + dDist), tgt: o.tgt, fov: o.fov}];

// ---- shared 2D pieces (drawn in a 1920 x 1080 frame) -------------------------------------------------------------------
export const Frame: React.FC<{W: number; children: React.ReactNode}> = ({W, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${W / 1920})`, transformOrigin: '0 0'}}>{children}</div>
);
export const Backdrop: React.FC<{gx?: number; gy?: number; a?: number}> = ({gx = 50, gy = 44, a = 1}) => (
  <div style={{position: 'absolute', inset: 0, background: '#03050A'}}>
    <div style={{position: 'absolute', inset: 0, opacity: a, background: `radial-gradient(ellipse 72% 78% at ${gx}% ${gy}%, #1D2E55 0%, #0B1428 46%, #03050A 82%)`}} />
  </div>
);
export const Lens: React.FC<{W: number; H: number; t: number; seed: number}> = ({W, H, t, seed}) => <SiLens W={W} H={H} t={t} blur={0} vignette={0.62} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />;
export const BLUE = '#62C8FF', VIOLET = '#B79BFF', AMBER = '#FFC766', GREEN = '#35E08A', IR = '#D9A8FF';

/** The film's callout: dark glass plate, small tracked eyebrow + bold title, thin border, one short leader. */
export const Plate: React.FC<{
  t: number; at: number; out?: number; x: number; y: number; w?: number; eyebrow?: string; title?: string; titleAt?: number; color?: string;
  leader?: [number, number]; size?: number; children?: React.ReactNode;
}> = ({t, at, out, x, y, w, eyebrow, title, titleAt, color = BLUE, leader, size = 40, children}) => {
  if (t < at) return null;
  const a = sm(seg(t, at, at + 6)) * (out !== undefined ? 1 - sm(seg(t, out, out + 7)) : 1);
  if (a <= 0.001) return null;
  const ta = titleAt !== undefined ? sm(seg(t, titleAt, titleAt + 6)) : 1;
  const ww = w ?? Math.max((eyebrow ?? '').length * 19.9, (title ?? '').length * size * 0.6) + 56;
  const hh = 22 + (eyebrow ? 36 : 0) + (title ? size * 1.28 : 0) + 18;
  const ex = leader ? (leader[0] < x ? x : leader[0] > x + ww ? x + ww : cl((leader[0] - x) / ww) * ww + x) : 0;
  const ey = leader ? (leader[1] < y ? y : leader[1] > y + hh ? y + hh : y + hh / 2) : 0;
  const d = sm(seg(t, at, at + 8));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a}}>
      {leader ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <line x1={leader[0]} y1={leader[1]} x2={lerp(leader[0], ex, d)} y2={lerp(leader[1], ey, d)} stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
          <circle cx={leader[0]} cy={leader[1]} r={6} fill={color} /><circle cx={leader[0]} cy={leader[1]} r={2.4} fill="#fff" />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y + (1 - a) * 10, width: ww, boxSizing: 'border-box', padding: '18px 26px 18px 26px', borderRadius: 14, background: 'linear-gradient(160deg, rgba(22,28,42,0.9), rgba(8,11,18,0.9))', border: '1.5px solid rgba(255,255,255,0.17)', boxShadow: '0 14px 30px rgba(0,0,0,0.45)'}}>
        {eyebrow ? <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', textTransform: 'uppercase', color, whiteSpace: 'nowrap', lineHeight: '36px'}}>{eyebrow}</div> : null}
        {title ? <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color: '#F4F6FA', whiteSpace: 'nowrap', lineHeight: `${size * 1.28}px`, opacity: ta}}>{title}</div> : null}
        {children}
      </div>
    </div>
  );
};
export const IlloTag: React.FC<{t: number; at: number; out?: number; x: number; y: number; text?: string}> = ({t, at, out, x, y, text = 'illustration'}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#9AA6BC', whiteSpace: 'nowrap', opacity: 0.85 * sm(seg(t, at, at + 8)) * (out !== undefined ? 1 - sm(seg(t, out, out + 6)) : 1)}}>{text}</div>
);

// ---- the A20 Pro floorplan used in both scenes (illustrative blocks, die units 1600 x 1000) ------------------------------
const gpuB = (i: number): DieBlock => (i < 4 ? {id: `gpu${i}`, label: 'GPU', kind: 'gpu', x: 70 + i * 144.5, y: 70, w: 132.5, h: 264} : {id: `gpu${i}`, label: 'GPU', kind: 'gpu', x: 70 + (i - 4) * 193, y: 346, w: 180, h: 264});
const eB = (i: number): DieBlock => ({id: `e${i}`, label: 'E', kind: 'ecore', x: 1216 + (i % 2) * 163, y: 70 + Math.floor(i / 2) * 171, w: 151, h: 159});
export const NPU = [{x: 994, y: 510, w: 262, h: 256}, {x: 1268, y: 510, w: 262, h: 256}];
export const A20_BLOCKS: DieBlock[] = [
  ...[0, 1, 2, 3, 4, 5, 6].map(gpuB),
  {id: 'p0', label: 'P', kind: 'pcore', x: 652, y: 70, w: 270, h: 330}, {id: 'p1', label: 'P', kind: 'pcore', x: 934, y: 70, w: 270, h: 330},
  {id: 'l2p', label: 'L2', kind: 'cache', x: 652, y: 412, w: 552, h: 86}, ...[0, 1, 2, 3].map(eB), {id: 'l2e', label: 'L2', kind: 'cache', x: 1216, y: 412, w: 314, h: 86},
  {id: 'slc', label: 'SLC', kind: 'cache', x: 652, y: 510, w: 330, h: 100},
  {id: 'npu0', label: 'NE', kind: 'npu', ...NPU[0], rep: [4, 4]}, {id: 'npu1', label: 'NE', kind: 'npu', ...NPU[1], rep: [4, 4]},
  {id: 'isp', label: 'ISP', kind: 'isp', x: 70, y: 622, w: 280, h: 196}, {id: 'media', label: 'MEDIA', kind: 'media', x: 362, y: 622, w: 278, h: 196},
  {id: 'ddr', label: 'IO', kind: 'phy', x: 652, y: 622, w: 330, h: 144}, {id: 'aon', label: 'AON', kind: 'logic', x: 70, y: 830, w: 280, h: 100},
  {id: 'usb', label: 'USB', kind: 'phy', x: 362, y: 830, w: 278, h: 100}, {id: 'pll', label: 'PLL', kind: 'analog', x: 652, y: 778, w: 160, h: 152},
  {id: 'lg', label: 'LOGIC', kind: 'logic', x: 824, y: 778, w: 340, h: 152}, {id: 'dsp', label: 'DISPLAY', kind: 'media', x: 1176, y: 778, w: 354, h: 152},
];
/** which blocks are lit at t, given the onset frames */
export const coreActive = (t: number, cpu: number, gpu: number, ne: number): Record<string, number> => {
  const a: Record<string, number> = {p0: lit(t, cpu), p1: lit(t, cpu + 2), npu0: lit(t, ne), npu1: lit(t, ne + 4)};
  for (let i = 0; i < 4; i++) a[`e${i}`] = lit(t, cpu + 6 + i * 2);
  for (let i = 0; i < 7; i++) a[`gpu${i}`] = lit(t, gpu + i * 2);
  return a;
};
export const flat = (p: V3): V3 => [p[0], p[2], -p[1]];
const ALL = ['chassis', 'display', 'coil', 'battery', 'vaporChamber', 'board', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId', 'usbPort'];
export const only = (ids: string[], extra: NonNullable<InternalsState['parts']> = {}): NonNullable<InternalsState['parts']> => {
  const o: Record<string, object> = {};
  for (const id of ALL) if (!ids.includes(id)) o[id] = {visible: false};
  return {...o, ...extra} as NonNullable<InternalsState['parts']>;
};
export const hex2 = (i: number) => Math.floor(hash(i * 3.7 + 11) * 256).toString(16).padStart(2, '0').toUpperCase();
/** the abstract depth relief: a smooth mound with a soft central ridge on a square sheet (u, v in -1..1) -> height 0..~1.3 */
export const relief = (u: number, v: number) => Math.exp(-Math.pow((u / 0.66) ** 2 + (v / 0.84) ** 2, 1.5)) + 0.22 * Math.exp(-((u / 0.26) ** 2) - ((v + 0.06) / 0.4) ** 2);
export const grade = (h: number) => { const n = cl(h / 1.25); return n < 0.5 ? mixHex('#2438A8', '#E0529C', n * 2) : mixHex('#E0529C', '#FFC25A', (n - 0.5) * 2); };
/** a rolling two-digit drum counter */
export const Drum: React.FC<{v: number; size: number; color?: string}> = ({v, size, color = '#F4F6FA'}) => {
  const u = v % 10, pos = [Math.floor(v / 10) + cl(u - 9), u];
  return (
    <div style={{display: 'flex', height: size * 1.1, overflow: 'hidden', fontFamily: FONT, fontWeight: 800, fontSize: size, color, lineHeight: `${size * 1.1}px`}}>
      {pos.map((p, k) => (
        <div key={k} style={{width: size * 0.62, textAlign: 'center', transform: `translateY(${-(p % 10) * size * 1.1}px)`}}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => <div key={i} style={{height: size * 1.1}}>{d}</div>)}
        </div>
      ))}
    </div>
  );
};
export const Padlock: React.FC<{open: number; color: string; s?: number}> = ({open, color, s = 1}) => (
  <svg width={64 * s} height={84 * s} viewBox="0 0 64 84">
    <path d="M16 40V26a16 16 0 0 1 32 0v14" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" transform={`translate(0 ${-10 * open}) rotate(${-28 * open} 48 40)`} />
    <rect x={6} y={38} width={52} height={42} rx={10} fill={color} />
  </svg>
);
/** keep a plate inside the safe area */
export const place = (p: {x: number; y: number}, dx: number, dy: number, w: number, h = 130): [number, number] => [Math.max(80, Math.min(1840 - w, p.x + dx)), Math.max(60, Math.min(830 - h, p.y + dy))];
