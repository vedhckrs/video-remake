// group "nano" (S05-S07) shared helpers: easing, the studio backdrop, the film's callout plate (copied from Act 2
// parts.tsx so the language matches), the 'illustration' tag, and the gate-section drawing used in S05 and S06.
// Pure functions of t.
import React from 'react';
import {SiLens} from '../../../src/kit/explainer/silicon';
import {FONT, MONO} from '../../../src/kit/explainer/stage';

export {FONT, MONO};
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const sm = (q: number) => { const c = cl(q); return c * c * (3 - 2 * c); };
export const q5 = (q: number) => { const c = cl(q); return c * c * c * (c * (6 * c - 15) + 10); };
export const io = (q: number) => { const c = cl(q); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const out3 = (q: number) => 1 - Math.pow(1 - cl(q), 3);
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
/** 0 -> 1 at `a` (over `d` frames) and back to 0 at `b` */
export const win = (t: number, a: number, b: number, d = 8) => sm((t - a) / d) * (1 - sm((t - b) / d));

export const GOLD = '#F2C25B', GREEN = '#35E08A', CYAN = '#62E0FF', INK = '#F4F7FB', MUTE = '#A9B8D0';
// act 3 die colours (fixed meaning) - only CPU blue etc. are used by other groups; here: silicon / gate / oxide
export const SI_SHEET = '#8296B4', SI_BULK = '#34404F', OXIDE = '#1A2433', GATE = '#D9B062', GATE_HI = '#F2CF83', HIK = '#9BE8F5';

export const Frame: React.FC<{W: number; children: React.ReactNode}> = ({W, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${W / 1920})`, transformOrigin: '0 0', overflow: 'hidden'}}>{children}</div>
);

/** the studio: near-black navy, a soft key from the top left, a cool pool behind the subject (no dust, no blobs) */
export const Backdrop: React.FC<{gx?: number; gy?: number; tint?: string; a?: number}> = ({gx = 50, gy = 46, tint = '40,80,160', a = 0.32}) => (
  <div style={{position: 'absolute', inset: 0, background: '#03050A'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 72% 66% at ${gx}% ${gy}%, rgba(${tint},${a}) 0%, rgba(${tint},0) 72%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 110% 90% at 18% -12%, rgba(120,160,255,0.13) 0%, transparent 55%)'}} />
  </div>
);

export const Lens: React.FC<{W: number; H: number; t: number; seed?: number}> = ({W, H, t, seed = 5}) => (
  <SiLens W={W} H={H} t={t} blur={0} vignette={0.6} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />
);

/** the film's callout: dark glass plate, small tracked eyebrow + bold title, thin border. (x, y) is the attach point;
 *  `ox`/`oy` = where that point sits on the plate (0 = left/top, 1 = right/bottom). Optional short leader to (ax, ay). */
export const Plate: React.FC<{
  x: number; y: number; a: number; title: string; eyebrow?: string; sub?: string; color?: string; size?: number;
  ox?: number; oy?: number; ax?: number; ay?: number; dim?: number; children?: React.ReactNode; minW?: number; lead?: number;
}> = ({x, y, a, title, eyebrow, sub, color = CYAN, size = 46, ox = 0.5, oy = 1, ax, ay, dim = 0, children, minW, lead: leadA}) => {
  if (a <= 0.003) return null;
  const k = out3(a), lead = ax !== undefined && ay !== undefined;
  const len = lead ? Math.hypot(ax! - x, ay! - y) : 0, dr = sm(a * 1.6) * (leadA ?? 1);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: (0.25 + 0.75 * k) * (1 - 0.55 * dim) * Math.min(1, a * 2.5), pointerEvents: 'none'}}>
      {lead ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(1, (leadA ?? 1) * 3)}}>
          <line x1={ax} y1={ay} x2={lerp(ax!, x, dr)} y2={lerp(ay!, y, dr)} stroke="rgba(255,255,255,0.72)" strokeWidth={2.2} strokeLinecap="round" strokeDasharray={len} />
          <circle cx={ax} cy={ay} r={6.5 * Math.min(1, a * 3)} fill={color} stroke="#03050A" strokeWidth={2} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(${-ox * 100}%, ${-oy * 100}%) translateY(${(1 - k) * 12}px)`, minWidth: minW,
                   padding: `${size * 0.32}px ${size * 0.52}px ${size * 0.36}px`, borderRadius: 14, background: 'rgba(10,13,20,0.80)', border: '1.5px solid rgba(255,255,255,0.14)',
                   boxShadow: '0 18px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
        {eyebrow ? <div style={{fontFamily: MONO, fontWeight: 600, fontSize: Math.max(22, size * 0.5), letterSpacing: '0.16em', textTransform: 'uppercase', color, marginBottom: size * 0.08}}>{eyebrow}</div> : null}
        {title ? <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: INK}}>{title}</div> : null}
        {sub ? <div style={{fontFamily: FONT, fontWeight: 500, fontSize: Math.max(26, size * 0.58), color: MUTE, marginTop: size * 0.1}}>{sub}</div> : null}
        {children}
      </div>
    </div>
  );
};

/** small "illustration" tag, bottom-left above the caption band */
export const IllTag: React.FC<{a?: number; text?: string; right?: boolean; top?: number}> = ({a = 1, text = 'illustration', right = false, top = 790}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', ...(right ? {right: 84} : {left: 84}), top, opacity: 0.85 * a, whiteSpace: 'nowrap', fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8C99AE',
               padding: '6px 14px', border: '1px solid rgba(160,180,210,0.28)', borderRadius: 8, background: 'rgba(6,9,15,0.6)'}}>{text}</div>
);

/** a small check mark (the act's 'on time' tick) */
export const Tick: React.FC<{size: number; p: number; color?: string}> = ({size, p, color = GREEN}) => {
  const L = 34;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', opacity: Math.min(1, p * 3)}}>
      <circle cx={12} cy={12} r={11} fill={`${color}26`} stroke={color} strokeWidth={1.6} />
      <path d="M6.6 12.4 L10.4 16 L17.6 8.6" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - out3(p))} />
    </svg>
  );
};

// ---- the gate cross-section (2D, extruded a little so it reads as a solid) -------------------------------------
export type Rect = {x: number; y: number; w: number; h: number};
/** an axis-aligned block with an oblique depth (ex, ey): top and right faces drawn shaded behind the front */
export const Prism: React.FC<{r: Rect; fill: string; top?: string; side?: string; ex: number; ey: number; rx?: number; opacity?: number; stroke?: string}> = ({r, fill, top, side, ex, ey, rx = 0, opacity = 1, stroke}) => {
  if (r.w <= 0.2 || r.h <= 0.2 || opacity <= 0.003) return null;
  const {x, y, w, h} = r;
  return (
    <g opacity={opacity}>
      {top ? <polygon points={`${x},${y} ${x + w},${y} ${x + w + ex},${y + ey} ${x + ex},${y + ey}`} fill={top} /> : null}
      {side ? <polygon points={`${x + w},${y} ${x + w + ex},${y + ey} ${x + w + ex},${y + h + ey} ${x + w},${y + h}`} fill={side} /> : null}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth={stroke ? 1.5 : 0} />
    </g>
  );
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.round(Math.max(0, Math.min(255, k >= 0 ? c + (255 - c) * k : c * (1 + k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};
export const tone = shade;

/** One sheet's gate sides: p = [top, right, bottom, left] fill progress 0..1, drawn round a sheet rect.
 *  Each side grows from its start corner (clockwise) as a solid gold bar - a fill, never a line. */
export const WrapSides: React.FC<{r: Rect; g: number; p: [number, number, number, number]; color?: string}> = ({r, g, p, color = GATE}) => {
  const {x, y, w, h} = r;
  const [pt, pr, pb, pl] = p.map(q5);
  return (
    <g>
      {pt > 0 ? <rect x={x - g} y={y - g} width={(w + 2 * g) * pt} height={g} fill={color} /> : null}
      {pr > 0 ? <rect x={x + w} y={y - g} width={g} height={(h + 2 * g) * pr} fill={color} /> : null}
      {pb > 0 ? <rect x={x + w + g - (w + 2 * g) * pb} y={y + h} width={(w + 2 * g) * pb} height={g} fill={color} /> : null}
      {pl > 0 ? <rect x={x - g} y={y + h + g - (h + 2 * g) * pl} width={g} height={(h + 2 * g) * pl} fill={color} /> : null}
    </g>
  );
};
