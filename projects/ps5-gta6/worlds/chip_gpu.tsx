// S06 - "The drawing brain is the GPU. And it has the hardest job in the box."
//   drawing/draw -> camera settles on the GPU half, "GPU" plate | brain -> the die's edge pads light in turn
//   gpu -> the 36 compute units light in a ripple (+ "36 compute units" counts up) | hardest/tough -> every CU goes
//   busy (activity blocks cycling) and the load meter fills to the top | job -> a drum counter rolls to "10 trillion"
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp, mix, shade, tint} from '../../../src/kit/explainer/tokens';
import {cueOr} from './cue';
import {Backdrop, Eyebrow, FONT, IllustrationTag, K, L3, Plate, Slab, Stage3D, Title, World3D, clamp01, lerp, rnd, seg, smooth, smoother} from './chip_kit';

const DW = 940, DH = 800, M = 56;         // die size, margin of its layer (edge pads live in the margin)
const CW = (880 - 5 * 14) / 6, CH = (640 - 5 * 14) / 6;

/** activity value 0..1 of one micro block: steps every `period` design frames, eased between steps */
const act = (seed: number, t: number, period: number, on: number) => {
  const n = Math.floor(t / period), f = t / period - n;
  const a = rnd(seed * 7.13 + n * 1.37) < on ? 1 : 0, b = rnd(seed * 7.13 + (n + 1) * 1.37) < on ? 1 : 0;
  return lerp(a, b, smooth(f * 1.6 - 0.3));
};

const GpuDie: React.FC<{id: string; t: number; lit: (i: number) => number; pulse: (i: number) => number; busy: number; pads: (d: number) => number}> = ({id, t, lit, pulse, busy, pads}) => {
  const c = K.gpu, out: React.ReactNode[] = [];
  for (let r = 0; r < 6; r++) for (let col = 0; col < 6; col++) {
    const i = r * 6 + col, x = 30 + col * (CW + 14), y = 30 + r * (CH + 14);
    const k = lit(i), pu = pulse(i);
    const base = clamp01(k * (0.5 + 0.2 * busy) + pu * 0.3);
    const bw = (CW - 20 - 14) / 3, bh = (CH - 20 - 12) / 3;
    const cells: React.ReactNode[] = [];
    for (let j = 0; j < 9; j++) {
      const idle = act(i * 9 + j, t, 7, 0.3), hot = act(i * 9 + j + 500, t, 2.4, 0.62);
      const a = k * lerp(0.25 + 0.55 * idle, 0.2 + 0.8 * hot, busy) + pu * 0.4;
      cells.push(<rect key={j} x={x + 10 + (j % 3) * (bw + 7)} y={y + 10 + Math.floor(j / 3) * (bh + 6)} width={bw} height={bh} rx={4}
                       fill={mix(mix('#1C4435', c, clamp01(a)), '#EFFFF6', clamp01(a - 0.72) * 2.2)} />);
    }
    out.push(
      <g key={i}>
        <rect x={x} y={y} width={CW} height={CH} rx={9} fill={mix('#0E2019', shade(c, 0.5), base)} stroke={mix('#1D4234', tint(c, 0.4), clamp01(k * 0.8 + pu * 0.5))} strokeWidth={2} />
        <rect x={x} y={y} width={CW} height={CH} rx={9} fill={`url(#${id}-sheen)`} opacity={0.1 + 0.3 * k} />
        {cells}
      </g>,
    );
  }
  // edge pads (in the layer margin), chase order = distance along the perimeter from the top-left corner
  const pd: React.ReactNode[] = [];
  const nx = 22, ny = 18, per = 2 * (DW + DH);
  const pad = (x: number, y: number, w: number, h: number, d: number, key: string) => {
    const k = pads(d);
    pd.push(<rect key={key} x={x} y={y} width={w} height={h} rx={3} fill={mix('#6E5A2A', tint(c, 0.3), k)} />);
  };
  for (let i = 0; i < nx; i++) {
    const x = (i + 0.5) / nx * DW;
    pad(x - 13, -34, 26, 16, x / per, `t${i}`);
    pad(x - 13, DH + 18, 26, 16, (DW + DH + (DW - x)) / per, `b${i}`);
  }
  for (let i = 0; i < ny; i++) {
    const y = (i + 0.5) / ny * DH;
    pad(DW + 18, y - 13, 16, 26, (DW + y) / per, `r${i}`);
    pad(-34, y - 13, 16, 26, (2 * DW + DH + (DH - y)) / per, `l${i}`);
  }
  const aux = clamp01(lit(17));
  return (
    <svg width={DW + 2 * M} height={DH + 2 * M} viewBox={`${-M} ${-M} ${DW + 2 * M} ${DH + 2 * M}`} style={{display: 'block'}}>
      <defs>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.5} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}-iri`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2EE6D6" stopOpacity={0.3} /><stop offset="0.5" stopColor="#3D6BFF" stopOpacity={0.04} /><stop offset="1" stopColor="#35E08A" stopOpacity={0.25} /></linearGradient>
        <pattern id={`${id}-grid`} width={16} height={16} patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#16302A" strokeWidth={1} /></pattern>
      </defs>
      {pd}
      <rect width={DW} height={DH} rx={12} fill={mix('#0B1817', c, 0.05 + 0.05 * busy)} />
      <rect width={DW} height={DH} rx={12} fill={`url(#${id}-grid)`} />
      <rect width={DW} height={DH} rx={12} fill={`url(#${id}-iri)`} opacity={0.5} />
      {out}
      {Array.from({length: 5}).map((_, i) => (
        <g key={i}>
          <rect x={30 + i * 178.5} y={690} width={166} height={80} rx={7} fill={mix('#12241D', shade(c, 0.45), aux * (0.75 + 0.25 * Math.sin(t * 0.45 + i * 1.3)))} stroke={mix('#1D4234', c, aux * 0.7)} strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5].map((j) => <rect key={j} x={42 + i * 178.5 + j * 24.5} y={702} width={17} height={56} rx={3} fill={mix('#193A2D', tint(c, 0.2), aux * act(i * 6 + j + 900, t, lerp(6, 2.5, busy), lerp(0.3, 0.7, busy)))} />)}
        </g>
      ))}
      <rect x={1.5} y={1.5} width={DW - 3} height={DH - 3} rx={11} fill="none" stroke={mix('#23463A', c, clamp01(0.25 + 0.75 * aux))} strokeWidth={4} />
    </svg>
  );
};

/** substrate around the GPU half: dot grid, trace fan-out, capacitor rows, a slice of the CPU half on the left */
const GpuSubstrate: React.FC<{id: string}> = ({id}) => (
  <svg width={2600} height={4600} viewBox="-1300 -2900 2600 4600" style={{display: 'block'}}>
    <defs>
      <pattern id={`${id}-tr`} width={170} height={170} patternUnits="userSpaceOnUse">
        <path d="M0 40 H56 L96 80 H170 M0 126 H30 L74 170 M96 0 V34 L128 66 H170 M40 170 V150 L20 130 H0" fill="none" stroke="#0F2A20" strokeWidth={7} />
        <circle cx={56} cy={40} r={7} fill="#06100C" stroke="#6B5A2C" strokeWidth={3} /><circle cx={128} cy={66} r={6} fill="#06100C" stroke="#5A4C26" strokeWidth={3} />
      </pattern>
      <pattern id={`${id}-dot`} width={30} height={30} patternUnits="userSpaceOnUse"><circle cx={15} cy={15} r={3} fill="#17402F" /></pattern>
      <pattern id={`${id}-fan`} width={20} height={20} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={6} height={20} fill="#123425" /></pattern>
      <pattern id={`${id}-fanh`} width={20} height={20} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={20} height={6} fill="#123425" /></pattern>
      <pattern id={`${id}-bump`} width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={3.6} fill="#B8963E" /></pattern>
      <pattern id={`${id}-ch`} width={64} height={50} patternUnits="userSpaceOnUse">
        <rect x={13} y={16} width={42} height={25} rx={3} fill="#000" opacity={0.45} />
        <rect x={10} y={12} width={42} height={25} rx={3} fill="#7A522B" /><rect x={10} y={12} width={10} height={25} rx={2} fill="#D6C089" /><rect x={42} y={12} width={10} height={25} rx={2} fill="#D6C089" />
        <rect x={20} y={12} width={22} height={6} fill="#A87742" />
      </pattern>
      <linearGradient id={`${id}-sg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#12382A" /><stop offset="0.5" stopColor="#0E2A1E" /><stop offset="1" stopColor="#081C14" /></linearGradient>
      <linearGradient id={`${id}-tan`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D2A445" /><stop offset="1" stopColor="#7A5A1C" /></linearGradient>
    </defs>
    <rect x={-1300} y={-2900} width={2600} height={4600} fill={`url(#${id}-sg)`} />
    <rect x={-1300} y={-1010} width={2600} height={1980} fill={`url(#${id}-dot)`} />
    {/* above the die: capacitor rows, then the substrate edge and the board beyond it (runs behind the caption pill) */}
    {[[-900, -690, 10], [-160, -690, 7], [420, -690, 12], [-1100, -850, 8], [-460, -850, 12], [440, -850, 9]].map(([x, y, n], i) => <rect key={`t${i}`} x={x} y={y} width={n * 64} height={100} fill={`url(#${id}-ch)`} />)}
    {[[-250, -640], [330, -640], [-560, -800], [340, -800]].map(([x, y], i) => (
      <g key={`tt${i}`}><rect x={x} y={y - 26} width={92} height={52} rx={6} fill={`url(#${id}-tan)`} stroke="#3B2C0C" strokeWidth={2} /><rect x={x} y={y - 26} width={16} height={52} rx={3} fill="#EBD9A0" /></g>
    ))}
    <rect x={-1300} y={-1010} width={2600} height={40} fill="#06150E" />
    <rect x={-1300} y={-2900} width={2600} height={1890} fill="#08160F" />
    <rect x={-1300} y={-2900} width={2600} height={1890} fill={`url(#${id}-tr)`} />
    {[[-1100, -1240, 13], [60, -1240, 16], [-800, -1700, 22], [-1200, -2200, 12], [100, -2200, 17]].map(([x, y, n], i) => <rect key={`b${i}`} x={x} y={y} width={n * 64} height={100} fill={`url(#${id}-ch)`} opacity={0.85} />)}
    {[[-900, -1470], [-300, -1470], [300, -1470], [900, -1470], [-600, -1960], [0, -1960], [600, -1960]].map(([x, y], i) => (
      <g key={`c${i}`} transform={`translate(${x} ${y})`}><rect x={-112} y={-100} width={236} height={236} rx={30} fill="#000" opacity={0.5} /><rect x={-120} y={-120} width={240} height={240} rx={32} fill="#1A1D22" stroke="#343A44" strokeWidth={3} /><rect x={-84} y={-84} width={168} height={168} rx={20} fill="none" stroke="#3E4550" strokeWidth={3} opacity={0.7} /></g>
    ))}
    <polygon points="-470,470 470,470 760,900 -760,900" fill={`url(#${id}-fan)`} />
    <polygon points="-470,-470 470,-470 760,-900 -760,-900" fill={`url(#${id}-fan)`} />
    <polygon points="540,-400 540,400 900,700 900,-700" fill={`url(#${id}-fanh)`} />
    {/* die well with solder bumps showing in the trench, and the CPU half next door */}
    <rect x={-1500} y={-440} width={2010} height={880} rx={16} fill="#04090A" />
    <rect x={-1500} y={-440} width={2010} height={880} rx={16} fill={`url(#${id}-bump)`} opacity={0.85} />
    <rect x={-1460} y={-400} width={960} height={800} rx={12} fill="#0B1424" stroke="#2A3A55" strokeWidth={4} />
    {[0, 1, 2, 3].map((r) => <rect key={r} x={-760} y={-370 + r * 152} width={230} height={134} rx={9} fill="#14233A" stroke="#263C5E" strokeWidth={2} />)}
    {/* capacitor rows below the die */}
    {[[-1100, 610, 9], [-420, 610, 12], [440, 610, 9], [-1100, 760, 6], [-560, 760, 7], [60, 760, 13]].map(([x, y, n], i) => <rect key={i} x={x} y={y} width={n * 64} height={100} fill={`url(#${id}-ch)`} />)}
    {[[-640, 660], [330, 660], [-90, 810], [960, 810]].map(([x, y], i) => (
      <g key={i}><rect x={x} y={y - 26} width={92} height={52} rx={6} fill={`url(#${id}-tan)`} stroke="#3B2C0C" strokeWidth={2} /><rect x={x} y={y - 26} width={16} height={52} rx={3} fill="#EBD9A0" /></g>
    ))}
    <rect x={-1300} y={930} width={2600} height={40} fill="#06150E" />
    <rect x={-1300} y={970} width={2600} height={730} fill="#07130F" />
  </svg>
);

/** two-digit mechanical drum, value 0..10 */
const Drum: React.FC<{id: string; x: number; y: number; v: number; size?: number}> = ({id, x, y, v, size = 132}) => {
  const cw = size * 0.74, ch = size * 1.12;
  const cols = [smooth(seg(v, 9, 1)), v >= 10 ? 10 : v % 10];
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}-dg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07080A" /><stop offset="0.18" stopColor="#23272E" /><stop offset="0.5" stopColor="#3A3F48" /><stop offset="0.82" stopColor="#23272E" /><stop offset="1" stopColor="#07080A" /></linearGradient>
        <linearGradient id={`${id}-ds`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.8} /><stop offset="0.3" stopColor="#000" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.85} /></linearGradient>
        {cols.map((_, i) => <clipPath key={i} id={`${id}-dc${i}`}><rect x={i * (cw + 10)} y={0} width={cw} height={ch} rx={10} /></clipPath>)}
      </defs>
      <rect x={-12} y={-12} width={2 * cw + 34} height={ch + 24} rx={18} fill="#14171C" stroke="rgba(255,255,255,0.16)" strokeWidth={1.5} />
      {cols.map((p, i) => {
        const d = Math.floor(p), f = p - d;
        return (
          <g key={i}>
            <rect x={i * (cw + 10)} y={0} width={cw} height={ch} rx={10} fill={`url(#${id}-dg)`} />
            <g clipPath={`url(#${id}-dc${i})`}>
              {[0, 1].map((n) => (
                <text key={n} x={i * (cw + 10) + cw / 2} y={ch * 0.5 + size * 0.36 + (n - f) * ch} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill="#F4F6F8">{(d + n) % 10}</text>
              ))}
            </g>
            <rect x={i * (cw + 10)} y={0} width={cw} height={ch} rx={10} fill={`url(#${id}-ds)`} />
            <rect x={i * (cw + 10) + 6} y={ch * 0.13} width={cw - 12} height={2} fill="#fff" opacity={0.12} />
          </g>
        );
      })}
    </g>
  );
};

export const S06: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, p = 's06';
  const tDraw = cueOr(b, ['drawing', 'draw'], dur, 0.05), tBrain = cueOr(b, ['brain'], dur, 0.13), tGpu = cueOr(b, ['gpu'], dur, 0.28);
  const tHard = cueOr(b, ['hardest', 'tough'], dur, 0.65), tJob = cueOr(b, ['job'], dur, 0.76);

  // camera: one eased settle onto the GPU half, then a slow dolly
  const e = smoother(seg(t, 0, 32));
  const s = Math.exp(lerp(Math.log(0.8), Math.log(0.905), e)) * (1 + 0.00044 * t), rx = lerp(26, 13, e), cy = lerp(975, 915, e), ry = 2.2 - 4.4 * (t / dur);

  const rDelay = (i: number) => Math.hypot((i % 6) - 2.5, Math.floor(i / 6) - 2.5) * 2.1;
  const lit = (i: number) => sp(t, tGpu + rDelay(i), 'pop');
  const busy = sp(t, tHard, 'settle');
  const wave = (t0: number) => (i: number) => { const x = (t - t0 - ((i % 6) + Math.floor(i / 6)) * 1.5) / 7; return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; };
  const w1 = wave(tGpu + 20), w2 = wave(tGpu + 36);
  const pulse = (i: number) => (t < tHard ? Math.max(w1(i), w2(i)) : 0) * (1 - busy);
  let nCu = 0;
  for (let i = 0; i < 36; i++) if (t >= tGpu + rDelay(i)) nCu++;

  // load meter
  const idleL = 0.07 + 0.31 * sp(t, tGpu + 3, 'settle') * (0.9 + 0.1 * Math.sin(t * 0.55));
  const load = lerp(idleL, 1, smooth(seg(t, tHard, 12)));
  const NS = 22;
  const kJob = sp(t, tJob, 'settle');
  const v = 10 * (1 - Math.pow(1 - seg(t, tJob + 3, 18), 3));

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
      <Backdrop W={W} H={H} id={p} mood="#0E3A30" />
      <Stage3D W={W} H={H} persp={2600} oy={H * 0.45}>
        <World3D x={595} y={cy} rx={rx} ry={ry} s={s}>
          <L3 w={2600} h={4600} y={-600}><GpuSubstrate id={`${p}-s`} /></L3>
          <L3 w={DW + 30} h={DH + 30} x={10} y={18} z={2} style={{borderRadius: 30, background: 'rgba(0,0,0,0.7)', filter: 'blur(16px)'}} />
          <Slab w={DW} h={DH} z0={4} z1={22} n={4} r={12} c0="#03080A" c1="#0E211C" />
          <L3 w={DW + 2 * M} h={DH + 2 * M} z={26}>
            <GpuDie id={`${p}-d`} t={t} lit={lit} pulse={pulse} busy={busy} pads={(d) => sp(t, tBrain + d * 13, 'pop') * (0.75 + 0.25 * Math.sin(t * 0.3 + d * 40))} />
          </L3>
        </World3D>
      </Stage3D>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {/* load meter */}
        <Plate x={26} y={548} w={112} h={768} k={1}>
          {Array.from({length: NS}).map((_, j) => {
            const a = clamp01(load * NS - j), col = j >= NS - 2 ? K.red : j >= NS - 6 ? K.amber : K.gpu;
            const tw = j >= NS - 2 && load > 0.97 ? 0.82 + 0.18 * Math.sin(t * 0.9 + j) : 1;
            return <rect key={j} x={18} y={676 - j * 30.4} width={76} height={22} rx={4} fill={mix('#1A2230', col, a * tw)} />;
          })}
          <Eyebrow x={57} y={742} text="LOAD" anchor="middle" size={28} track={0.06} color={mix('#9FB2CC', '#FFFFFF', busy)} />
        </Plate>
        {/* labels */}
        <Plate x={150} y={386} w={356} h={126} k={sp(t, tDraw + 2, 'settle')} accent={K.gpu}>
          <Eyebrow x={26} y={46} text="DRAWING BRAIN" color={K.gpu} size={30} />
          <Title x={24} y={104} text="GPU" size={58} />
        </Plate>
        <Plate x={522} y={386} w={424} h={126} k={sp(t, tGpu + 8, 'settle')}>
          <Eyebrow x={24} y={46} text="INSIDE IT" size={30} />
          <Title x={23} y={102} text={`${Math.max(1, nCu)} compute units`} size={42} weight={700} />
        </Plate>
        {/* about 10 trillion calculations every second */}
        <Plate x={150} y={1318} w={820} h={250} k={kJob} accent={K.gpu} rise={40}>
          <Drum id={`${p}-dr`} x={36} y={34} v={v} />
          <Title x={280} y={162} text="trillion" size={104} spacing={-2} />
          <Title x={25} y={226} text="calculations every second" size={40} weight={600} color="#DCE6F2" />
          <Eyebrow x={284} y={56} text="ABOUT" size={30} color={K.gpu} />
        </Plate>
        <IllustrationTag y={1606} />
      </svg>
    </div>
  );
};
