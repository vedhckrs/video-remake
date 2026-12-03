// Act 3 group "fab" (S08-S11): shared maths, the film's callout plate (copied from Act 2 parts.tsx), backdrop, lens,
// photo stage, the phone feed, the act's fixed die colours. Design frames @30 (fractional at 60). Pure functions of t.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {SiLens} from '../../../src/kit/explainer/silicon';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import type {SceneProps} from '../../../src/kit/types';

export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const sm = (q: number) => { const c = cl(q); return c * c * (3 - 2 * c); };
export const q5 = (q: number) => { const c = cl(q); return c * c * c * (c * (6 * c - 15) + 10); };
export const out3 = (q: number) => 1 - Math.pow(1 - cl(q), 3);
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
/** 0 -> 1 at `a` (over `d`) and back to 0 at `b` */
export const win = (t: number, a: number, b: number, d = 8) => sm((t - a) / d) * (1 - sm((t - b) / d));
export const hash = (s: number) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** a part lights at `at` and settles to `rest` */
export const lit = (t: number, at: number, rest = 0.6, rise = 4, tau = 14) => (t < at ? 0 : sm((t - at) / rise) * (rest + (1 - rest) * Math.exp(-(t - at - rise) / tau)));

/** design frame of a spoken word: spec.cues['w:word'] (n-th occurrence via beats), else the planned frame */
export const wordAt = (spec: SceneProps['spec'], word: string, d: number, n = 0) => {
  if (n === 0 && spec.cues && spec.cues[`w:${word}`] !== undefined) return spec.cues[`w:${word}`];
  const b = (spec.beats ?? []).filter((x) => x.w === word || x.word === word)[n];
  return b ? b.t : d;
};

// ---- the act's die colours (one meaning per hue for the whole act) ------------------------------------------------------
export const CPU = '#62C8FF', GPU = '#35E08A', NPU = '#FFC766', CACHE = '#B79BFF', DISP = '#BFE3EA', MEM = '#8FA3B8';
export const INK = '#F4F7FB', MUTE = '#A9B8D0', RED = '#FF4D5E', CYAN = '#62E0FF';
export const blockColour = (id: string) =>
  id === 'pcore1' || id === 'pcore2' || id === 'ecores' ? CPU : id === 'gpu' ? GPU : id === 'npu' ? NPU : id === 'l2p' || id === 'l2e' || id === 'slc' ? CACHE : id === 'media' ? DISP : id === 'ddr' ? MEM : '#7D8AA3';

export const Frame: React.FC<{W: number; children: React.ReactNode}> = ({W, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${W / 1920})`, transformOrigin: '0 0', overflow: 'hidden'}}>{children}</div>
);

/** the studio: near-black navy, a soft key from the top left, a cool pool behind the subject */
export const Backdrop: React.FC<{gx?: number; gy?: number; a?: number}> = ({gx = 50, gy = 46, a = 1}) => (
  <div style={{position: 'absolute', inset: 0, background: '#03050A'}}>
    <div style={{position: 'absolute', inset: 0, opacity: a, background: `radial-gradient(ellipse 72% 78% at ${gx}% ${gy}%, #1B2D52 0%, #0B1428 46%, #03050A 82%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 110% 90% at 18% -12%, rgba(120,160,255,0.10) 0%, transparent 55%)'}} />
  </div>
);

export const Lens: React.FC<{W: number; H: number; t: number; seed?: number; vignette?: number}> = ({W, H, t, seed = 5, vignette = 0.62}) => (
  <SiLens W={W} H={H} t={t} blur={0} vignette={vignette} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />
);

/** the film's callout: dark glass plate, small tracked eyebrow + bold title, thin border. (x, y) is the attach point;
 *  `ox`/`oy` = where that point sits on the plate (0 = left/top, 1 = right/bottom). Optional short leader to (ax, ay). */
export const Plate: React.FC<{
  x: number; y: number; a: number; title?: React.ReactNode; eyebrow?: string; sub?: string; color?: string; size?: number;
  ox?: number; oy?: number; ax?: number; ay?: number; dim?: number; children?: React.ReactNode; minW?: number; from?: 'up' | 'left' | 'right';
}> = ({x, y, a, title, eyebrow, sub, color = CYAN, size = 46, ox = 0, oy = 0, ax, ay, dim = 0, children, minW, from = 'up'}) => {
  if (a <= 0.003) return null;
  const k = out3(a), lead = ax !== undefined && ay !== undefined;
  const len = lead ? Math.hypot(ax! - x, ay! - y) : 0, dr = sm(a * 1.6);
  const off = (1 - k) * (from === 'up' ? 12 : 40), tr = from === 'up' ? `translateY(${off}px)` : `translateX(${from === 'left' ? -off : off}px)`;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: (0.25 + 0.75 * k) * (1 - 0.55 * dim) * Math.min(1, a * 2.5), pointerEvents: 'none'}}>
      {lead ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <line x1={ax} y1={ay} x2={lerp(ax!, x, dr)} y2={lerp(ay!, y, dr)} stroke="rgba(255,255,255,0.72)" strokeWidth={2.2} strokeLinecap="round" strokeDasharray={len} />
          <circle cx={ax} cy={ay} r={6.5 * Math.min(1, a * 3)} fill={color} stroke="#03050A" strokeWidth={2} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(${-ox * 100}%, ${-oy * 100}%) ${tr}`, minWidth: minW,
                   padding: `${size * 0.32}px ${size * 0.52}px ${size * 0.36}px`, borderRadius: 14, background: 'rgba(10,13,20,0.80)', border: '1.5px solid rgba(255,255,255,0.14)',
                   boxShadow: '0 18px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap', boxSizing: 'border-box'}}>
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

/** a real photo, whole and unaltered, full-bleed with a slow push (the source is 16:9 like the frame) */
export const PhotoPush: React.FC<{src: string; p: number; zoom?: number; fx?: number; fy?: number}> = ({src, p, zoom = 0.06, fx = 0.5, fy = 0.5}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000'}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${fx * 100}% ${fy * 100}%`, transform: `scale(${1 + zoom * p})`}} />
  </div>
);
/** 'Source: ASML' credit line, bottom right above the caption band */
export const Credit: React.FC<{text: string; a?: number}> = ({text, a = 1}) => (
  <div style={{position: 'absolute', right: 84, top: 800, opacity: a, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.1em', color: '#E9EEF6', padding: '6px 14px', borderRadius: 8, background: 'rgba(6,9,15,0.66)', border: '1px solid rgba(255,255,255,0.16)'}}>{text}</div>
);

/** a tick mark in a ring (green), drawn in px */
export const TickMark: React.FC<{s: number; p: number; color?: string}> = ({s, p, color = GPU}) => (
  <svg width={s} height={s} viewBox="0 0 40 40" style={{display: 'block'}}>
    <circle cx={20} cy={20} r={18} fill={color} opacity={0.18 * cl(p * 2)} stroke={color} strokeWidth={2.5} strokeOpacity={cl(p * 2)} />
    <path d="M11 20.5l6 6 12-13" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - cl(p * 1.6 - 0.4))} />
  </svg>
);

// ---- the feed on the phone's screen (402 x 874 pt), copied from the cine3d demo ----------------------------------------
const POSTS = [
  {n: 'Maya Chen', h: '@maya.frames', c: ['#FF7A59', '#FFB86B', '#7A2BFF'], k: 0},
  {n: 'Studio Nord', h: '@studionord', c: ['#27D3A2', '#1F6BFF', '#0A1A4A'], k: 1},
  {n: 'Leo Park', h: '@leopark', c: ['#FF4FA3', '#7A5CFF', '#16123A'], k: 2},
  {n: 'Field Notes', h: '@fieldnotes', c: ['#FFD166', '#EF476F', '#3A0E2A'], k: 3},
  {n: 'Aria Vale', h: '@ariavale', c: ['#4CC9F0', '#4361EE', '#10163A'], k: 4},
  {n: 'Kite and Co', h: '@kiteco', c: ['#B8F35A', '#18A999', '#06302E'], k: 5},
  {n: 'Sol Marin', h: '@solmarin', c: ['#FF9F1C', '#E71D36', '#2B0A14'], k: 6},
];
const CARD = 468;
/** a steady scroll (px), smooth, a pure function of t */
export const Feed: React.FC<{scroll: number}> = ({scroll}) => {
  const sc = ((scroll % (CARD * POSTS.length)) + CARD * POSTS.length) % (CARD * POSTS.length);
  const cards: React.ReactNode[] = [];
  for (let i = -1; i < POSTS.length * 2; i++) {
    const y = 104 + i * CARD - sc;
    if (y < -CARD || y > 900) continue;
    const p = POSTS[((i % POSTS.length) + POSTS.length) % POSTS.length];
    cards.push(
      <div key={i} style={{position: 'absolute', left: 0, top: y, width: 402, height: CARD}}>
        <div style={{position: 'absolute', left: 16, top: 12, width: 38, height: 38, borderRadius: 19, background: `linear-gradient(135deg, ${p.c[0]}, ${p.c[1]})`}} />
        <div style={{position: 'absolute', left: 64, top: 11, fontSize: 15, fontWeight: 700, color: '#F4F5F7'}}>{p.n}</div>
        <div style={{position: 'absolute', left: 64, top: 31, fontSize: 12.5, color: '#8C909A'}}>{p.h} · 2h</div>
        <div style={{position: 'absolute', left: 12, top: 62, width: 378, height: 330, borderRadius: 22, overflow: 'hidden', background: `linear-gradient(${140 + p.k * 23}deg, ${p.c[0]} 0%, ${p.c[1]} 45%, ${p.c[2]} 100%)`}}>
          <div style={{position: 'absolute', left: 40 + p.k * 21, top: 150 - p.k * 9, width: 240, height: 240, borderRadius: p.k % 2 ? 120 : 44, background: 'linear-gradient(200deg, rgba(255,255,255,0.55), rgba(255,255,255,0.05))', transform: `rotate(${p.k * 17}deg)`}} />
          <div style={{position: 'absolute', left: -40, top: -60 + p.k * 14, width: 220, height: 220, borderRadius: 110, background: 'rgba(0,0,0,0.22)'}} />
          <div style={{position: 'absolute', right: 26, top: 30, width: 92, height: 92, borderRadius: 46, background: 'rgba(255,255,255,0.82)'}} />
        </div>
        <div style={{position: 'absolute', left: 18, top: 404, display: 'flex', gap: 14, alignItems: 'center', color: '#C9CCD3', fontSize: 13.5, fontWeight: 600}}>
          <div style={{width: 16, height: 16, borderRadius: 8, background: '#FF5C7A'}} /><span>{(12.4 + p.k * 3.1).toFixed(1)}k</span>
          <div style={{width: 16, height: 16, borderRadius: 5, background: 'rgba(255,255,255,0.4)', marginLeft: 12}} /><span>{240 + p.k * 57}</span>
        </div>
      </div>,
    );
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 402, height: 874, background: '#0A0B0F', fontFamily: 'Poppins, Inter, sans-serif', overflow: 'hidden'}}>
      {cards}
      <div style={{position: 'absolute', left: 0, top: 0, width: 402, height: 108, background: 'linear-gradient(to bottom, rgba(10,11,15,1) 62%, rgba(10,11,15,0))'}} />
      <div style={{position: 'absolute', left: 30, top: 19, fontSize: 16, fontWeight: 700, color: '#fff'}}>9:41</div>
      <div style={{position: 'absolute', right: 28, top: 22, width: 26, height: 12, borderRadius: 4, border: '1.5px solid rgba(255,255,255,0.7)'}}><div style={{position: 'absolute', left: 1.5, top: 1.5, bottom: 1.5, width: 17, borderRadius: 2, background: '#fff'}} /></div>
      <div style={{position: 'absolute', left: 0, top: 62, width: 402, textAlign: 'center', fontSize: 16.5, fontWeight: 700, color: '#fff'}}>
        <span style={{opacity: 0.45, marginRight: 26}}>Following</span><span style={{borderBottom: '2.5px solid #fff', paddingBottom: 5}}>For you</span>
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 402, height: 84, background: 'rgba(10,11,15,0.94)', borderTop: '1px solid rgba(255,255,255,0.08)'}}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 38 + i * 76, top: 16, width: 26, height: 26, borderRadius: i === 2 ? 9 : 13, background: i === 0 ? '#fff' : 'rgba(255,255,255,0.32)'}} />)}
        <div style={{position: 'absolute', left: 134, bottom: 9, width: 134, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.85)'}} />
      </div>
    </div>
  );
};
/** scroll position: a steady flick rhythm (a frame advance every 44 design frames, eased) */
export const feedScroll = (t: number, per = 44, step = 392) => {
  const tt = Math.max(0, t), n = Math.floor(tt / per), f = (tt - n * per) / per;
  return n * step + step * (1 - Math.pow(1 - Math.min(1, f / 0.62), 3.2));
};

export {FONT, MONO};
