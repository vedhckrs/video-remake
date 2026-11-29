// S07 "Inside a locked vault called the Secure Enclave, a neural network turns that map into math."
// A: we fly into the chip - a round vault door with gold edges swings shut on "locked", bars shoot on "vault", the name
// plate lights "SECURE" / "ENCLAVE". B (one smooth portal push through the door): the depth-map head, a neural network
// that lights layer by layer, and the mesh pouring down the funnel into a column of numbers on "math".
import React from 'react';
import type {WorldDef, WorldDrawProps} from '../../../src/kit/explainer/world';
import {Burst} from '../../../src/kit/explainer/world';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {at, buildHead, HEAD, clamp01, CYAN, depthCol, dotPath, flash, GOLD, GRN, lerp, meshPaths, NJ, Plate, ramp, rnd, smooth, VIO} from './enclave_kit';

const id = 's07';
const WW = 1400, WH = 2400, CX = 700, DY = 1150, DR = 420;          // door centre / radius
const HY = 915, HS = 262;                                              // head mesh centre / scale
const LY = [1205, 1295, 1385, 1475], LN = [9, 7, 5, 3], LW = [880, 660, 440, 240];
const node = (l: number, k: number): [number, number] => [CX + (LN[l] === 1 ? 0 : (k / (LN[l] - 1) - 0.5) * LW[l]), LY[l]];
const EDGES = [0, 1, 2].map((l) => { let s = ''; for (let a = 0; a < LN[l]; a++) for (let b = 0; b < LN[l + 1]; b++) { const p = node(l, a), q = node(l + 1, b); s += `M${p[0]} ${p[1] + 13}L${q[0]} ${q[1] - 13}`; } return s; });
const ROWS = ['0.8213', '-0.1742', '0.5560', '-0.9038', '0.3327', '0.0719'];
const RY0 = 1592, RH = 44;
const GHOST = meshPaths(HEAD, (p) => [CX + p[0] * HS, HY + p[1] * HS], 1, 2)[0];

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tIn = at(beats, 'inside', 8), tLock = at(beats, 'locked', 24), tVault = at(beats, 'vault', 32), tCall = at(beats, 'called', 39), tSec = at(beats, 'secure', 48.5), tEnc = at(beats, 'enclave', 60.5);
  const tNeu = at(beats, 'neural', 84.5), tNet = at(beats, 'network', 92.5), tTurn = at(beats, 'turns', 101), tMap = at(beats, 'map', 113.5), tMath = at(beats, 'math', 127);
  // the portal push through the door - QA 29 Nov: a 0.5 s linear push read as a 12 %/frame camera jump (jiggle rms 2.8);
  // now ~1.1 s with an eased start and end, and a shorter zoom (door 1.6x, interior 0.85 -> 1) under the crossfade
  const kIn = smooth(ramp(t, tEnc + 2, tNeu + 6));
  const fly = Math.exp(lerp(Math.log(0.86), 0, smooth(ramp(t, -10, tLock + 12))));  // v2 29 Nov: gentler fly-in (camera jump review)  // opening fly-in to the chip (one eased ramp)
  const open = 64 * (1 - Math.pow(clamp01((t - 2) / (tLock - 2)), 2.4));
  const locked = t >= tLock, slam = flash(t, tLock, 6);
  const bars = smooth((t - tVault) / 5), wheel = 250 * ramp(t, tLock, tLock + 12) + 6 * Math.sin(t / 9);
  const plate = ramp(t, tCall, tCall + 7), sec = ramp(t, tSec, tSec + 5), enc = ramp(t, tEnc, tEnc + 5);
  const sweep = (t * 5 + 40) % 360;
  // ---- B state
  const act = [ramp(t, tNeu, tNeu + 5), ramp(t, tNet, tNet + 5), ramp(t, tNet + 4.5, tNet + 9), ramp(t, tTurn, tTurn + 5)];
  const kCol = ramp(t, tMap, tMap + 15);
  const scanY = HY + HS * lerp(-1.1, 0.9, ((t - tTurn) / 12) % 1);
  const H = kIn > 0 ? buildHead(0.5 + 0.1 * Math.sin(t / 26), 0.06) : null;
  const mesh = H ? meshPaths(H, (p, j, i) => {
    const kk = smooth(kCol * 1.7 - (1 - j / NJ) * 0.7), x = CX + p[0] * HS, y = HY + p[1] * HS;
    if (kk <= 0) return [x, y];
    const n = node(0, Math.round(clamp01((p[0] + 0.75) / 1.5) * 8)), e = kk * kk;
    return [lerp(x, n[0] + (rnd(i * 7 + j) - 0.5) * 10, e), lerp(y, n[1] - 16, e)];
  }) : [];
  const fall = kIn > 0 && t > tTurn ? Array.from({length: 90}).map((_, k) => {
    const q = ((t - tTurn) / 16 + rnd(k * 3.3)) % 1, n = node(0, k % 9), x0 = CX + (rnd(k) - 0.5) * 300;
    return [lerp(x0, n[0], smooth(q)), lerp(HY - 100 + rnd(k * 5) * 260, n[1] - 16, q * q), q];
  }) : [];
  const mathOn = t >= tMath;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH}}>
      {kIn > 0.02 ? (
        <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: `${CX}px ${DY}px`, transform: `scale(${Math.exp(lerp(Math.log(0.85), 0, kIn))})`, opacity: ramp(kIn, 0.15, 0.7)}}>
          <defs>
            <radialGradient id={`${id}-room`} cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#141B33" /><stop offset="0.6" stopColor="#090C18" /><stop offset="1" stopColor="#05060A" /></radialGradient>
            <radialGradient id={`${id}-hglow`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={CYAN} stopOpacity="0.2" /><stop offset="0.6" stopColor={VIO} stopOpacity="0.08" /><stop offset="1" stopColor={VIO} stopOpacity="0" /></radialGradient>
            <linearGradient id={`${id}-hfade`} x1="0" y1={HY + 150} x2="0" y2={HY + 300} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <mask id={`${id}-hm`} maskUnits="userSpaceOnUse" x="0" y="0" width={WW} height={WH}><rect width={WW} height={HY + 330 + 400 * kCol} fill={kCol > 0.02 ? '#fff' : `url(#${id}-hfade)`} /></mask>
            <pattern id={`${id}-grid`} width="56" height="56" patternUnits="userSpaceOnUse"><path d="M0 .5H56M.5 0V56" stroke="#8FA3FF" strokeOpacity="0.07" strokeWidth="1" /><circle cx="0" cy="0" r="1.6" fill="#8FA3FF" opacity="0.22" /></pattern>
            <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7A8" /><stop offset="0.5" stopColor={GOLD} /><stop offset="1" stopColor="#8A5A08" /></linearGradient>
          </defs>
          <rect x={-1200} y={-1200} width={WW + 2400} height={WH + 2400} fill="#05060A" />
          <rect width={WW} height={WH} fill={`url(#${id}-room)`} />
          <rect x={-1176} y={-1176} width={WW + 2352} height={WH + 2352} fill={`url(#${id}-grid)`} />
          {/* vault walls: receding gold-edged frames */}
          {[0, 1, 2, 3].map((k) => { const w = 1230 - k * 150, h = 1330 - k * 120; return <rect key={k} x={CX - w / 2} y={1240 - h / 2} width={w} height={h} rx={70 - k * 10} fill="none" stroke={`url(#${id}-gold)`} strokeWidth={k === 0 ? 5 : 2} opacity={(k === 0 ? 0.8 : 0.3 - k * 0.06) + 0.25 * flash(t, tMath, 8)} />; })}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], k) => <g key={k} transform={`translate(${CX + sx * 585},${1240 + sy * 635})`}><circle r={13} fill="#1A1408" stroke={GOLD} strokeWidth={3} /><path d="M-6 0H6M0 -6V6" stroke={GOLD} strokeWidth={2.5} /></g>)}
          <ellipse cx={CX} cy={HY} rx={470} ry={420} fill={`url(#${id}-hglow)`} opacity={1 - 0.6 * kCol} />
          {/* the depth map of the head (near cyan -> far violet), pouring into the input layer on "map" */}
          {kCol > 0.02 ? <path d={GHOST} mask={`url(#${id}-hm2)`} fill="none" stroke="#8FA3FF" strokeWidth={1.2} opacity={0.3 * kCol} /> : null}
          <mask id={`${id}-hm2`} maskUnits="userSpaceOnUse" x="0" y="0" width={WW} height={WH}><rect width={WW} height={HY + 330} fill={`url(#${id}-hfade)`} /></mask>
          <g mask={`url(#${id}-hm)`} strokeLinejoin="round">
            {mesh.map((d, k) => <path key={k} d={d} fill="none" stroke={depthCol(k / 7)} strokeWidth={1.5 + 0.5 * kCol} opacity={(0.55 + 0.45 * (k / 7)) * (1 - 0.25 * kCol)} />)}
          </g>
          {t > tTurn && kCol < 0.9 ? <g opacity={(1 - kCol) * ramp(t, tTurn, tTurn + 3)}><rect x={CX - 330} y={scanY - 2} width={660} height={4} fill="#EFFFFF" /><rect x={CX - 330} y={scanY - 40} width={660} height={40} fill={CYAN} opacity={0.12} /></g> : null}
          <path d={dotPath(fall)} stroke="#D8FBFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85} />
          <Plate x={170} y={742} anchor="start" text="DEPTH MAP" size={24} color={CYAN} o={ramp(kIn, 0.6, 1) * (1 - 0.6 * kCol)} />
          <g opacity={ramp(kIn, 0.6, 1) * (1 - kCol)} fontFamily={MONO} fontSize={19} fontWeight={600}>
            <rect x={1076} y={700} width={14} height={300} rx={7} fill={`url(#${id}-dz)`} /><linearGradient id={`${id}-dz`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CYAN} /><stop offset="1" stopColor={VIO} /></linearGradient>
            <text x={1102} y={716} fill={CYAN}>NEAR</text><text x={1102} y={998} fill={VIO}>FAR</text>
          </g>
          {/* the neural network: 4 layers, lit one by one */}
          {EDGES.map((d, l) => (
            <g key={l}>
              <path d={d} stroke="#6E7FB8" strokeWidth={1.2} opacity={0.22} fill="none" />
              <path d={d} stroke={depthCol(1 - l / 2.4)} strokeWidth={1.8} opacity={0.65 * act[l + 1]} fill="none" />
              <path d={d} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeDasharray="5 70" strokeDashoffset={-t * 7 - l * 20} opacity={0.9 * act[l + 1]} fill="none" />
            </g>
          ))}
          {LN.map((n, l) => Array.from({length: n}).map((_, k) => {
            const [x, y] = node(l, k), a = act[l], tw = 0.5 + 0.5 * Math.sin(t / 2.6 + k * 2.1 + l), c = depthCol(1 - l / 3);
            return <g key={`${l}-${k}`}><circle cx={x} cy={y} r={26 + 8 * a * tw} fill={c} opacity={0.16 * a} /><circle cx={x} cy={y} r={13} fill={a > 0.05 ? '#0B1024' : '#0A0D18'} stroke={a > 0.05 ? c : '#48507A'} strokeWidth={3} /><circle cx={x} cy={y} r={7 * a * (0.55 + 0.45 * tw)} fill="#F2FFFF" /></g>;
          }))}
          <Plate x={170} y={1108} anchor="start" text="NEURAL NETWORK" size={24} color="#C8D2FF" o={act[0]} />
          {[0, 1, 2].map((k) => <path key={k} d={`M${node(3, k)[0]} ${LY[3] + 13}L${CX + (k - 1) * 60} ${RY0 - 50}`} stroke={GOLD} strokeWidth={2} opacity={0.25 + 0.6 * act[3]} strokeDasharray="4 8" strokeDashoffset={-t * 2} />)}
          {/* the column of numbers */}
          <g>
            <rect x={CX - 250} y={RY0 - 50} width={500} height={RH * 6 + 36} rx={22} fill="rgba(10,12,20,0.9)" stroke={`url(#${id}-gold)`} strokeWidth={3} />
            <rect x={CX - 250} y={RY0 - 50} width={500} height={RH * 6 + 36} rx={22} fill={GOLD} opacity={0.22 * flash(t, tMath, 7)} />
            {ROWS.map((r, k) => {
              const a0 = tMath + k * 1.6, on = mathOn && t >= a0, set = t >= a0 + 6, y = RY0 + k * RH;
              const txt = !on ? '· · · · · ·' : set ? r : r.replace(/\d/g, (_, p: number) => String(Math.floor(rnd(Math.floor(t * 2) * 3.1 + k * 17 + p) * 10)));
              const v = Math.abs(parseFloat(r));
              return (
                <g key={k} opacity={on ? 1 : 0.35}>
                  <rect x={CX - 232} y={y - 31} width={464} height={RH - 6} rx={9} fill={on ? '#FFFFFF' : '#8FA3FF'} opacity={0.05 + 0.3 * flash(t, a0, 4)} />
                  <text x={CX - 212} y={y} fontFamily={MONO} fontSize={20} fill="#8C93AC">{`v${k === 5 ? 'n' : k}`}</text>
                  <text x={CX + 20} y={y + 3} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={33} fill={on ? '#FFFFFF' : '#5A607A'} letterSpacing={2}>{txt}</text>
                  <rect x={CX + 46} y={y - 17} width={170} height={12} rx={6} fill="#1B2036" /><rect x={CX + 46} y={y - 17} width={170 * v * (on ? ramp(t, a0, a0 + 6) : 0)} height={12} rx={6} fill={depthCol(1 - k / 5)} />
                </g>
              );
            })}
          </g>
          <Plate x={CX} y={RY0 - 62} text="MATH" size={22} color={GOLD} o={ramp(t, tMath - 2, tMath + 3)} fill="#141008" />
          <Burst t={t} at={tMath} x={CX} y={RY0 + 100} color={GOLD} n={18} r={300} />
          <text x={CX + 250} y={RY0 + RH * 6 + 12} textAnchor="end" fontFamily={FONT} fontSize={18} fill="#7C8296" opacity={0.8}>illustration</text>
        </svg>
      ) : null}
      {kIn < 0.98 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: `${CX}px ${DY}px`, transform: `scale(${fly * Math.exp(lerp(0, Math.log(1.6), kIn))})`, opacity: 1 - ramp(kIn, 0.3, 0.85)}}>
          <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <defs>
              <linearGradient id={`${id}-pk`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1A1D29" /><stop offset="0.5" stopColor="#0C0E16" /><stop offset="1" stopColor="#06070B" /></linearGradient>
              <linearGradient id={`${id}-g2`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0C2" /><stop offset="0.35" stopColor={GOLD} /><stop offset="0.7" stopColor="#7A4E06" /><stop offset="1" stopColor="#FFC95A" /></linearGradient>
              <radialGradient id={`${id}-hole`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#2B3C8A" /><stop offset="0.45" stopColor="#121A44" /><stop offset="1" stopColor="#020308" /></radialGradient>
              <pattern id={`${id}-die`} width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 22H18V8H44M22 44V30H36" stroke="#C99A3A" strokeOpacity="0.2" strokeWidth="1.6" fill="none" /><rect x="16" y="6" width="5" height="5" fill="#C99A3A" opacity="0.35" /><rect x="34" y="28" width="4" height="4" fill="#8FA3FF" opacity="0.3" /></pattern>
              <radialGradient id={`${id}-vg`} cx={CX} cy={DY} r={1500} gradientUnits="userSpaceOnUse"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.8" /></radialGradient>
            </defs>
            <rect x={-900} y={-900} width={WW + 1800} height={WH + 1800} fill={`url(#${id}-pk)`} />
            <rect x={-900} y={-900} width={WW + 1800} height={WH + 1800} fill={`url(#${id}-die)`} />
            {/* gold bond wires / pads running out from the door frame */}
            {Array.from({length: 40}).map((_, k) => { const a = (k / 40) * Math.PI * 2 + 0.08, r0 = DR + 86, r1 = 760 + 120 * rnd(k); const on = 0.3 + 0.7 * clamp01(Math.sin(t / 5 - k * 0.6) * 2 - 1) * (locked ? 1 : 0.3);
              return <g key={k}><path d={`M${CX + Math.cos(a) * r0} ${DY + Math.sin(a) * r0}L${CX + Math.cos(a) * r1} ${DY + Math.sin(a) * r1}`} stroke={GOLD} strokeWidth={5} opacity={0.22 + 0.5 * on} /><rect x={CX + Math.cos(a) * r0 - 9} y={DY + Math.sin(a) * r0 - 9} width={18} height={18} rx={3} fill={`url(#${id}-g2)`} /></g>; })}
            <rect x={-900} y={-900} width={WW + 1800} height={WH + 1800} fill={`url(#${id}-vg)`} />
            {/* frame ring + the opening behind the door */}
            <circle cx={CX} cy={DY} r={DR + 66} fill="#0A0B10" stroke={`url(#${id}-g2)`} strokeWidth={12} />
            <circle cx={CX} cy={DY} r={DR + 40} fill="none" stroke="#2A2D3A" strokeWidth={26} />
            <circle cx={CX} cy={DY} r={DR + 40} fill="none" stroke="#FFE7A8" strokeWidth={5} strokeDasharray="160 2730" strokeLinecap="round" transform={`rotate(${sweep} ${CX} ${DY})`} opacity={0.5 + 0.5 * flash(t, tVault, 10)} />
            <circle cx={CX} cy={DY} r={DR + 40} fill="none" stroke="#11131B" strokeWidth={8} strokeDasharray="3 21" />
            <circle cx={CX} cy={DY} r={DR + 8} fill={`url(#${id}-hole)`} />
            {!locked ? <g opacity={0.9}>{[0, 1, 2].map((l) => Array.from({length: 5 - l}).map((_, k) => <circle key={`${l}${k}`} cx={CX + 110 + l * 95} cy={DY + (k - (4 - l) / 2) * 120} r={12} fill={l === 0 ? CYAN : l === 1 ? '#6FA4FF' : VIO} opacity={0.5 + 0.5 * Math.sin(t / 2.5 + k + l)} />))}
              <ellipse cx={CX + 160} cy={DY} rx={300} ry={380} fill={CYAN} opacity={0.08 + 0.06 * flash(t, tIn, 8)} /></g> : null}
            {/* locking bars shoot into the frame on "vault" */}
            {[0, 1, 2, 3, 4, 5].map((k) => <g key={k} transform={`rotate(${k * 60 + 30} ${CX} ${DY})`}><rect x={CX + DR - 40 + 62 * bars} y={DY - 20} width={64} height={40} rx={8} fill={`url(#${id}-g2)`} opacity={locked ? 1 : 0} /></g>)}
          </svg>
          {/* the door: a steel disc on a left hinge (CSS 3D) */}
          <div style={{position: 'absolute', left: CX - DR, top: DY - DR, width: DR * 2, height: DR * 2, perspective: 3200}}>
            <svg width={DR * 2} height={DR * 2} viewBox={`${-DR} ${-DR} ${DR * 2} ${DR * 2}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: '-2% 50%', transform: `rotateY(${-open}deg)`, filter: `brightness(${1 - open / 150 + 0.5 * slam})`}}>
              <defs>
                <radialGradient id={`${id}-st`} cx="38%" cy="30%" r="85%"><stop offset="0" stopColor="#5A6072" /><stop offset="0.4" stopColor="#2B2F3C" /><stop offset="0.8" stopColor="#14161E" /><stop offset="1" stopColor="#090A0F" /></radialGradient>
                <linearGradient id={`${id}-st2`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8A90A4" /><stop offset="0.5" stopColor="#30343F" /><stop offset="1" stopColor="#70768A" /></linearGradient>
                <linearGradient id={`${id}-g3`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0C2" /><stop offset="0.4" stopColor={GOLD} /><stop offset="1" stopColor="#7A4E06" /></linearGradient>
              </defs>
              <circle r={DR} fill={`url(#${id}-st)`} stroke={`url(#${id}-g3)`} strokeWidth={10} />
              {[0.93, 0.86, 0.6, 0.53, 0.46].map((k, i2) => <circle key={k} r={DR * k} fill="none" stroke={i2 < 2 ? '#000' : '#FFFFFF'} strokeOpacity={i2 < 2 ? 0.5 : 0.07} strokeWidth={i2 < 2 ? 3 : 1.5} />)}
              {Array.from({length: 36}).map((_, k) => <circle key={k} r={DR * (0.63 + (k % 6) * 0.045)} fill="none" stroke="#FFFFFF" strokeOpacity={0.045} strokeWidth={1} strokeDasharray={`${40 + rnd(k) * 200} ${200 + rnd(k * 3) * 700}`} transform={`rotate(${rnd(k * 9) * 360})`} />)}
              <circle r={DR * 0.895} fill="none" stroke={`url(#${id}-st2)`} strokeWidth={DR * 0.05} />
              {Array.from({length: 18}).map((_, k) => { const a = (k / 18) * Math.PI * 2; return <g key={k} transform={`translate(${Math.cos(a) * DR * 0.895},${Math.sin(a) * DR * 0.895})`}><circle r={11} fill="#0C0D12" /><circle r={8} fill={`url(#${id}-g3)`} /><circle cx={-2} cy={-2} r={2.5} fill="#FFF7DD" /></g>; })}
              {/* status window */}
              <g transform={`translate(0,${-DR * 0.7})`}>
                <rect x={-112} y={-27} width={224} height={54} rx={12} fill="#06070B" stroke={locked ? GOLD : '#5A2030'} strokeWidth={3} />
                <circle cx={-82} cy={0} r={9} fill={locked ? GOLD : '#FF4D5E'} opacity={locked ? 1 : 0.5 + 0.5 * Math.sin(t / 1.6)} />
                <text x={12} y={9} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={25} letterSpacing={5} fill={locked ? GOLD : '#FF8894'}>{locked ? 'LOCKED' : 'OPEN'}</text>
              </g>
              {/* wheel */}
              <g transform={`rotate(${wheel})`}>
                {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-13} y={-DR * 0.4} width={26} height={DR * 0.4} rx={10} fill={`url(#${id}-st2)`} stroke="#0A0B10" strokeWidth={2} transform={`rotate(${k * 72})`} />)}
                <circle r={DR * 0.41} fill="none" stroke={`url(#${id}-g3)`} strokeWidth={24} />
                <circle r={DR * 0.41} fill="none" stroke="#FFF7DD" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="120 960" />
                {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={0} cy={-DR * 0.41} r={19} fill={`url(#${id}-g3)`} stroke="#3A2604" strokeWidth={2} transform={`rotate(${k * 72})`} />)}
              </g>
              <circle r={DR * 0.15} fill={`url(#${id}-st2)`} stroke="#0A0B10" strokeWidth={3} />
              {/* padlock glyph on the hub */}
              <g transform="translate(0,4)" opacity={0.95}>
                <path d={`M-17 -6V-20a17 17 0 0 1 34 0V-6`} fill="none" stroke={locked ? GOLD : '#C8CCD8'} strokeWidth={8} strokeLinecap="round" transform={`translate(0,${locked ? 0 : -10})`} />
                <rect x={-26} y={-8} width={52} height={40} rx={8} fill={locked ? GOLD : '#C8CCD8'} /><circle cx={0} cy={10} r={6} fill="#1A1206" />
              </g>
              <circle r={DR} fill="#FFE7A8" opacity={0.25 * slam} />
            </svg>
          </div>
          <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0}}>
            {t >= tLock && t < tLock + 16 ? <circle cx={CX} cy={DY} r={DR + 30 + 260 * ramp(t, tLock, tLock + 16)} fill="none" stroke="#FFE7A8" strokeWidth={8 * (1 - ramp(t, tLock, tLock + 16))} opacity={1 - ramp(t, tLock, tLock + 16)} /> : null}
            <Burst t={t} at={tVault} x={CX} y={DY} color={GOLD} n={12} r={DR + 150} />
            {/* name plate */}
            <g transform={`translate(${CX},${1722 + 50 * (1 - plate)})`} opacity={plate}>
              <rect x={-400} y={-62} width={800} height={124} rx={22} fill="#0B0C12" stroke={`url(#${id}-g2)`} strokeWidth={5} />
              <rect x={-388} y={-50} width={776} height={46} rx={14} fill="#FFFFFF" opacity={0.05} />
              {[-1, 1].map((s2) => <circle key={s2} cx={s2 * 366} cy={0} r={9} fill={`url(#${id}-g2)`} />)}
              <text x={-12} y={21} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={60} letterSpacing={5} fill={GOLD} opacity={0.16 + 0.84 * sec} style={{filter: sec > 0.5 ? `drop-shadow(0 0 ${10 + 14 * flash(t, tSec, 6)}px ${GOLD})` : undefined}}>SECURE</text>
              <text x={12} y={21} textAnchor="start" fontFamily={FONT} fontWeight={800} fontSize={60} letterSpacing={5} fill="#FFF3D0" opacity={0.16 + 0.84 * enc} style={{filter: enc > 0.5 ? `drop-shadow(0 0 ${10 + 14 * flash(t, tEnc, 6)}px ${GOLD})` : undefined}}>ENCLAVE</text>
            </g>
            <Plate x={CX} y={618} text="INSIDE THE CHIP" size={22} color="#C8CCD8" o={ramp(t, tIn, tIn + 5) * (1 - ramp(t, tCall - 4, tCall + 2))} />
          </svg>
        </div>
      ) : null}
    </div>
  );
};
void GRN;

export const s07: WorldDef = {id, home: 'vault', anchors: {vault: {x: CX, y: 1150, zoom: 1}}, palette: {bg0: '#05060A', bg1: '#12141C', particles: '#FFD98A', glow: GOLD}, Draw};
