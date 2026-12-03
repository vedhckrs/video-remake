// Copied from group "stack" (stack_kit.tsx, read-only original in sbx-act4-a) for the S03 -> S04 seam. Tiny credits lifted to 18 px.
// Design frames @30 (fractional at 60). Pure functions of t. All 2D in 1920 x 1080 frame space (inside <Frame>).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {WaferStudio, type OrbitKey, type V3} from '../../../src/kit/cine3d';
import {FONT, INK, MONO, MUTE, cl, lerp, out3, sm} from './fab_kit';

// ---- camera: one orbit stop per frame, eased chains between stops -------------------------------------------------
export type O = {yaw: number; pitch: number; dist: number; tgt: V3; fov: number};
export const mixO = (a: O, b: O, k: number): O => ({
  yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), fov: lerp(a.fov, b.fov, k),
  tgt: [lerp(a.tgt[0], b.tgt[0], k), lerp(a.tgt[1], b.tgt[1], k), lerp(a.tgt[2], b.tgt[2], k)],
});
export const keyOf = (o: O): OrbitKey[] => [{t: 0, yaw: o.yaw, pitch: o.pitch, dist: o.dist, tgt: o.tgt, fov: o.fov}];
/** a target shifted along the camera's screen-right (+r) and world-up (+u) for an orbit yaw */
export const tgtShift = (yaw: number, base: V3, r: number, u = 0): V3 => {
  const a = (yaw * Math.PI) / 180;
  return [base[0] + Math.cos(a) * r, base[1] + u, base[2] - Math.sin(a) * r];
};

// ---- real logos (Simple Icons, 24 x 24 box) cropped to their drawn bounds, shown unaltered --------------------------
const BOX: Record<string, [number, number, number, number]> = {
  samsung: [0, 10.1662, 24, 3.6676], qualcomm: [1.5761, 0, 20.8478, 24], mediatek: [0, 8.996, 24, 6.008], google: [0.307, 0, 23.386, 24],
  android: [0, 5.0084, 24, 13.9818], apple: [2.225, 0, 19.55, 24], swift: [0, 0, 24, 24], snapdragon: [0, 0.016, 24, 23.968],
};
export const logoAspect = (name: string) => { const b = BOX[name]; return b[2] / b[3]; };
/** a Simple Icons logo, own colour or the white version, exact aspect, height `h` (or width `w`) */
export const Logo: React.FC<{name: string; h?: number; w?: number; white?: boolean; style?: React.CSSProperties}> = ({name, h, w, white = true, style}) => {
  const [bx, by, bw, bh] = BOX[name];
  const k = h !== undefined ? h / bh : (w ?? 24) / bw;
  return (
    <div style={{position: 'relative', width: bw * k, height: bh * k, overflow: 'hidden', flex: 'none', ...style}}>
      <Img src={staticFile(`ios-smooth-act4/logo/${name}${white ? '_white' : ''}.svg`)} style={{position: 'absolute', left: -bx * k, top: -by * k, width: 24 * k, height: 24 * k, maxWidth: 'none'}} />
    </div>
  );
};
/** Samsung Exynos wordmark (black, as downloaded) on a small white plate */
export const ExynosPlate: React.FC<{h: number}> = ({h}) => (
  <div style={{background: '#FFFFFF', borderRadius: 8, padding: `${h * 0.16}px ${h * 0.24}px`, flex: 'none', lineHeight: 0}}>
    <Img src={staticFile('ios-smooth-act4/dl/exynos_logo.svg')} style={{height: h, width: (h * 1125.31) / 505.77}} />
  </div>
);

// ---- the stack studio (as the approved stack-demo previews) -----------------------------------------------------------
export const StackLight: React.FC<{yaw: number; pitch: number; target?: V3; radius?: number; sky?: number}> = ({yaw, pitch, target = [0, 0, 0], radius = 10, sky = 0.3}) => (
  <WaferStudio target={target} radius={radius} top={1} sky={sky} skyYaw={yaw + 180} skyPitch={pitch + 4} skyDist={40} skySize={[40, 16]} skyRoll={0} skyFill={0.15} />
);

// ---- spec cards (S01) --------------------------------------------------------------------------------------------------
const PLATE_BG = 'rgba(10,13,20,0.80)', PLATE_BORDER = '1.5px solid rgba(255,255,255,0.14)';
export const Card: React.FC<{x: number; y: number; w: number; h: number; a: number; dim?: number; dx?: number; children?: React.ReactNode}> = ({x, y, w, h, a, dim = 0, dx = 0, children}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: PLATE_BG, border: PLATE_BORDER, boxShadow: '0 22px 50px rgba(0,0,0,0.5)',
               opacity: cl(a * 1.6) * (1 - 0.7 * dim), transform: `translate(${dx}px, ${(1 - out3(a)) * 22}px)`, overflow: 'hidden'}}>{children}</div>
);
/** one row of a spec card: an inner glass box with an eyebrow; `hi` lights its border in `color` */
export const Row: React.FC<{y: number; h: number; w: number; a: number; eyebrow: string; color: string; hi?: number; right?: React.ReactNode; children?: React.ReactNode}> = ({y, h, w, a, eyebrow, color, hi = 0, right, children}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: 18, top: y, width: w - 36 - 3, height: h, boxSizing: 'border-box', borderRadius: 14, opacity: cl(a * 1.6), transform: `translateY(${(1 - out3(a)) * 12}px)`,
               background: `rgba(255,255,255,${0.035 + 0.04 * hi})`, border: `1.5px solid rgba(255,255,255,0.10)`, boxShadow: hi > 0.01 ? `inset 0 0 0 ${1.5 + hi}px ${color}${Math.round(cl(hi) * 200).toString(16).padStart(2, '0')}` : undefined}}>
    <div style={{position: 'absolute', left: 22, top: 16, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', textTransform: 'uppercase', color}}>{eyebrow}</div>
    {right}
    {children}
  </div>
);
/** a word that settles in when it is spoken (fade + small rise, ~0.4 s) */
export const Word: React.FC<{a: number; children: React.ReactNode; style?: React.CSSProperties}> = ({a, children, style}) => (
  <span style={{display: 'inline-block', opacity: cl(a * 1.4), transform: `translateY(${(1 - out3(a)) * 10}px)`, whiteSpace: 'pre', ...style}}>{children}</span>
);
export const Title: React.FC<{size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size = 40, children, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.15, color: INK, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
export const Sub: React.FC<{size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size = 26, children, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 500, fontSize: size, lineHeight: 1.2, color: MUTE, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
/** tiny credit text (mono) */
export const Tiny: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 18, letterSpacing: '0.06em', color: '#C9D3E2', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
/** a glass plate at (x, y) with ox / oy anchoring (0..1), free content */
export const Glass: React.FC<{x: number; y: number; a: number; ox?: number; oy?: number; dim?: number; pad?: string; from?: 'up' | 'left' | 'right' | 'down'; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, a, ox = 0, oy = 0, dim = 0, pad = '14px 22px 16px', from = 'up', style, children}) => {
  if (a <= 0.003) return null;
  const k = out3(a), off = (1 - k) * (from === 'up' || from === 'down' ? 14 : 36);
  const tr = from === 'up' ? `translateY(${off}px)` : from === 'down' ? `translateY(${-off}px)` : `translateX(${from === 'left' ? -off : off}px)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${-ox * 100}%, ${-oy * 100}%) ${tr}`, opacity: cl(a * 1.8) * (1 - 0.7 * dim), padding: pad, borderRadius: 14,
                 background: PLATE_BG, border: PLATE_BORDER, boxShadow: '0 16px 36px rgba(0,0,0,0.45)', whiteSpace: 'nowrap', boxSizing: 'border-box', ...style}}>{children}</div>
  );
};
export const Eyebrow: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({color, children, style}) => (
  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', textTransform: 'uppercase', color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
/** short leader with a dot at the anchor end (draws on with a) */
export const Leader: React.FC<{x1: number; y1: number; x2: number; y2: number; a: number; color?: string}> = ({x1, y1, x2, y2, a, color = '#FFFFFF'}) => {
  if (a <= 0.003) return null;
  const d = sm(a * 1.4);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: cl(a * 2)}}>
      <line x1={x1} y1={y1} x2={lerp(x1, x2, d)} y2={lerp(y1, y2, d)} stroke="rgba(255,255,255,0.72)" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={x1} cy={y1} r={6} fill={color} stroke="#03050A" strokeWidth={2} />
    </svg>
  );
};
