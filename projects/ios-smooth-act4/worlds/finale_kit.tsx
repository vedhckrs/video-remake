// Act 4 group "finale" (S07-S10): shared helpers. Re-exports the Act 3 fab kit (callout plate, backdrop, lens, feed,
// colours, easing) and adds logos, an orbit-move chain and small cards. Pure functions of t, design frames @30.
import React from 'react';
import {Img, staticFile} from 'remotion';
import type {OrbitKey, V3} from '../../../src/kit/cine3d';
import {FONT, INK, MONO, MUTE, cl, lerp, out3, q5, seg} from './fab_kit';

export * from './fab_kit';

export const LOGO = (slug: string, white = false) => `ios-smooth-act4/logo/${slug}${white ? '_white' : ''}.svg`;
export const DL = (f: string) => `ios-smooth-act4/dl/${f}`;

/** a logo / icon image at a fixed height, its own aspect ratio (never stretched) */
export const Logo: React.FC<{src: string; h: number; style?: React.CSSProperties}> = ({src, h, style}) => (
  <Img src={staticFile(src)} style={{height: h, width: 'auto', display: 'block', ...style}} />
);

// ---- camera: a chain of eased moves between orbit stops (each starts and ends at rest) --------------------------------
export type O = {yaw: number; pitch: number; dist: number; tgt: V3; fov: number};
export const mixO = (a: O, b: O, k: number): O => ({
  yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), fov: lerp(a.fov, b.fov, k),
  tgt: [lerp(a.tgt[0], b.tgt[0], k), lerp(a.tgt[1], b.tgt[1], k), lerp(a.tgt[2], b.tgt[2], k)],
});
/** moves must not overlap in time: [start, end, to] */
export const moves = (t: number, start: O, list: [number, number, O][]): O => list.reduce((o, [a, b, to]) => (t <= a ? o : mixO(o, to, q5(seg(t, a, b)))), start);
export const okey = (o: O, focus?: V3): OrbitKey[] => [{t: 0, yaw: o.yaw, pitch: o.pitch, dist: o.dist, tgt: o.tgt, fov: o.fov, ...(focus ? {focus} : {})}];

/** dark glass card (the film's callout surface), free content */
export const GlassCard: React.FC<{x: number; y: number; w?: number; h?: number; a: number; children?: React.ReactNode; ox?: number; oy?: number; pad?: string; dy?: number; style?: React.CSSProperties}> = ({x, y, w, h, a, children, ox = 0, oy = 0, pad = '18px 24px', dy = 14, style}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `translate(${-ox * 100}%, ${-oy * 100}%) translateY(${(1 - out3(a)) * dy}px)`, opacity: Math.min(1, a * 2.2),
               padding: pad, borderRadius: 16, background: 'linear-gradient(160deg, rgba(26,34,54,0.92), rgba(6,9,16,0.92))', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 18px 40px rgba(0,0,0,0.45)', ...style}}>
    {children}
  </div>
);
export const Eyebrow: React.FC<{text: string; color?: string; size?: number}> = ({text, color = '#62E0FF', size = 22}) => (
  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', color, whiteSpace: 'nowrap'}}>{text}</div>
);
export const Title: React.FC<{text: React.ReactNode; size?: number; color?: string}> = ({text, size = 40, color = INK}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color, whiteSpace: 'nowrap'}}>{text}</div>
);
export const Sub: React.FC<{text: React.ReactNode; size?: number}> = ({text, size = 26}) => (
  <div style={{fontFamily: FONT, fontWeight: 500, fontSize: size, color: MUTE, whiteSpace: 'nowrap'}}>{text}</div>
);
/** small source / credit line (mono, muted) */
export const SrcLine: React.FC<{text: string; size?: number}> = ({text, size = 20}) => (
  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: size, letterSpacing: '0.08em', color: '#8C99AE', whiteSpace: 'nowrap'}}>{text}</div>
);

/** a rolling integer counter value */
export const roll = (t: number, a: number, b: number, to: number, from = 0) => Math.round(lerp(from, to, out3(seg(t, a, b))));
export const fadeIn = (t: number, a: number, d = 14) => q5(seg(t, a, a + d));
export const fadeOut = (t: number, a: number, d = 14) => 1 - q5(seg(t, a, a + d));
export const clamp01 = cl;
