// S05 "Then the dot projector fires the pattern. Wherever your skin is closer, the dots land in a different spot."
// Side view: phone edge-on with a cut-away (dot projector + infrared camera), the bust in profile, the honest idea of
// structured light: one projector ray, two possible hit depths, two different directions seen from the camera.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {World, wordAt, type WorldDef, type WorldDrawProps} from '../../../src/kit/explainer/world';
import {FONT} from '../../../src/kit/explainer/stage';
import {sp} from '../../../src/kit/explainer/tokens';
import {HeadArt, BUST, headPoint, rot, clamp01, lerp, eio, eout, hash, type V3} from './module_head';
import {Plate, Leader, COL, dotsD} from './module_kit';

const D2R = Math.PI / 180;
const VIEW = {yaw: -84 * D2R, pitch: 0};
const LIGHT: V3 = [-0.8, -0.35, 0.5];
const HX = 850, HY = 800, HU = 290;
const P: [number, number] = [204, 560], CAM: [number, number] = [204, 800];
const scr = (th: number, y: number): [number, number] => {
  const r = rot(headPoint(th, y), VIEW);
  return [HX + HU * r[0], HY + HU * r[1]];
};
// the device-specific random pattern: jittered targets on the lit, visible side of the face
const TARGETS: {p: [number, number]; d: number; h: number}[] = (() => {
  const out: {p: [number, number]; d: number; h: number}[] = [];
  for (let r = 0; r < 30; r++) for (let c = 0; c < 19; c++) {
    const i = r * 19 + c;
    const th = 0.02 + (c + hash(i * 1.7) * 0.9) / 19 * 1.3, y = -0.66 + (r + hash(i * 2.3) * 0.9) / 30 * 1.66;
    const p = scr(th, y);
    out.push({p, d: Math.hypot(p[0] - P[0], p[1] - P[1]), h: hash(i * 5.1)});
  }
  return out;
})();
const NOSE = scr(0.0, 0.3), CHEEK = scr(0.85, 0.3);
const XR = 905;                                   // the "flat wall" the pattern is calibrated on
const onWall = (h: [number, number]): [number, number] => [XR, P[1] + ((h[1] - P[1]) * (XR - P[0])) / (h[0] - P[0])];
const NW = onWall(NOSE), CW = onWall(CHEEK);
const ang = (a: [number, number]) => Math.atan2(a[1] - CAM[1], a[0] - CAM[0]);
const SH_N = Math.abs(ang(NOSE) - ang(NW)), SH_C = Math.abs(ang(CHEEK) - ang(CW));
const BIG = 250, SMALL = Math.max(46, (BIG * SH_C) / SH_N);
const SKIN = Array.from({length: 40}, (_, i) => scr(0, -0.62 + (i / 39) * 1.58)).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
const HeadDef = React.memo(() => <defs><HeadArt id="s05-h" view={VIEW} light={LIGHT} tone={BUST} amb={0.1} /></defs>);

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const Wd = (w: string, d: number) => wordAt(beats, w, d);
  const tDot = Wd('dot', 20), tProj = Wd('projector', 26.5), tFire = Wd('fires', 38.5), tPat = Wd('pattern', 53), tWhere = Wd('wherever', 81), tSkin = Wd('skin', 98),
    tClose = Wd('closer', 107), tDots = Wd('dots', 123.5), tLand = Wd('land', 133), tDiff = Wd('different', 145), tSpot = Wd('spot', 154);
  const die = sp(t, tDot, 'pop'), charge = eout((t - tProj) / 10), fired = t >= tFire ? 1 : 0;
  const flash = fired ? Math.exp(-(t - tFire) / 5) : 0;
  const patP = t >= tPat ? Math.exp(-(t - tPat) / 9) : 0;
  const hero = sp(t, tWhere, 'pop'), skin = eout((t - tSkin) / 10), close = sp(t, tClose, 'pop'), panel = eout((t - tClose) / 12);
  const rings = sp(t, tDots, 'pop'), land = sp(t, tLand, 'bouncy'), diff = eio((t - tDiff) / 9), spot = sp(t, tSpot, 'pop');
  // dots: first volley lands and stays; later volleys keep streaming (fainter)
  const landed: number[][] = [], fly: number[][] = [], fresh: number[][] = [];
  const SPEED = 52;
  TARGETS.forEach((d, i) => {
    const t0 = tFire + d.h * 4, q = (t - t0) / (d.d / SPEED);
    if (q >= 1) { landed.push(d.p); if (q < 1.5) fresh.push(d.p); }
    else if (q > 0) fly.push([lerp(P[0], d.p[0], q), lerp(P[1], d.p[1], q)]);
    if (i % 4 === 0 && t > tFire + 22) {
      const q2 = (((t - tFire) / 26 + d.h) % 1) * 1.6;
      if (q2 < 1) fly.push([lerp(P[0], d.p[0], q2), lerp(P[1], d.p[1], q2)]);
    }
  });
  const rays = React.useMemo(() => TARGETS.filter((_, i) => i % 7 === 0).map((d) => `M${P[0]} ${P[1]}L${d.p[0].toFixed(0)} ${d.p[1].toFixed(0)}`).join(''), []);
  const tw = 0.85 + 0.15 * Math.sin(t / 2.3);
  const lane = (y: number, name: string, sub: string, sh: number, tag: string, col: string) => (
    <g transform={`translate(0 ${y})`}>
      <text x={130} y={-6} fontFamily={FONT} fontWeight={700} fontSize={32} fill="#fff" letterSpacing={2} opacity={rings}>{name}</text>
      <text x={130} y={30} fontFamily={FONT} fontWeight={500} fontSize={24} fill={col} opacity={rings}>{sub}</text>
      <path d="M400 34 H950" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} />
      <path d={Array.from({length: 28}, (_, i) => `M${410 + i * 20} 34 v${i % 5 === 0 ? -14 : -8}`).join('')} stroke="#fff" strokeOpacity={0.45} strokeWidth={2} />
      <circle cx={450} cy={-4} r={15 * rings} fill="none" stroke="#C9CEDA" strokeWidth={3} strokeDasharray="5 5" />
      {diff > 0 ? <g>
        <path d={`M468 -4 H${450 + (sh - 26) * diff}`} stroke={col} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${450 + (sh - 22) * diff} -4 l-14 -10 v20 Z`} fill={col} />
        <rect x={450} y={40} width={sh * diff} height={7} rx={3} fill={col} />
      </g> : null}
      <circle cx={450 + sh} cy={-4 - 60 * (1 - land)} r={12} fill={COL.dot} opacity={clamp01(land * 2)} />
      <circle cx={450 + sh} cy={-4} r={12 + 22 * clamp01((t - tLand) / 12)} fill="none" stroke={COL.dotGlow} strokeWidth={3} opacity={t >= tLand ? 1 - clamp01((t - tLand) / 12) : 0} />
      <circle cx={450 + sh} cy={-4} r={22} fill={COL.dot} opacity={0.25 * land * tw} />
      <g opacity={spot} transform={`translate(${956 - 12 * (1 - spot)} 0)`}>
        <rect x={-170} y={-36} width={170} height={48} rx={12} fill={col} opacity={0.16} stroke={col} strokeWidth={1.5} />
        <text x={-85} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={23} fill={col} letterSpacing={1.5}>{tag}</text>
      </g>
    </g>
  );
  return (
    <svg width={1680} height={2720} viewBox="-300 -300 1680 2720" style={{position: 'absolute', left: -300, top: -300}}>
      <HeadDef />
      <defs>
        <linearGradient id="s05-ti" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C6C8D0" /><stop offset="0.12" stopColor="#54565E" /><stop offset="0.45" stopColor="#9A9CA5" /><stop offset="0.8" stopColor="#34363C" /><stop offset="1" stopColor="#0B0C10" /></linearGradient>
        <linearGradient id="s05-spill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9FB4FF" stopOpacity={0.38} /><stop offset="1" stopColor="#9FB4FF" stopOpacity={0} /></linearGradient>
        <radialGradient id="s05-pool" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#3A1420" stopOpacity={0.75} /><stop offset="1" stopColor="#3A1420" stopOpacity={0} /></radialGradient>
        <radialGradient id="s05-hot" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE3E6" /><stop offset="0.35" stopColor={COL.dotGlow} stopOpacity={0.7} /><stop offset="1" stopColor={COL.dot} stopOpacity={0} /></radialGradient>
        <linearGradient id="s05-cone" gradientUnits="userSpaceOnUse" x1={P[0]} y1={0} x2={760} y2={0}><stop offset="0" stopColor={COL.dot} stopOpacity={0.34} /><stop offset="1" stopColor={COL.dot} stopOpacity={0.03} /></linearGradient>
        <pattern id="s05-hatch" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={8} height={8} fill="#22242C" /><rect width={3} height={8} fill="#474B57" /></pattern>
        <linearGradient id="s05-fade" gradientUnits="userSpaceOnUse" x1={0} y1={1130} x2={0} y2={1330}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id="s05-hm" maskUnits="userSpaceOnUse" x={300} y={400} width={1100} height={1100}><rect x={300} y={400} width={1100} height={1100} fill="url(#s05-fade)" /></mask>
      </defs>
      <ellipse cx={720} cy={860} rx={720} ry={640} fill="url(#s05-pool)" opacity={0.5 + 0.5 * fired} />
      {/* floor rule between phone and face (micro detail, no numbers) */}
      <path d="M204 1196 H1100" stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
      <path d={Array.from({length: 45}, (_, i) => `M${204 + i * 20} 1196 v${i % 5 === 0 ? 14 : 7}`).join('')} stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />
      {/* ---- the bust in profile ---- */}
      <g mask="url(#s05-hm)"><use href="#s05-h" transform={`translate(${HX} ${HY}) scale(${HU})`} style={{filter: `brightness(${(0.62 + 0.2 * fired + 0.2 * patP).toFixed(3)})`}} /></g>
      {/* ---- projection cone + rays ---- */}
      <g style={{mixBlendMode: 'screen'}} opacity={fired * (0.55 + 0.45 * flash + 0.3 * patP)}>
        <path d={`M${P[0]} ${P[1]} L720 500 L760 1120 Z`} fill="url(#s05-cone)" />
        <path d={rays} stroke={COL.dot} strokeWidth={1.6} opacity={0.3} fill="none" />
      </g>
      {/* landed dots (dense, tiny) + flying dots */}
      <path d={dotsD(landed)} stroke={COL.dot} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.2 * tw} />
      <path d={dotsD(landed)} stroke="#FF5C75" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d={dotsD(fresh)} stroke="#FFE3E6" strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d={dotsD(fly)} stroke={COL.dot} strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.35} />
      <path d={dotsD(fly)} stroke="#FFC2CA" strokeWidth={5} strokeLinecap="round" fill="none" />
      {/* skin contour */}
      <path d={SKIN} fill="none" stroke="#FFE9D2" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - skin} opacity={0.85 * skin * (1 - 0.5 * panel)} />
      {/* ---- triangulation: one ray each for nose and cheek, the flat wall, what the camera sees ---- */}
      {hero > 0 ? (
        <g>
          <g opacity={close}>
            <path d={`M${XR} 470 V1180`} stroke="#C9CEDA" strokeWidth={2.5} strokeDasharray="10 9" opacity={0.6} />
            <text x={XR + 12} y={492} fontFamily={FONT} fontWeight={600} fontSize={22} fill="#C9CEDA" letterSpacing={1.4}>FLAT WALL</text>
            <path d={`M${NOSE[0]} ${NOSE[1]} L${NW[0]} ${NW[1]} M${CHEEK[0]} ${CHEEK[1]} L${CW[0]} ${CW[1]}`} stroke={COL.dotGlow} strokeWidth={2.5} strokeDasharray="6 7" opacity={0.8} />
            <circle cx={NW[0]} cy={NW[1]} r={12} fill="none" stroke="#C9CEDA" strokeWidth={3} strokeDasharray="5 4" />
            <circle cx={CW[0]} cy={CW[1]} r={12} fill="none" stroke="#C9CEDA" strokeWidth={3} strokeDasharray="5 4" />
          </g>
          <path d={`M${P[0]} ${P[1]} L${NOSE[0]} ${NOSE[1]} M${P[0]} ${P[1]} L${CHEEK[0]} ${CHEEK[1]}`} stroke="#FF8C9C" strokeWidth={3.5} opacity={hero} strokeLinecap="round" />
          <g opacity={rings}>
            <path d={`M${CAM[0]} ${CAM[1]} L${NOSE[0]} ${NOSE[1]} M${CAM[0]} ${CAM[1]} L${CHEEK[0]} ${CHEEK[1]}`} stroke="#FFE9D2" strokeWidth={3} strokeDasharray="3 9" strokeDashoffset={t * 2.5} strokeLinecap="round" />
          </g>
          {[NOSE, CHEEK].map((h, i) => (
            <g key={i}>
              <circle cx={h[0]} cy={h[1]} r={26 * hero} fill="url(#s05-hot)" opacity={0.9} />
              <circle cx={h[0]} cy={h[1]} r={9 * hero} fill="#fff" />
              <circle cx={h[0]} cy={h[1]} r={14 + 8 * Math.sin(t / 4 + i)} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.6 * hero} />
            </g>
          ))}
          <Plate x={NOSE[0] - 104} y={NOSE[1] - 104} w={168} lines={['Closer']} size={24} o={close} pop={close} accent={COL.near} />
          <Plate x={CHEEK[0] + 30} y={CHEEK[1] + 34} w={176} lines={['Farther']} size={24} o={close} pop={close} accent={COL.far} />
        </g>
      ) : null}
      {/* ---- the phone, edge-on, with a cut-away of the TrueDepth parts ---- */}
      <g>
        <rect x={206} y={960} width={90} height={1300} fill="url(#s05-spill)" opacity={0.4 + 0.1 * Math.sin(t / 11)} />
        <rect x={38} y={452} width={30} height={200} rx={12} fill="#2A2C33" stroke="#6E7078" />
        <rect x={60} y={420} width={146} height={1900} rx={44} fill="url(#s05-ti)" stroke="#D5D7DE" strokeOpacity={0.5} strokeWidth={1.5} />
        <rect x={196} y={452} width={10} height={1800} fill="#0A1626" /><rect x={203} y={452} width={3} height={1800} fill="#9FB4FF" opacity={0.75} />
        <rect x={56} y={1000} width={6} height={130} rx={3} fill="#8E9099" />
        {/* cut-away window */}
        <rect x={72} y={470} width={124} height={420} rx={20} fill="url(#s05-hatch)" />
        <rect x={80} y={478} width={116} height={404} rx={14} fill="#07080C" stroke="#000" strokeWidth={3} />
        <rect x={84} y={484} width={10} height={392} fill="#0D2A22" /><path d="M89 490 V870" stroke="#C99A3A" strokeWidth={2} strokeDasharray="14 5" />
        {/* dot projector: laser die -> lens stack -> diffractive plate */}
        <g transform={`translate(0 ${P[1]})`}>
          <rect x={96} y={-44} width={96} height={88} rx={8} fill="#14161C" stroke="#4A4E5A" strokeWidth={1.5} />
          <rect x={100} y={-16} width={12} height={32} rx={2} fill={`rgb(${Math.round(90 + 165 * die)},${Math.round(20 + 30 * die)},${Math.round(34 + 40 * die)})`} />
          <path d="M112 -6 L186 -34 V34 L112 6 Z" fill={COL.dot} opacity={0.5 * charge * (0.7 + 0.3 * tw) + 0.4 * flash} />
          <ellipse cx={134} cy={0} rx={6} ry={24} fill="#8FB7FF" opacity={0.45} stroke="#CFE0FF" strokeWidth={1} />
          <ellipse cx={156} cy={0} rx={7} ry={30} fill="#8FB7FF" opacity={0.4} stroke="#CFE0FF" strokeWidth={1} />
          <rect x={178} y={-36} width={7} height={72} fill="#FFB3BD" opacity={0.35 + 0.65 * charge} /><path d="M181.5 -36 V36" stroke="#3A0A12" strokeWidth={7} strokeDasharray="2 4" />
          <circle cx={112} cy={0} r={20 * die} fill="url(#s05-hot)" opacity={0.9} />
          <circle cx={P[0]} cy={0} r={22 + 90 * flash} fill="url(#s05-hot)" opacity={0.35 * charge + 0.65 * flash} />
        </g>
        {/* flood illuminator (idle) */}
        <rect x={150} y={664} width={42} height={40} rx={5} fill="#1B1D25" stroke="#4A4E5A" /><rect x={182} y={670} width={8} height={28} fill="#5A0A12" />
        {/* infrared camera: lens stack -> sensor */}
        <g transform={`translate(0 ${CAM[1]})`}>
          <rect x={96} y={-50} width={96} height={100} rx={8} fill="#14161C" stroke="#4A4E5A" strokeWidth={1.5} />
          <rect x={100} y={-30} width={10} height={60} rx={2} fill="#2E6B4E" stroke="#7FE0B0" strokeOpacity={0.4 + 0.6 * rings} />
          <ellipse cx={130} cy={0} rx={6} ry={26} fill="#B39BFF" opacity={0.45} stroke="#DCD0FF" strokeWidth={1} />
          <ellipse cx={150} cy={0} rx={8} ry={34} fill="#B39BFF" opacity={0.4} stroke="#DCD0FF" strokeWidth={1} />
          <ellipse cx={172} cy={0} rx={6} ry={28} fill="#B39BFF" opacity={0.4} stroke="#DCD0FF" strokeWidth={1} />
          <circle cx={CAM[0]} cy={0} r={30} fill="#FFE9D2" opacity={0.25 * rings * tw} />
        </g>
      </g>
      <Leader d={`M215 398 V470 L176 ${P[1] - 40}`} x={176} y={P[1] - 40} o={sp(t, tDot, 'pop')} draw={eout((t - tDot) / 6)} color={COL.dot} />
      <Plate x={236} y={318} w={330} lines={['Dot projector']} size={29} o={sp(t, tDot, 'pop')} pop={sp(t, tDot, 'pop')} accent={COL.dot} active={0.3 + 0.7 * charge} />
      <Leader d={`M250 1004 V900 L190 ${CAM[1] + 40}`} x={190} y={CAM[1] + 40} o={rings} draw={eout((t - tDots) / 6)} color="#FFE9D2" />
      <Plate x={262} y={1004} w={352} lines={['Infrared camera']} size={27} o={rings} pop={rings} accent="#FFE9D2" />
      {/* ---- what the infrared camera sees: each dot against its flat-wall position ---- */}
      {panel > 0 ? (
        <g opacity={panel} transform={`translate(0 ${40 * (1 - panel)})`}>
          <rect x={90} y={1234} width={900} height={384} rx={28} fill="#000" opacity={0.4} />
          <rect x={90} y={1226} width={900} height={384} rx={28} fill="rgba(12,14,20,0.94)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.6} />
          <rect x={110} y={1228} width={860} height={1.8} fill="#fff" opacity={0.3} />
          <text x={130} y={1274} fontFamily={FONT} fontWeight={600} fontSize={24} fill="#AEB4C2" letterSpacing={2.4}>WHAT THE INFRARED CAMERA SEES</text>
          {lane(1356, 'NOSE TIP', 'closer to the phone', BIG, 'BIG SHIFT', COL.near)}
          {lane(1474, 'CHEEK', 'farther away', SMALL, 'SMALL SHIFT', COL.far)}
          <g opacity={rings}>
            <circle cx={144} cy={1570} r={10} fill="none" stroke="#C9CEDA" strokeWidth={2.5} strokeDasharray="4 4" />
            <text x={166} y={1578} fontFamily={FONT} fontSize={22} fill="#AEB4C2">on a flat wall</text>
            <circle cx={372} cy={1570} r={9} fill={COL.dot} />
            <text x={392} y={1578} fontFamily={FONT} fontSize={22} fill="#AEB4C2">on your skin</text>
            <text x={962} y={1578} textAnchor="end" fontFamily={FONT} fontSize={20} fill="#6B7180">illustration · shift exaggerated</text>
          </g>
        </g>
      ) : null}
    </svg>
  );
};
const def: WorldDef = {
  id: 'S05', home: 'projector',
  anchors: {projector: {x: 350, y: 650, zoom: 1.42}, wide: {x: 540, y: 845, zoom: 1}},
  aliases: {pattern: 'wide'},
  palette: {bg0: '#05060A', bg1: '#15121A', particles: '#FF9AA8', glow: '#FF2E4D'},
  Draw,
};
export const S05: React.FC<SceneProps> = ({t, dur, W, H, spec}) => <World def={def} t={t} dur={dur} beats={spec.beats ?? []} W={W} H={H} />;
