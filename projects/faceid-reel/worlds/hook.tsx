// hook world (agent D) - S01 v2 "rewind into the dot projector". Payoff first (green unlock on the dot-covered head),
// a VHS rewind while ONE log-depth curve dives into the camera cut-out, a microscopic macro of the dot projector
// (emitter die, lens stack, diffractive element), the fan of infrared dots, then one eased pull-back along the beam
// to S02's opening framing. The camera is a single function depth(t); every word changes the world, not the camera.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {SafeFrame, World, type WorldDef, type WorldDrawProps} from '../../../src/kit/explainer/world';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {mix, sp} from '../../../src/kit/explainer/tokens';
import {at, clamp01, COOL, easeIO, f1, flash, GRN, HX, HY, lerp, RED, REDG, rnd, smooth, WH, WW} from './face_kit';
import {Brackets, Cone, Dots, Head, Room, SvgLayer, Tag} from './face_parts';
import {mixPose, notchOf, Phone, type Pose, type Screen} from './face_phone';
import {Plate, Leader} from './module_kit';

const LIE: Pose = {x: 680, y: 1730, rx: 56, ry: 0, rz: -7, s: 1.1};     // = face.tsx (S02 opens on it)
const HOLD: Pose = {x: 505, y: 1400, rx: 8, ry: 24, rz: -4, s: 0.64};
const IRDOT = '#FFF4E4', COPPER = '#D08A55';
const FBOX = {x: HX - 25, y: HY + 25, w: 660, h: 840};
const AX = 740, AY = 950;                 // the world anchor = S02's 'face' anchor
const DMAX = 1.6, ZMAX = Math.pow(10, DMAX);
/** the ONE camera curve (log10 zoom): eased dive 7-23, slow push, eased pull-back 80-110 */
const q5 = (x: number) => { const q = clamp01(x); return q * q * q * (q * (6 * q - 15) + 10); };   // C2 ease: no velocity kink
const tail = (x: number, p: number) => 1 - Math.pow(1 - clamp01(x), p);                            // longer, gentler settle
const depth = (t: number) => (DMAX + 0.05 * smooth((t - 25) / 52)) * q5(tail((t - 5) / 20, 1.5)) * (1 - q5(tail((t - 66) / 50, 1.5)));

// ---------------------------------------------------------------------------------------------- micro world geometry
const DIE_Y = 470, DA = 178, WALL = 258, WALL_O = 302, TOP = -150, DOE_Y = -130;
const pj = (x: number, z: number): [number, number] => { const s = 1 - 0.16 * (z / DA); return [x * s, DIE_Y - z * 0.5 * s]; };
const P = (x: number, z: number) => { const p = pj(x, z); return `${f1(p[0])} ${f1(p[1])}`; };
const quad = (x0: number, z0: number, x1: number, z1: number) => `M${P(x0, z0)}L${P(x1, z0)}L${P(x1, z1)}L${P(x0, z1)}Z`;
const NG = 6;
const GEO = (() => {
  const hex: string[] = [], ap: string[] = Array.from({length: NG}, () => ''), core: string[] = Array.from({length: NG}, () => '');
  let all = '', apAll = '', traces = '', wires = '', pads = '';
  for (let r = 0; r < 15; r++) {
    const z = -154 + r * 22;
    traces += `M${P(-170, z + 11)}L${P(170, z + 11)}`;
    for (let c = 0; c < 13; c++) {
      const x = -156 + c * 26 + (r % 2 ? 6.5 : -6.5);
      let h = '';
      for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k + Math.PI / 6; h += `${k ? 'L' : 'M'}${P(x + 11.2 * Math.cos(a), z + 11.2 * Math.sin(a))}`; }
      all += h + 'Z';
      const p = pj(x, z), s = 1 - 0.16 * (z / DA), g = Math.min(NG - 1, Math.floor((Math.hypot(x, z) / 235) * NG));
      const el = (rr: number) => `M${f1(p[0] - rr * s)} ${f1(p[1])}a${f1(rr * s)} ${f1(rr * s * 0.5)} 0 1 0 ${f1(2 * rr * s)} 0a${f1(rr * s)} ${f1(rr * s * 0.5)} 0 1 0 ${f1(-2 * rr * s)} 0Z`;
      apAll += el(6); ap[g] += el(6); core[g] += el(2.8);
    }
  }
  for (let k = 0; k < 11; k++) {
    const z = -150 + k * 30;
    for (const sg of [-1, 1]) {
      const a = pj(sg * 172, z), b = pj(sg * 232, z);
      wires += `M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 - 30)} ${f1(b[0])} ${f1(b[1])}`;
      pads += quad(sg * 224, z - 7, sg * 244, z + 7) + quad(sg * 164, z - 6, sg * 176, z + 6);
    }
  }
  hex.push(all);
  let threads = '';
  for (let y = TOP + 26; y < 440; y += 15) { const ry = WALL * lerp(0.16, 0.34, (y - TOP) / 600); threads += `M${-WALL} ${y}A${WALL} ${f1(ry)} 0 0 1 ${WALL} ${y}`; }
  let hatch = '';
  for (let y = TOP; y < 470; y += 13) for (const sg of [-1, 1]) hatch += `M${sg * WALL} ${y + 12}L${sg * WALL_O} ${y}`;
  let grat = '';
  for (let i = -9; i <= 9; i++) { const x = i * 22, w = Math.sqrt(Math.max(0, 1 - (x / 215) * (x / 215))) * 33; grat += `M${x} ${f1(DOE_Y - w)}L${x} ${f1(DOE_Y + w)}`; }
  for (let j = -3; j <= 3; j++) { const y = DOE_Y + j * 9, w = Math.sqrt(Math.max(0, 1 - (j * 9 / 35) * (j * 9 / 35))) * 212; grat += `M${f1(-w)} ${y}L${f1(w)} ${y}`; }
  return {all, apAll, ap, core, traces, wires, pads, threads, hatch, grat};
})();
const LENS = [{y: 235, rx: 215, k: 0.26, up: 26, dn: 16}, {y: 110, rx: 215, k: 0.22, up: 12, dn: 24}, {y: -10, rx: 215, k: 0.19, up: 22, dn: 10}];
const BEAM: [number, number][] = [[156, 455], [172, 235], [140, 110], [150, -10], [150, DOE_Y]];   // half-width, y
const beamPoly = BEAM.map(([w, y]) => `${w},${y}`).join(' ') + ' ' + [...BEAM].reverse().map(([w, y]) => `${-w},${y}`).join(' ');
const RAYS = Array.from({length: 9}, (_, i) => { const f = (i - 4) / 4.4; return 'M' + BEAM.map(([w, y]) => `${f1(w * f)} ${y}`).join('L'); });
const NF = 84;
const fanAngle = (i: number, th: number) => (rnd(i * 3.1 + 1) - 0.5) * 2 * th * (0.55 + 0.45 * rnd(i * 7.7));
const fanX0 = (i: number) => (rnd(i * 1.7 + 4) - 0.5) * 290;

const Lens: React.FC<{l: typeof LENS[number]; lit: number; col: string; i: number}> = ({l, lit, col, i}) => {
  const ry = l.rx * l.k;
  const body = `M${-l.rx} ${l.y}A${l.rx} ${ry + l.up} 0 0 1 ${l.rx} ${l.y}A${l.rx} ${ry + l.dn} 0 0 1 ${-l.rx} ${l.y}Z`;
  return (
    <g>
      <rect x={-WALL} y={l.y - 7} width={WALL - l.rx + 6} height={14} fill="#272B36" stroke="#596070" strokeWidth={1} />
      <rect x={l.rx - 6} y={l.y - 7} width={WALL - l.rx + 6} height={14} fill="#272B36" stroke="#596070" strokeWidth={1} />
      <path d={body} fill="url(#s01h-glass)" stroke="#CFEAFF" strokeOpacity={0.55} strokeWidth={1.6} />
      <path d={body} fill={col} opacity={0.3 * lit} />
      <ellipse cx={0} cy={l.y} rx={l.rx} ry={ry} fill="none" stroke="#E8F6FF" strokeOpacity={0.3} strokeWidth={1.2} />
      <ellipse cx={0} cy={l.y} rx={l.rx * 0.66} ry={ry * 0.62} fill={col} opacity={0.34 * lit} />
      <path d={`M${-l.rx * 0.86} ${l.y - ry * 0.55 - l.up * 0.5}A${l.rx} ${ry + l.up} 0 0 1 ${-l.rx * 0.2} ${l.y - ry - l.up * 0.86}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M${l.rx * 0.5} ${l.y + ry * 0.82 + l.dn * 0.7}A${l.rx} ${ry + l.dn} 0 0 0 ${l.rx * 0.9} ${l.y + ry * 0.36}`} fill="none" stroke={i === 1 ? '#9AD8FF' : '#C9B8FF'} strokeOpacity={0.5} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
};

const Counter: React.FC<{t: number; a: number; t0: number; dur: number; col: string}> = ({t, a, t0, dur, col}) => {
  if (a < 0.01) return null;
  const q = clamp01((t - t0) / dur), v = Math.round(30000 * (1 - Math.pow(1 - q, 2.2)));
  const txt = v >= 1000 ? `${Math.floor(v / 1000)},${String(v % 1000).padStart(3, '0')}` : String(v);
  const land = flash(t, t0 + dur, 6) * (q >= 1 ? 1 : 0);
  return (
    <g transform={`translate(0,${f1(-300 + (1 - a) * 40)}) scale(${(0.9 * (0.8 + 0.2 * a + 0.06 * land)).toFixed(3)})`} opacity={clamp01(a * 1.5)}>
      <rect x={-250} y={-128} width={500} height={256} rx={38} fill="#0A0C12" fillOpacity={0.88} stroke={col} strokeOpacity={0.5 + 0.5 * land} strokeWidth={2} />
      <rect x={-244} y={-122} width={488} height={92} rx={32} fill="#FFF" opacity={0.05} />
      <text y={-72} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} fill={REDG} letterSpacing={10}>OVER</text>
      <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={122} fill={col} opacity={0.35 + 0.4 * land} stroke={col} strokeWidth={10} strokeLinejoin="round" style={{fontVariantNumeric: 'tabular-nums'}}>{txt}</text>
      <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={122} fill="#FFFFFF" style={{fontVariantNumeric: 'tabular-nums'}}>{txt}</text>
      <text y={96} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={27} fill="#FFFFFF" opacity={0.5 + 0.5 * q} letterSpacing={5}>INFRARED DOTS</text>
    </g>
  );
};

type MT = {tYour: number; tPhone: number; tIs: number; tFire: number; tOver: number; tThirty: number; tThou: number; tInv: number; tSnap: number};
const Micro: React.FC<{t: number; k: MT}> = ({t, k}) => {
  const fired = t >= k.tFire, irv = t >= k.tSnap ? 1 : 0;
  const vis = t < k.tInv ? 1 : t < k.tSnap ? 1 - clamp01((t - k.tInv) / 2.5) : 1;
  const col = irv ? IRDOT : RED, glow = irv ? '#FFFFFF' : REDG;
  const charge = clamp01((t - k.tIs) / 3) * (fired ? 0 : 1);
  const lit = (g: number) => (fired ? clamp01((t - k.tFire - g * 0.7) / 1.5) * (0.78 + 0.22 * Math.sin(t * 1.1 - g * 1.3)) * (0.1 + 0.9 * vis)
    : charge * 0.3 * (0.5 + 0.5 * Math.sin(t * 1.5 - g * 1.2)));
  const up = fired ? clamp01((t - k.tFire) / 6) : 0;                       // the first pulse climbing to the DOE
  const tDoe = k.tFire + 6, fan = clamp01((t - tDoe) / 4) * vis, beamA = up * vis;
  const mult = smooth((t - k.tThirty + 1) / (k.tThou - k.tThirty + 8)), th = (lerp(27, 43, mult) * Math.PI) / 180;
  const n = Math.round(lerp(230, 1250, mult) * (0.75 + 0.25 * smooth((t - k.tOver) / 4)));
  const dp: string[] = ['', '', ''];
  if (fan > 0.01) for (let i = 0; i < n; i++) {
    const a = fanAngle(i, th), u = (rnd(i * 5.3 + 2) + (t - tDoe) / 38) % 1, r = 24 + u * 1080;
    if (r > (t - tDoe) * 120) continue;
    dp[i % 3] += `M${f1(fanX0(i) + Math.sin(a) * r)} ${f1(DOE_Y - 6 - Math.cos(a) * r)}h.01`;
  }
  let rays = '';
  const nr = Math.round(lerp(34, NF, mult));
  for (let i = 0; i < nr; i++) { const a = fanAngle(i * 13 + 5, th), x0 = fanX0(i * 13 + 5); rays += `M${f1(x0)} ${DOE_Y - 6}L${f1(x0 + Math.sin(a) * 1150)} ${f1(DOE_Y - 6 - Math.cos(a) * 1150)}`; }
  const tagOut = 1 - smooth((t - k.tFire - 4) / 5), scanY = lerp(-170, 600, clamp01((t - k.tYour) / 9));
  const eyeA = t >= k.tInv && t < k.tSnap + 1 ? clamp01((t - k.tInv - 0.5) / 2) * (1 - clamp01((t - k.tSnap) / 1)) : 0;
  const cntA = sp(t, k.tOver, 'settle') * (1 - smooth((t - k.tInv) / 3));
  const snap = flash(t, k.tSnap, 5);
  return (
    <svg width={3000} height={3000} viewBox="-1500 -1500 3000 3000" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <radialGradient id="s01h-bg" gradientUnits="userSpaceOnUse" cx={0} cy={120} r={1500}>
          <stop offset="0" stopColor="#171A24" /><stop offset="0.45" stopColor="#0A0B11" /><stop offset="0.78" stopColor="#05060A" /><stop offset="1" stopColor="#05060A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="s01h-glass" cx="0.4" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#BFE6FF" stopOpacity={0.05} /><stop offset="0.7" stopColor="#9CCBFF" stopOpacity={0.16} /><stop offset="1" stopColor="#E4F4FF" stopOpacity={0.42} />
        </radialGradient>
        <linearGradient id="s01h-back" x1="0" x2="1"><stop offset="0" stopColor="#06070A" /><stop offset="0.5" stopColor="#1B1E28" /><stop offset="1" stopColor="#07080C" /></linearGradient>
        <linearGradient id="s01h-wall" x1="0" x2="1"><stop offset="0" stopColor="#8D94A6" /><stop offset="0.5" stopColor="#3C414E" /><stop offset="1" stopColor="#6E7586" /></linearGradient>
        <linearGradient id="s01h-die" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10131B" /><stop offset="1" stopColor="#262B3A" /></linearGradient>
        <linearGradient id="s01h-sub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0D13" /><stop offset="1" stopColor="#1C202C" /></linearGradient>
        <linearGradient id="s01h-beam" gradientUnits="userSpaceOnUse" x1={0} y1={440} x2={0} y2={DOE_Y}><stop offset="0" stopColor={col} stopOpacity={0.5} /><stop offset="1" stopColor={col} stopOpacity={0.22} /></linearGradient>
        <linearGradient id="s01h-fan" gradientUnits="userSpaceOnUse" x1={0} y1={DOE_Y} x2={0} y2={-1100}><stop offset="0" stopColor={col} stopOpacity={0.3} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>
        <filter id="s01h-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="s01h-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <circle cx={0} cy={0} r={1500} fill="url(#s01h-bg)" />
      <g transform="translate(0,46) scale(1.22)">
      {/* far background, out of focus: the neighbouring barrels of the module */}
      <g filter="url(#s01h-blur)" opacity={0.9}>
        {[-560, 590].map((x, i) => <g key={i}><rect x={x - 150} y={-420} width={300} height={1100} rx={40} fill="#11131B" /><rect x={x - 150 + (i ? 0 : 270)} y={-420} width={30} height={1100} fill="#56607A" opacity={0.55} />
          <ellipse cx={x} cy={-420} rx={150} ry={40} fill="#232836" /><ellipse cx={x} cy={-420} rx={96} ry={24} fill={i ? '#2C3A66' : '#3A2C5C'} /></g>)}
        <rect x={-900} y={600} width={1800} height={500} fill="#0D0F16" /><rect x={-900} y={598} width={1800} height={7} fill="#5A6480" opacity={0.5} />
        <ellipse cx={0} cy={DIE_Y} rx={520} ry={150} fill={col} opacity={0.3 * beamA + 0.08 * charge} />
      </g>
      {/* fan of dots behind the barrel */}
      <g opacity={fan}>
        <polygon points={`-150,${DOE_Y} 150,${DOE_Y} ${f1(150 + Math.tan(th) * 1000)},-1130 ${f1(-150 - Math.tan(th) * 1000)},-1130`} fill="url(#s01h-fan)" opacity={0.5 + 0.3 * mult} />
        <path d={rays} fill="none" stroke={col} strokeWidth={1.3} opacity={0.3} />
        <g fill="none" strokeLinecap="round">
          <path d={dp[0]} stroke={glow} strokeWidth={13} opacity={0.2} />
          <path d={dp[0]} stroke={col} strokeWidth={5.4} />
          <path d={dp[1]} stroke={col} strokeWidth={4} opacity={0.92} />
          <path d={dp[2]} stroke={glow} strokeWidth={2.8} opacity={0.9} />
        </g>
      </g>
      {/* ceramic substrate */}
      <path d={quad(-345, -196, 345, 196)} fill="url(#s01h-sub)" stroke="#3A4050" strokeWidth={1.5} />
      <path d={`M${P(-345, -196)}L${P(345, -196)}l0 30L${f1(pj(-345, -196)[0])} ${f1(pj(-345, -196)[1] + 30)}Z`} fill="#07080C" stroke="#2C313E" strokeWidth={1.2} />
      {Array.from({length: 15}, (_, i) => { const p = pj(-322 + i * 46, -196); return <rect key={i} x={p[0] - 11} y={p[1] + 5} width={22} height={21} rx={3} fill="#C99A4A" opacity={0.75} />; })}
      <path d={quad(-330, -184, 330, 184)} fill="none" stroke={COPPER} strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="14 5" />
      {/* barrel: back inner wall + cut faces */}
      <rect x={-WALL} y={TOP} width={WALL * 2} height={DIE_Y - TOP - 60} fill="url(#s01h-back)" opacity={0.94} />
      <path d={GEO.threads} fill="none" stroke="#AEB8D0" strokeOpacity={0.09} strokeWidth={2} />
      <rect x={-WALL} y={TOP} width={WALL * 2} height={DIE_Y - TOP - 60} fill={col} opacity={0.1 * beamA} />
      {[-1, 1].map((sg) => <g key={sg}>
        <rect x={sg > 0 ? WALL : -WALL_O} y={TOP} width={WALL_O - WALL} height={DIE_Y - TOP} fill="url(#s01h-wall)" />
        <rect x={sg > 0 ? WALL_O : -WALL_O - 16} y={TOP + 10} width={16} height={DIE_Y - TOP - 10} fill="#12141B" stroke="#444B5A" strokeWidth={1} />
        <rect x={sg > 0 ? WALL - 14 : -WALL_O - 24} y={DIE_Y - 8} width={WALL_O - WALL + 38} height={16} rx={3} fill="#3A3F4C" stroke="#7C8496" strokeWidth={1} />
      </g>)}
      <path d={GEO.hatch} stroke="#0A0B10" strokeOpacity={0.55} strokeWidth={2} />
      <rect x={-WALL - 1.5} y={TOP} width={3} height={DIE_Y - TOP} fill="#E6ECFA" opacity={0.5} /><rect x={WALL - 1.5} y={TOP} width={3} height={DIE_Y - TOP} fill="#E6ECFA" opacity={0.28} />
      {/* laser emitter die */}
      <path d={`M${P(-DA, -DA)}L${P(DA, -DA)}l0 13L${f1(pj(-DA, -DA)[0])} ${f1(pj(-DA, -DA)[1] + 13)}Z`} fill="#05060A" stroke="#3B4252" strokeWidth={1} />
      <path d={quad(-DA, -DA, DA, DA)} fill="url(#s01h-die)" stroke="#6C7488" strokeWidth={1.4} />
      <path d={quad(-168, -166, 168, 166)} fill="none" stroke={COPPER} strokeWidth={3.2} opacity={0.85} />
      <path d={GEO.traces} stroke={COPPER} strokeWidth={1.3} opacity={0.5 + 0.4 * charge} fill="none" />
      <path d={GEO.all} fill="#1B1F2A" stroke="#7A8398" strokeWidth={0.9} />
      <path d={GEO.apAll} fill="#06070A" stroke={COPPER} strokeWidth={0.9} />
      {GEO.ap.map((d, g) => { const l = lit(g); return l > 0.01 ? <g key={g} opacity={l}><path d={d} fill="none" stroke={glow} strokeWidth={7} opacity={0.3} /><path d={d} fill={col} /><path d={GEO.core[g]} fill="#FFFFFF" opacity={0.85} /></g> : null; })}
      <path d={GEO.pads} fill="#D9A852" stroke="#FFE2A0" strokeWidth={0.6} />
      <path d={GEO.wires} fill="none" stroke="#E9C078" strokeWidth={2} strokeLinecap="round" />
      <path d={GEO.wires} fill="none" stroke="#FFF6DC" strokeWidth={0.7} strokeLinecap="round" opacity={0.8} transform="translate(0,-1)" />
      {t >= k.tYour && t < k.tYour + 9 ? <rect x={-360} y={scanY - 46} width={720} height={46} fill="#FFFFFF" opacity={0.07} /> : null}
      {t >= k.tYour && t < k.tYour + 9 ? <rect x={-360} y={scanY} width={720} height={2.5} fill="#FFFFFF" opacity={0.7} /> : null}
      {/* beam through the lens stack */}
      <polygon points={beamPoly} fill="url(#s01h-beam)" opacity={beamA * (0.8 + 0.2 * Math.sin(t * 0.9))} />
      {fired && vis > 0.02 ? RAYS.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i % 2 ? glow : '#FFFFFF'} strokeWidth={i % 2 ? 3 : 2} strokeLinecap="round" pathLength={1} strokeDasharray="0.16 0.34" strokeDashoffset={f1(-(t - k.tFire) * 0.085 * 10) / 10 + 0.16} opacity={0.85 * vis * (t - k.tFire < 6 ? 1 : 0.7)} />
      )) : null}
      {LENS.map((l, i) => <Lens key={i} l={l} i={i} col={col} lit={beamA * clamp01((t - k.tFire - 1.5 * i) / 2) * (0.7 + 0.3 * Math.sin(t * 0.52 - i * 1.6))} />)}
      {/* diffractive optical element */}
      <ellipse cx={0} cy={DOE_Y + 9} rx={236} ry={38} fill="#0C0E15" stroke="#5E6678" strokeWidth={1.2} />
      <ellipse cx={0} cy={DOE_Y} rx={236} ry={38} fill="url(#s01h-glass)" stroke="#D8EEFF" strokeOpacity={0.7} strokeWidth={1.6} />
      <path d={GEO.grat} stroke="#BFE0FF" strokeOpacity={0.3 + 0.4 * fan} strokeWidth={1} fill="none" />
      <ellipse cx={0} cy={DOE_Y} rx={170} ry={27} fill={col} opacity={0.5 * fan + 0.9 * flash(t, tDoe, 4) * vis} />
      <ellipse cx={0} cy={DOE_Y - 4} rx={260} ry={60} fill={col} opacity={0.35 * flash(t, tDoe, 5) * vis} filter="url(#s01h-soft)" />
      <path d={`M-222 ${DOE_Y - 10}A236 38 0 0 1 -60 ${DOE_Y - 36}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={3} strokeLinecap="round" />
      {/* foreground, out of focus */}
      <g filter="url(#s01h-blur)">
        <path d="M-760 520L-430 640L-380 1100L-760 1100Z" fill="#0A0B10" /><path d="M-760 520L-430 640" stroke="#7F8AA8" strokeWidth={10} opacity={0.5} />
        <path d="M760 560L470 690L430 1100L760 1100Z" fill="#0A0B10" /><path d="M760 560L470 690" stroke="#7F8AA8" strokeWidth={8} opacity={0.4} />
        {[[-470, 300, 34], [455, 420, 26], [-420, -330, 22], [480, -560, 30], [-505, 700, 40]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#8FB4FF' : col} opacity={0.1 + 0.16 * beamA * (0.6 + 0.4 * Math.sin(t / 5 + i))} />)}
      </g>
      </g>
      {snap > 0.02 ? <rect x={-700} y={-1100} width={1400} height={2200} fill="#FFFFFF" opacity={0.3 * snap} /> : null}
      {/* labels */}
      <Tag x={0} y={-385} text="MICROSCOPIC VIEW" a={sp(t, k.tYour) * (1 - smooth((t - k.tOver + 3) / 4))} size={30} dot={Math.floor(t / 5) % 2 === 0} color="#9AD8FF" />
      <Plate x={0} y={-335} w={480} lines={['Dot projector']} size={46} sub="inside the TrueDepth camera" o={sp(t, k.tPhone) * (1 - smooth((t - k.tOver + 3) / 4))} pop={sp(t, k.tPhone, 'bouncy')} accent={RED} active={fired ? 1 : 0.3} />
      <g opacity={tagOut}>
        <Leader d="M-288 -113L-400 -196" x={-288} y={-113} o={sp(t, k.tPhone + 2)} draw={sp(t, k.tPhone + 2)} color="#9AD8FF" />
        <Plate x={-415} y={-268} w={212} lines={['Diffractive', 'element']} size={23} o={sp(t, k.tPhone + 2)} pop={sp(t, k.tPhone + 2)} accent="#9AD8FF" />
        <Leader d="M262 180L420 88" x={262} y={180} o={sp(t, k.tPhone + 4)} draw={sp(t, k.tPhone + 4)} color="#9AD8FF" />
        <Plate x={428} y={42} w={212} lines={['Lens stack']} size={23} o={sp(t, k.tPhone + 4)} pop={sp(t, k.tPhone + 4)} accent="#9AD8FF" />
        <Leader d="M-183 601L-400 514" x={-183} y={601} o={sp(t, k.tPhone + 6)} draw={sp(t, k.tPhone + 6)} color={REDG} />
        <Plate x={-420} y={442} w={212} lines={['Laser', 'emitters']} size={23} o={sp(t, k.tPhone + 6)} pop={sp(t, k.tPhone + 6)} accent={RED} />
      </g>
      <Counter t={t} a={cntA} t0={k.tThirty - 1} dur={k.tThou - k.tThirty + 7} col={RED} />
      {eyeA > 0.01 ? <g opacity={eyeA} transform="translate(0,-315) scale(0.9)">
        <path d="M-92 0Q0 -74 92 0Q0 74 -92 0Z" fill="#0A0C12" fillOpacity={0.8} stroke="#FFFFFF" strokeWidth={7} strokeLinejoin="round" />
        <circle r={27} fill="none" stroke="#FFFFFF" strokeWidth={7} /><circle r={9} fill="#FFFFFF" />
        <line x1={-78} y1={66} x2={78} y2={-66} stroke="#0A0C12" strokeWidth={22} strokeLinecap="round" /><line x1={-78} y1={66} x2={78} y2={-66} stroke="#FF4D5E" strokeWidth={9} strokeLinecap="round" />
      </g> : null}
      <Tag x={0} y={-212} text="INVISIBLE TO YOUR EYE" a={eyeA} size={28} />
      <Tag x={0} y={-385} text="INFRARED VIEW" a={irv * sp(t, k.tSnap)} size={30} dot={Math.floor(t / 5) % 2 === 0} color={IRDOT} />
      <Brackets x={0} y={200} w={1000} h={1190} a={irv * clamp01((t - k.tSnap) / 2)} color={IRDOT} len={90} sw={6} />
      <text x={-520} y={802} fontFamily={FONT} fontSize={22} fontStyle="italic" fill="#AEB4C2" opacity={0.6 * sp(t, k.tYour + 3)}>illustration - not to scale</text>
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------------ the scene
const Draw: React.FC<WorldDrawProps> = ({t, beats, cam, W, H}) => {
  const safe = React.useContext(SafeFrame);
  const tNow = at(beats, 'now', 0, 6.5), tPhone = at(beats, 'phone', 0, 24.5), tYour = tPhone - 4.5, tFire = at(beats, 'firing', 0, 34.5), tIs = tFire - 2.5;
  const tThirty = at(beats, 'thirty', 0, 51), tOver = tThirty - 5.5, tThou = at(beats, 'thousand', 0, 59), tInv = at(beats, 'invisible', 0, 69.5), tSnap = tInv + 7.5;
  const D = depth(t), Z = Math.pow(10, D), late = t > 50;
  // rewind: the payoff scrubs backward (unlock undone, phone back down, dots sucked into the cut-out)
  const r = clamp01((t - tNow + 0.5) / 9), rw = clamp01((t - tNow + 0.5) / 1.5) * (1 - clamp01((t - 18.5) / 1.5));
  const green = late ? 0 : 1 - smooth(r / 0.3);
  const pose = late ? {...LIE} : mixPose(HOLD, LIE, easeIO((r - 0.08) / 0.72));
  pose.y += 6 * Math.sin(t / 21) * (late ? 1 : r);
  const src = notchOf(pose);
  const g = 1 - 1 / (Z * Z), fx = lerp(AX, src[0], g), fy = lerp(AY, src[1], g);        // the pivot glides onto the cut-out
  const faceA = 1 - smooth((D - 0.75) / 0.4), microA = smooth((D - 0.45) / 0.4), m = Z / ZMAX;
  const sx = AX + (src[0] - fx) * Z, sy = AY + (src[1] - fy) * Z;
  const wrapA = smooth((t - 100) / 9);
  const scr: Screen = late ? {on: 1, open: 0, slide: 0, green: 0, glare: 0.3, fire: 0.7 * (1 - wrapA)}
    : {on: 1, open: green, slide: 0, green, glare: 0.3 + t / 30, fire: 0.9 * smooth((r - 0.5) / 0.4)};
  // the real 3D phone: cut its canvas to what the dive shows and render it at the on-screen density (stays crisp)
  const vs = cam.s * safe.zoom, ox = W / 2 - cam.x * vs + cam.shakeX, oy = H * safe.focusY - cam.y * vs + cam.shakeY;
  const qx = (x: number) => (x - (AX - fx * Z)) / Z, qy = (y: number) => (y - (AY - fy * Z)) / Z;
  const view = {x0: qx(-ox / vs) - 8, y0: qy(-oy / vs) - 8, x1: qx((W - ox) / vs) + 8, y1: qy((H - oy) / vs) + 8};
  const phoneLod = {view, res: Math.max(0.6, Math.min(vs * Z, Math.sqrt(2.4e6 / Math.max(1, (view.x1 - view.x0) * (view.y1 - view.y0)))))};
  const fringe = rw > 0.02 ? `drop-shadow(${f1(5 * rw)}px 0 0 rgba(255,0,70,0.55)) drop-shadow(${f1(-5 * rw)}px 0 0 rgba(0,225,255,0.5))` : undefined;
  const lit = 1 - 0.6 * r, tc = Math.max(0, 3.87 * (1 - clamp01((t - tNow + 0.5) / 13)));
  const tcs = `00:00:0${Math.floor(tc)}:${String(Math.floor((tc % 1) * 60)).padStart(2, '0')}`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH}}>
      {faceA > 0.01 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${(AX - fx * Z).toFixed(2)}px,${(AY - fy * Z).toFixed(2)}px) scale(${Z.toFixed(4)})`, opacity: faceA,
          filter: late ? 'grayscale(1) sepia(0.3) contrast(1.12)' : undefined}}>
          <SvgLayer>
            <Room uid="s01h" t={t} slat={() => (late ? 0 : lit)} pool={mix(COOL, GRN, green)} poolA={late ? 0 : 0.3 + 0.4 * green} px={pose.x} py={1500} ring={late ? 0 : 1} />
            <Head uid="s01h" amb={late ? 0 : 0.8 * lit} key2={late ? 0 : 0.3 + 0.6 * green} keyColor={mix(COOL, GRN, 0.85 * green)} ir={late ? 1 : 0} grain={late ? 1 : 0} t={t} />
          </SvgLayer>
          <div style={{position: 'absolute', left: 0, top: 0, filter: fringe}}><Phone uid="s01hp" pose={pose} scr={scr} t={t} {...phoneLod} /></div>
          <div style={{position: 'absolute', left: 0, top: 0, filter: fringe}}>
            <SvgLayer>
              <Cone uid="s01h" t={t} src={src} a={late ? 0.6 * (1 - wrapA) : 0.8 * Math.sin(Math.PI * r)} color={late ? IRDOT : RED} />
              {late ? <Dots t={t} src={src} t0={86} stream={1} tWrap={94} alpha={1} color={IRDOT} glow="#FFFFFF" />
                : <Dots t={lerp(36, 0, r)} src={src} t0={0} stream={1} tWrap={12} alpha={1} color={RED} glow={REDG} />}
              {t < tNow + 3 ? <circle cx={FBOX.x} cy={FBOX.y} r={f1(200 + 620 * clamp01(t / 9))} fill="none" stroke={GRN} strokeWidth={f1(10 * (1 - clamp01(t / 9)))} opacity={1 - clamp01(t / 9)} /> : null}
              <Brackets x={FBOX.x} y={FBOX.y} w={FBOX.w} h={FBOX.h} a={late ? wrapA : green} color={late ? IRDOT : GRN} len={90} sw={6} />
              <Tag x={late ? 760 : 860} y={late ? 1345 : 1335} text={late ? 'INFRARED VIEW' : "IT'S YOU"} a={late ? wrapA : green} size={late ? 25 : 28} dot={late ? Math.floor(t / 5) % 2 === 0 : true} color={late ? IRDOT : GRN} />
            </SvgLayer>
          </div>
        </div>
      ) : null}
      {microA > 0.01 ? (
        <div style={{position: 'absolute', left: f1(sx - 1500 * m), top: f1(sy - 1500 * m), width: 3000, height: 3000, transformOrigin: '0 0', transform: `scale(${m.toFixed(5)})`, opacity: microA,
          filter: t >= tSnap ? 'grayscale(1) sepia(0.3) contrast(1.1)' : undefined}}>
          <Micro t={t} k={{tYour, tPhone, tIs, tFire, tOver, tThirty, tThou, tInv, tSnap}} />
        </div>
      ) : null}
      {/* rewind look (screen-locked: the world camera does not move in this scene) */}
      {rw > 0.01 ? (
        <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0}} opacity={rw}>
          <defs><pattern id="s01h-scan" width={8} height={6} patternUnits="userSpaceOnUse"><rect width={8} height={2} fill="#FFFFFF" /></pattern></defs>
          <rect x={150} y={-80} width={1200} height={2100} fill="url(#s01h-scan)" opacity={0.05} />
          {[0, 1, 2].map((i) => { const y = -60 + ((rnd(i + 3) * 2000 + (t - tNow) * (150 + 40 * i)) % 2050), h = 26 + 30 * rnd(i * 5 + 1);
            return <g key={i}><rect x={150} y={y} width={1200} height={h} fill="#FFFFFF" opacity={0.1} /><rect x={150} y={y - 3} width={1200} height={3} fill="#FF2E4D" opacity={0.5} /><rect x={150} y={y + h} width={1200} height={3} fill="#3DF5FF" opacity={0.5} />
              <path d={Array.from({length: 26}, (_, j) => `M${f1(150 + rnd(i * 31 + j) * 1150)} ${f1(y + rnd(j * 3 + i) * h)}h${f1(20 + rnd(j + 9) * 90)}`).join('')} stroke="#FFFFFF" strokeWidth={2} opacity={0.5} /></g>; })}
          {[[-4, '#FF2E4D', 0.8], [4, '#3DF5FF', 0.8], [0, '#FFFFFF', 1]].map(([dx, c, o], i) => (
            <g key={i} transform={`translate(${dx},0)`} fill={c as string} opacity={o as number}>
              <path d="M300 552l-44 28l44 28zM352 552l-44 28l44 28z" />
              <text x={372} y={600} fontFamily={MONO} fontWeight={700} fontSize={50} letterSpacing={4}>REWIND</text>
              <text x={1200} y={598} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={40} style={{fontVariantNumeric: 'tabular-nums'}}>{tcs}</text>
            </g>
          ))}
        </svg>
      ) : null}
    </div>
  );
};
const def: WorldDef = {id: 'hook-S01', home: 'hookcam', anchors: {hookcam: {x: AX, y: AY, zoom: 1.2}}, palette: {bg0: '#05060A', bg1: '#12141C', particles: '#FF8A9B', glow: '#FF2E4D'}, Draw};
export const hookScenes: Record<string, React.FC<SceneProps>> = {
  S01: ({t, dur, W, H, spec}) => <World def={def} t={t} dur={dur} beats={spec.beats ?? []} W={W} H={H} />,
};
