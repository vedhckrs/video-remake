// Act 4 group "tools" (S04-S06): shared helpers - eased orbit camera chain, the studio light, planes laid on the glass
// stack, the coloured chip floorplan (Act 3 colours), blocks lighting in turn, icon cards, framed prints, name chips.
// Design frames @30 (fractional at 60). Pure functions of t, all in 1920 x 1080 frame px.
import React from 'react';
import {Img, staticFile} from 'remotion';
import * as THREE from 'three';
import {WaferStudio, projectPoint, quadMatrix3d, type OrbitKey, type Px, type StackView, type V3} from '../../../src/kit/cine3d';
import {CACHE, CPU, DISP, FONT, GPU, INK, MEM, MONO, MUTE, NPU, cl, lerp, out3, q5, seg, sm} from './fab_kit';

// ---- camera: a chain of eased moves between orbit stops (each starts and ends at rest: continuous position AND velocity)
export type O = {yaw: number; pitch: number; dist: number; tgt: V3; fov: number};
export const mixO = (a: O, b: O, k: number): O => ({yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), fov: lerp(a.fov, b.fov, k), tgt: [lerp(a.tgt[0], b.tgt[0], k), lerp(a.tgt[1], b.tgt[1], k), lerp(a.tgt[2], b.tgt[2], k)]});
export const moves = (t: number, start: O, list: [number, number, O][]): O => list.reduce((o, [a, b, to]) => (t <= a ? o : mixO(o, to, q5(seg(t, a, b)))), start);
export const key = (o: O): OrbitKey[] => [{t: 0, yaw: o.yaw, pitch: o.pitch, dist: o.dist, tgt: o.tgt, fov: o.fov}];

/** the stack-demo studio: WaferStudio plus one soft panel opposite the camera that the glass tops reflect */
export const StackLight: React.FC<{o: O; target?: V3; radius?: number; sky?: number}> = ({o, target, radius = 14, sky = 0.3}) => (
  <WaferStudio target={target ?? o.tgt} radius={radius} top={1} sky={sky} skyYaw={o.yaw + 180} skyPitch={o.pitch + 4} skyDist={40} skySize={[40, 16]} skyRoll={0} skyFill={0.15} />
);

// ---- a w x h px box laid on a rectangle of a layer (slab space, y = height inside the slab) ---------------------------
export const planeQuad = (v: StackView, id: string, x0: number, x1: number, z0: number, z1: number, y: number): Px[] =>
  [v.at(id, [x0, y, z0]), v.at(id, [x1, y, z0]), v.at(id, [x1, y, z1]), v.at(id, [x0, y, z1])];
export const OnPlane: React.FC<{q: Px[]; w: number; h: number; o?: number; clip?: string; children: React.ReactNode}> = ({q, w, h, o = 1, clip, children}) => o <= 0.003 ? null : (
  <div style={{position: 'absolute', inset: 0, opacity: o, clipPath: clip}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: quadMatrix3d(w, h, q)}}>{children}</div>
  </div>
);
export const polyClip = (q: Px[]) => `polygon(${q.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})`;

// ---- the chip floorplan (illustration, Act 3 colours). Slab-space layout of the districts on the 6.9 x 6.9 panel ----------
export const PAN = 3.45;
export type District = {id: string; label: string; col: string; x0: number; x1: number; z0: number; z1: number; cells: [number, number]};
export const DISTRICTS: District[] = [
  {id: 'cache', label: 'CACHE', col: CACHE, x0: -3.2, x1: -0.2, z0: -3.2, z1: -0.35, cells: [6, 3]},
  {id: 'mem', label: 'MEMORY', col: MEM, x0: 0.0, x1: 1.4, z0: -3.2, z1: -0.35, cells: [1, 4]},
  {id: 'media', label: 'DISPLAY', col: DISP, x0: 1.6, x1: 3.2, z0: -3.2, z1: -0.35, cells: [2, 2]},
  {id: 'gpu', label: 'GPU', col: GPU, x0: -3.2, x1: -0.95, z0: -0.15, z1: 3.2, cells: [2, 3]},
  {id: 'cpu', label: 'CPU', col: CPU, x0: -0.75, x1: 1.0, z0: -0.15, z1: 3.2, cells: [2, 3]},
  {id: 'npu', label: 'NEURAL ENGINE', col: NPU, x0: 1.2, x1: 3.2, z0: -0.15, z1: 3.2, cells: [3, 4]},
];
export const districtCentre = (id: string): [number, number] => { const d = DISTRICTS.find((k) => k.id === id) ?? DISTRICTS[0]; return [(d.x0 + d.x1) / 2, (d.z0 + d.z1) / 2]; };
const FP = 1000, u2p = (v: number) => ((v + PAN) / (2 * PAN)) * FP;
/** SVG floorplan in a 1000 x 1000 box covering the panel (-PAN..PAN). `lit` per district 0..1; `base` = rest brightness */
export const Floorplan: React.FC<{lit?: Record<string, number>; base?: number; id: string; labels?: number}> = ({lit = {}, base = 0.32, id, labels = 0}) => (
  <svg width={FP} height={FP} viewBox={`0 0 ${FP} ${FP}`} style={{display: 'block'}}>
    <defs>
      <pattern id={`${id}-rows`} width={8} height={8} patternUnits="userSpaceOnUse"><rect width={8} height={1.4} fill="#FFFFFF" opacity={0.07} /></pattern>
    </defs>
    <rect x={4} y={4} width={FP - 8} height={FP - 8} rx={34} fill="#0E131D" stroke="#5B6680" strokeOpacity={0.55} strokeWidth={4} />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={30 + i * 23.6} y={14} width={9} height={9} rx={2} fill="#8D97AE" opacity={0.45} />)}
    {DISTRICTS.map((d) => {
      const x = u2p(d.x0), y = u2p(d.z0), w = u2p(d.x1) - x, h = u2p(d.z1) - y, a = cl(lit[d.id] ?? 0), k = base + (1 - base) * a;
      return (
        <g key={d.id}>
          <rect x={x} y={y} width={w} height={h} rx={10} fill={d.col} opacity={0.18 + 0.62 * k} />
          <rect x={x} y={y} width={w} height={h} rx={10} fill={`url(#${id}-rows)`} />
          {Array.from({length: d.cells[0] * d.cells[1]}, (_, i) => {
            const cx = i % d.cells[0], cy = Math.floor(i / d.cells[0]), cw = w / d.cells[0], ch = h / d.cells[1];
            return <rect key={i} x={x + cx * cw + 7} y={y + cy * ch + 7} width={cw - 14} height={ch - 14} rx={6} fill="none" stroke="#FFFFFF" strokeOpacity={0.16 + 0.34 * a} strokeWidth={2.2} />;
          })}
          <rect x={x} y={y} width={w} height={h} rx={10} fill="none" stroke={a > 0.02 ? '#FFFFFF' : d.col} strokeOpacity={0.35 + 0.6 * a} strokeWidth={3 + 4 * a} />
          {labels > 0.01 && d.label ? <text x={x + 18} y={y + 46} fontFamily={MONO} fontWeight={700} fontSize={34} letterSpacing="0.1em" fill="#FFFFFF" opacity={labels * (0.55 + 0.45 * a)}>{d.label}</text> : null}
        </g>
      );
    })}
  </svg>
);

// ---- blocks lighting in turn along a path of px points (signals travel as blocks, never as a line) ---------------------
export const Blocks: React.FC<{pts: Px[]; p: number; col: string; a?: number; size?: number; trail?: number}> = ({pts, p, col, a = 1, size = 22, trail = 0.35}) => {
  if (a <= 0.003) return null;
  const n = pts.length;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: a}}>
      {pts.map((q, i) => {
        const at = (i + 0.5) / n, d = p - at;                                  // > 0 once the signal has passed this block
        const on = d < 0 ? 0 : Math.exp(-d / trail) * cl(d * n * 3);
        const s = size * (0.8 + 0.25 * on);
        return (
          <g key={i}>
            <rect x={q.x - s / 2} y={q.y - s / 2} width={s} height={s} rx={4} fill="#0B111C" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1.5} />
            <rect x={q.x - s / 2} y={q.y - s / 2} width={s} height={s} rx={4} fill={col} opacity={on} stroke="#FFFFFF" strokeOpacity={on * 0.7} strokeWidth={1.5} />
          </g>
        );
      })}
    </svg>
  );
};
/** n evenly spaced points of a straight world path between two layer points */
export const pathPts = (v: StackView, a: {id: string; p: V3}, b: {id: string; p: V3}, n: number): Px[] => {
  const A = v.world(a.id, a.p), B = v.world(b.id, b.p);
  return Array.from({length: n}, (_, i) => { const k = (i + 0.5) / n; return projectW(v, [lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)]); });
};
export const projectW = (v: StackView, p: V3): Px => projectPoint(v.camera, new THREE.Vector3(...p), 1920, 1080);

// ---- cards and plates ---------------------------------------------------------------------------------------------------
/** an icon card: dark glass, icon, bold name, optional tiny credit; (x, y) = bottom centre */
export const IconCard: React.FC<{x: number; y: number; a: number; lit: number; src: string; name: string; col: string; credit?: string; w?: number}> = ({x, y, a, lit, src, name, col, credit, w = 150}) => {
  if (a <= 0.003) return null;
  const k = out3(a), L = cl(lit);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - (credit ? 200 : 172), width: w, opacity: a, transform: `translateY(${(1 - k) * 14}px)`}}>
      <div style={{width: w, height: 172, boxSizing: 'border-box', borderRadius: 18, background: `linear-gradient(160deg, rgba(26,34,54,0.94), rgba(6,9,16,0.94))`,
                   border: `2px solid ${L > 0.02 ? col : 'rgba(255,255,255,0.16)'}`, boxShadow: `0 16px 34px rgba(0,0,0,0.5), inset 0 0 0 ${L * 2}px ${col}55`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
        <Img src={staticFile(src)} style={{width: 84, height: 84, objectFit: 'contain', opacity: 0.55 + 0.45 * Math.max(L, 0.4)}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK, lineHeight: '34px', whiteSpace: 'nowrap'}}>{name}</div>
      </div>
      {credit ? <div style={{marginTop: 6, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 18, letterSpacing: '0.04em', color: '#C9D3E2'}}>{credit}</div> : null}
    </div>
  );
};

/** framed print (the approved Act 3 treatment) with the credit in a band under the picture, whole image, never cropped */
export const Print: React.FC<{x: number; y: number; w: number; aspect: number; src: string; credit: string; a: number; side?: 'left' | 'right'; push?: number}> = ({x, y, w, aspect, src, credit, a, side = 'right', push = 0}) => {
  if (a <= 0.003) return null;
  const h = w / aspect, k = q5(a), dir = side === 'left' ? -1 : 1, band = 40;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h + band, opacity: a, transform: `translateX(${dir * 60 * (1 - k)}px) perspective(2600px) rotateY(${-dir * 4 * k}deg)`,
                 borderRadius: 18, overflow: 'hidden', background: '#05070C', boxShadow: '0 34px 70px rgba(0,0,0,0.6), 0 8px 18px rgba(0,0,0,0.45)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', background: '#000'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, objectFit: 'contain', transform: `scale(${1 + 0.035 * push})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: h, width: w, height: band, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 14px', boxSizing: 'border-box',
                   fontFamily: MONO, fontWeight: 600, fontSize: 18, letterSpacing: '0.02em', color: '#E9EEF6', whiteSpace: 'nowrap'}}>{credit}</div>
      <div style={{position: 'absolute', inset: 0, borderRadius: 18, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.26)'}} />
    </div>
  );
};

/** a short leader with a small arrowhead (under 120 px) */
export const Leader: React.FC<{x1: number; y1: number; x2: number; y2: number; a: number}> = ({x1, y1, x2, y2, a}) => {
  if (a <= 0.003) return null;
  const d = out3(cl(a * 1.4)), ex = lerp(x1, x2, d), ey = lerp(y1, y2, d), ang = Math.atan2(y2 - y1, x2 - x1);
  const hl = 16, hw = 7.5, bx = ex - Math.cos(ang) * hl, by = ey - Math.sin(ang) * hl, nx = -Math.sin(ang), ny = Math.cos(ang);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(1, a * 3), overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke="rgba(255,255,255,0.85)" strokeWidth={2.4} strokeLinecap="round" />
      <path d={`M${ex} ${ey}L${bx + nx * hw} ${by + ny * hw}L${bx - nx * hw} ${by - ny * hw}Z`} fill="rgba(255,255,255,0.95)" />
    </svg>
  );
};

/** a tiny white Apple mark from the downloaded Simple Icons file */
export const AppleDot: React.FC<{s: number; a: number}> = ({s, a}) => (
  <Img src={staticFile('ios-smooth-act4/logo/apple_white.svg')} style={{width: s, height: s, objectFit: 'contain', opacity: a, display: 'block'}} />
);

/** source line, small, bottom right above the caption band */
export const SourceLine: React.FC<{text: string; a: number; x?: number; y?: number; right?: boolean}> = ({text, a, x = 84, y = 800, right = true}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', ...(right ? {right: x} : {left: x}), top: y, opacity: a, fontFamily: MONO, fontWeight: 600, fontSize: 20, letterSpacing: '0.08em', color: '#C9D3E3',
               padding: '5px 12px', borderRadius: 8, background: 'rgba(6,9,15,0.62)', border: '1px solid rgba(255,255,255,0.14)', whiteSpace: 'nowrap'}}>{text}</div>
);

export {CACHE, CPU, DISP, GPU, INK, MEM, MUTE, NPU, sm};
