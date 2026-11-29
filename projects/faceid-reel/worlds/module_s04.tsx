// S04 "First, a flood illuminator washes your face in infrared light. Invisible to you. Bright as day to the sensor."
// NanoZoom: phone top (pill cut-out) -> TrueDepth module cut-away above the bust. One head splits into two views.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {NanoZoom, type NanoLevel, type NanoLevelProps} from '../../../src/kit/explainer/nano';
import {onWord, wordAt, pulseOn, type Beat} from '../../../src/kit/explainer/world';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {sp} from '../../../src/kit/explainer/tokens';
import {HeadArt, IRTONE, BUST, clamp01, lerp, smooth, eio, eout, hash, type V3} from './module_head';
import {Plate, Leader, COL, dotsD} from './module_kit';

const F = 3.6, SPAN = Math.log10(F), MY = -300, PILL_Y = -250;
const D2R = Math.PI / 180;
const VIEW = {yaw: -26 * D2R, pitch: 2 * D2R};
const LIGHT: V3 = [-0.45, -0.65, 0.6];
const PX = [-300, 0, 300];           // flood illuminator, infrared camera, dot projector

/** the three optical parts (shared by the full module and its miniature inside the pill) */
const Parts: React.FC<{flood: number; cam: number; proj: number; mini?: boolean}> = ({flood, cam, proj, mini}) => (
  <g>
    {/* flood illuminator: ceramic package + diffuser window + emitter grid */}
    <g transform={`translate(${PX[0]} ${MY})`}>
      <rect x={-80} y={-68} width={160} height={160} rx={18} fill="#06070A" />
      <rect x={-80} y={-80} width={160} height={160} rx={18} fill="url(#s04-cer)" stroke="#565B68" strokeWidth={1.5} />
      <rect x={-56} y={-56} width={112} height={112} rx={12} fill="#120508" stroke="#000" strokeWidth={3} />
      <rect x={-56} y={-56} width={112} height={112} rx={12} fill="url(#s04-emit)" opacity={0.25 + 0.75 * flood} />
      {mini ? null : <rect x={-50} y={-50} width={100} height={100} rx={8} fill="url(#s04-grid)" opacity={0.5 + 0.5 * flood} />}
      <rect x={-56} y={-56} width={112} height={112} rx={12} fill="url(#s04-hot)" opacity={flood} />
      <path d="M-50 -44 L20 -52 L-46 6 Z" fill="#fff" opacity={0.07} />
    </g>
    {/* infrared camera: threaded barrel + coated glass */}
    <g transform={`translate(${PX[1]} ${MY})`}>
      <circle cy={12} r={100} fill="#05060A" />
      <circle r={100} fill="url(#s04-metal)" stroke="#6B707C" strokeWidth={1.5} />
      {mini ? null : <circle r={91} fill="none" stroke="#0A0B0F" strokeWidth={7} strokeDasharray="3 4" />}
      <circle r={84} fill="#050608" />
      <circle r={72} fill="url(#s04-glass)" />
      <circle r={72} fill="url(#s04-warm)" opacity={cam} />
      <circle r={40} fill="#07070C" stroke="#2A2440" strokeWidth={3} />
      <circle r={17} fill="#000" stroke={`rgba(255,230,205,${0.2 + 0.7 * cam})`} strokeWidth={2} />
      <path d="M-58 -30 A66 66 0 0 1 -8 -65" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.3} />
      <ellipse cx={26} cy={30} rx={12} ry={7} fill="#9A7CFF" opacity={0.25} transform="rotate(40 26 30)" />
    </g>
    {/* dot projector: barrel + diffractive window with the dot pattern */}
    <g transform={`translate(${PX[2]} ${MY})`}>
      <circle cy={12} r={86} fill="#05060A" />
      <circle r={86} fill="url(#s04-metal)" stroke="#6B707C" strokeWidth={1.5} />
      <circle r={72} fill="#050608" />
      <rect x={-44} y={-44} width={88} height={88} rx={8} fill="#16060A" stroke="#3A1018" strokeWidth={2} />
      {mini ? null : <rect x={-40} y={-40} width={80} height={80} rx={5} fill="url(#s04-grid)" opacity={0.4 + 0.6 * proj} />}
      <path d="M-50 -34 A60 60 0 0 1 -12 -58" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.25} />
    </g>
  </g>
);
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="s04-cer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A3E4A" /><stop offset="0.5" stopColor="#1B1D25" /><stop offset="1" stopColor="#0D0E13" /></linearGradient>
    <linearGradient id="s04-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9A9EAB" /><stop offset="0.35" stopColor="#2C2F38" /><stop offset="0.65" stopColor="#5D616D" /><stop offset="1" stopColor="#15171D" /></linearGradient>
    <radialGradient id="s04-glass" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#3B2F6E" /><stop offset="0.45" stopColor="#140F2C" /><stop offset="1" stopColor="#020205" /></radialGradient>
    <radialGradient id="s04-warm" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE9D2" stopOpacity={0.85} /><stop offset="0.55" stopColor="#D9A88A" stopOpacity={0.3} /><stop offset="1" stopColor="#D9A88A" stopOpacity={0} /></radialGradient>
    <radialGradient id="s04-emit" cx="50%" cy="50%" r="70%"><stop offset="0" stopColor="#FF4762" /><stop offset="1" stopColor="#4A0914" /></radialGradient>
    <radialGradient id="s04-hot" cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#FFE3E6" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FF6B7F" stopOpacity={0.55} /><stop offset="1" stopColor="#FF2E4D" stopOpacity={0} /></radialGradient>
    <pattern id="s04-grid" width={10} height={10} patternUnits="userSpaceOnUse"><circle cx={3} cy={3} r={1.5} fill="#FFB3BD" /><circle cx={8} cy={7.5} r={1.1} fill="#FF6B7F" /></pattern>
    <pattern id="s04-hatch" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={9} height={9} fill="#1A1C23" /><rect width={3} height={9} fill="#3B3F4B" /></pattern>
    <linearGradient id="s04-ti" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B9BBC4" /><stop offset="0.06" stopColor="#4A4C54" /><stop offset="0.5" stopColor="#8F9199" /><stop offset="0.94" stopColor="#3C3E45" /><stop offset="1" stopColor="#C9CBD3" /></linearGradient>
  </defs>
);

// ---- level 0: the phone top, cropped close ---------------------------------------------------------------------------
const PhoneLevel: React.FC<NanoLevelProps> = ({t, beats}) => {
  const first = onWord(t, beats, 'first', 'settle');
  const ring = clamp01((t - wordAt(beats, 'first', 7)) / 22);
  return (
    <svg width={1400} height={2600} viewBox="-700 -1000 1400 2600" style={{position: 'absolute', left: -700, top: -1000}}>
      <Defs />
      <defs>
        <radialGradient id="s04-wp1" cx="30%" cy="12%" r="60%"><stop offset="0" stopColor="#27306E" /><stop offset="1" stopColor="#27306E" stopOpacity={0} /></radialGradient>
        <radialGradient id="s04-wp2" cx="78%" cy="30%" r="55%"><stop offset="0" stopColor="#0F5364" /><stop offset="1" stopColor="#0F5364" stopOpacity={0} /></radialGradient>
        <radialGradient id="s04-wp3" cx="45%" cy="48%" r="50%"><stop offset="0" stopColor="#4A1848" /><stop offset="1" stopColor="#4A1848" stopOpacity={0} /></radialGradient>
        <linearGradient id="s04-gloss" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0.18" stopColor="#fff" stopOpacity={0} /><stop offset="0.3" stopColor="#fff" stopOpacity={0.1} /><stop offset="0.42" stopColor="#fff" stopOpacity={0.015} /><stop offset="0.6" stopColor="#fff" stopOpacity={0.06} /><stop offset="0.7" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <radialGradient id="s04-pool" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#2B3566" stopOpacity={0.5} /><stop offset="1" stopColor="#2B3566" stopOpacity={0} /></radialGradient>
        <clipPath id="s04-scr"><rect x={-416} y={-296} width={832} height={1900} rx={128} /></clipPath>
      </defs>
      <ellipse cx={0} cy={200} rx={700} ry={900} fill="url(#s04-pool)" />
      {/* titanium body: top wall + rim + bezel + lit lock screen */}
      <rect x={-446} y={-334} width={892} height={1900} rx={154} fill="#1A1B20" />
      <rect x={-440} y={-320} width={880} height={1900} rx={150} fill="url(#s04-ti)" />
      <rect x={-440} y={-320} width={880} height={1900} rx={150} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} />
      <rect x={444} y={60} width={7} height={210} rx={3} fill="#6E7078" /><rect x={-451} y={-20} width={7} height={90} rx={3} fill="#6E7078" /><rect x={-451} y={110} width={7} height={150} rx={3} fill="#6E7078" />
      <rect x={-428} y={-308} width={856} height={1900} rx={140} fill="#010102" />
      <g clipPath="url(#s04-scr)">
        <rect x={-416} y={-296} width={832} height={1900} fill="#070912" />
        <rect x={-416} y={-296} width={832} height={1900} fill="url(#s04-wp1)" opacity={0.9 - 0.25 * first} />
        <rect x={-416} y={-296} width={832} height={1900} fill="url(#s04-wp2)" opacity={0.8 - 0.2 * first} />
        <rect x={-416} y={-296} width={832} height={1900} fill="url(#s04-wp3)" opacity={0.8} />
        {/* padlock + lock-screen plates (no text, no clock) */}
        <g transform="translate(0 -80)" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round">
          <path d="M-17 0 V-16 A17 17 0 0 1 17 -16 V0" opacity={0.92} />
          <rect x={-27} y={0} width={54} height={42} rx={10} fill="#fff" stroke="none" opacity={0.92} />
        </g>
        <rect x={-150} y={10} width={300} height={16} rx={8} fill="#fff" opacity={0.3} />
        <rect x={-90} y={44} width={180} height={12} rx={6} fill="#fff" opacity={0.16} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${250 + i * 150})`}>
            <rect x={-370} y={0} width={740} height={128} rx={34} fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.14)" />
            <rect x={-344} y={26} width={76} height={76} rx={20} fill={['#3DF5FF', '#FFB020', '#34E89E'][i]} opacity={0.5} />
            <rect x={-244} y={36} width={300 - i * 50} height={16} rx={8} fill="#fff" opacity={0.5} />
            <rect x={-244} y={72} width={470 - i * 70} height={12} rx={6} fill="#fff" opacity={0.22} />
          </g>
        ))}
        <rect x={-416} y={-296} width={832} height={1900} fill="url(#s04-gloss)" transform={`translate(${-120 + t * 5} 0)`} />
      </g>
      {/* the pill cut-out with the module miniature (matches level 1 at the hand-off) */}
      <g transform={`translate(0 ${PILL_Y})`}>
        <rect x={-470 / F} y={-125 / F} width={940 / F} height={250 / F} rx={125 / F} fill="#000" stroke="rgba(255,255,255,0.10)" strokeWidth={1.2} />
        <g transform={`scale(${1 / F}) translate(0 ${-MY})`} opacity={0.55 + 0.45 * first}><Parts flood={0.15 * first} cam={0} proj={0} mini /></g>
        <rect x={-470 / F} y={-125 / F} width={940 / F} height={250 / F} rx={125 / F} fill="none" stroke={COL.dotGlow} strokeWidth={2.5 * (1 - ring)} opacity={ring > 0 ? 1 - ring : 0}
              transform={`scale(${1 + ring * 0.5})`} />
      </g>
    </svg>
  );
};

// ---- level 1: the module cut-away over the bust -------------------------------------------------------------------
const AX = PX[0], AY = MY + 84;      // beam apex (flood window)
const PH = [[-464, -12], [12, 464]]; // final panel x ranges
const HeadDefs = React.memo(() => (
  <defs>
    <HeadArt id="s04-hb" view={VIEW} light={LIGHT} tone={BUST} />
    <HeadArt id="s04-hi" view={VIEW} light={LIGHT} tone={IRTONE} amb={0.16} />
  </defs>
));
const ModuleLevel: React.FC<NanoLevelProps> = ({t, beats}) => {
  const W = (w: string, d: number) => wordAt(beats, w, d);
  const tFlood = W('flood', 33), tIll = W('illuminator', 40), tWash = W('washes', 54), tFace = W('face', 69.5), tIr = W('infrared', 82.5),
    tLight = W('light', 95), tInv = W('invisible', 115.5), tBright = W('bright', 160), tDay = W('day', 173), tSens = W('sensor', 184.5);
  const tYou = tInv + 19.5;
  const flood = sp(t, tFlood, 'pop') * (0.82 + 0.18 * Math.sin(t / 3.2));
  const beam = eout((t - tIll) / 12);
  const wash = eio((t - tWash) / 20);
  const face = sp(t, tFace, 'settle');
  const lightP = Math.exp(-Math.max(0, t - tLight) / 9) * (t >= tLight ? 1 : 0);
  const S = eio((t - (tInv - 3)) / 24);                 // one head -> two views
  const bright = eio((t - tBright) / 12);
  const day = t >= tDay ? Math.exp(-(t - tDay) / 14) : 0;
  const sens = sp(t, tSens, 'pop');
  const you = sp(t, tYou, 'pop');
  const cover = 1 - eio((t - 20) / 14);
  // heads
  const hu = lerp(250, 150, S), hy = lerp(410, 424, S), hx = 238 * S, h0 = -42 * (1 - S);
  const clip = (i: number) => {
    const x0 = lerp(i ? 0 : -600, PH[i][0], S), x1 = lerp(i ? 600 : 0, PH[i][1], S), y0 = lerp(60, 84, S), y1 = lerp(940, 744, S);
    return {x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 30 * S};
  };
  const bustB = (0.3 + 0.34 * wash + 0.3 * face + 0.25 * lightP) * (1 - 0.3 * S);
  const expo = 0.72 + 0.5 * bright + 0.75 * day + 0.12 * sens;
  const frontY = lerp(120, 980, wash);
  const head = (x: number) => `translate(${x + h0} ${hy}) scale(${hu})`;
  const photons = React.useMemo(() => Array.from({length: 54}, (_, i) => ({a: hash(i * 3.1) * 2 - 1, ph: hash(i * 7.7), sp: 0.6 + hash(i) * 0.8})), []);
  const phD = dotsD(photons.map((p) => {
    const q = (t / 46 * p.sp + p.ph) % 1;
    return [AX + (p.a * 380 + 300) * q, AY + 1120 * q];
  }));
  const redO = beam * (1 - S) * (0.75 + 0.25 * lightP);
  return (
    <svg width={1400} height={2600} viewBox="-700 -1000 1400 2600" style={{position: 'absolute', left: -700, top: -1000}}>
      <Defs />
      <HeadDefs />
      <defs>
        <radialGradient id="s04-stage" cx="50%" cy="30%" r="75%"><stop offset="0" stopColor="#171A24" /><stop offset="1" stopColor="#05060A" /></radialGradient>
        <linearGradient id="s04-beam" gradientUnits="userSpaceOnUse" x1={0} y1={AY} x2={0} y2={920}><stop offset="0" stopColor={COL.dot} stopOpacity={0.6} /><stop offset="0.35" stopColor={COL.dot} stopOpacity={0.2} /><stop offset="1" stopColor={COL.dot} stopOpacity={0.02} /></linearGradient>
        <linearGradient id="s04-wash" gradientUnits="userSpaceOnUse" x1={0} y1={frontY - 130} x2={0} y2={frontY}><stop offset="0" stopColor="#FF4660" stopOpacity={1} /><stop offset="0.8" stopColor="#FFC2CA" stopOpacity={1} /><stop offset="1" stopColor="#FF4660" stopOpacity={0} /></linearGradient>
        <radialGradient id="s04-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={COL.dot} stopOpacity={0.4} /><stop offset="1" stopColor={COL.dot} stopOpacity={0} /></radialGradient>
        <radialGradient id="s04-bloom" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFF6EA" stopOpacity={0.95} /><stop offset="0.4" stopColor="#F2DCC4" stopOpacity={0.4} /><stop offset="1" stopColor="#F2DCC4" stopOpacity={0} /></radialGradient>
        <linearGradient id="s04-irbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A332D" /><stop offset="1" stopColor="#14110F" /></linearGradient>
        <linearGradient id="s04-spec" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6A3DFF" /><stop offset="0.14" stopColor="#2E7BFF" /><stop offset="0.28" stopColor="#22D3C5" /><stop offset="0.4" stopColor="#5BE04A" /><stop offset="0.5" stopColor="#F5E23C" /><stop offset="0.58" stopColor="#FF8A2A" /><stop offset="0.66" stopColor="#FF2E2E" /><stop offset="0.72" stopColor="#5A0A12" /><stop offset="1" stopColor="#1A0508" /></linearGradient>
        <linearGradient id="s04-cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8FA0C8" stopOpacity={0.5} /><stop offset="0.4" stopColor="#0A0C12" stopOpacity={0.92} /><stop offset="0.55" stopColor="#5A6688" stopOpacity={0.55} /><stop offset="1" stopColor="#05060A" stopOpacity={0.95} /></linearGradient>
        <mask id="s04-hm" maskUnits="userSpaceOnUse" x={-700} y={0} width={1400} height={1000}><use href="#s04-hb" transform={head(0)} /></mask>
        <clipPath id="s04-cone"><path d={`M${AX - 52} ${AY} L${AX + 52} ${AY} L470 960 L-520 960 Z`} /></clipPath>
        <clipPath id="s04-c0"><rect {...clip(0)} /></clipPath>
        <clipPath id="s04-c1"><rect {...clip(1)} /></clipPath>
        <filter id="s04-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={Math.floor(t / 2) % 40} /><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.9  0.9 0 0 0 -0.3" /></filter>
      </defs>
      <rect x={-700} y={-1000} width={1400} height={2600} fill="url(#s04-stage)" />
      {/* ---- module cut-away: hatched chassis cut, bay, flex, three parts ---- */}
      <g>
        <rect x={-560} y={-470} width={1120} height={340} rx={40} fill="#0A0B10" opacity={0.75} />
        <rect x={-492} y={MY - 133} width={984} height={290} rx={145} fill="url(#s04-hatch)" stroke="#70747F" strokeWidth={2} />
        <rect x={-470} y={MY - 125} width={940} height={250} rx={125} fill="#090A0F" stroke="#000" strokeWidth={5} />
        <rect x={-462} y={MY - 109} width={924} height={234} rx={117} fill="#11131A" />
        <path d={`M-420 ${MY + 40} H420 V${MY + 96} H-420 Z`} fill="#0D2A22" stroke="#1F5A48" strokeWidth={1.5} />
        <path d={Array.from({length: 7}, (_, i) => `M-410 ${MY + 48 + i * 7} H410`).join('')} stroke="#C99A3A" strokeWidth={1.6} opacity={0.6} fill="none"
              strokeDasharray="200 6 90 6" strokeDashoffset={-t * 2.2} />
        {[-165, -135, 150, 172, 196].map((x, i) => <rect key={i} x={x - 9} y={MY - 84 + (i % 2) * 14} width={18} height={10} rx={2} fill={i % 2 ? '#B9925A' : '#8E939F'} stroke="#1A1C22" />)}
        {[-430, 430].map((x) => <g key={x}><circle cx={x} cy={MY} r={15} fill="url(#s04-metal)" /><path d={`M${x - 8} ${MY} h16 M${x} ${MY - 8} v16`} stroke="#0A0B0F" strokeWidth={3} /></g>)}
        <circle cx={-152} cy={MY + 4} r={13} fill="#030304" stroke="#3B3F4B" strokeWidth={2} /><circle cx={152} cy={MY + 4} r={9} fill="#030304" stroke="#3B3F4B" strokeWidth={2} />
        <text x={-152} y={MY - 100} textAnchor="middle" fontFamily={MONO} fontSize={12} fill="#7C8290" letterSpacing={2}>IR-TX</text>
        <text x={152} y={MY - 100} textAnchor="middle" fontFamily={MONO} fontSize={12} fill="#7C8290" letterSpacing={2}>IR-RX</text>
        <Parts flood={flood} cam={0.12 + 0.5 * bright + 0.38 * sens} proj={0.25 + 0.2 * Math.sin(t / 9)} />
        <rect x={-470} y={MY - 125} width={940} height={250} rx={125} fill="url(#s04-cover)" opacity={cover} />
      </g>
      {/* ---- flood beam (illustration: infrared drawn as deep red) ---- */}
      <g style={{mixBlendMode: 'screen'}} clipPath="url(#s04-cone)" opacity={redO}>
        <rect x={-700} y={AY} width={1400} height={(960 - AY) * beam} fill="url(#s04-beam)" />
        {[0, 1, 2, 3, 4].map((k) => {
          const r = ((t * 13 + k * 236) % 1180);
          return <circle key={k} cx={AX} cy={AY - 60} r={r} fill="none" stroke={COL.dotGlow} strokeWidth={10} opacity={r < (960 - AY) * beam + 60 ? 0.3 * (1 - r / 1180) : 0} />;
        })}
        <path d={phD} stroke="#FFD0D6" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
      </g>
      <ellipse cx={0} cy={420} rx={420} ry={460} fill="url(#s04-halo)" opacity={(0.5 * wash + 0.5 * face + 0.5 * lightP) * (1 - S)} />
      {/* ---- the two views (one head until "Invisible") ---- */}
      <rect {...clip(0)} fill="#000" opacity={S} />
      <rect {...clip(1)} fill="url(#s04-irbg)" opacity={S} />
      <ellipse cx={238} cy={424} rx={520} ry={560} fill="url(#s04-bloom)" opacity={S * (0.1 * bright + 0.5 * day + 0.08 * sens)} style={{mixBlendMode: 'screen'}} />
      <g clipPath="url(#s04-c0)">
        <use href="#s04-hb" transform={head(-hx)} style={{filter: `brightness(${lerp(bustB, 0.11, S).toFixed(3)})`}} />
        <g opacity={1 - S}><rect x={-700} y={0} width={1400} height={1000} fill="url(#s04-wash)" mask="url(#s04-hm)" opacity={0.62 * wash} style={{mixBlendMode: 'screen'}} /></g>
      </g>
      <g clipPath="url(#s04-c1)">
        <use href="#s04-hb" transform={head(hx)} style={{filter: `brightness(${bustB.toFixed(3)})`}} opacity={S < 1 ? 1 : 0} />
        {S < 1 ? <g opacity={1 - S}><rect x={-700} y={0} width={1400} height={1000} fill="url(#s04-wash)" mask="url(#s04-hm)" opacity={0.62 * wash} style={{mixBlendMode: 'screen'}} /></g> : null}
        {S > 0 ? (
          <g opacity={S}>
            <use href="#s04-hi" transform={head(hx)} style={{filter: `brightness(${expo.toFixed(3)}) contrast(${(1.02 + 0.1 * bright).toFixed(2)})`}} />
            <ellipse cx={hx - 20} cy={hy + 20} rx={300} ry={330} fill="url(#s04-bloom)" opacity={0.12 * bright + 0.55 * day} style={{mixBlendMode: 'screen'}} />
            <rect {...clip(1)} filter="url(#s04-grain)" opacity={0.3} style={{mixBlendMode: 'overlay'}} />
            <path d={Array.from({length: 56}, (_, i) => `M12 ${88 + i * 12} H464`).join('')} stroke="#000" strokeWidth={1.2} opacity={0.16} />
          </g>
        ) : null}
      </g>
      {S > 0 ? (
        <g opacity={S}>
          <rect {...clip(0)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
          <rect {...clip(1)} fill="none" stroke={`rgba(255,236,214,${0.35 + 0.5 * bright})`} strokeWidth={2 + 2 * day} />
          {/* still on, just invisible: dashed IR rays to both views */}
          <path d={`M${AX} ${AY + 150} L-238 250 M${AX} ${AY + 150} L200 250`} stroke={COL.dot} strokeWidth={2.5} strokeDasharray="5 12" strokeDashoffset={-t * 2.4} opacity={0.5} fill="none" />
          {/* anamorphic flare on "day" */}
          <ellipse cx={238} cy={hy - 10} rx={250 + 150 * day} ry={4 + 8 * day} fill="#FFF3E2" opacity={day * 0.95} style={{mixBlendMode: 'screen'}} />
          <ellipse cx={238} cy={hy - 10} rx={10 + 26 * day} ry={170 * day} fill="#FFF3E2" opacity={day * 0.6} style={{mixBlendMode: 'screen'}} />
          {/* viewfinder brackets + exposure histogram on the sensor view */}
          <path d="M150 254 v-28 h28 M326 254 v-28 h-28 M150 514 v28 h28 M326 514 v28 h-28" transform={`translate(238 384) scale(${1.25 - 0.25 * sens}) translate(-238 -384)`} stroke="#FFF3E2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.25 + 0.75 * sens} />
          <g transform="translate(300 686)">
            {Array.from({length: 14}, (_, i) => {
              const c = lerp(3.5, 10, clamp01(bright * 0.8 + day)), hgt = 6 + 34 * Math.exp(-Math.pow((i - c) / 2.6, 2)) * (0.85 + 0.15 * Math.sin(t / 2 + i));
              return <rect key={i} x={i * 10} y={40 - hgt} width={7} height={hgt} rx={2} fill="#FFF3E2" opacity={0.75} />;
            })}
          </g>
          {/* eye with a slash on the dark view */}
          <g transform={`translate(-238 ${hy}) scale(${0.6 + 0.4 * you})`} opacity={you} fill="none" stroke="#C9CEDA" strokeWidth={6} strokeLinecap="round">
            <path d="M-62 0 Q0 -52 62 0 Q0 52 -62 0 Z" /><circle r={17} /><path d="M-56 46 L56 -46" stroke={COL.fail} strokeWidth={8} />
          </g>
          <text x={-238} y={hy + 108} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={30} fill="#8E94A3" opacity={you} letterSpacing={2}>sees nothing</text>
          <text x={238} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#FFF3E2" opacity={eout((t - tDay) / 8)} letterSpacing={2}>bright as day</text>
          <text x={-238} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={26} fill="#7C8290" opacity={you} letterSpacing={1}>total darkness</text>
          {/* infrared camera -> sensor view */}
          <path d={`M${PX[1]} -40 V24 H238 V82`} fill="none" stroke="#FFE9D2" strokeWidth={3.5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - eout((t - tSens) / 10)} opacity={0.9} />
          <circle cx={238} cy={82} r={7 * sens} fill="#FFE9D2" />
          <Plate x={-338} y={100} w={220} lines={['Your eye']} size={28} o={sp(t, tInv, 'pop')} pop={sp(t, tInv, 'pop')} accent="#8E94A3" active={1} />
          <Plate x={118} y={100} w={186} lines={['Sensor']} size={28} o={sp(t, tInv + 4, 'pop')} pop={sp(t, tInv + 4, 'pop')} accent="#FFE9D2" active={0.35 + 0.65 * Math.max(bright, sens)} />
        </g>
      ) : null}
      {/* ---- context plates around the bust (fade at the split) ---- */}
      <g opacity={(1 - S) * eout((t - 26) / 8)}>
        <g transform="translate(330 660)">
          <rect x={-120} y={-44} width={240} height={88} rx={16} fill="rgba(14,16,23,0.86)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} />
          <path d="M-84 -14 a20 20 0 1 0 18 28 a16 16 0 0 1 -18 -28 Z" fill="#C9CEDA" />
          <text x={22} y={-4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#fff" letterSpacing={1.6}>ROOM LIGHT</text>
          <text x={22} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={22} fill="#8E94A3" letterSpacing={1.6}>OFF · DARK</text>
        </g>
      </g>
      {t >= tIr - 1 ? (
        <g opacity={(1 - S) * sp(t, tIr, 'pop')} transform={`translate(-335 ${670 - 10 * (1 - sp(t, tIr, 'settle'))})`}>
          <rect x={-150} y={-62} width={300} height={124} rx={16} fill="rgba(14,16,23,0.9)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} />
          <rect x={-128} y={-36} width={256} height={26} rx={6} fill="url(#s04-spec)" />
          <rect x={56} y={-40} width={72} height={34} rx={7} fill="none" stroke={COL.dotGlow} strokeWidth={2.5} strokeDasharray="5 4" />
          <path d="M-8 0 L8 0 L0 -12 Z" fill="#fff" transform={`translate(${lerp(-60, 92, eio((t - tIr) / 12))} 6)`} />
          <text x={-128} y={38} fontFamily={FONT} fontWeight={600} fontSize={19} fill="#AEB4C2" letterSpacing={1.4}>VISIBLE</text>
          <text x={128} y={38} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={19} fill={COL.dotGlow} letterSpacing={1.4}>INFRARED</text>
        </g>
      ) : null}
      {/* ---- the three labelled parts ---- */}
      {[['Flood', 'illuminator'], ['Infrared', 'camera'], ['Dot', 'projector']].map((l, i) => {
        const at = [tFlood, 29, 26][i], p = sp(t, at, 'pop');
        const act = i === 0 ? clamp01(sp(t, tFlood, 'pop') * (1 - 0.6 * S)) : i === 1 ? 0.1 + 0.9 * Math.max(sens, 0.5 * bright) : 0.1;
        return (
          <g key={i}>
            <Leader d={`M${PX[i]} ${MY + 96} V${-142}`} x={PX[i]} y={MY + 96} o={p} draw={eout((t - at) / 6)} color={i === 1 ? '#FFE9D2' : COL.dot} />
            <Plate x={PX[i]} y={-140} w={282} lines={l} size={29} o={p} pop={p} accent={i === 1 ? '#FFE9D2' : COL.dot} active={act} />
          </g>
        );
      })}
      <text x={-470} y={920} fontFamily={FONT} fontSize={20} fill="#6B7180" opacity={beam * 0.9}>illustration · infrared drawn as red</text>
    </svg>
  );
};

const LEVELS: NanoLevel[] = [
  {id: 's04-phone', depth: 0, portal: [0, PILL_Y - MY / F], bg: '#05060A', Draw: PhoneLevel},
  {id: 's04-module', depth: SPAN, bg: '#05060A', Draw: ModuleLevel},
];
export const S04: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const beats: Beat[] = spec.beats ?? [];
  void pulseOn; void smooth;
  return <NanoZoom levels={LEVELS} keys={[{t: 0, depth: 0}, {t: 48, depth: SPAN}, {t: 211, depth: SPAN + 0.03}]} t={t} beats={beats} W={W} H={H} top="#05060A" />;
};
