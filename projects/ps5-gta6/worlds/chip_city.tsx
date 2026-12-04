// The picture the GPU paints in S07 (and the small frames of S08): an ORIGINAL neon city street at night, drawn in
// code in passes - sky, skyline, road, cars, then street lights, wet-road reflections and rain. Not a game screenshot.
import React from 'react';
import {mix} from '../../../src/kit/explainer/tokens';
import {K, clamp01, lerp, outC, rnd, smooth} from './chip_kit';

export const PW = 912, PH = 936, HZ = 520, VPX = 456;
const half = (y: number) => 40 + 0.904 * (y - HZ);          // road half-width at picture row y

export type CityState = {
  t: number;
  standby: number;    // 0 = panel off, 1 = panel on (dark backlight)
  buckets: number;    // render buckets finished so far, 0..36: they lay the street's wireframe down block by block
  blank: number;      // 0 = standby, 1 = lit blank canvas
  sketch: number;     // construction lines drawn 0..1
  sky: number; skyline: number; road: number;
  cars: number[];     // 3 cars, 0..1 each
  live: number;       // design frames since the cars arrived (traffic motion)
  posts: number;      // lamp posts rise 0..1
  lamps: number[];    // 6 lamps switched on, 0..1 each (near-left, near-right, mid-left, ...)
  refl: number; rain: number;
};

const LAMPS: {x: number; y: number; h: number; arm: number; sc: number}[] = [
  {x: 112, y: 838, h: 420, arm: 78, sc: 1}, {x: 800, y: 838, h: 420, arm: -78, sc: 1},
  {x: 250, y: 690, h: 236, arm: 44, sc: 0.56}, {x: 662, y: 690, h: 236, arm: -44, sc: 0.56},
  {x: 328, y: 606, h: 122, arm: 24, sc: 0.3}, {x: 584, y: 606, h: 122, arm: -24, sc: 0.3},
];
const FAR: [number, number, number][] = [[150, 46, 96], [190, 40, 150], [236, 56, 118], [296, 38, 176], [338, 44, 92], [386, 30, 60], [500, 34, 70], [538, 46, 128], [588, 40, 190], [632, 58, 110], [694, 44, 160], [740, 40, 100]];
const NEAR: [number, number, number, number][] = [[150, 66, 258, 0], [216, 84, 186, 1], [300, 62, 124, 0], [362, 50, 72, 1], [500, 50, 82, 0], [550, 72, 146, 1], [622, 80, 214, 0], [702, 70, 276, 1]];

// render buckets (6 x 6), ranked centre-out in a spiral
const BW = PW / 6, BH = PH / 6;
const BUCKETS: number[] = (() => {
  const idx = Array.from({length: 36}, (_, i) => i);
  const key = (i: number) => { const c = (i % 6) - 2.5, r = Math.floor(i / 6) - 2.5; return Math.max(Math.abs(c), Math.abs(r)) * 10 + (Math.atan2(r, c) + Math.PI) / (2 * Math.PI + 0.01) * 9.9; };
  const order = idx.slice().sort((a, b) => key(a) - key(b));
  const rank: number[] = [];
  order.forEach((i, k) => { rank[i] = k; });
  return rank;
})();
// wireframe of the street: ground grid, building boxes with their window rows, lamp posts
const WIRE_GRID = [0.05, 0.12, 0.22, 0.36, 0.54, 0.76].map((f) => `M0 ${HZ + 416 * f} H${PW}`).join(' ') + ' ' +
  [-760, -380, -120, 250, 662, 1032, 1292, 1672].map((x) => `M${VPX} ${HZ} L${x} ${PH}`).join(' ') + ` M0 ${HZ} H${PW}`;
const WBOX: [number, number, number, number][] = [[0, 110, 150, 530], [766, 150, 146, 490], ...NEAR.map(([x, w, h]) => [x, HZ - h, w, h] as [number, number, number, number])];
const WIRE_BOX = WBOX.map(([x, y, w, h]) => `M${x} ${y} h${w} v${h} h${-w} Z`).join(' ') + ' ' + LAMPS.map((l) => `M${l.x} ${l.y} v${-l.h} h${l.arm * 1.4}`).join(' ');
const WIRE_FACE = WBOX.map(([x, y, w, h]) => Array.from({length: Math.max(1, Math.floor(h / 52))}, (_, j) => `M${x} ${y + (j + 1) * 52} h${w}`).join(' ') + ` M${x + w / 2} ${y} v${h}`).join(' ');
const WIRE_PTS: [number, number][] = [[VPX, HZ], [0, 110], [150, 110], [766, 150], [912, 150], [150, 262], [702, 244], [40, PH], [872, PH], [416, HZ], [496, HZ]];

const Car: React.FC<{id: string; x: number; y: number; w: number; k: number; front?: boolean; body: string; t: number}> = ({id, x, y, w, k, front, body, t}) => {
  if (k <= 0.01) return null;
  const yy = y + (1 - k) * w * 0.12 + Math.sin(t * 0.5 + x) * w * 0.004;
  const lamp = front ? '#FFF3CF' : K.pink, core = front ? '#FFFFFF' : '#FFD3E8';
  return (
    <g opacity={clamp01(k * 1.5)}>
      <ellipse cx={x} cy={yy} rx={w * 0.56} ry={w * 0.07} fill="#000" opacity={0.55} />
      <rect x={x - w * 0.47} y={yy - w * 0.15} width={w * 0.15} height={w * 0.15} rx={w * 0.03} fill="#07050E" />
      <rect x={x + w * 0.32} y={yy - w * 0.15} width={w * 0.15} height={w * 0.15} rx={w * 0.03} fill="#07050E" />
      <polygon points={`${x - w * 0.38},${yy - w * 0.36} ${x - w * 0.28},${yy - w * 0.61} ${x + w * 0.28},${yy - w * 0.61} ${x + w * 0.38},${yy - w * 0.36}`} fill={mix(body, '#000000', 0.45)} />
      <polygon points={`${x - w * 0.31},${yy - w * 0.385} ${x - w * 0.24},${yy - w * 0.565} ${x + w * 0.24},${yy - w * 0.565} ${x + w * 0.31},${yy - w * 0.385}`} fill={`url(#${id}-glass)`} />
      <rect x={x - w / 2} y={yy - w * 0.37} width={w} height={w * 0.3} rx={w * 0.06} fill={body} />
      <rect x={x - w / 2} y={yy - w * 0.37} width={w} height={w * 0.3} rx={w * 0.06} fill={`url(#${id}-carsh)`} />
      <rect x={x - w * 0.46} y={yy - w * 0.315} width={w * 0.27} height={w * 0.075} rx={w * 0.02} fill={lamp} />
      <rect x={x + w * 0.19} y={yy - w * 0.315} width={w * 0.27} height={w * 0.075} rx={w * 0.02} fill={lamp} />
      <rect x={x - w * 0.43} y={yy - w * 0.295} width={w * 0.14} height={w * 0.03} rx={w * 0.01} fill={core} />
      <rect x={x + w * 0.29} y={yy - w * 0.295} width={w * 0.14} height={w * 0.03} rx={w * 0.01} fill={core} />
      {front ? null : <rect x={x - w * 0.19} y={yy - w * 0.29} width={w * 0.38} height={w * 0.02} fill={K.pink} opacity={0.6} />}
      <rect x={x - w * 0.1} y={yy - w * 0.215} width={w * 0.2} height={w * 0.07} rx={w * 0.012} fill="#C9D2E3" opacity={0.75} />
      <rect x={x - w * 0.5} y={yy - w * 0.14} width={w} height={w * 0.07} rx={w * 0.02} fill="#0C0919" />
    </g>
  );
};

const palm = (x: number, y: number, h: number, lean: number, key: string) => {
  const tx = x + lean, ty = y - h, fr: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (-168 + i * 26) * Math.PI / 180, L = h * 0.42;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.55 + L * 0.42;
    fr.push(<path key={i} d={`M${tx} ${ty} Q${tx + Math.cos(a) * L * 0.62} ${ty + Math.sin(a) * L * 0.75 - L * 0.1} ${ex} ${ey}`} fill="none" stroke="#0A0518" strokeWidth={h * 0.036} strokeLinecap="round" />);
  }
  return <g key={key}><path d={`M${x} ${y} Q${x + lean * 0.2} ${y - h * 0.55} ${tx} ${ty}`} fill="none" stroke="#0A0518" strokeWidth={h * 0.042} strokeLinecap="round" />{fr}</g>;
};

/** column of horizontal dashes = a light reflected in a wet road */
const refl = (key: string, x: number, y0: number, len: number, w0: number, w1: number, c0: string, c1: string, k: number, t: number, n = 7) => {
  if (k <= 0.01) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), y = y0 + len * Math.pow(f, 1.25), w = lerp(w0, w1, f) * (0.7 + 0.6 * rnd(i * 3.1 + x));
    const jx = Math.sin(t * 0.33 + i * 1.9 + x * 0.05) * w * 0.07;
    out.push(<rect key={i} x={x - w / 2 + jx} y={y} width={w} height={Math.max(3, (len / n) * 0.46)} rx={2} fill={mix(c0, c1, f)} opacity={(1 - f * 0.8) * 0.8 * k} />);
  }
  return <g key={key}>{out}</g>;
};

export const CityDefs: React.FC<{id: string}> = ({id}) => (
  <defs>
    <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0E0730" /><stop offset="0.36" stopColor="#3A1470" /><stop offset="0.64" stopColor="#A8318F" /><stop offset="0.84" stopColor={K.pink} /><stop offset="1" stopColor={K.orange} />
    </linearGradient>
    <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0A0" /><stop offset="0.55" stopColor="#FFB03D" /><stop offset="1" stopColor="#FF6F7A" /></linearGradient>
    <linearGradient id={`${id}-road`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2148" /><stop offset="0.3" stopColor="#17132A" /><stop offset="1" stopColor="#0B0914" /></linearGradient>
    <linearGradient id={`${id}-gnd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B2A62" /><stop offset="0.35" stopColor="#221941" /><stop offset="1" stopColor="#140F28" /></linearGradient>
    <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8FC4" stopOpacity={0.75} /><stop offset="1" stopColor="#3A1470" /></linearGradient>
    <linearGradient id={`${id}-carsh`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.4" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></linearGradient>
    <linearGradient id={`${id}-wet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={K.orange} stopOpacity={0.3} /><stop offset="0.5" stopColor={K.pink} stopOpacity={0.12} /><stop offset="1" stopColor="#3A1470" stopOpacity={0} /></linearGradient>
    <radialGradient id={`${id}-pool`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE2A8" stopOpacity={0.85} /><stop offset="0.6" stopColor="#FFB86B" stopOpacity={0.3} /><stop offset="1" stopColor="#FFB86B" stopOpacity={0} /></radialGradient>
    <radialGradient id={`${id}-blank`} cx="50%" cy="46%" r="70%"><stop offset="0" stopColor="#C6D1E4" /><stop offset="1" stopColor="#8E9DBB" /></radialGradient>
    <pattern id={`${id}-px`} width={16} height={16} patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#1B2540" strokeWidth={1} opacity={0.16} /></pattern>
    <pattern id={`${id}-px2`} width={16} height={16} patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#5B7BC0" strokeWidth={1} opacity={0.16} /></pattern>
    <pattern id={`${id}-w1`} width={18} height={24} patternUnits="userSpaceOnUse"><rect x={5} y={7} width={7} height={10} fill={K.teal} opacity={0.8} /></pattern>
    <pattern id={`${id}-w2`} width={20} height={26} patternUnits="userSpaceOnUse"><rect x={5} y={6} width={8} height={11} fill={K.orange} opacity={0.75} /><rect x={5} y={19} width={8} height={4} fill={K.pink} opacity={0.4} /></pattern>
    <pattern id={`${id}-w3`} width={34} height={44} patternUnits="userSpaceOnUse"><rect x={7} y={9} width={16} height={24} fill={K.teal} opacity={0.75} /><rect x={7} y={9} width={16} height={7} fill="#B8FFF6" opacity={0.6} /></pattern>
    <pattern id={`${id}-w4`} width={36} height={46} patternUnits="userSpaceOnUse"><rect x={8} y={10} width={17} height={25} fill={K.pink} opacity={0.7} /><rect x={8} y={10} width={17} height={7} fill="#FFD3E8" opacity={0.6} /></pattern>
    <clipPath id={`${id}-pic`}><rect width={PW} height={PH} rx={6} /></clipPath>
  </defs>
);

/** the picture, local coords 0..PW x 0..PH (wrap in a translate; CityDefs must be in the same svg) */
export const CityPicture: React.FC<{id: string; st: CityState}> = ({id, st}) => {
  const {t} = st;
  const rise = (k: number, base: number, node: React.ReactNode, key: string) => (k <= 0.004 ? null : <g key={key} transform={`translate(0 ${base}) scale(1 ${k}) translate(0 ${-base})`}>{node}</g>);
  // sky: six roller columns, each a little late
  const skyCols = [0, 1, 2, 3, 4, 5].map((i) => smooth(clamp01(st.sky * 1.4 - rnd(i + 3) * 0.4)));
  const roadH = (PH - HZ) * smooth(st.road);
  const sk = [
    'M0 520 H912', 'M416 520 L40 936', 'M496 520 L872 936', 'M306 520 A150 150 0 0 1 606 520', 'M0 640 V110 H150 V640', 'M912 640 V150 H770 V640',
    'M150 520 V262 H216 V334 H300 V396 H362 V448 H412 V520', 'M500 520 V438 H550 V374 H622 V306 H702 V244 H770',
  ];
  const gb = clamp01((st.sketch - 0.42) / 0.58), gk = (i: number) => outC(clamp01(gb * 5.2 - i * 0.55));
  const adv = st.live;
  const y1 = 884 - Math.min(46, adv * 0.16), w1 = 236 * (y1 - HZ) / (884 - HZ), x1 = VPX + half(y1) * 0.5;
  const y2 = 640 + adv * 0.5, w2 = 84 * (y2 - HZ) / 120, x2 = VPX - half(y2) * 0.5;
  const y3 = 588 - Math.min(20, adv * 0.05), w3 = 46 * (y3 - HZ) / 68, x3 = VPX + half(y3) * 0.5;
  const rf = (j: number) => smooth(clamp01(st.refl * 2.4 - j * 0.14));
  const rain: React.ReactNode[] = [];
  if (st.rain > 0.01) {
    for (let i = 0; i < 64; i++) {
      const sp0 = 30 + 22 * rnd(i * 1.7), len = 34 + 40 * rnd(i * 2.3 + 5);
      const y = ((rnd(i * 5.1 + 2) * (PH + 120) + t * sp0) % (PH + 120)) - 60, x = rnd(i * 9.7 + 1) * (PW + 160) - 20 - y * 0.16;
      rain.push(<line key={i} x1={x} y1={y} x2={x - len * 0.16} y2={y + len} stroke="#D6E8FF" strokeWidth={2} strokeLinecap="round" opacity={(0.26 + 0.3 * rnd(i * 4.3)) * st.rain} />);
    }
    for (let i = 0; i < 7; i++) {
      const ph = (t / (11 + 5 * rnd(i * 3.3)) + rnd(i * 7.7)) % 1, y = 600 + rnd(i * 2.9 + 4) * 300, hw = half(y) * 0.9, x = VPX + (rnd(i * 6.1 + 9) * 2 - 1) * hw, sc = (y - HZ) / 400;
      rain.push(<ellipse key={`r${i}`} cx={x} cy={y} rx={(8 + 44 * ph) * sc} ry={(2 + 10 * ph) * sc} fill="none" stroke="#E6F0FF" strokeWidth={2} opacity={(1 - ph) * 0.5 * st.rain} />);
    }
  }
  return (
    <g clipPath={`url(#${id}-pic)`}>
      {/* panel off -> lit blank canvas */}
      <rect width={PW} height={PH} fill="#05070C" />
      <polygon points={`0,0 ${PW * 0.55},0 ${PW * 0.2},${PH} 0,${PH}`} fill="#FFFFFF" opacity={0.03} />
      {st.standby > 0.004 && st.blank < 0.999 ? (
        <g opacity={st.standby}>
          <rect width={PW} height={PH} fill="#081022" />
          {/* render buckets: a fast grid, centre-out; each finished bucket keeps its piece of the wireframe */}
          {BUCKETS.map((rank, i) => {
            const d = clamp01(st.buckets - rank);
            if (d <= 0) return null;
            const x = (i % 6) * BW, y = Math.floor(i / 6) * BH, live = st.buckets - rank < 2.2 ? 1 - (st.buckets - rank) / 2.2 : 0;
            return (
              <g key={i}>
                <rect x={x + 1.5} y={y + 1.5} width={BW - 3} height={BH - 3} fill={mix('#0E1B38', '#1C5A78', live * 0.8)} opacity={d} stroke="#1A2D55" strokeWidth={1.5} />
                {live > 0.02 ? <rect x={x + 5} y={y + 5} width={BW - 10} height={BH - 10} fill="none" stroke={mix(K.teal, '#FFFFFF', live * 0.6)} strokeWidth={5} opacity={live} /> : null}
              </g>
            );
          })}
          <clipPath id={`${id}-bk`}>
            {BUCKETS.map((rank, i) => (st.buckets - rank > 0.35 ? <rect key={i} x={(i % 6) * BW} y={Math.floor(i / 6) * BH} width={BW} height={BH} /> : null))}
          </clipPath>
          <g clipPath={`url(#${id}-bk)`} fill="none" strokeLinejoin="round">
            <path d={WIRE_GRID} stroke="#2C6FB8" strokeWidth={2} opacity={0.75} />
            <path d={WIRE_BOX} stroke={K.teal} strokeWidth={2.5} opacity={0.85} />
            <path d={WIRE_FACE} stroke={K.teal} strokeWidth={1.5} opacity={0.4} />
            <path d={`M306 ${HZ} A150 150 0 0 1 606 ${HZ}`} stroke={K.orange} strokeWidth={3} opacity={0.9} />
            <path d={`M416 ${HZ} L40 ${PH} M496 ${HZ} L872 ${PH}`} stroke="#EDE6FF" strokeWidth={3} opacity={0.8} />
            {WIRE_PTS.map(([x, y], i) => <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill="#EAFBFF" opacity={0.9} />)}
          </g>
          <rect width={PW} height={PH} fill={`url(#${id}-px2)`} />
        </g>
      ) : null}
      {st.blank > 0.004 ? (
        <g transform={`translate(0 ${PH / 2}) scale(1 ${Math.max(0.006, st.blank)}) translate(0 ${-PH / 2})`}>
          <rect width={PW} height={PH} fill={`url(#${id}-blank)`} />
          <rect width={PW} height={PH} fill={`url(#${id}-px)`} />
        </g>
      ) : null}
      {/* construction lines on the blank canvas */}
      {st.sketch > 0.004 ? sk.map((d, i) => {
        const k = clamp01((st.sketch / 0.55) * sk.length - i);
        return k <= 0 ? null : <path key={i} d={d} pathLength={1} fill="none" stroke="#2B3A5E" strokeWidth={4} strokeDasharray="1" strokeDashoffset={1 - k} opacity={0.7} />;
      }) : null}
      {/* greybox: flat blocks stand up on the sketch before any colour goes on */}
      {gb > 0.004 ? (
        <g opacity={0.92}>
          {gk(0) > 0.004 ? <polygon points={`416,${HZ} 496,${HZ} ${lerp(496, 872, gk(0))},${lerp(HZ, PH, gk(0))} ${lerp(416, 40, gk(0))},${lerp(HZ, PH, gk(0))}`} fill="#7C8BAA" /> : null}
          {gk(1) > 0.004 ? <path d={`M306 ${HZ} A150 150 0 0 1 606 ${HZ} Z`} fill="#C2CCE0" opacity={gk(1)} /> : null}
          {rise(gk(2), 640, <rect x={0} y={110} width={150} height={530} fill="#6F7E9F" />, 'g2')}
          {rise(gk(3), 640, <rect x={766} y={150} width={146} height={490} fill="#74839F" />, 'g3')}
          {NEAR.map(([x, w, h], i) => rise(gk(4 + i * 0.5), HZ, <rect x={x} y={HZ - h} width={w} height={h} fill={i % 2 ? '#8E9CBA' : '#8492B2'} />, `gn${i}`))}
        </g>
      ) : null}
      {st.sketch > 0.3 ? <rect x={VPX - 9} y={HZ - 9} width={18} height={18} fill="#34446A" opacity={0.7 * clamp01(st.sketch * 3 - 1)} /> : null}
      {/* pass 1: sky */}
      {st.sky > 0.004 ? (
        <g>
          <clipPath id={`${id}-skyc`}>{skyCols.map((k, i) => <rect key={i} x={i * 152} y={0} width={153} height={(HZ + 2) * k} />)}</clipPath>
          <g clipPath={`url(#${id}-skyc)`}>
            <rect width={PW} height={HZ + 2} fill={`url(#${id}-sky)`} />
            {Array.from({length: 16}).map((_, i) => <circle key={i} cx={rnd(i * 2.3 + 1) * PW} cy={rnd(i * 4.9 + 2) * 250 + 12} r={1.6 + rnd(i) * 1.3} fill="#FFFFFF" opacity={0.45 + 0.4 * Math.sin(t * 0.2 + i * 2.1) ** 2} />)}
            <circle cx={VPX} cy={500} r={150} fill={`url(#${id}-sun)`} />
            {[[250, 372, 300, 13], [404, 404, 330, 11], [330, 436, 250, 12], [470, 466, 220, 10]].map(([x, y, w, h], i) => <rect key={i} x={x + Math.sin(t * 0.012 + i) * 10} y={y} width={w} height={h} rx={h / 2} fill="#5B1E8C" opacity={0.6} />)}
          </g>
          {skyCols.map((k, i) => (k > 0.02 && k < 0.98 ? <rect key={i} x={i * 152 + 8} y={(HZ + 2) * k - 5} width={137} height={10} rx={3} fill="#EAFBFF" opacity={0.9} /> : null))}
        </g>
      ) : null}
      {/* pass 3 (drawn under the buildings): ground + road, wiped from the horizon towards the viewer */}
      {st.road > 0.004 ? (
        <g>
          <clipPath id={`${id}-roadc`}><rect x={0} y={HZ} width={PW} height={roadH} /></clipPath>
          <g clipPath={`url(#${id}-roadc)`}>
            <rect x={0} y={HZ} width={PW} height={PH - HZ} fill={`url(#${id}-gnd)`} />
            <polygon points={`416,${HZ} 496,${HZ} 872,${PH} 40,${PH}`} fill={`url(#${id}-road)`} />
            <path d={`M416 ${HZ} L40 ${PH} M496 ${HZ} L872 ${PH}`} stroke="#6C58A8" strokeWidth={4} fill="none" />
            {[[0.05, 0.12], [0.19, 0.31], [0.42, 0.62], [0.78, 1.05]].map(([a, b], i) => {
              const ya = HZ + 416 * a, yb = HZ + 416 * b, wa = 3 + 20 * a, wb = 3 + 20 * b;
              return <polygon key={i} points={`${VPX - wa},${ya} ${VPX + wa},${ya} ${VPX + wb},${yb} ${VPX - wb},${yb}`} fill="#EDE6FF" opacity={0.85} />;
            })}
            {st.refl > 0.004 ? <polygon points={`416,${HZ} 496,${HZ} 872,${PH} 40,${PH}`} fill="#04030A" opacity={0.3 * st.refl} /> : null}
            {st.refl > 0.004 ? <polygon points={`416,${HZ} 496,${HZ} 872,${PH} 40,${PH}`} fill={`url(#${id}-wet)`} opacity={st.refl} /> : null}
          </g>
          {st.road < 0.98 ? Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 76 + 8} y={HZ + roadH - 5} width={60} height={10} rx={3} fill="#EAFBFF" opacity={0.9} />) : null}
        </g>
      ) : null}
      {/* light pools of the lit lamps, on the road */}
      {LAMPS.map((l, i) => (st.lamps[i] > 0.01 ? <ellipse key={i} cx={l.x + l.arm * 1.3} cy={l.y + 18 * l.sc} rx={230 * l.sc} ry={56 * l.sc} fill={`url(#${id}-pool)`} opacity={st.lamps[i]} /> : null))}
      {/* wet-road reflections */}
      {refl('sun', VPX, HZ + 8, 380, 44, 170, K.orange, K.pink, rf(0), t, 11)}
      {LAMPS.map((l, i) => refl(`l${i}`, l.x + l.arm * 1.1, l.y + 24 * l.sc, 150 * l.sc + 30, 40 * l.sc + 8, 70 * l.sc + 10, '#FFE9B8', '#FFB86B', rf(1 + i) * st.lamps[i], t, 6))}
      {refl('ca', x1 - w1 * 0.32, y1 + 6, 70, w1 * 0.24, w1 * 0.3, K.pink, '#7A1E5A', rf(7) * st.cars[0], t, 5)}
      {refl('cb', x1 + w1 * 0.32, y1 + 6, 70, w1 * 0.24, w1 * 0.3, K.pink, '#7A1E5A', rf(7) * st.cars[0], t, 5)}
      {refl('cc', x2, y2 + 4, 110, w2 * 0.8, w2 * 1.1, '#FFF3CF', '#FFB86B', rf(8) * st.cars[1], t, 6)}
      {/* pass 2: skyline, flank buildings, palms - each rises from its base */}
      {FAR.map(([x, w, h], i) => rise(outC(clamp01(st.skyline * 2.2 - i * 0.07)), HZ, <><rect x={x} y={HZ - h} width={w} height={h + 2} fill="#4A2180" /><rect x={x + 3} y={HZ - h + 6} width={w - 6} height={h - 8} fill={`url(#${id}-w1)`} opacity={0.5} /></>, `f${i}`))}
      {NEAR.map(([x, w, h, v], i) => rise(outC(clamp01(st.skyline * 2.2 - 0.25 - i * 0.08)), HZ + 30, (
        <>
          <rect x={x} y={HZ - h} width={w} height={h + 30} fill="#1D0F40" />
          <rect x={x + 5} y={HZ - h + 10} width={w - 10} height={h - 14} fill={`url(#${id}-w${v ? 2 : 1})`} />
          <rect x={x} y={HZ - h} width={w} height={4} fill={v ? K.pink : K.teal} opacity={0.9} />
          {i % 3 === 0 ? <rect x={x + w / 2 - 2} y={HZ - h - 34} width={4} height={34} fill="#1D0F40" /> : null}
        </>
      ), `n${i}`))}
      {rise(outC(clamp01(st.skyline * 2.2 - 0.9)), 640, (
        <>
          <rect x={-4} y={110} width={154} height={530} fill="#130A2C" />
          <rect x={8} y={130} width={102} height={440} fill={`url(#${id}-w3)`} />
          <rect x={118} y={196} width={26} height={228} rx={4} fill={K.pink} />
          {[0, 1, 2, 3, 4].map((j) => <rect key={j} x={123} y={206 + j * 44} width={16} height={30} rx={2} fill="#3B0B28" opacity={0.75} />)}
          <rect x={-4} y={586} width={154} height={54} fill={K.teal} opacity={0.85 + 0.1 * Math.sin(t * 0.21)} />
          {[0, 1, 2].map((j) => <rect key={j} x={8 + j * 48} y={594} width={38} height={46} fill="#062A2A" opacity={0.7} />)}
          <rect x={766} y={150} width={150} height={490} fill="#130A2C" />
          <rect x={806} y={170} width={104} height={400} fill={`url(#${id}-w4)`} />
          <rect x={772} y={230} width={26} height={206} rx={4} fill={K.teal} />
          {[0, 1, 2, 3].map((j) => <rect key={j} x={777} y={240 + j * 48} width={16} height={34} rx={2} fill="#062A2A" opacity={0.75} />)}
          <rect x={766} y={586} width={150} height={54} fill={K.pink} opacity={0.85 + 0.1 * Math.sin(t * 0.17 + 2)} />
          {[0, 1, 2].map((j) => <rect key={j} x={776 + j * 46} y={594} width={36} height={46} fill="#3B0B28" opacity={0.7} />)}
        </>
      ), 'flank')}
      {rise(outC(clamp01(st.skyline * 2.2 - 1.05)), 668, <>{palm(206, 668, 250, 34, 'pl')}{palm(712, 662, 232, -30, 'pr')}</>, 'palms')}
      {/* street lamps: posts rise, heads switch on */}
      {LAMPS.map((l, i) => {
        const k = outC(clamp01(st.posts * 1.7 - (5 - i) * 0.14)), on = st.lamps[i], pw = Math.max(4, 11 * l.sc), dir = Math.sign(l.arm);
        return rise(k, l.y, (
          <>
            <rect x={l.x - pw / 2} y={l.y - l.h} width={pw} height={l.h} fill="#150E2A" />
            <rect x={l.x - pw / 2 + (dir > 0 ? pw * 0.6 : 0)} y={l.y - l.h} width={pw * 0.4} height={l.h} fill={mix('#3A2D5E', '#FFE9B8', on * 0.75)} />
            <rect x={Math.min(l.x, l.x + l.arm * 1.5)} y={l.y - l.h} width={Math.abs(l.arm) * 1.5} height={pw * 0.9} rx={pw * 0.3} fill="#150E2A" />
            <rect x={l.x + l.arm * 1.1 - 40 * l.sc} y={l.y - l.h + pw * 0.9} width={80 * l.sc} height={22 * l.sc + 2} rx={6 * l.sc} fill={mix('#241A3D', '#FFF4D6', on)} stroke={mix('#150E2A', '#FFD27A', on)} strokeWidth={2 * l.sc + 0.5} />
            <rect x={l.x - pw * 1.3} y={l.y - 12 * l.sc} width={pw * 2.6} height={12 * l.sc} fill="#150E2A" />
            {on > 0.01 ? <rect x={l.x + l.arm * 1.1 - 50 * l.sc} y={l.y - l.h + pw * 0.9 + 22 * l.sc + 4} width={100 * l.sc} height={7 * l.sc + 1} rx={3} fill="#FFE08A" opacity={0.8 * on} /> : null}
          </>
        ), `lamp${i}`);
      })}
      {/* pass 4: cars */}
      <Car id={id} x={x3} y={y3} w={w3} k={st.cars[2]} body="#3A2A7A" t={t} />
      <Car id={id} x={x2} y={y2} w={w2} k={st.cars[1]} front body="#1D4257" t={t} />
      <Car id={id} x={x1} y={y1} w={w1} k={st.cars[0]} body="#4A2FA0" t={t} />
      {rain}
      {/* glass */}
      <polygon points={`0,0 ${PW * 0.5},0 ${PW * 0.16},${PH} 0,${PH}`} fill="#FFFFFF" opacity={0.035} />
      <rect width={PW} height={PH} rx={6} fill="none" stroke="#000" strokeWidth={6} opacity={0.5} />
    </g>
  );
};

/** small finished frame for film strips (about 30 elements): sky, sun, skyline, road, one car that moves with `f` */
export const MiniCity: React.FC<{id: string; uid: string; w: number; h: number; f: number; paint?: number}> = ({id, uid, w, h, f, paint = 1}) => {
  const hz = h * 0.56, vp = w / 2, hw = (y: number) => w * 0.045 + (y - hz) * 0.93 * (w / h) * 1.0;
  const cy = h * (0.93 - 0.05 * (f % 4)), cw = w * 0.27 * (cy - hz) / (h * 0.37), cx = vp + hw(cy) * 0.5;
  const ph = h * clamp01(paint);
  return (
    <g>
      <rect width={w} height={h} rx={6} fill="#0A0D16" />
      {paint < 1 ? <rect width={w} height={h} rx={6} fill={`url(#${id}-mpx)`} /> : null}
      <clipPath id={`${id}-mc${uid}`}><rect width={w} height={ph} rx={6} /></clipPath>
      <g clipPath={`url(#${id}-mc${uid})`}>
        <rect width={w} height={hz + 1} fill={`url(#${id}-msky)`} />
        <circle cx={vp} cy={hz - h * 0.03} r={w * 0.2} fill={`url(#${id}-msun)`} />
        {[[0.16, 0.08, 0.3], [0.25, 0.09, 0.2], [0.34, 0.07, 0.07], [0.59, 0.07, 0.06], [0.66, 0.09, 0.22], [0.75, 0.09, 0.32]].map(([x, bw, bh], i) => (
          <rect key={i} x={w * x} y={hz - h * bh} width={w * bw} height={h * bh + 2} fill={i % 2 ? '#1D0F40' : '#2A1557'} />
        ))}
        <rect x={0} y={hz - h * 0.42} width={w * 0.16} height={h * 0.56} fill="#130A2C" /><rect x={w * 0.84} y={hz - h * 0.38} width={w * 0.16} height={h * 0.52} fill="#130A2C" />
        <rect x={w * 0.03} y={hz - h * 0.36} width={w * 0.09} height={h * 0.4} fill={`url(#${id}-mw)`} /><rect x={w * 0.88} y={hz - h * 0.32} width={w * 0.09} height={h * 0.36} fill={`url(#${id}-mw)`} />
        <rect x={0} y={hz} width={w} height={h - hz} fill="#221941" />
        <polygon points={`${vp - w * 0.045},${hz} ${vp + w * 0.045},${hz} ${vp + hw(h)},${h} ${vp - hw(h)},${h}`} fill="#120F22" />
        <polygon points={`${vp - 1},${hz + h * 0.04} ${vp + 1},${hz + h * 0.04} ${vp + 4},${h} ${vp - 4},${h}`} fill="#EDE6FF" opacity={0.5} />
        {[0, 1, 2, 3, 4].map((j) => <rect key={j} x={vp - w * (0.05 + j * 0.022)} y={hz + h * (0.03 + j * 0.055)} width={w * (0.1 + j * 0.044)} height={h * 0.018} rx={2} fill={j < 2 ? K.orange : K.pink} opacity={0.7 - j * 0.12} />)}
        <rect x={cx - cw / 2} y={cy - cw * 0.37} width={cw} height={cw * 0.3} rx={cw * 0.06} fill="#4A2FA0" />
        <polygon points={`${cx - cw * 0.38},${cy - cw * 0.36} ${cx - cw * 0.28},${cy - cw * 0.6} ${cx + cw * 0.28},${cy - cw * 0.6} ${cx + cw * 0.38},${cy - cw * 0.36}`} fill="#241552" />
        <rect x={cx - cw * 0.46} y={cy - cw * 0.31} width={cw * 0.27} height={cw * 0.08} rx={2} fill={K.pink} /><rect x={cx + cw * 0.19} y={cy - cw * 0.31} width={cw * 0.27} height={cw * 0.08} rx={2} fill={K.pink} />
        <rect x={cx - cw * 0.5} y={cy - cw * 0.14} width={cw} height={cw * 0.08} fill="#0C0919" />
      </g>
      {paint > 0.02 && paint < 0.98 ? <rect x={4} y={ph - 4} width={w - 8} height={7} rx={3} fill="#EAFBFF" opacity={0.9} /> : null}
    </g>
  );
};
export const MiniCityDefs: React.FC<{id: string}> = ({id}) => (
  <defs>
    <linearGradient id={`${id}-msky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E0730" /><stop offset="0.4" stopColor="#3A1470" /><stop offset="0.72" stopColor="#C23A94" /><stop offset="1" stopColor={K.orange} /></linearGradient>
    <linearGradient id={`${id}-msun`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset="0.5" stopColor="#FFA24A" /><stop offset="1" stopColor="#FF5F8A" /></linearGradient>
    <linearGradient id={`${id}-mwet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={K.orange} stopOpacity={0.55} /><stop offset="1" stopColor={K.pink} stopOpacity={0} /></linearGradient>
    <pattern id={`${id}-mw`} width={9} height={12} patternUnits="userSpaceOnUse"><rect x={2} y={3} width={4} height={6} fill={K.teal} opacity={0.8} /></pattern>
    <pattern id={`${id}-mpx`} width={12} height={12} patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.06} /></pattern>
  </defs>
);
