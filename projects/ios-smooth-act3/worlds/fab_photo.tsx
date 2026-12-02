// S09 photo treatment (Ved, 2 Dec 2026): the ASML photo as a FRAMED PRINT on the dark stage, not full frame.
// Rounded box (~53 % of the width), thin light border, soft drop shadow, a slight perspective turn eased in as it arrives,
// the photo unaltered inside with a slow push, 'Source: ASML' small on the frame's bottom edge. Arrows (thin leader + small
// arrowhead) are drawn in the box's own tilted space, so their tips stay on the real parts. All in 1920-px frame space.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONT, INK, MONO, lerp, out3, q5} from './fab_kit';

export type Box = {x: number; y: number; w: number; h: number; side: 'left' | 'right'};
export type PhotoCam = {zoom: number; fx: number; fy: number; p: number};
/** image uv (0..1) -> frame px inside the box, following the push */
export const uvPx = (b: Box, c: PhotoCam, u: number, v: number): [number, number] => {
  const s = 1 + c.zoom * c.p;
  return [b.x + b.w * (c.fx + (u - c.fx) * s), b.y + b.h * (c.fy + (v - c.fy) * s)];
};
/** the 3D-ish transform shared by the box and its arrows: arrival offset + a few degrees of rotateY */
const boxTf = (b: Box, arrive: number) => {
  const k = q5(arrive), dir = b.side === 'left' ? -1 : 1;
  return {transform: `translateX(${dir * 70 * (1 - k)}px) perspective(2600px) rotateY(${-dir * 4 * k}deg)`, transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px`};
};

export const PhotoBox: React.FC<{b: Box; src: string; cam: PhotoCam; arrive: number; credit?: string; children?: React.ReactNode}> = ({b, src, cam, arrive, credit = 'Source: ASML', children}) => {
  const tf = boxTf(b, arrive), s = 1 + cam.zoom * cam.p;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, arrive * 2.2), ...tf}}>
      <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 18, overflow: 'hidden', background: '#000',
                   boxShadow: '0 34px 70px rgba(0,0,0,0.6), 0 8px 18px rgba(0,0,0,0.45)'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: b.w, height: b.h, objectFit: 'cover', transformOrigin: `${cam.fx * 100}% ${cam.fy * 100}%`, transform: `scale(${s})`}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.26)'}} />
        <div style={{position: 'absolute', right: 14, bottom: 12, fontFamily: MONO, fontWeight: 600, fontSize: 17, letterSpacing: '0.1em', color: '#E9EEF6', padding: '3px 10px', borderRadius: 6, background: 'rgba(6,9,15,0.62)'}}>{credit}</div>
      </div>
      {children}
    </div>
  );
};

/** thin leader from (x1,y1) to the tip (x2,y2) with a small arrowhead; draws on with `a` (0..1). Use inside PhotoBox. */
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; a: number}> = ({x1, y1, x2, y2, a}) => {
  if (a <= 0.003) return null;
  const d = out3(Math.min(1, a * 1.4)), ex = lerp(x1, x2, d), ey = lerp(y1, y2, d), ang = Math.atan2(y2 - y1, x2 - x1);
  const hl = 20, hw = 9.5, bx = ex - Math.cos(ang) * hl, by = ey - Math.sin(ang) * hl, nx = -Math.sin(ang), ny = Math.cos(ang);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(1, a * 3), overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke="#03050A" strokeOpacity={0.5} strokeWidth={6.5} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke="rgba(255,255,255,0.88)" strokeWidth={3} strokeLinecap="round" />
      <path d={`M${ex} ${ey}L${bx + nx * hw} ${by + ny * hw}L${bx - nx * hw} ${by - ny * hw}Z`} fill="rgba(255,255,255,0.95)" stroke="#03050A" strokeOpacity={0.55} strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
};

/** small label chip for an arrow (dark glass, tracked eyebrow optional, bold title); x/y = its top-left */
export const Tag: React.FC<{x: number; y: number; a: number; title: string; eyebrow?: string; color?: string; ox?: number}> = ({x, y, a, title, eyebrow, color = '#62E0FF', ox = 0}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(${-ox * 100}%, ${(1 - out3(a)) * 8}px)`, opacity: Math.min(1, a * 2.5), padding: eyebrow ? '9px 16px 11px' : '8px 16px 10px', borderRadius: 12,
               background: 'linear-gradient(160deg, rgba(26,34,54,0.92), rgba(6,9,16,0.92))', border: '1.5px solid rgba(255,255,255,0.18)', boxShadow: '0 10px 24px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
    {eyebrow ? <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 16, letterSpacing: '0.16em', textTransform: 'uppercase', color}}>{eyebrow}</div> : null}
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK, lineHeight: '36px'}}>{title}</div>
  </div>
);
