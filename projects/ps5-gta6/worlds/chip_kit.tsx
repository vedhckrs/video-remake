// Shared helpers for group 'chip' (S04, S06, S07, S08): maths, backdrop, glass plates, CSS-3D stage, APU parts.
// Everything is a pure function of the design time t. No Math.random, no effects, no timers.
import React from 'react';
import {siAmd} from 'simple-icons';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {mix, shade, tint} from '../../../src/kit/explainer/tokens';

export {FONT, MONO};

export const K = {
  bg0: '#04060B', bg1: '#0A1222', ps: '#2F8CFF', cpu: '#62C8FF', gpu: '#35E08A', mem: '#8FA3B8', ssd: '#B79BFF',
  amber: '#FF9A3D', red: '#FF4D3D', pink: '#FF4FA3', orange: '#FFB03D', teal: '#2EE6D6', amd: '#ED1C24',
} as const;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const seg = (t: number, a: number, d: number) => clamp01((t - a) / Math.max(1e-3, d));
export const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
export const smoother = (x: number) => { const q = clamp01(x); return q * q * q * (q * (q * 6 - 15) + 10); };
export const outC = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- screen-space furniture --------------------------------------------------------------------------------

export const Backdrop: React.FC<{W: number; H: number; id: string; mood?: string; cy?: number; strength?: number}> = ({W, H, id, mood = '#123058', cy = 0.48, strength = 0.55}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={K.bg0} /><stop offset="1" stopColor={K.bg1} /></linearGradient>
      <radialGradient id={`${id}-mood`} cx="50%" cy={`${cy * 100}%`} r="62%"><stop offset="0" stopColor={mood} stopOpacity={strength} /><stop offset="1" stopColor={mood} stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}-bg)`} />
    <rect width={W} height={H} fill={`url(#${id}-mood)`} />
  </svg>
);

export const IllustrationTag: React.FC<{k?: number; x?: number; y?: number}> = ({k = 1, x = 54, y = 1574}) => (
  <g opacity={k}>
    <rect x={x - 14} y={y - 29} width={250} height={42} rx={8} fill="rgba(4,6,11,0.72)" />
    <text x={x} y={y} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={4.5} fill="#FFFFFF" opacity={0.6}>ILLUSTRATION</text>
  </g>
);

/** the series' callout plate: dark glass, thin border, radius 14 */
export const Plate: React.FC<{x: number; y: number; w: number; h: number; k: number; accent?: string; rise?: number; children?: React.ReactNode}> = ({x, y, w, h, k, accent, rise = 28, children}) => (k <= 0.002 ? null : (
  <g transform={`translate(${x} ${y + (1 - k) * rise})`} opacity={clamp01(k * 1.6)}>
    <rect x={2} y={10} width={w} height={h} rx={14} fill="#000000" opacity={0.38} />
    <rect width={w} height={h} rx={14} fill="rgba(10,14,22,0.82)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
    <rect x={14} y={1.5} width={w - 28} height={1.5} fill="#FFFFFF" opacity={0.1} />
    {accent ? <rect x={0.75} y={20} width={5} height={h - 40} rx={2.5} fill={accent} /> : null}
    {children}
  </g>
));
export const Eyebrow: React.FC<{x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; track?: number}> = ({x, y, text, color = '#9FB2CC', size = 28, anchor = 'start', opacity = 1, track = 0.2}) => (
  <text x={x} y={y} fontFamily={MONO} fontWeight={600} fontSize={size} letterSpacing={size * track} fill={color} textAnchor={anchor} opacity={opacity}>{text}</text>
);
export const Title: React.FC<{x: number; y: number; text: string; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; spacing?: number}> = ({x, y, text, size = 56, color = '#FFFFFF', weight = 800, anchor = 'start', opacity = 1, spacing = -0.5}) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={weight} fontSize={size} letterSpacing={spacing} fill={color} textAnchor={anchor} opacity={opacity}>{text}</text>
);

// ---- CSS-3D stage (real perspective for the 2.5D hardware) -----------------------------------------------

export const Stage3D: React.FC<{W: number; H: number; persp?: number; oy?: number; clip?: boolean; children: React.ReactNode}> = ({W, H, persp = 2600, oy, clip = true, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: clip ? 'hidden' : 'visible', perspective: `${persp}px`, perspectiveOrigin: `${W / 2}px ${oy ?? H * 0.45}px`}}>{children}</div>
);
export const World3D: React.FC<{x: number; y: number; rx?: number; ry?: number; rz?: number; s?: number; children: React.ReactNode}> = ({x, y, rx = 0, ry = 0, rz = 0, s = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transformStyle: 'preserve-3d',
               transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale3d(${s},${s},${s})`}}>{children}</div>
);
/** a flat layer centred on the world origin, lifted to z */
export const L3: React.FC<{w: number; h: number; x?: number; y?: number; z?: number; tf?: string; opacity?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({w, h, x = 0, y = 0, z = 0, tf = '', opacity, style, children}) => (
  <div style={{position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transform: `translate3d(${x}px,${y}px,${z}px) ${tf}`, opacity, ...style}}>{children}</div>
);
/** side walls of a slab, faked with stacked slices from z0 (dark) to z1 (lighter) */
export const Slab: React.FC<{w: number; h: number; x?: number; y?: number; z0: number; z1: number; n?: number; r?: number; c0: string; c1: string; tf?: string; opacity?: number}> = ({w, h, x = 0, y = 0, z0, z1, n = 4, r = 0, c0, c1, tf, opacity}) => (
  <>
    {Array.from({length: n}).map((_, i) => (
      <L3 key={i} w={w} h={h} x={x} y={y} z={lerp(z0, z1, n === 1 ? 0 : i / (n - 1))} tf={tf} opacity={opacity} style={{borderRadius: r, background: mix(c0, c1, n === 1 ? 0 : i / (n - 1))}} />
    ))}
  </>
);

// ---- APU parts (native units: substrate 1500, lid 1040, die 920 x 660) -----------------------------------

export const APU = {sub: 1500, lid: 1040, dieW: 920, dieH: 740, halfW: 460} as const;

/** dark green-black mainboard around the APU: traces, vias, cap fields, four GDDR6 packages */
export const Board: React.FC<{id: string}> = ({id}) => {
  // labelOp: the two packages below the APU sit in the Shorts bottom zone (app username/description) in S04 -> faint label
  const mem = (x: number, y: number, vertical: boolean, k: number, labelOp = 0.85) => {
    const w = vertical ? 214 : 430, h = vertical ? 430 : 214;
    return (
      <g key={k} transform={`translate(${x} ${y})`}>
        <rect x={-w / 2 + 10} y={-h / 2 + 16} width={w} height={h} rx={10} fill="#000" opacity={0.55} />
        <rect x={-w / 2 - 9} y={-h / 2 - 9} width={w + 18} height={h + 18} rx={6} fill={`url(#${id}-pad${vertical ? 'v' : 'h'})`} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={`url(#${id}-ic)`} stroke="#2B3038" strokeWidth={2} />
        <polygon points={`${-w / 2 + 8},${-h / 2 + 8} ${w * 0.1},${-h / 2 + 8} ${-w * 0.2},${h / 2 - 8} ${-w / 2 + 8},${h / 2 - 8}`} fill="#FFFFFF" opacity={0.05} />
        {labelOp > 0 ? <text x={0} y={0} transform={vertical ? 'rotate(-90)' : undefined} dy={-8} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={50} letterSpacing={6} fill="#AEB6C2" opacity={labelOp}>GDDR6</text> : null}
        <g transform={vertical ? 'rotate(-90)' : undefined} opacity={0.55}><rect x={-110} y={-26} width={220} height={9} rx={2} fill="#8FA3B8" /><rect x={-110} y={-2} width={140} height={7} rx={2} fill="#8FA3B8" opacity={0.7} /><rect x={-110} y={20} width={180} height={7} rx={2} fill="#8FA3B8" opacity={0.5} /><rect x={78} y={-4} width={32} height={32} fill="#8FA3B8" opacity={0.5} /></g>
        <circle cx={-w / 2 + 26} cy={h / 2 - 26} r={8} fill="#3A4049" />
      </g>
    );
  };
  return (
    <svg width={2600} height={8000} viewBox="-1300 -5600 2600 8000" style={{display: 'block'}}>
      <defs>
        <pattern id={`${id}-tr`} width={170} height={170} patternUnits="userSpaceOnUse">
          <path d="M0 40 H56 L96 80 H170 M0 126 H30 L74 170 M96 0 V34 L128 66 H170 M40 170 V150 L20 130 H0" fill="none" stroke="#0F2A20" strokeWidth={7} />
          <path d="M0 62 H44 L84 102 H170" fill="none" stroke="#0D231B" strokeWidth={5} />
          <circle cx={56} cy={40} r={7} fill="#06100C" stroke="#6B5A2C" strokeWidth={3} />
          <circle cx={128} cy={66} r={6} fill="#06100C" stroke="#5A4C26" strokeWidth={3} />
          <circle cx={30} cy={126} r={5} fill="#06100C" stroke="#4E4222" strokeWidth={2.5} />
        </pattern>
        <pattern id={`${id}-bc`} width={50} height={38} patternUnits="userSpaceOnUse">
          <rect x={9} y={12} width={32} height={16} rx={2} fill="#5E4023" /><rect x={9} y={12} width={7} height={16} rx={1} fill="#B9A572" /><rect x={34} y={12} width={7} height={16} rx={1} fill="#B9A572" />
          <rect x={16} y={12} width={18} height={4} fill="#8A6236" />
        </pattern>
        <pattern id={`${id}-padh`} width={22} height={22} patternUnits="userSpaceOnUse"><rect x={5} y={0} width={12} height={22} fill="#B8963E" /></pattern>
        <pattern id={`${id}-padv`} width={22} height={22} patternUnits="userSpaceOnUse"><rect x={0} y={5} width={22} height={12} fill="#B8963E" /></pattern>
        <linearGradient id={`${id}-ic`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#23272E" /><stop offset="0.45" stopColor="#0C0D10" /><stop offset="1" stopColor="#15171B" /></linearGradient>
        <radialGradient id={`${id}-bv`} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={3400}><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.42} /></radialGradient>
      </defs>
      <rect x={-1300} y={-5600} width={2600} height={8000} fill="#08160F" />
      <rect x={-1300} y={-5600} width={2600} height={8000} fill={`url(#${id}-tr)`} />
      {/* the board carries on above the APU: more capacitor fields, regulators and unmarked ICs (behind the caption pill) */}
      {[[-1100, -1720, 800, 114], [200, -1720, 900, 114], [-600, -2500, 1200, 152], [-1240, -3300, 700, 114], [300, -3300, 900, 114], [-900, -4200, 1800, 152]].map(([x, y, w, h], i) => (
        <rect key={`u${i}`} x={x} y={y} width={w} height={h} fill={`url(#${id}-bc)`} />
      ))}
      {[[-920, -2060], [-460, -2060], [0, -2060], [460, -2060], [920, -2060], [-700, -2900], [0, -2900], [700, -2900], [-920, -3760], [-300, -3760], [320, -3760], [940, -3760]].map(([x, y], i) => (
        <g key={`k${i}`} transform={`translate(${x} ${y})`}>
          <rect x={-112} y={-100} width={236} height={236} rx={30} fill="#000" opacity={0.5} />
          <rect x={-120} y={-120} width={240} height={240} rx={32} fill={`url(#${id}-ic)`} stroke="#343A44" strokeWidth={3} />
          <rect x={-84} y={-84} width={168} height={168} rx={20} fill="none" stroke="#3E4550" strokeWidth={3} opacity={0.7} />
        </g>
      ))}
      {[[-1180, -1320, 520, 114], [660, -1320, 520, 114], [-1180, 1190, 400, 152], [760, 1190, 420, 152], [-480, 1250, 960, 76], [-1240, -200, 100, 380], [1140, -160, 100, 342],
        [-900, 1800, 700, 114], [240, 1800, 700, 114]].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={`url(#${id}-bc)`} />
      ))}
      {/* round 3: no printed text on any background package (they pass the frame edges and the caption band): laser bars only */}
      {mem(-960, -330, true, 0, 0)}{mem(-960, 330, true, 1, 0)}{mem(960, -330, true, 2, 0)}{mem(960, 330, true, 3, 0)}
      {mem(-330, -1010, false, 4, 0)}{mem(330, -1010, false, 5, 0)}{mem(-330, 1010, false, 6, 0)}{mem(330, 1010, false, 7, 0)}
      <rect x={-1300} y={-5600} width={2600} height={8000} fill={`url(#${id}-bv)`} />
    </svg>
  );
};

/** top face of the green-black substrate with its rows of SMD capacitors */
export const SubstrateTop: React.FC<{id: string; s?: number}> = ({id, s = APU.sub}) => {
  const h = s / 2;
  const segs = [[-0.8, -0.3], [-0.2, 0.22], [0.34, 0.8]];
  return (
    <svg width={s} height={s} viewBox={`${-h} ${-h} ${s} ${s}`} style={{display: 'block'}}>
      <defs>
        <pattern id={`${id}-dot`} width={28} height={28} patternUnits="userSpaceOnUse"><circle cx={14} cy={14} r={2.8} fill="#17402F" /></pattern>
        <pattern id={`${id}-bump`} width={16} height={16} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={3.4} fill="#B8963E" /></pattern>
        <pattern id={`${id}-fan`} width={18} height={18} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={5} height={18} fill="#123425" /></pattern>
        <pattern id={`${id}-fanh`} width={18} height={18} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={18} height={5} fill="#123425" /></pattern>
        <pattern id={`${id}-ch`} width={52} height={40} patternUnits="userSpaceOnUse">
          <rect x={11} y={13} width={34} height={20} rx={2} fill="#000" opacity={0.45} />
          <rect x={9} y={10} width={34} height={20} rx={2} fill="#7A522B" /><rect x={9} y={10} width={8} height={20} rx={1.5} fill="#D6C089" /><rect x={35} y={10} width={8} height={20} rx={1.5} fill="#D6C089" />
          <rect x={17} y={10} width={18} height={5} fill="#A87742" />
        </pattern>
        <pattern id={`${id}-cv`} width={40} height={52} patternUnits="userSpaceOnUse">
          <rect x={13} y={11} width={20} height={34} rx={2} fill="#000" opacity={0.45} />
          <rect x={10} y={9} width={20} height={34} rx={2} fill="#7A522B" /><rect x={10} y={9} width={20} height={8} rx={1.5} fill="#D6C089" /><rect x={10} y={35} width={20} height={8} rx={1.5} fill="#D6C089" />
          <rect x={10} y={17} width={5} height={18} fill="#A87742" />
        </pattern>
        <linearGradient id={`${id}-tan`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D2A445" /><stop offset="1" stopColor="#7A5A1C" /></linearGradient>
        <linearGradient id={`${id}-sg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#12382A" /><stop offset="0.5" stopColor="#0E2A1E" /><stop offset="1" stopColor="#0A2017" /></linearGradient>
      </defs>
      <rect x={-h} y={-h} width={s} height={s} rx={30} fill={`url(#${id}-sg)`} />
      <rect x={-h + 9} y={-h + 9} width={s - 18} height={s - 18} rx={24} fill="none" stroke="#06150E" strokeWidth={18} />
      <rect x={-h + 20} y={-h + 20} width={s - 40} height={s - 40} rx={16} fill="none" stroke="#1B4A36" strokeWidth={2} opacity={0.8} />
      <rect x={-h + 40} y={-h + 40} width={s - 80} height={s - 80} fill={`url(#${id}-dot)`} />
      {/* trace fan-out from the die */}
      <polygon points={`-440,-410 440,-410 600,-610 -600,-610`} fill={`url(#${id}-fan)`} opacity={0.9} />
      <polygon points={`-440,410 440,410 600,610 -600,610`} fill={`url(#${id}-fan)`} opacity={0.9} />
      <polygon points={`-510,-340 -510,340 -610,560 -610,-560`} fill={`url(#${id}-fanh)`} opacity={0.9} />
      <polygon points={`510,-340 510,340 610,560 610,-560`} fill={`url(#${id}-fanh)`} opacity={0.9} />
      {/* capacitor rows (two deep) on all four sides, with gaps */}
      {segs.map(([a, b], i) => (
        <g key={i}>
          <rect x={a * h} y={-h + 44} width={Math.floor(((b - a) * h) / 52) * 52} height={80} fill={`url(#${id}-ch)`} />
          <rect x={a * h} y={h - 124} width={Math.floor(((b - a) * h) / 52) * 52} height={80} fill={`url(#${id}-ch)`} />
          <rect x={-h + 44} y={a * h} width={80} height={Math.floor(((b - a) * h) / 52) * 52} fill={`url(#${id}-cv)`} />
          <rect x={h - 124} y={a * h} width={80} height={Math.floor(((b - a) * h) / 52) * 52} fill={`url(#${id}-cv)`} />
        </g>
      ))}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
        <g key={i}>
          <rect x={sx * (h - 150) - 38} y={sy * (h - 84) - 22} width={76} height={44} rx={5} fill={`url(#${id}-tan)`} stroke="#3B2C0C" strokeWidth={2} />
          <rect x={sx * (h - 150) - 38} y={sy * (h - 84) - 22} width={14} height={44} rx={3} fill="#EBD9A0" />
        </g>
      ))}
      <polygon points={`${-h + 48},${h - 48} ${-h + 48},${h - 110} ${-h + 110},${h - 48}`} fill="#C9A24A" />
      {/* where the lid sits: dull adhesive frame */}
      <rect x={-540} y={-540} width={1080} height={1080} rx={62} fill="none" stroke="#1D2E27" strokeWidth={30} />
      <rect x={-500} y={-400} width={1000} height={800} rx={14} fill="#04090A" opacity={0.8} />
      <rect x={-500} y={-400} width={1000} height={800} rx={14} fill={`url(#${id}-bump)`} opacity={0.9} />
    </svg>
  );
};

/** the lid's seam: adhesive pads that light in turn (left = CPU blue, right = GPU green) */
export const SeamRing: React.FC<{lit: (d: number) => number; fade?: number}> = ({lit, fade = 1}) => {
  const R = 540, n = 15, bl = 52, out: React.ReactNode[] = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1;                     // -1..1 along the side
      const p = u * (R - 70);
      const [x, y, vert] = side === 0 ? [p, R, false] : side === 1 ? [p, -R, false] : side === 2 ? [-R, p, true] : [R, p, true];
      // distance from the bottom centre, 0..1 (bottom -> up the sides -> top centre)
      const d = side === 0 ? Math.abs(u) * 0.25 : side === 1 ? 1 - Math.abs(u) * 0.25 : 0.25 + (1 - (u + 1) / 2) * 0.5;
      const k = lit(d) * fade;
      const col = x < 0 ? K.cpu : K.gpu;
      out.push(<rect key={`${side}-${i}`} x={x - (vert ? 9 : bl / 2)} y={y - (vert ? bl / 2 : 9)} width={vert ? 18 : bl} height={vert ? bl : 18} rx={4}
                     fill={mix('#22342D', tint(col, 0.25), k)} />);
    }
  }
  return <svg width={1140} height={1140} viewBox="-570 -570 1140 1140" style={{display: 'block'}}>{out}</svg>;
};

/** brushed-metal lid top with the real AMD mark laser-etched in the middle; `glint` 0..1 sweeps a specular band */
export const LidTop: React.FC<{id: string; glint?: number; sheen?: number}> = ({id, glint = -1, sheen = 0.5}) => {
  const s = APU.lid, h = s / 2, k = 23;
  const gx = lerp(-900, 900, glint);
  const dm: React.ReactNode[] = [];
  for (let i = 0; i < 64; i++) if (rnd(i * 3.7 + 1) > 0.42 || i % 8 === 0 || i < 8) dm.push(<rect key={i} x={(i % 8) * 9} y={Math.floor(i / 8) * 9} width={9} height={9} fill="#5E6672" />);
  return (
    <svg width={s} height={s} viewBox={`${-h} ${-h} ${s} ${s}`} style={{display: 'block'}}>
      <defs>
        <linearGradient id={`${id}-lg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DADFE6" /><stop offset="0.45" stopColor="#B9BFC9" /><stop offset="1" stopColor="#8E96A3" /></linearGradient>
        <linearGradient id={`${id}-fl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B7BDC7" /><stop offset="1" stopColor="#737B88" /></linearGradient>
        <pattern id={`${id}-br1`} width={600} height={7} patternUnits="userSpaceOnUse"><rect x={0} y={1} width={600} height={1.2} fill="#FFFFFF" opacity={0.16} /><rect x={0} y={4.2} width={600} height={1.2} fill="#20262E" opacity={0.1} /></pattern>
        <pattern id={`${id}-br2`} width={600} height={19} patternUnits="userSpaceOnUse"><rect x={0} y={3} width={600} height={2} fill="#FFFFFF" opacity={0.13} /><rect x={0} y={12} width={600} height={2.4} fill="#20262E" opacity={0.08} /></pattern>
        <linearGradient id={`${id}-gl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.85} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.3} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <clipPath id={`${id}-cp`}><rect x={-h + 64} y={-h + 64} width={s - 128} height={s - 128} rx={54} /></clipPath>
      </defs>
      <rect x={-h} y={-h} width={s} height={s} rx={48} fill={`url(#${id}-fl)`} />
      <rect x={-h + 3} y={-h + 3} width={s - 6} height={s - 6} rx={46} fill="none" stroke="#E9EDF2" strokeWidth={3} opacity={0.7} />
      {/* raised plateau: shadow, face, brushing, bevel */}
      <rect x={-h + 70} y={-h + 76} width={s - 128} height={s - 128} rx={54} fill="#3A404B" opacity={0.55} />
      <rect x={-h + 64} y={-h + 64} width={s - 128} height={s - 128} rx={54} fill={`url(#${id}-lg)`} />
      <g clipPath={`url(#${id}-cp)`}>
        <rect x={-h} y={-h} width={s} height={s} fill={`url(#${id}-br1)`} />
        <rect x={-h} y={-h} width={s} height={s} fill={`url(#${id}-br2)`} />
        <rect x={-260} y={-900} width={300} height={1800} fill={`url(#${id}-sh)`} opacity={sheen} transform="rotate(24)" />
        {glint > 0 && glint < 1 ? <rect x={gx - 130} y={-900} width={260} height={1800} fill={`url(#${id}-gl)`} transform="rotate(24)" /> : null}
      </g>
      <rect x={-h + 66} y={-h + 66} width={s - 132} height={s - 132} rx={52} fill="none" stroke="#F4F6F9" strokeWidth={3} opacity={0.75} />
      <rect x={-h + 64} y={-h + 64} width={s - 128} height={s - 128} rx={54} fill="none" stroke="#5B6370" strokeWidth={2} opacity={0.6} />
      {/* laser-etched AMD mark */}
      <g transform={`translate(${-12 * k} ${-12 * k}) scale(${k})`}>
        <path d={siAmd.path} fill="#6E0E12" transform="translate(0.07 0.09)" />
        <path d={siAmd.path} fill={K.amd} />
      </g>
      <rect x={-150} y={104} width={300} height={5} fill="#69717D" opacity={0.7} />
      <rect x={-104} y={122} width={208} height={5} fill="#69717D" opacity={0.5} />
      <g transform={`translate(${h - 220} ${h - 220})`} opacity={0.75}>{dm}</g>
      <circle cx={-h + 132} cy={h - 132} r={12} fill="#7B8390" />
    </svg>
  );
};

type HalfProps = {id: string; lit: (i: number) => number; aux: number; rim: number; dim?: number; t: number};

const CELL_BG = '#101C30';
const HH = APU.dieH;
/** left die half = CPU: 8 core blocks (2 x 4), cache strip, I/O strip. Local size 460 x 740. */
export const CpuHalf: React.FC<HalfProps> = ({id, lit, aux, rim, dim = 0, t}) => {
  const c = K.cpu, cores: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let col = 0; col < 2; col++) {
    const i = r * 2 + col;
    const x = 26 + col * 212, y = 26 + r * 142.5, w = 196, h = 126;
    const k = lit(i) * (0.94 + 0.06 * Math.sin(t * 0.5 + i * 1.7));
    const body = mix('#182B48', c, 0.95 * k), det = mix('#24406A', shade(c, 0.62), k);
    cores.push(
      <g key={i}>
        <rect x={x} y={y} width={w} height={h} rx={9} fill={body} stroke={mix('#263C5E', tint(c, 0.55), k)} strokeWidth={2} />
        <rect x={x} y={y} width={w} height={h} rx={9} fill={`url(#${id}-sheen)`} opacity={0.15 + 0.5 * k} />
        <rect x={x + 12} y={y + 12} width={104} height={h - 24} rx={5} fill={det} />
        {[0, 1, 2, 3, 4].map((b) => <rect key={b} x={x + 20} y={y + 22 + b * 18} width={88 - (b % 2) * 22 - (b === 4 ? 30 : 0)} height={8} rx={2} fill={mix('#2A456C', tint(c, 0.5), k)} />)}
        {[0, 1, 2, 3].map((b) => <rect key={`q${b}`} x={x + 126 + (b % 2) * 31} y={y + 12 + Math.floor(b / 2) * 30} width={26} height={24} rx={3} fill={det} />)}
        <text x={x + w - 14} y={y + h - 13} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={30} fill={mix('#3D5C88', '#06223A', k)}>{i + 1}</text>
      </g>,
    );
  }
  return (
    <svg width={460} height={HH} style={{display: 'block'}}>
      <defs>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}-iri`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3D6BFF" stopOpacity={0.35} /><stop offset="0.5" stopColor="#7B4DFF" stopOpacity={0.05} /><stop offset="1" stopColor="#2EE6D6" stopOpacity={0.22} /></linearGradient>
        <pattern id={`${id}-grid`} width={14} height={14} patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#1A2740" strokeWidth={1} /></pattern>
      </defs>
      <rect width={460} height={HH} rx={10} fill={mix(CELL_BG, c, 0.07 * rim)} />
      <rect width={460} height={HH} rx={10} fill={`url(#${id}-grid)`} />
      <rect width={460} height={HH} rx={10} fill={`url(#${id}-iri)`} opacity={0.5} />
      {cores}
      {Array.from({length: 8}).map((_, i) => (
        <rect key={i} x={26 + i * 51.7} y={596} width={46} height={64} rx={5} fill={mix('#16263F', shade(c, 0.8), aux * (0.8 + 0.2 * Math.sin(t * 0.7 + i)))} stroke={mix('#263C5E', c, aux)} strokeWidth={1.5} />
      ))}
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={26 + i * 69.3} y={676} width={61.6} height={38} rx={4} fill={mix('#1A2436', '#5E7696', aux * 0.6)} />)}
      <rect x={1.5} y={1.5} width={457} height={HH - 3} rx={9} fill="none" stroke={mix('#2A3A55', c, rim)} strokeWidth={3 + rim * 2} />
      {dim > 0.005 ? <rect width={460} height={HH} rx={10} fill="#03060C" opacity={dim} /> : null}
    </svg>
  );
};

/** right die half = GPU: 36 compute-unit blocks (6 x 6). Local size 460 x 740. */
export const GpuHalf: React.FC<HalfProps> = ({id, lit, aux, rim, dim = 0, t}) => {
  const c = K.gpu, cus: React.ReactNode[] = [];
  const cw = (408 - 5 * 10) / 6, ch = (634 - 5 * 10) / 6;
  for (let r = 0; r < 6; r++) for (let col = 0; col < 6; col++) {
    const i = r * 6 + col, x = 26 + col * (cw + 10), y = 26 + r * (ch + 10);
    const k = lit(i) * (0.9 + 0.1 * Math.sin(t * 0.6 + col * 0.9 + r * 1.3));
    const det = mix('#1F463A', shade(c, 0.55), k);
    cus.push(
      <g key={i}>
        <rect x={x} y={y} width={cw} height={ch} rx={6} fill={mix('#123026', c, 0.95 * k)} stroke={mix('#25594A', tint(c, 0.55), k)} strokeWidth={1.5} />
        <rect x={x} y={y} width={cw} height={ch} rx={6} fill={`url(#${id}-sheen)`} opacity={0.12 + 0.5 * k} />
        <rect x={x + 8} y={y + 10} width={cw - 16} height={14} rx={3} fill={det} />
        <rect x={x + 8} y={y + 32} width={(cw - 22) / 2} height={ch - 44} rx={3} fill={det} />
        <rect x={x + 14 + (cw - 22) / 2} y={y + 32} width={(cw - 22) / 2} height={ch - 44} rx={3} fill={det} />
      </g>,
    );
  }
  return (
    <svg width={460} height={HH} style={{display: 'block'}}>
      <defs>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}-iri`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2EE6D6" stopOpacity={0.3} /><stop offset="0.5" stopColor="#3D6BFF" stopOpacity={0.04} /><stop offset="1" stopColor="#35E08A" stopOpacity={0.25} /></linearGradient>
        <pattern id={`${id}-grid`} width={14} height={14} patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#16302A" strokeWidth={1} /></pattern>
      </defs>
      <rect width={460} height={HH} rx={10} fill={mix('#0C1A1A', c, 0.07 * rim)} />
      <rect width={460} height={HH} rx={10} fill={`url(#${id}-grid)`} />
      <rect width={460} height={HH} rx={10} fill={`url(#${id}-iri)`} opacity={0.5} />
      {cus}
      {Array.from({length: 4}).map((_, i) => <rect key={i} x={26 + i * 104.7} y={676} width={94} height={38} rx={4} fill={mix('#15261F', shade(c, 0.6), aux * (0.8 + 0.2 * Math.sin(t * 0.7 + i)))} stroke={mix('#1F4A3A', c, aux)} strokeWidth={1.5} />)}
      <rect x={1.5} y={1.5} width={457} height={HH - 3} rx={9} fill="none" stroke={mix('#23463A', c, rim)} strokeWidth={3 + rim * 2} />
      {dim > 0.005 ? <rect width={460} height={HH} rx={10} fill="#03060C" opacity={dim} /> : null}
    </svg>
  );
};
