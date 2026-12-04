// S15 - "Digital Foundry found GTA 6 runs at 30 frames, even on the PS5 Pro. The Pro looks sharper...
//        but a 60 FPS mode? Not there."
// Top: two console cards (PS5, PS5 Pro). Bottom: one game frame (a generic neon street, NOT a game screenshot)
// that first runs, then gets a before/after slider, then a locked "60 FPS mode" toggle.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {Img, staticFile} from 'remotion';
import {sp} from '../../../src/kit/explainer/tokens';
import {
  COL, FONT, MONO, clamp01, lerp, smooth, eio, rnd, bump, cueF, arrive, Bg, Glass, Ps5, mix, shade,
} from './verdict_kit';

const SVG: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const FW = 960, FH = 600, HZ = 250;   // street frame, horizon
// real image (public/ps5-gta6/img/gta6_logo_crop.jpg, 690 x 540): shown unaltered at 164 px wide, credit beside it
const LOGO_SRC = 'ps5-gta6/img/gta6_logo_crop.jpg', LOGO = {w: 164, h: 164 * (540 / 690), y: 906};

// ---- the generic neon street (local 960 x 556). `sharp` adds crisp detail and ray-traced style shadows --------
const SKY: [number, number, number][] = [[0, 44, 70], [50, 60, 120], [116, 40, 62], [160, 52, 150], [216, 48, 92], [268, 38, 60], [310, 44, 128], [358, 30, 80],
  [560, 36, 96], [600, 50, 142], [654, 40, 70], [698, 56, 118], [758, 44, 84], [806, 50, 150], [860, 46, 66], [910, 60, 110]];
const SIGNS: {side: -1 | 1; d: number; y: number; h: number; c: string}[] = [
  {side: -1, d: 0.12, y: 0.25, h: 0.2, c: COL.pink}, {side: -1, d: 0.42, y: 0.42, h: 0.2, c: COL.teal}, {side: -1, d: 0.72, y: 0.3, h: 0.26, c: COL.orange},
  {side: 1, d: 0.16, y: 0.36, h: 0.2, c: COL.teal}, {side: 1, d: 0.46, y: 0.24, h: 0.24, c: COL.pink}, {side: 1, d: 0.76, y: 0.44, h: 0.18, c: COL.orange},
];
const Street: React.FC<{id: string; t: number; sharp: boolean; on: number}> = ({id, t, sharp, on}) => {
  // wall point: side -1 = left wall (x from -10 at d=0 to 262 at d=1), top and bottom edges converge to the horizon
  const wall = (side: number, d: number, v: number): [number, number] => {
    const x = side < 0 ? lerp(-10, 262, d) : lerp(970, 698, d);
    const top = lerp(20, 168, d), bot = lerp(372, 252, d);
    return [x, lerp(top, bot, v)];
  };
  const quad = (side: number, d0: number, d1: number, v0: number, v1: number) => {
    const a = wall(side, d0, v0), b = wall(side, d1, v0), c = wall(side, d1, v1), e = wall(side, d0, v1);
    return `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${e[0]} ${e[1]} Z`;
  };
  const lampAt = (side: number, d: number) => { const y = lerp(540, 262, d), x = 480 + side * lerp(470, 96, d); return {x, y, s: lerp(1, 0.2, d)}; };
  const LAMPS: [number, number][] = [[-1, 0.3], [1, 0.3], [-1, 0.62], [1, 0.62], [-1, 0.82], [1, 0.82]];
  const car = (cx: number, cy: number, s: number, body: string, key: string) => (
    <g key={key} transform={`translate(${cx} ${cy}) scale(${s})`}>
      {sharp ? <path d="M-96 34 L96 34 L150 58 L-30 62 Z" fill="#05040C" opacity={0.7} /> : <ellipse cx={0} cy={38} rx={96} ry={10} fill="#05040C" opacity={0.35} />}
      <rect x={-78} y={18} width={30} height={22} rx={6} fill="#05050A" /><rect x={48} y={18} width={30} height={22} rx={6} fill="#05050A" />
      <path d="M-86 -6 C-86 -22 -78 -30 -62 -32 L62 -32 C78 -30 86 -22 86 -6 L86 22 C86 28 82 32 76 32 L-76 32 C-82 32 -86 28 -86 22 Z" fill={body} />
      <path d="M-58 -32 L-44 -62 C-42 -66 -38 -68 -34 -68 L34 -68 C38 -68 42 -66 44 -62 L58 -32 Z" fill={shade(body, 0.7)} />
      <path d="M-48 -34 L-37 -58 L37 -58 L48 -34 Z" fill="#0A1626" />
      <path d="M-40 -38 L-33 -55 L2 -55 L-8 -38 Z" fill="#FF9CC9" opacity={sharp ? 0.32 : 0.16} />
      <rect x={-80} y={-16} width={40} height={12} rx={4} fill={COL.pink} /><rect x={40} y={-16} width={40} height={12} rx={4} fill={COL.pink} />
      <rect x={-80} y={-16} width={40} height={4} rx={2} fill="#FFD0E6" opacity={0.8} /><rect x={40} y={-16} width={40} height={4} rx={2} fill="#FFD0E6" opacity={0.8} />
      <rect x={-22} y={2} width={44} height={16} rx={3} fill="#D9DEE6" opacity={0.85} />
      <rect x={-86} y={-8} width={172} height={3} fill="#FFFFFF" opacity={sharp ? 0.28 : 0.1} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120830" /><stop offset="0.5" stopColor="#4A1668" /><stop offset="0.86" stopColor={COL.pink} /><stop offset="1" stopColor={COL.orange} /></linearGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9A0" /><stop offset="1" stopColor="#FF5FA0" /></linearGradient>
        <linearGradient id={`${id}-road`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1B45" /><stop offset="1" stopColor="#0D0B1C" /></linearGradient>
        <linearGradient id={`${id}-wl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1A0D33" /><stop offset="1" stopColor="#2D1650" /></linearGradient>
        <linearGradient id={`${id}-wr`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#1A0D33" /><stop offset="1" stopColor="#2D1650" /></linearGradient>
        {[COL.pink, COL.teal, COL.orange].map((c, i) => <linearGradient key={i} id={`${id}-rf${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0} /><stop offset="0.18" stopColor={c} stopOpacity={0.7} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>)}
        <clipPath id={`${id}-above`}><rect x={-20} y={-20} width={1000} height={HZ + 20} /></clipPath>
      </defs>
      <rect x={-20} y={-20} width={1000} height={HZ + 22} fill={`url(#${id}-sky)`} />
      <g clipPath={`url(#${id}-above)`}>
        <circle cx={480} cy={HZ - 6} r={96} fill={`url(#${id}-sun)`} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={380} y={HZ - 58 + i * 16} width={200} height={3 + i * 1.6} fill="#8A2A7C" opacity={0.85} />)}
      </g>
      {/* far skyline */}
      {SKY.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={HZ - h} width={w} height={h + 2} fill="#170A30" />
          {Array.from({length: sharp ? 6 : 3}).map((_, j) => (
            rnd(i * 5.3 + j * 2.7) > 0.3 ? <rect key={j} x={x + 6 + (j % 2) * (w * 0.45)} y={HZ - h + 10 + Math.floor(j / 2) * (sharp ? 16 : 26) + (j % 2) * 5} width={6} height={sharp ? 6 : 8} fill={j % 3 ? COL.teal : '#FFD98A'} opacity={on * (0.5 + 0.4 * Math.sin(t * 0.11 + i * 1.3 + j))} /> : null
          ))}
          {sharp && i % 3 === 0 ? <rect x={x + w / 2 - 1.5} y={HZ - h - 16} width={3} height={16} fill="#170A30" /> : null}
        </g>
      ))}
      {/* ground, sidewalks, road */}
      <rect x={-20} y={HZ} width={1000} height={FH - HZ + 20} fill="#120C24" />
      <path d={`M384 ${HZ} L576 ${HZ} L1040 ${FH + 10} L-80 ${FH + 10} Z`} fill={`url(#${id}-road)`} />
      <path d={`M384 ${HZ} L370 ${HZ} L-200 ${FH + 10} L-80 ${FH + 10} Z`} fill="#3A2A5C" opacity={0.75} />
      <path d={`M576 ${HZ} L590 ${HZ} L1160 ${FH + 10} L1040 ${FH + 10} Z`} fill="#3A2A5C" opacity={0.75} />
      {/* walls with windows and neon signs (signs switch on in turn) */}
      <path d={quad(-1, 0, 1, 0, 1)} fill={`url(#${id}-wl)`} /><path d={quad(1, 0, 1, 0, 1)} fill={`url(#${id}-wr)`} />
      {[-1, 1].map((side) => Array.from({length: sharp ? 10 : 5}).map((_, i) => {
        const n = sharp ? 10 : 5, d0 = (i + 0.2) / n, d1 = (i + 0.72) / n;
        return <g key={`${side}-${i}`}><path d={quad(side, d0, d1, 0.06, 0.16)} fill="#FFD98A" opacity={rnd(i * 3.3 + side) > 0.45 ? 0.5 * on : 0.08} /><path d={quad(side, d0, d1, 0.74, 0.86)} fill="#0C0618" opacity={0.6} /></g>;
      }))}
      {SIGNS.map((s, i) => {
        const lit = smooth((on * 8 - i) / 1.2) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 2.2));
        return (
          <g key={i}>
            <path d={quad(s.side, s.d, s.d + 0.17, s.y, s.y + s.h)} fill={mix('#1A0D33', s.c, lit)} />
            <path d={quad(s.side, s.d + 0.02, s.d + 0.15, s.y + s.h * 0.2, s.y + s.h * 0.42)} fill="#FFFFFF" opacity={0.75 * lit} />
            {sharp ? <path d={quad(s.side, s.d + 0.02, s.d + 0.11, s.y + s.h * 0.58, s.y + s.h * 0.76)} fill="#12081F" opacity={0.6} /> : null}
          </g>
        );
      })}
      {/* wet-road reflections of the signs and the sun */}
      {SIGNS.map((s, i) => {
        const x = 480 + s.side * lerp(372, 112, s.d), y = lerp(486, 262, s.d), w = lerp(44, 12, s.d), h = lerp(120, 30, s.d), lit = smooth((on * 8 - i) / 1.2);
        return (
          <rect key={i} x={x - w / 2} y={y} width={w} height={h} fill={`url(#${id}-rf${s.c === COL.pink ? 0 : s.c === COL.teal ? 1 : 2})`} opacity={(sharp ? 0.6 : 0.42) * lit * (0.85 + 0.15 * Math.sin(t * 0.3 + i))} />
        );
      })}
      <path d={`M452 ${HZ} L508 ${HZ} L560 ${HZ + 150} L400 ${HZ + 150} Z`} fill={COL.orange} opacity={sharp ? 0.2 : 0.13} />
      {/* lane blocks moving toward the viewer */}
      {Array.from({length: 7}).map((_, i) => {
        const d = ((i + t * 0.11) % 7) / 7, y = HZ + 4 + (FH - HZ) * d * d, w = 5 + 22 * d * d, h = 6 + 70 * d * d;
        return <rect key={i} x={480 - w / 2} y={y} width={w} height={h} rx={2} fill="#FFE2A8" opacity={0.25 + 0.6 * d} />;
      })}
      {/* palms (silhouettes) */}
      {([[-1, 0.5], [1, 0.56], [-1, 0.86], [1, 0.9]] as [number, number][]).map(([side, d], i) => {
        const x = 480 + side * lerp(470, 96, d) + side * lerp(30, 8, d), y = lerp(540, 262, d), s = lerp(1.25, 0.34, d), sw = Math.sin(t * 0.05 + i) * 4;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            {sharp ? <path d={`M0 0 L${side * -150} 34 L${side * -150} 44 L0 8 Z`} fill="#05040C" opacity={0.5} /> : null}
            <path d={`M-5 0 C-9 -80 2 -150 ${8 + sw} -212 L${16 + sw} -212 C12 -150 4 -80 7 0 Z`} fill="#0B0618" />
            {[-78, -50, -22, 6, 32, 58, 80].map((a, j) => {
              const r = (a * Math.PI) / 180, bx = 12 + sw, tx = bx + Math.sin(r) * 112, ty = -200 + Math.abs(a) * 0.62, qx = bx + Math.sin(r) * 62, qy = -262 - Math.cos(r) * 22;
              return <path key={j} d={`M${bx} -216 Q${qx} ${qy} ${tx} ${ty} Q${qx} ${qy + 30} ${bx} -204 Z`} fill="#0B0618" />;
            })}
            <circle cx={12 + sw} cy={-210} r={9} fill="#0B0618" />
          </g>
        );
      })}
      {/* street lights: lamp heads, light pools; sharp = pole shadows cast on the road */}
      {LAMPS.map(([side, d], i) => {
        const L = lampAt(side, d);
        return (
          <g key={i} transform={`translate(${L.x} ${L.y}) scale(${L.s})`}>
            <ellipse cx={-side * 90} cy={6} rx={150} ry={30} fill={COL.orange} opacity={(sharp ? 0.26 : 0.18) * on} />
            {sharp ? <path d={`M0 0 L${-side * 230} 40 L${-side * 230} 49 L0 7 Z`} fill="#05040C" opacity={0.62} /> : null}
            <rect x={-4} y={-250} width={8} height={252} fill="#0B0618" />
            <rect x={side > 0 ? -86 : 0} y={-254} width={86} height={7} rx={3} fill="#0B0618" />
            <rect x={side > 0 ? -92 : 56} y={-250} width={36} height={12} rx={4} fill={mix('#3A2A20', '#FFD98A', on)} />
          </g>
        );
      })}
      {/* cars */}
      {car(404 + Math.sin(t * 0.05) * 5, 318 - ((t * 0.12) % 14) * 0.5, 0.36, '#3A2466', 'b')}
      {car(612 + Math.sin(t * 0.04 + 1) * 8, 452 + Math.sin(t * 0.21) * 1.5, 1, '#145066', 'a')}
      {!sharp ? <rect x={-20} y={-20} width={1000} height={FH + 40} fill="#3A2450" opacity={0.14} /> : null}
    </g>
  );
};

// ---- padlock (steel; the shackle drops shut with `closed` 0..1) --------------------------------------------
const Lock: React.FC<{id: string; x: number; y: number; closed: number; k: number}> = ({id, x, y, closed, k}) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 1.6)}>
    <defs><linearGradient id={`${id}-lk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8DEE6" /><stop offset="1" stopColor="#7C8796" /></linearGradient></defs>
    <g transform={`translate(0 ${-16 * (1 - closed)}) rotate(${-24 * (1 - closed)} 17 -20)`}>
      <path d="M-17 -18 L-17 -34 A17 17 0 0 1 17 -34 L17 -18" fill="none" stroke="#AEB8C5" strokeWidth={9} strokeLinecap="round" />
    </g>
    <rect x={-29} y={-20} width={58} height={46} rx={9} fill={`url(#${id}-lk)`} stroke="#4A5362" strokeWidth={1.5} />
    <rect x={-29} y={-20} width={58} height={6} rx={3} fill="#FFFFFF" opacity={0.45} />
    <circle cx={0} cy={0} r={6.5} fill="#1A202B" /><rect x={-2.6} y={2} width={5.2} height={12} rx={2} fill="#1A202B" />
  </g>
);

// =========================================================================================================
export const S15: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const p = 's15', b = spec.beats, u = W / 1080;
  const tFoundry = cueF(b, ['foundry'], 9);
  const tFound = cueF(b, ['found', 'ke'], 18);
  const tGta = cueF(b, ['gta'], 26);
  const t6 = cueF(b, ['6'], tGta + 12);
  const t30 = cueF(b, ['30', 'thirty'], 56);
  const tRuns = cueF(b, ['runs', 'chalta'], t30 - 8);
  const tFrames = cueF(b, ['frames'], t30 + 10);
  const tPs5 = cueF(b, ['ps5'], 88);
  const tPro1 = cueF(b, ['pro'], tPs5 + 16, 0);
  const tPro2 = cueF(b, ['pro'], tPro1 + 14, 1);
  const tSharp = cueF(b, ['sharper', 'sharp'], tPro2 + 12);
  const tLooks = Math.min(cueF(b, ['looks', 'zyada'], tPro2 + 6), tSharp - 4);
  const t60 = cueF(b, ['60', 'sixty'], Math.round(dur * 0.75));
  const tFps = cueF(b, ['fps'], t60 + 8);
  const tMode = cueF(b, ['mode'], tFps + 9);
  const tNot = cueF(b, ['not', 'nahi'], tMode + 15);

  const FX = 60, FY = 990;
  const kL = sp(t, -7, 'settle'), kR = sp(t, -4, 'settle'), kF = sp(t, -9, 'settle');
  const hiL = smooth((t - tPs5) / 6) * (1 - smooth((t - tPro1) / 6));
  const hiR = smooth((t - tPro1) / 6) * (1 - 0.6 * smooth((t - t60) / 8));
  const lift = sp(t, tPro2, 'settle') * (1 - eio(t, t60 - 3, 14));
  const z = 1 + 0.016 * (t / dur);

  // slider
  const sl = sp(t, tLooks, 'settle');
  const pos = 0.62 * eio(t, tSharp - 1, 24) + 0.03 * Math.sin((t - tSharp - 24) * 0.08) * smooth((t - tSharp - 24) / 10) + 0.012 * sl;
  const hxp = FW * pos;
  const c1 = sp(t, tSharp + 9, 'settle'), c2 = sp(t, tSharp + 19, 'settle');
  // 60 FPS toggle
  const tg = sp(t, t60, 'settle'), sw = sp(t, tFps, 'settle'), closed = sp(t, tNot, 'settle');
  const mq = clamp01((t - tMode) / 15), nudge = Math.sin(mq * Math.PI) * (1 - 0.25 * mq) * 0.46;
  const on = smooth((t + 6) / 14);
  const frameRun = bump(t, tRuns, 3, 12);

  const card = (x0: number, pro: boolean, k: number, hi: number, dim: number, up: number) => {
    const y0 = 384, w = 476, h = 500, cx = x0 + w / 2, cy = y0 + h / 2, rx = x0 + 242;
    const stripRun = clamp01((t - tFound - (pro ? 3 : 0)) / 10);
    const k30 = sp(t, t30 + (pro ? 4 : 0), 'settle'), kp = sp(t, tFrames + (pro ? 4 : 0), 'settle');
    const cyc = t - t6 - 2, n = cyc < 0 ? 0 : (cyc % 30) + 1;
    return (
      <g transform={`${arrive(k, cx, cy, 40)} translate(${x0 + w} ${y0 + h}) scale(${1 + 0.045 * up}) translate(${-x0 - w} ${-y0 - h})`} opacity={Math.min(1, k * 1.6)}>
        <rect x={x0 + 6} y={y0 + 14 + 16 * up} width={w} height={h} rx={24} fill="#000" opacity={0.4 + 0.2 * up} />
        <rect x={x0} y={y0} width={w} height={h} rx={24} fill={`url(#${p}-card)`} stroke={mix('#39445A', COL.ps, Math.max(hi, up))} strokeWidth={1.5 + 2 * Math.max(hi, up)} />
        <rect x={x0 + 20} y={y0 + 1.5} width={w - 40} height={2} fill="#FFFFFF" opacity={0.2} />
        <ellipse cx={x0 + 124} cy={y0 + 452} rx={110} ry={20} fill={`url(#${p}-cfl)`} opacity={0.5 + 0.5 * stripRun} />
        <Ps5 id={`${p}-c${pro ? 'p' : 'b'}`} x={x0 + 18} y={y0 + 34} h={424} pro={pro} run={stripRun} glow={0.3 + 0.7 * Math.max(hi, up)} />
        <text x={rx} y={y0 + 70} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill={pro ? '#9CC4FF' : '#9FB4CC'}>{pro ? 'PRO MODEL' : 'BASE MODEL'}</text>
        <text x={rx - 2} y={y0 + 134} fontFamily={FONT} fontWeight={800} fontSize={pro ? 52 : 60} letterSpacing={-1.5} fill="#FFFFFF">{pro ? 'PS5 Pro' : 'PS5'}</text>
        {/* 30 FPS target · ~1440p */}
        {k30 > 0.001 ? (
          <g transform={arrive(k30, rx + 107, y0 + 250, 20)} opacity={Math.min(1, k30 * 1.7)}>
            <rect x={rx} y={y0 + 152} width={214} height={206} rx={14} fill="rgba(6,9,15,0.85)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.5} />
            <text x={rx + 12} y={y0 + 228} fontFamily={FONT} fontWeight={800} letterSpacing={-2} fill="#FFFFFF"><tspan fontSize={80}>30</tspan><tspan fontSize={40} dx={7} letterSpacing={-0.5}>FPS</tspan></text>
            <text x={rx + 16} y={y0 + 270} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill={COL.orange}>TARGET</text>
            <rect x={rx + 16} y={y0 + 286} width={182} height={2} fill="#FFFFFF" opacity={0.14} />
            <g opacity={Math.min(1, kp * 1.6)} transform={`translate(${(1 - kp) * -14} 0)`}>
              <text x={rx + 14} y={y0 + 340} fontFamily={FONT} fontWeight={700} fontSize={46} letterSpacing={-1} fill="#E6ECF5">~1440p</text>
            </g>
          </g>
        ) : null}
        {/* 30 frame tiles: one lights per frame, the strip refills every second */}
        {Array.from({length: 30}).map((_, i) => {
          const c = i % 10, r = Math.floor(i / 10), lit = clamp01(n - i);
          return <rect key={i} x={rx + c * 21.6} y={y0 + 378 + r * 23} width={17} height={17} rx={3.5} fill={mix('#18202F', mix(COL.pink, COL.orange, i / 29), lit)} opacity={1 - Math.min(1, tg * 1.5)} />;
        })}
        <text x={rx} y={y0 + 478} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={0} fill="#8FA3B8" opacity={smooth((t - t6) / 8) * (1 - Math.min(1, tg * 1.5))}>per second</text>
        {dim > 0.001 ? <rect x={x0 - 2} y={y0 - 2} width={w + 4} height={h + 4} rx={25} fill="#04060B" opacity={0.55 * dim} /> : null}
      </g>
    );
  };
  const dimL = lift * 0.9;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
    <svg width={W} height={H} viewBox="0 0 1080 1920" style={SVG}>
      <defs>
        <linearGradient id={`${p}-card`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#1A2335" /><stop offset="0.55" stopColor="#0E1421" /><stop offset="1" stopColor="#090D16" /></linearGradient>
        <radialGradient id={`${p}-cfl`}><stop offset="0" stopColor={COL.ps} stopOpacity={0.36} /><stop offset="1" stopColor={COL.ps} stopOpacity={0} /></radialGradient>
        <clipPath id={`${p}-fr`}><rect x={0} y={0} width={FW} height={FH} rx={20} /></clipPath>
        <clipPath id={`${p}-pro`}><rect x={0} y={0} width={Math.max(0, hxp)} height={FH} /></clipPath>
        <clipPath id={`${p}-base`}><rect x={Math.max(0, hxp)} y={0} width={FW - Math.max(0, hxp)} height={FH} /></clipPath>
        <filter id={`${p}-soft`} filterUnits="userSpaceOnUse" x={-20} y={-20} width={FW + 40} height={FH + 40}><feGaussianBlur stdDeviation={2.3} /></filter>
      </defs>
      <g transform={`translate(${540 - 540 * z} ${1000 - 1000 * z}) scale(${z})`}>
        <Bg p={p} t={t} accent={COL.ps} floorY={1622} washY={760} wash={0.1} ceilY={300} />

        {/* the two console cards */}
        {card(54, false, kL, hiL, dimL, 0)}
        {card(550, true, kR, hiR, 0, lift)}

        {/* header row: the game + the source */}
        {/* credit pill for the real GTA VI logo image (the image itself is the HTML layer after this svg) */}
        {t >= tGta ? (() => { const k = sp(t, tGta + 2, 'settle'); return (
          <g transform={arrive(k, 408, 940, 18)} opacity={Math.min(1, k * 1.7)}>
            <Glass x={238} y={906} w={340} h={68} />
            <text x={408} y={949} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={24} fill="#FFFFFF" opacity={0.7}>Image: Rockstar Games</text>
          </g>
        ); })() : null}
        {t >= tFoundry ? (() => { const k = sp(t, tFoundry, 'settle'); return (
          <g transform={arrive(k, 829, 940, 18)} opacity={Math.min(1, k * 1.7)}>
            <Glass x={632} y={906} w={394} h={68} />
            <rect x={650} y={932} width={14} height={14} rx={3} fill={COL.ps} />
            <text x={676} y={949} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={0} fill="#D5DEEA">Source: Digital Foundry</text>
          </g>
        ); })() : null}
        {/* Pro card -> frame: blocks lighting in turn */}
        {[0, 1, 2].map((i) => <rect key={i} x={594} y={910 + i * 22} width={22} height={16} rx={4} fill={mix('#141B29', COL.ps, smooth((t - tLooks + 4 - i * 1.6) / 3) * (0.6 + 0.4 * Math.sin(t * 0.45 - i)))} stroke="#252D3B" strokeWidth={1} opacity={kF} />)}

        {/* ---- the game frame ---- */}
        <g transform={`translate(${FX} ${FY + (1 - kF) * 40})`} opacity={Math.min(1, kF * 1.5)}>
          <rect x={-8} y={-2} width={FW + 16} height={FH + 22} rx={26} fill="#000" opacity={0.5} />
          <rect x={-8} y={-8} width={FW + 16} height={FH + 16} rx={26} fill="#0A0D14" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
          <g clipPath={`url(#${p}-fr)`}>
            <g clipPath={`url(#${p}-base)`}><g filter={`url(#${p}-soft)`}><Street id={`${p}-sb`} t={t} sharp={false} on={on} /></g></g>
            {hxp > 1 ? <g clipPath={`url(#${p}-pro)`}><Street id={`${p}-sp`} t={t} sharp on={on} /></g> : null}
            <rect x={0} y={0} width={FW} height={FH} fill="#FFFFFF" opacity={0.1 * frameRun} />
          </g>
          {/* frame light strip: blocks run round the top edge on 'runs' */}
          {Array.from({length: 24}).map((_, i) => <rect key={i} x={20 + i * 38.6} y={-6} width={30} height={5} rx={2} fill={mix('#1A2233', '#FFFFFF', bump(t, tRuns + i * 0.35, 2, 5))} />)}
          <text x={FW - 20} y={FH - 18} textAnchor="end" fontFamily={MONO} fontSize={24} letterSpacing={3} fill="#FFFFFF" opacity={0.62}>ILLUSTRATION</text>

          {/* before / after slider */}
          {sl > 0.001 ? (
            <g opacity={Math.min(1, sl * 1.6)}>
              <rect x={hxp - 3.5} y={0} width={7} height={FH} fill="#FFFFFF" />
              <rect x={hxp - 9} y={0} width={5} height={FH} fill="#000" opacity={0.28} />
              <g transform={`translate(${hxp} ${FH * 0.4}) scale(${0.7 + 0.3 * sl})`}>
                <circle r={34} fill="#0B0F17" stroke="#FFFFFF" strokeWidth={5} />
                <path d="M-8 -11 L-19 0 L-8 11 Z" fill="#FFFFFF" /><path d="M8 -11 L19 0 L8 11 Z" fill="#FFFFFF" />
              </g>
              <g opacity={smooth((hxp - 380) / 60)}>
                <Glass x={184} y={16} w={180} h={54} r={12} stroke="rgba(120,180,255,0.55)" />
                <text x={274} y={53} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill="#CFE3FF">PS5 PRO</text>
              </g>
              <Glass x={FW - 126} y={16} w={108} h={54} r={12} />
              <text x={FW - 72} y={53} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill="#D5DEEA">PS5</text>
            </g>
          ) : null}
          {/* what the Pro adds (40 px body, stacked bottom-left on the Pro side) */}
          {c1 > 0.001 ? (
            <g transform={arrive(c1, 261, FH - 174, 16)} opacity={Math.min(1, c1 * 1.7)}>
              <Glass x={18} y={FH - 238} w={486} h={128} />
              <rect x={38} y={FH - 214} width={22} height={22} rx={5} fill={COL.teal} />
              <text x={76} y={FH - 190} fontFamily={FONT} fontWeight={600} fontSize={40} letterSpacing={-0.5} fill="#FFFFFF">AI upscaling (PSSR)</text>
              <text x={76} y={FH - 138} fontFamily={FONT} fontWeight={600} fontSize={40} letterSpacing={-0.5} fill="#FFFFFF">toward 4K</text>
            </g>
          ) : null}
          {c2 > 0.001 ? (
            <g transform={arrive(c2, 261, FH - 60, 16)} opacity={Math.min(1, c2 * 1.7)}>
              <Glass x={18} y={FH - 98} w={486} h={76} />
              <rect x={38} y={FH - 72} width={22} height={22} rx={5} fill={COL.pink} />
              <text x={76} y={FH - 46} fontFamily={FONT} fontWeight={600} fontSize={40} letterSpacing={-0.5} fill="#FFFFFF">ray-traced shadows</text>
            </g>
          ) : null}
        </g>

        {/* "60 FPS mode" toggle: greyed, locked, stays off - it applies to BOTH consoles, so it lies across the two cards */}
        {tg > 0.001 ? (
          <g transform={arrive(tg, 540, 813, 34)} opacity={Math.min(1, tg * 1.6)}>
            <Glass x={54} y={738} w={972} h={150} r={16} fill="rgba(8,11,18,0.985)" />
            <text x={80} y={790} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#9FB4CC">GRAPHICS MODE</text>
            <text x={78} y={860} fontFamily={FONT} fontWeight={700} fontSize={58} letterSpacing={-1} fill={mix('#FFFFFF', '#8D99AB', closed)}>60 FPS mode</text>
            <g opacity={Math.min(1, sw * 1.6)} transform={arrive(sw, 640, 813, 14)}>
              <rect x={565} y={777} width={150} height={72} rx={36} fill="#1A2030" stroke="#4A5466" strokeWidth={2} />
              <rect x={573} y={785} width={134} height={56} rx={28} fill={mix('#222A3A', COL.teal, nudge * 0.6)} />
              <circle cx={605 + 70 * nudge} cy={813} r={24} fill="#8D99AB" stroke="#C3CCD8" strokeWidth={2} />
              <circle cx={599 + 70 * nudge} cy={807} r={9} fill="#FFFFFF" opacity={0.25} />
            </g>
            <Lock id={p} x={792} y={818} closed={closed} k={sw} />
            <g opacity={closed}>
              <text x={846} y={806} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill="#C3CCD8">OFF</text>
              <text x={846} y={846} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={0} fill="#8D99AB">locked</text>
            </g>
          </g>
        ) : null}
      </g>
    </svg>
    {/* the real "Grand Theft Auto VI" logo block (official poster crop) - unaltered: uniform scale only, nothing over it.
        It slides in from the left on 'gta'; the thin border sits outside the image and warms on '6'. */}
    {t >= tGta ? (() => {
      const k = sp(t, tGta, 'settle'), six = bump(t, t6, 3, 10), bw = 1.5 * z * u;
      const lx = lerp(-200, 60, k), sx = 540 + (lx - 540) * z, sy = 1000 + (LOGO.y - 1000) * z;
      return (
        <div style={{position: 'absolute', left: sx * u - bw, top: sy * u - bw, width: LOGO.w * z * u, height: LOGO.h * z * u, borderRadius: 12 * z * u,
                     border: `${bw}px solid ${mix('#8E9AAE', '#FFD98A', six)}`, overflow: 'hidden', boxShadow: `0 ${8 * u}px ${18 * u}px rgba(0,0,0,0.45)`, background: '#0A0D14'}}>
          <Img src={staticFile(LOGO_SRC)} style={{display: 'block', width: '100%', height: '100%'}} />
        </div>
      );
    })() : null}
    </div>
  );
};
