// S06 "An infrared camera reads every shift and builds a 3D depth map."
// The camera's flat dot image is read by a scan line (each dot's shift), then lifts into a rotating height map of the
// same head (near cyan -> far violet); a second scan line hugs the relief; the label lands on "depth".
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {World, wordAt, type WorldDef, type WorldDrawProps} from '../../../src/kit/explainer/world';
import {FONT} from '../../../src/kit/explainer/stage';
import {sp} from '../../../src/kit/explainer/tokens';
import {reliefZ, rot, ramp, clamp01, lerp, eio, eout, hash, type V3} from './module_head';
import {Plate, COL} from './module_kit';

const CX = 540, CY = 975, U = 370, YC = 0.28, ZK = 0.9, ZMAX = 1.04;
const NX = 42, NY = 54, X0 = -1.0, X1 = 1.0, Y0 = -1.02, Y1 = 1.58;
const GX = Array.from({length: NX + 1}, (_, i) => lerp(X0, X1, i / NX)), GY = Array.from({length: NY + 1}, (_, j) => lerp(Y0, Y1, j / NY));
const HZ: number[][] = GY.map((y) => GX.map((x) => reliefZ(x, y)));
const DOTS: {x: number; y: number; z: number; b: number}[] = (() => {
  const out: {x: number; y: number; z: number; b: number}[] = [];
  for (let j = 0; j < 46; j++) for (let i = 0; i < 35; i++) {
    const k = j * 35 + i, x = lerp(X0, X1, (i + 0.15 + 0.7 * hash(k * 1.3)) / 35), y = lerp(Y0, Y1, (j + 0.15 + 0.7 * hash(k * 2.9)) / 46), z = reliefZ(x, y);
    out.push({x, y, z, b: z <= 0.001 ? 0 : 1 + Math.min(4, Math.floor((z / ZMAX) * 5))});
  }
  return out;
})();
const DEPTH = ramp(['#4A2FB8', '#7A5CFF', '#4F9BFF', '#3DF5FF', '#D8FFFF']);
const BCOL = ['#5B45C9', '#7A5CFF', '#5C8BFF', '#46C4FF', '#3DF5FF', '#C9FFFF'];

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const Wd = (w: string, d: number) => wordAt(beats, w, d);
  const tIr = Wd('infrared', 13.5), tCam = Wd('camera', 26), tRead = Wd('reads', 36), tEvery = Wd('every', 46), tShift = Wd('shift', 56.5), tBuild = Wd('builds', 68),
    t3d = Wd('3d', 79.5), tDepth = Wd('depth', 89.5), tMap = Wd('map', 96.5);
  const irOn = sp(t, tIr, 'pop'), camOn = sp(t, tCam, 'pop');
  const scan1 = clamp01((t - tRead) / (tShift - tRead + 4));
  const every = sp(t, tEvery, 'pop'), shiftP = t >= tShift ? Math.exp(-(t - tShift) / 8) : 0;
  const lift = eio((t - tBuild) / 20), mesh = eio((t - tBuild - 4) / 14), box = sp(t, t3d, 'settle');
  const depth = sp(t, tDepth, 'pop'), scan2 = clamp01((t - tMap) / 17);
  const view = {yaw: (30 * Math.PI / 180) * eio((t - tBuild) / 16) * Math.sin((t - tBuild) / 17 + 0.25), pitch: -0.16 * lift};
  const pr = (x: number, y: number, z: number): V3 => {
    const r = rot([x, y - YC, (z * ZK - 0.36) * lift], view);
    return [CX + U * r[0], CY + U * r[1] * (1 - 0.0 * lift), r[2]];
  };
  const f = (p: V3) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const scanY = t < tBuild ? lerp(Y0, Y1, scan1) : Y1 + 1;
  // dots: unread = infrared red, read = coloured by depth
  const buckets: string[] = ['', '', '', '', '', '', '', ''];   // 0..5 depth buckets, 6 unread head, 7 unread background
  let ticks = '';
  for (const d of DOTS) {
    const p = pr(d.x, d.y, d.z), read = d.y < scanY;
    buckets[read ? d.b : d.z > 0.001 ? 6 : 7] += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`;
    if (read && d.z > 0.001 && lift < 1) ticks += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h${(-(6 + 30 * d.z) * (1 + 0.5 * shiftP)).toFixed(1)}`;
  }
  // relief mesh (depth-sorted quads), only once it builds
  const quads: {d: string; z: number; c: string; s: string}[] = [];
  if (mesh > 0) {
    const L: V3 = [-0.45, -0.5, 0.74];
    const PT = GY.map((y, j) => GX.map((x, i) => pr(x, y, HZ[j][i])));
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const h = (HZ[j][i] + HZ[j][i + 1] + HZ[j + 1][i + 1] + HZ[j + 1][i]) / 4;
      if (h <= 0.002) continue;
      const A = PT[j][i], B = PT[j][i + 1], C = PT[j + 1][i + 1], D = PT[j + 1][i];
      const ux = C[0] - A[0], uy = C[1] - A[1], uz = (C[2] - A[2]) * U, vx = D[0] - B[0], vy = D[1] - B[1], vz = (D[2] - B[2]) * U;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const sh = 0.36 + 0.8 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const q = h / ZMAX;
      quads.push({d: `M${f(A)}L${f(B)}L${f(C)}L${f(D)}Z`, z: A[2] + C[2], c: DEPTH(q * 0.92 * sh + 0.02), s: DEPTH(Math.min(1, q * 0.9 + 0.22))});
    }
    quads.sort((a, b) => a.z - b.z);
  }
  const c00 = pr(X0, Y0, 0), c10 = pr(X1, Y0, 0), c11 = pr(X1, Y1, 0), c01 = pr(X0, Y1, 0);
  const n00 = pr(X0, Y0, ZMAX), n10 = pr(X1, Y0, ZMAX), n11 = pr(X1, Y1, ZMAX), n01 = pr(X0, Y1, ZMAX);
  let grid = '';
  for (let i = 0; i <= NX; i += 3) grid += `M${f(pr(GX[i], Y0, 0))}L${f(pr(GX[i], Y1, 0))}`;
  for (let j = 0; j <= NY; j += 4) grid += `M${f(pr(X0, GY[j], 0))}L${f(pr(X1, GY[j], 0))}`;
  const scanLine = (yy: number) => Array.from({length: 61}, (_, i) => {
    const x = lerp(X0, X1, i / 60);
    return `${i ? 'L' : 'M'}${f(pr(x, yy, reliefZ(x, yy)))}`;
  }).join('');
  const s1y = lerp(Y0, Y1, scan1), s2y = lerp(Y0, Y1, scan2);
  const LX = 250, LY = 405;
  return (
    <svg width={1680} height={2720} viewBox="-300 -300 1680 2720" style={{position: 'absolute', left: -300, top: -300}}>
      <defs>
        <radialGradient id="s06-pool" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#2A2A7A" stopOpacity={0.7} /><stop offset="1" stopColor="#2A2A7A" stopOpacity={0} /></radialGradient>
        <radialGradient id="s06-red" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#4A0F1C" stopOpacity={0.8} /><stop offset="1" stopColor="#4A0F1C" stopOpacity={0} /></radialGradient>
        <linearGradient id="s06-leg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={COL.near} /><stop offset="1" stopColor={COL.far} /></linearGradient>
        <linearGradient id="s06-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9A9EAB" /><stop offset="0.35" stopColor="#2C2F38" /><stop offset="0.65" stopColor="#5D616D" /><stop offset="1" stopColor="#15171D" /></linearGradient>
        <radialGradient id="s06-glass" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#4A3B8A" /><stop offset="0.45" stopColor="#140F2C" /><stop offset="1" stopColor="#020205" /></radialGradient>
        <linearGradient id="s06-frus" gradientUnits="userSpaceOnUse" x1={0} y1={LY} x2={0} y2={900}><stop offset="0" stopColor="#FFE9D2" stopOpacity={0.22} /><stop offset="1" stopColor="#FFE9D2" stopOpacity={0} /></linearGradient>
      </defs>
      <ellipse cx={CX} cy={CY} rx={700} ry={760} fill="url(#s06-red)" opacity={1 - mesh} />
      <ellipse cx={CX} cy={CY} rx={760} ry={800} fill="url(#s06-pool)" opacity={0.25 + 0.75 * mesh} />
      {/* the infrared camera looking at its frame */}
      <path d={`M${LX} ${LY} L${f(c00)} L${f(c10)} Z`} fill="url(#s06-frus)" opacity={camOn * (1 - 0.5 * lift)} />
      <path d={`M${LX} ${LY} L${f(c00)} M${LX} ${LY} L${f(c10)}`} stroke="#FFE9D2" strokeWidth={2} strokeDasharray="4 8" strokeDashoffset={-t * 2} opacity={0.6 * camOn} />
      {/* far plane = the camera frame */}
      <path d={`M${f(c00)}L${f(c10)}L${f(c11)}L${f(c01)}Z`} fill="#0B0920" opacity={0.86} stroke={lift > 0 ? COL.far : '#C9CEDA'} strokeOpacity={0.7} strokeWidth={2.5} />
      <path d={grid} stroke={COL.far} strokeWidth={1.2} opacity={0.1 + 0.3 * mesh} fill="none" />
      {/* viewfinder corners while it is still a flat picture */}
      <g opacity={(1 - lift) * 0.9} stroke="#FFE9D2" strokeWidth={5} fill="none" strokeLinecap="round">
        <path d={`M${c00[0] + 16} ${c00[1] + 56} v-40 h40 M${c10[0] - 16} ${c10[1] + 56} v-40 h-40 M${c01[0] + 16} ${c01[1] - 56} v40 h40 M${c11[0] - 16} ${c11[1] - 56} v40 h-40`} />
      </g>
      {/* 3D bounding box */}
      {box > 0 ? <g opacity={0.75 * box} stroke={COL.near} strokeWidth={2} fill="none" strokeDasharray="8 8">
        <path d={`M${f(n00)}L${f(n10)}L${f(n11)}L${f(n01)}Z M${f(c00)}L${f(n00)} M${f(c10)}L${f(n10)} M${f(c11)}L${f(n11)} M${f(c01)}L${f(n01)}`} />
      </g> : null}
      {/* dots: background, unread (red), read (depth colours) */}
      <path d={buckets[7]} stroke={COL.dot} strokeWidth={4.5} strokeLinecap="round" opacity={0.3} fill="none" />
      <path d={buckets[6]} stroke={COL.dot} strokeWidth={12} strokeLinecap="round" opacity={0.22} fill="none" />
      <path d={buckets[6]} stroke="#FF5C75" strokeWidth={5.5} strokeLinecap="round" fill="none" />
      <path d={buckets[0]} stroke={BCOL[0]} strokeWidth={4.5} strokeLinecap="round" opacity={0.55 - 0.25 * mesh} fill="none" />
      {/* mesh */}
      {mesh > 0 ? <g opacity={mesh} strokeLinejoin="round">
        {quads.map((q, i) => <path key={i} d={q.d} fill={q.c} fillOpacity={0.9} stroke={q.s} strokeWidth={0.9} strokeOpacity={0.6} />)}
      </g> : null}
      {[1, 2, 3, 4, 5].map((b) => (
        <g key={b} opacity={1 - 0.45 * mesh}>
          <path d={buckets[b]} stroke={BCOL[b]} strokeWidth={12} strokeLinecap="round" opacity={0.2} fill="none" />
          <path d={buckets[b]} stroke={mesh > 0.5 ? '#EFFFFF' : BCOL[b]} strokeWidth={mesh > 0.5 ? 3.2 : 5.5} strokeLinecap="round" fill="none" />
        </g>
      ))}
      {/* every dot's shift, as it is read */}
      <path d={ticks} stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={(0.45 + 0.35 * every + 0.2 * shiftP) * (1 - lift)} />
      {/* scan lines */}
      {t >= tRead && scan1 < 1 && lift <= 0 ? <g>
        <path d={scanLine(s1y)} stroke="#FFE9D2" strokeWidth={16} opacity={0.25} fill="none" />
        <path d={scanLine(s1y)} stroke="#FFFFFF" strokeWidth={4} fill="none" />
      </g> : null}
      {t >= tMap && scan2 < 1 ? <g>
        <path d={scanLine(s2y)} stroke={COL.near} strokeWidth={20} opacity={0.3} fill="none" strokeLinejoin="round" />
        <path d={scanLine(s2y)} stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinejoin="round" />
      </g> : null}
      {/* infrared camera unit + plate */}
      <g transform={`translate(${LX} ${LY})`} opacity={0.4 + 0.6 * irOn}>
        <circle cy={8} r={66} fill="#05060A" /><circle r={66} fill="url(#s06-metal)" stroke="#6B707C" strokeWidth={1.5} />
        <circle r={58} fill="none" stroke="#0A0B0F" strokeWidth={5} strokeDasharray="3 4" /><circle r={52} fill="#050608" /><circle r={44} fill="url(#s06-glass)" />
        <circle r={22} fill="#07070C" stroke="#2A2440" strokeWidth={3} /><circle r={9} fill="#000" stroke={`rgba(255,230,205,${0.3 + 0.7 * camOn})`} strokeWidth={2} />
        <circle r={44} fill="#FFE9D2" opacity={0.18 * camOn + 0.25 * shiftP + 0.12 * Math.max(0, Math.sin(t / 3)) * (scan1 > 0 && scan1 < 1 ? 1 : 0)} />
        <path d="M-36 -18 A40 40 0 0 1 -6 -40" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.3} />
      </g>
      <Plate x={560} y={352} w={380} lines={['Infrared camera']} size={30} o={irOn} pop={irOn} accent="#FFE9D2" active={0.4 + 0.6 * camOn}
             sub={t >= tRead ? (t >= tBuild ? 'shift → distance' : 'reading every shift…') : undefined} />
      {/* near / far legend + the label */}
      <g opacity={box}>
        <rect x={300} y={1478} width={480} height={14} rx={7} fill="url(#s06-leg)" />
        <text x={284} y={1493} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={24} fill={COL.near} letterSpacing={2}>NEAR</text>
        <text x={796} y={1493} fontFamily={FONT} fontWeight={700} fontSize={24} fill="#9D86FF" letterSpacing={2}>FAR</text>
      </g>
      <Plate x={540} y={1516} w={470} lines={['3D depth map']} size={44} o={depth} pop={depth} accent={COL.near} />
    </svg>
  );
};
const def: WorldDef = {
  id: 'S06', home: 'home', anchors: {home: {x: 540, y: 845, zoom: 1}},
  palette: {bg0: '#05060A', bg1: '#12122A', particles: '#9D86FF', glow: '#3DF5FF'},
  Draw,
};
export const S06: React.FC<SceneProps> = ({t, dur, W, H, spec}) => <World def={def} t={t} dur={dur} beats={spec.beats ?? []} W={W} H={H} />;
void eout;
