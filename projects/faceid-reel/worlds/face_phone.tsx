// face_phone - the premium dark-glass phone: a CSS-3D slab (matrix3d, so phonePoint() matches exactly) with a titanium
// rim, a pill camera cut-out, reflections, a lit lock screen with a padlock that springs open, and a home screen under it.
import React from 'react';
import {FONT} from '../../../src/kit/explainer/stage';
import {clamp01, GRN, lerp, RED, rnd} from './face_kit';

export const PW = 640, PH = 1320;
export type Pose = {x: number; y: number; rx: number; ry: number; rz: number; s: number};
export const mixPose = (a: Pose, b: Pose, p: number): Pose => ({x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), rx: lerp(a.rx, b.rx, p), ry: lerp(a.ry, b.ry, p), rz: lerp(a.rz, b.rz, p), s: lerp(a.s, b.s, p)});
type M = number[];   // 4x4 row-major
const mul = (a: M, b: M): M => { const o = new Array<number>(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[r * 4 + c] += a[r * 4 + k] * b[k * 4 + c]; return o; };
const PERSP = 2600;
const poseM = (p: Pose): M => {
  const d = Math.PI / 180, cx = Math.cos(p.rx * d), sx = Math.sin(p.rx * d), cy = Math.cos(p.ry * d), sy = Math.sin(p.ry * d), cz = Math.cos(p.rz * d), sz = Math.sin(p.rz * d);
  const T: M = [1, 0, 0, p.x, 0, 1, 0, p.y, 0, 0, 1, 0, 0, 0, 0, 1], Pm: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1 / PERSP, 1];
  const Rz: M = [cz, -sz, 0, 0, sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], Rx: M = [1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0, 0, 0, 0, 1];
  const Ry: M = [cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0, 0, 0, 0, 1], S: M = [p.s, 0, 0, 0, 0, p.s, 0, 0, 0, 0, p.s, 0, 0, 0, 0, 1];
  return mul(T, mul(Pm, mul(Rz, mul(Rx, mul(Ry, S)))));
};
/** world px of a point on the phone face; (lx, ly) from the phone centre */
export const phonePoint = (p: Pose, lx: number, ly: number): [number, number] => {
  const m = poseM(p), w = m[12] * lx + m[13] * ly + m[15];
  return [(m[0] * lx + m[1] * ly + m[3]) / w, (m[4] * lx + m[5] * ly + m[7]) / w];
};
export const NOTCH: [number, number] = [28, -PH / 2 + 62];   // the IR emitter inside the pill
export const notchOf = (p: Pose) => phonePoint(p, NOTCH[0], NOTCH[1]);

export type Screen = {on: number; open: number; slide: number; green: number; fire: number; glare: number; label?: string};
const ICONS = ['#3B8CFF', '#34E89E', '#FFB020', '#FF4D5E', '#7A5CFF', '#3DF5FF', '#E6E9F2', '#FF6B7F'];

export const Phone: React.FC<{uid: string; pose: Pose; scr: Screen; t: number}> = ({uid, pose, scr, t}) => {
  const m = poseM(pose);
  const css = `matrix3d(${[0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => m[r * 4 + c].toFixed(6)).join(',')).join(',')})`;
  const {on, open, slide, green, fire, glare} = scr;
  const o = clamp01(open), lockC = green > 0.5 ? GRN : '#F4F6FF', ui = 1 - clamp01(slide);
  const SW = PW - 36, SH = PH - 36;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: css, transformStyle: 'preserve-3d'}}>
      {Array.from({length: 6}).map((_, k) => (
        <div key={k} style={{position: 'absolute', left: -PW / 2, top: -PH / 2, width: PW, height: PH, borderRadius: 98, transform: `translateZ(${-(6 - k) * 5}px)`,
          background: k === 0 ? '#050608' : `linear-gradient(100deg,#6F737C,#2B2D34 30%,#B9BDC6 52%,#3A3D45 75%,#8A8E97)`, boxShadow: k === 0 ? '0 60px 120px rgba(0,0,0,0.8)' : undefined}} />
      ))}
      <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{position: 'absolute', left: -PW / 2, top: -PH / 2, overflow: 'visible'}}>
        <defs>
          <linearGradient id={`${uid}-ti`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D9DDE6" /><stop offset="0.3" stopColor="#4A4D56" /><stop offset="0.55" stopColor="#C4C8D1" /><stop offset="0.8" stopColor="#3A3D45" /><stop offset="1" stopColor="#A7ABB5" /></linearGradient>
          <linearGradient id={`${uid}-wp`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#101A44" /><stop offset="0.5" stopColor="#1B1248" /><stop offset="1" stopColor="#070A1C" /></linearGradient>
          <radialGradient id={`${uid}-b1`}><stop offset="0" stopColor="#4F6BFF" stopOpacity={0.9} /><stop offset="1" stopColor="#4F6BFF" stopOpacity={0} /></radialGradient>
          <radialGradient id={`${uid}-b2`}><stop offset="0" stopColor="#B14DFF" stopOpacity={0.75} /><stop offset="1" stopColor="#B14DFF" stopOpacity={0} /></radialGradient>
          <radialGradient id={`${uid}-b3`}><stop offset="0" stopColor="#24D3E6" stopOpacity={0.6} /><stop offset="1" stopColor="#24D3E6" stopOpacity={0} /></radialGradient>
          <radialGradient id={`${uid}-gr`}><stop offset="0" stopColor={GRN} stopOpacity={0.75} /><stop offset="1" stopColor={GRN} stopOpacity={0} /></radialGradient>
          <linearGradient id={`${uid}-gl`} x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor="#FFF" stopOpacity={0} /><stop offset="0.5" stopColor="#FFF" stopOpacity={0.3} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></linearGradient>
          <radialGradient id={`${uid}-lens`} cx="35%" cy="35%"><stop offset="0" stopColor="#3A4A8A" /><stop offset="0.6" stopColor="#0B0F24" /><stop offset="1" stopColor="#000" /></radialGradient>
          <radialGradient id={`${uid}-fire`}><stop offset="0" stopColor="#FFF" /><stop offset="0.25" stopColor={RED} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient>
          <clipPath id={`${uid}-scr`}><rect x={18} y={18} width={SW} height={SH} rx={82} /></clipPath>
        </defs>
        <rect width={PW} height={PH} rx={98} fill={`url(#${uid}-ti)`} />
        <rect x={7} y={7} width={PW - 14} height={PH - 14} rx={92} fill="#020305" />
        <g clipPath={`url(#${uid}-scr)`}>
          <rect x={18} y={18} width={SW} height={SH} fill="#04050A" />
          <g opacity={clamp01(on)}>
            <rect x={18} y={18} width={SW} height={SH} fill={`url(#${uid}-wp)`} />
            <ellipse cx={160 + 30 * Math.sin(t / 40)} cy={420} rx={420} ry={380} fill={`url(#${uid}-b1)`} />
            <ellipse cx={520} cy={860 + 40 * Math.sin(t / 53 + 1)} rx={400} ry={430} fill={`url(#${uid}-b2)`} />
            <ellipse cx={200} cy={1180} rx={360} ry={300} fill={`url(#${uid}-b3)`} />
            <ellipse cx={PW / 2} cy={360} rx={520} ry={520} fill={`url(#${uid}-gr)`} opacity={clamp01(green)} />
            {/* home screen (under the lock UI) */}
            <g opacity={clamp01(slide)} transform={`translate(0,${(1 - clamp01(slide)) * 60})`}>
              {Array.from({length: 20}).map((_, i) => <rect key={i} x={62 + (i % 4) * 136} y={170 + Math.floor(i / 4) * 168} width={108} height={108} rx={28} fill={ICONS[Math.floor(rnd(i * 3.3) * 8)]} opacity={0.88} />)}
              <rect x={44} y={1090} width={PW - 88} height={150} rx={50} fill="#FFF" opacity={0.16} />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={72 + i * 131} y={1111} width={108} height={108} rx={28} fill={ICONS[(i * 3 + 1) % 8]} />)}
            </g>
            {/* lock UI */}
            <g opacity={ui} transform={`translate(0,${-clamp01(slide) * 700})`}>
              <g transform={`translate(${PW / 2},330)`}>
                <circle r={168} fill="none" stroke={GRN} strokeWidth={9} strokeDasharray={1056} strokeDashoffset={1056 * (1 - clamp01(green))} transform="rotate(-90)" strokeLinecap="round" />
                <circle r={168} fill="#FFF" opacity={0.06} />
                <g transform={`translate(50,${-26 * o}) scale(${(1 - 2 * o).toFixed(3)},1) translate(-50,0)`}>
                  <path d="M-50 -18 V-62 A50 50 0 0 1 50 -62 V-18" fill="none" stroke={lockC} strokeWidth={22} strokeLinecap="round" />
                </g>
                <rect x={-88} y={-22} width={176} height={132} rx={30} fill={lockC} />
                <circle cx={0} cy={32} r={17} fill="#0A0C14" /><rect x={-6.5} y={36} width={13} height={36} rx={6} fill="#0A0C14" />
              </g>
              <text x={PW / 2} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={46} fill="#FFF" opacity={0.92}>{scr.label ?? 'Face ID'}</text>
              {[0, 1].map((i) => (
                <g key={i} transform={`translate(40,${690 + i * 156})`}>
                  <rect width={PW - 80} height={134} rx={36} fill="#FFF" opacity={0.13} />
                  <rect x={22} y={24} width={86} height={86} rx={22} fill={ICONS[i * 4]} opacity={0.9} />
                  <rect x={130} y={36} width={250 - i * 60} height={18} rx={9} fill="#FFF" opacity={0.75} /><rect x={130} y={74} width={340} height={14} rx={7} fill="#FFF" opacity={0.35} />
                </g>
              ))}
              <circle cx={100} cy={1178} r={48} fill="#FFF" opacity={0.16} /><circle cx={PW - 100} cy={1178} r={48} fill="#FFF" opacity={0.16} />
            </g>
            <rect x={PW / 2 - 110} y={1272} width={220} height={9} rx={4.5} fill="#FFF" opacity={0.8} />
          </g>
          {/* glass reflections */}
          <polygon points={`${-200 + glare * 1300},0 ${60 + glare * 1300},0 ${-340 + glare * 1300},${PH} ${-600 + glare * 1300},${PH}`} fill={`url(#${uid}-gl)`} opacity={0.5 + 0.5 * (1 - on)} />
          <polygon points={`${PW * 0.55},0 ${PW},0 ${PW},${PH * 0.42}`} fill="#FFF" opacity={0.035} />
        </g>
        {/* camera cut-out: lens, flood window, IR dot projector */}
        <rect x={PW / 2 - 96} y={34} width={192} height={56} rx={28} fill="#000" stroke="#1A1D26" strokeWidth={1.5} />
        <circle cx={PW / 2 - 54} cy={62} r={15} fill={`url(#${uid}-lens)`} stroke="#232838" strokeWidth={2} /><circle cx={PW / 2 - 59} cy={57} r={4} fill="#9FB4FF" opacity={0.7} />
        <rect x={PW / 2 - 22} y={54} width={26} height={16} rx={8} fill="#12060A" stroke="#2A1016" />
        <circle cx={PW / 2 + NOTCH[0]} cy={62} r={9} fill="#1A070B" stroke="#3A1218" strokeWidth={1.5} />
        {fire > 0.01 ? <circle cx={PW / 2 + NOTCH[0]} cy={62} r={30 + 46 * fire} fill={`url(#${uid}-fire)`} opacity={clamp01(fire)} /> : null}
        <rect x={3} y={3} width={PW - 6} height={PH - 6} rx={95} fill="none" stroke="#FFF" strokeOpacity={0.16} strokeWidth={1.5} />
      </svg>
    </div>
  );
};
