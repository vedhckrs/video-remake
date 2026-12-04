// Shared parts for the 'verdict' group (S09, S14, S15, S17): maths, background, glass plates, the PS5 / PS5 Pro
// console drawing, the "200+ GB" game block and the "16 GB" GDDR6 chip. Everything is a pure function of t.
import React from 'react';
import {siPlaystation5, siRockstargames} from 'simple-icons';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {alpha, mix, shade, tint} from '../../../src/kit/explainer/tokens';
import {cue, type Beat} from './cue';

export {FONT, MONO};

// ---- colours (brief: shared look) ----------------------------------------------------------------------
export const COL = {
  bg0: '#04060B', bg1: '#0A1222', ps: '#2F8CFF', cpu: '#62C8FF', gpu: '#35E08A', steel: '#8FA3B8', ssd: '#B79BFF',
  amber: '#FF9A3D', red: '#FF4D3D', pink: '#FF4FA3', orange: '#FFB03D', teal: '#2EE6D6', rockstar: '#FCAF17',
} as const;

// ---- maths ---------------------------------------------------------------------------------------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** quintic ease-in-out: zero velocity AND acceleration at both ends (camera moves, needle sweeps) */
export const eio = (t: number, at: number, d: number) => { const c = clamp01((t - at) / Math.max(0.001, d)); return c * c * c * (c * (c * 6 - 15) + 10); };
export const outC = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const inC = (x: number) => Math.pow(clamp01(x), 3);
export const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** light pulse: smooth attack (`up` frames) then exponential release; 0 before `at` */
export const bump = (t: number, at: number, up = 3, down = 9) => (at < 0 || t <= at ? 0 : t < at + up ? smooth((t - at) / up) : Math.exp(-(t - at - up) / down));
/** one smooth press: 0 -> 1 -> 0 over `d` frames */
export const press = (t: number, at: number, d = 14) => (at < 0 || t <= at || t >= at + d ? 0 : Math.pow(Math.sin(((t - at) / d) * Math.PI), 2));

/** the LAST occurrence of a word (for "2nd" cues that exist once in one voice) */
export const cueLast = (beats: Beat[] | undefined, words: string[], d = -1) => {
  let f = d;
  for (let n = 0; n < 6; n++) { const c = cue(beats, words, n, -1); if (c < 0) break; f = c; }
  return f;
};
/** cue with a fallback frame */
export const cueF = (beats: Beat[] | undefined, words: string[], fallback: number, n = 0) => { const f = cue(beats, words, n, -1); return f >= 0 ? f : fallback; };

/** spring-in transform for a thing that arrives: rises 26 px and scales from 0.94 */
export const arrive = (k: number, cx: number, cy: number, rise = 26) =>
  `translate(${cx} ${cy + (1 - k) * rise}) scale(${0.94 + 0.06 * k}) translate(${-cx} ${-cy})`;

// ---- background ----------------------------------------------------------------------------------------
/**
 * A whole room, edge to edge (round 3: the picture fills 0-100 % of the frame, no top fade): night-navy gradient,
 * a far wall of tall rack panels with small lights, a ceiling with two emissive light panels, a glossy floor with
 * perspective seams, softly lit tiles and two rows of floor lights (blocks lighting in turn).
 */
export const Bg: React.FC<{p: string; t: number; accent: string; floorY: number; washY?: number; wash?: number; vx?: number; ceilY?: number}> = ({p, t, accent, floorY, washY, wash = 0.11, vx = 540, ceilY = 300}) => {
  const wy = washY ?? floorY - 380;
  const yb = (j: number) => floorY + (1920 - floorY) * Math.pow(j / 7, 1.7), xs = (c: number, y: number) => vx + c * 95 * (1 + 2.4 * ((y - floorY) / (1930 - floorY)));
  const cy = (j: number) => ceilY - (ceilY + 40) * Math.pow(j / 5, 1.6), cx = (c: number, y: number) => vx + c * 95 * (1 + 2.4 * ((ceilY - y) / (ceilY + 40)));
  return (
    <g>
      <defs>
        <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A14" /><stop offset="0.5" stopColor={COL.bg1} /><stop offset="1" stopColor="#070C18" /></linearGradient>
        <radialGradient id={`${p}-wash`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={accent} stopOpacity={wash} /><stop offset="0.6" stopColor={accent} stopOpacity={wash * 0.3} /><stop offset="1" stopColor={accent} stopOpacity={0} /></radialGradient>
        <linearGradient id={`${p}-floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101B31" /><stop offset="0.4" stopColor="#0A1120" /><stop offset="1" stopColor="#060A14" /></linearGradient>
        <linearGradient id={`${p}-ceil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070B15" /><stop offset="1" stopColor="#0D1628" /></linearGradient>
        <linearGradient id={`${p}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.05} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.018} /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${p}-bg)`} />
      {/* far wall: tall rack panels from ceiling to floor, slow parallax, small lights lighting in turn */}
      {Array.from({length: 10}).map((_, i) => {
        const w = 104 + rnd(i * 3.3) * 70, x = -160 + i * 150 + rnd(i * 7.1) * 30 - t * 0.12, n = 5 + Math.floor(rnd(i * 2.1) * 4);
        return (
          <g key={i}>
            <rect x={x} y={ceilY + 6} width={w} height={floorY - ceilY - 6} rx={8} fill={`url(#${p}-wall)`} />
            <rect x={x} y={ceilY + 6} width={3} height={floorY - ceilY - 6} fill="#FFFFFF" opacity={0.04} />
            {Array.from({length: n}).map((__, j) => {
              const yy = ceilY + 60 + ((floorY - ceilY - 140) * (j + rnd(i * 5 + j) * 0.5)) / n, on = Math.max(0, Math.sin(t * 0.09 + i * 1.9 - j * 0.9));
              return <rect key={j} x={x + 14} y={yy} width={(w - 28) * (0.35 + 0.6 * rnd(i * 9 + j * 3))} height={12} rx={3} fill={j % 3 === 0 ? accent : '#9FB8E8'} opacity={0.05 + 0.12 * on} />;
            })}
          </g>
        );
      })}
      <ellipse cx={540} cy={wy} rx={780} ry={640} fill={`url(#${p}-wash)`} />
      {/* ceiling with two emissive light panels */}
      <rect x={-300} y={-300} width={1680} height={ceilY + 300} fill={`url(#${p}-ceil)`} />
      {Array.from({length: 13}).map((_, i) => { const k = i - 6; return <line key={i} x1={vx + k * 95} y1={ceilY} x2={vx + k * 95 * 3.4} y2={-40} stroke="#000" strokeOpacity={0.4} strokeWidth={2.5} />; })}
      {[1, 2, 3, 4].map((j) => <rect key={j} x={-300} y={cy(j)} width={1680} height={2.5} fill="#000" opacity={0.35} />)}
      {[-3, 2].map((c, i) => {
        const y0 = cy(1) - 4, y1 = cy(3) + 4;
        return <path key={i} d={`M${cx(c, y0) + 6} ${y0} L${cx(c + 1, y0) - 6} ${y0} L${cx(c + 1, y1) - 8} ${y1} L${cx(c, y1) + 8} ${y1} Z`} fill={i ? '#BFD4FF' : tint(accent, 0.5)} opacity={0.2 + 0.05 * Math.sin(t * 0.08 + i * 2)} />;
      })}
      <rect x={-300} y={ceilY} width={1680} height={3} fill="#FFFFFF" opacity={0.06} />
      {/* floor */}
      <rect x={-300} y={floorY} width={1680} height={2220 - floorY} fill={`url(#${p}-floor)`} />
      <rect x={-300} y={floorY} width={1680} height={3} fill="#FFFFFF" opacity={0.08} />
      {Array.from({length: 13}).map((_, i) => { const k = i - 6; return <line key={i} x1={vx + k * 95} y1={floorY} x2={vx + k * 95 * 3.4} y2={1930} stroke="#000" strokeOpacity={0.45} strokeWidth={2.5} />; })}
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-300} y={yb(i + 1)} width={1680} height={2.5} fill="#000" opacity={0.42} />)}
      {/* tiles lit softly in turn */}
      {Array.from({length: 20}).map((_, i) => {
        const r = Math.floor(rnd(i * 3.9) * 7), kk = Math.floor(rnd(i * 7.3) * 12) - 6, y0 = yb(r) + 3, y1 = yb(r + 1) - 1;
        return <path key={i} d={`M${xs(kk, y0) + 3} ${y0} L${xs(kk + 1, y0) - 3} ${y0} L${xs(kk + 1, y1) - 3} ${y1} L${xs(kk, y1) + 3} ${y1} Z`} fill={i % 4 ? '#8FB4FF' : accent} opacity={0.025 + 0.05 * Math.max(0, Math.sin(t * 0.07 + i * 1.7))} />;
      })}
      {/* floor lights: two rows of blocks, lighting in turn outward from the middle */}
      {[4, 6].map((r, ri) => Array.from({length: 10}).map((_, i) => {
        const c = i - 5, y0 = yb(r) + (yb(r + 1) - yb(r)) * 0.36, y1 = yb(r) + (yb(r + 1) - yb(r)) * 0.62, on = 0.5 + 0.5 * Math.sin(t * 0.16 - Math.abs(c + 0.5) * 0.8 - ri * 1.4);
        return <path key={`${r}-${i}`} d={`M${xs(c, y0) + 14} ${y0} L${xs(c + 1, y0) - 14} ${y0} L${xs(c + 1, y1) - 16} ${y1} L${xs(c, y1) + 16} ${y1} Z`} fill={mix('#17233A', i % 3 === ri ? accent : '#7FA6F0', 0.2 + 0.5 * on)} opacity={0.3 + 0.25 * on} />;
      }))}
      {/* slow motes (depth) */}
      {Array.from({length: 12}).map((_, i) => {
        const q = (rnd(i * 9.1) + t * (0.0012 + rnd(i) * 0.0012)) % 1, sz = 5 + rnd(i * 4.3) * 7;
        return <rect key={i} x={40 + rnd(i * 6.7) * 1000 + Math.sin(t * 0.02 + i) * 10} y={floorY - 40 - q * (floorY - ceilY - 60)} width={sz} height={sz} rx={1.5} fill={i % 3 ? '#FFFFFF' : accent} opacity={(0.05 + rnd(i * 2.2) * 0.07) * Math.sin(q * Math.PI)} />;
      })}
    </g>
  );
};

// ---- glass plate (series callout language) ---------------------------------------------------------------
export const Glass: React.FC<{x: number; y: number; w: number; h: number; r?: number; o?: number; stroke?: string; fill?: string}> = ({x, y, w, h, r = 14, o = 1, stroke = 'rgba(255,255,255,0.18)', fill = 'rgba(10,14,22,0.82)'}) => (
  <g opacity={o}>
    <rect x={x + 4} y={y + 10} width={w} height={h} rx={r} fill="#000" opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={1.5} />
    <rect x={x + 14} y={y + 1.5} width={w - 28} height={1.5} fill="#FFFFFF" opacity={0.16} />
  </g>
);

export const Plate: React.FC<{
  x: number; y: number; w: number; h: number; eyebrow?: string; title?: string; ts?: number; es?: number; accent?: string;
  k?: number; align?: 'left' | 'center'; titleFill?: string; children?: React.ReactNode;
}> = ({x, y, w, h, eyebrow, title, ts = 48, es = 28, accent = '#9FB4CC', k = 1, align = 'left', titleFill = '#FFFFFF', children}) => {
  if (k <= 0.001) return null;
  const tx = align === 'center' ? x + w / 2 : x + 24, anchor = align === 'center' ? 'middle' : 'start';
  const ey = eyebrow ? y + 22 + es : y, ty = title ? (eyebrow ? ey + ts * 1.02 + 8 : y + h / 2 + ts * 0.35) : 0;
  return (
    <g transform={arrive(k, x + w / 2, y + h / 2)} opacity={Math.min(1, k * 1.7)}>
      <Glass x={x} y={y} w={w} h={h} />
      {eyebrow ? <text x={tx} y={ey} textAnchor={anchor} fontFamily={MONO} fontWeight={600} fontSize={es} letterSpacing={es * 0.14} fill={accent}>{eyebrow}</text> : null}
      {title ? <text x={tx} y={ty} textAnchor={anchor} fontFamily={FONT} fontWeight={700} fontSize={ts} fill={titleFill} letterSpacing={-0.5}>{title}</text> : null}
      {children}
    </g>
  );
};

/** simple-icons mark in a box of `size` px */
export const Mark: React.FC<{path: string; x: number; y: number; size: number; fill: string; o?: number}> = ({path, x, y, size, fill, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${size / 24})`} opacity={o}><path d={path} fill={fill} /></g>
);
export const ROCKSTAR = siRockstargames.path;
export const PS5LOGO = siPlaystation5.path;

// ---- PS5 / PS5 Pro console (upright, seen slightly from the front-left) ---------------------------------
const WING_L = 'M101 4 C80 10 52 22 26 44 C20 50 18 60 19 72 L40 372 C41 380 46 384 54 385 L100 390 C95 300 91 140 101 4 Z';
const WING_R = 'M153 4 C164 10 176 22 184 40 C186 46 187 54 186 62 L170 372 C169 380 164 385 158 386 L154 390 C158 300 161 140 153 4 Z';

/**
 * Console in a 200 x 400 local box, scaled to height `h`; (x, y) = top-left of that box.
 * `run` 0..1 = how far the light strip has run from the bottom; `glow` 0..1 = extra strip brightness.
 */
export const Ps5: React.FC<{id: string; x: number; y: number; h: number; pro?: boolean; run?: number; glow?: number; strip?: string; shadow?: number}> = ({
  id, x, y, h, pro = false, run = 1, glow = 0, strip = COL.ps, shadow = 1,
}) => {
  const s = h / 400, N = 14;
  // the strips follow the wings' inner edges (the same beziers as WING_L / WING_R), bottom (f = 0) to top (f = 1)
  const edge = (side: 0 | 1, f: number): [number, number] => {
    const u = 1 - f, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
    const X = side === 0 ? [101, 91, 95, 100] : [153, 161, 158, 154];
    return [a * X[0] + b * X[1] + c * X[2] + d * X[3] + (side === 0 ? 2.3 : -2.3), a * 4 + b * 140 + c * 300 + d * 390];
  };
  const seg = (side: 0 | 1) => Array.from({length: N}).map((_, i) => {
    const lit = clamp01(run * N - i), g = 0.012;
    const [x0, y0] = edge(side, 0.02 + (i / N) * 0.93 + g * 0.2), [x1, y1] = edge(side, 0.02 + ((i + 1) / N) * 0.93 - g * 0.2);
    return <path key={`${side}-${i}`} d={`M${x0 - 2} ${y0} L${x0 + 2} ${y0} L${x1 + 2} ${y1} L${x1 - 2} ${y1} Z`} fill={mix(shade(strip, 0.3), tint(strip, 0.25 + 0.45 * glow), lit)} />;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}-wl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#AEB7C4" /><stop offset="0.55" stopColor="#E9EDF2" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <linearGradient id={`${id}-wr`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F4F6F9" /><stop offset="1" stopColor="#9BA5B4" /></linearGradient>
        <linearGradient id={`${id}-wv`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} /><stop offset="0.5" stopColor="#0A1630" stopOpacity={0} /><stop offset="1" stopColor="#0A1630" stopOpacity={0.3} /></linearGradient>
        <linearGradient id={`${id}-core`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#05060A" /><stop offset="0.22" stopColor="#1B202B" /><stop offset="0.34" stopColor="#0A0C12" /><stop offset="1" stopColor="#020305" /></linearGradient>
        <linearGradient id={`${id}-lit`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={strip} stopOpacity={0} /><stop offset="1" stopColor={strip} stopOpacity={0.34} /></linearGradient>
        <clipPath id={`${id}-cl`}><path d={WING_L} /></clipPath>
        <clipPath id={`${id}-cr`}><path d={WING_R} /></clipPath>
      </defs>
      {/* contact shadow + stand */}
      <ellipse cx={116} cy={397} rx={104} ry={11} fill="#000" opacity={0.55 * shadow} />
      <ellipse cx={122} cy={391} rx={62} ry={9} fill="#07090D" />
      <ellipse cx={122} cy={389} rx={62} ry={8} fill="#141922" />
      <ellipse cx={122} cy={388.5} rx={54} ry={6} fill="#0A0D13" />
      {/* black core: top recess between the wing tips, then the glossy front */}
      <path d="M101 8 L153 8 L151 30 L103 30 Z" fill="#030407" />
      {Array.from({length: 5}).map((_, i) => <rect key={i} x={108 + i * 8.4} y={12} width={4.2} height={15} rx={1.5} fill="#11151D" />)}
      <path d="M101 26 L153 26 L160 200 L156 389 L98 390 L93 200 Z" fill={`url(#${id}-core)`} />
      <rect x={110} y={34} width={5} height={340} rx={2.5} fill="#FFFFFF" opacity={0.1} />
      <rect x={137} y={60} width={2} height={300} rx={1} fill="#FFFFFF" opacity={0.05} />
      {/* disc slot, ports, buttons */}
      <rect x={128} y={236} width={3.4} height={96} rx={1.7} fill="#000" stroke="#2A303B" strokeWidth={0.7} />
      <rect x={120} y={344} width={7} height={15} rx={1.6} fill="#000" stroke="#394150" strokeWidth={0.8} />
      <rect x={132} y={346} width={7} height={11} rx={3} fill="#000" stroke="#394150" strokeWidth={0.8} />
      <rect x={121} y={364} width={3} height={8} rx={1.5} fill="#2B323E" /><rect x={134} y={364} width={3} height={8} rx={1.5} fill="#2B323E" />
      {/* the real PlayStation 5 logo (Simple Icons), white on the black core, reading up the core */}
      <g transform="translate(127 142) rotate(-90) scale(6.1) translate(-12 -12)"><path d={PS5LOGO} fill="#FFFFFF" opacity={0.95} /></g>
      {/* white wings */}
      <path d={WING_L} fill={`url(#${id}-wl)`} />
      <path d={WING_L} fill={`url(#${id}-wv)`} />
      <path d="M62 30 C54 120 60 280 70 384" fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.6} />
      <path d="M58 32 C50 120 56 280 66 384" fill="none" stroke="#5B6779" strokeOpacity={0.22} strokeWidth={3} />
      <path d={WING_R} fill={`url(#${id}-wr)`} />
      <path d={WING_R} fill={`url(#${id}-wv)`} />
      {pro ? (
        <g>
          <g clipPath={`url(#${id}-cl)`}>{[0, 1, 2].map((i) => <path key={i} d={`M10 ${186 + i * 21} L102 ${176 + i * 21} L102 ${186.5 + i * 21} L10 ${196.5 + i * 21} Z`} fill="#0A0C11" />)}
            {[0, 1, 2].map((i) => <path key={`h${i}`} d={`M10 ${197 + i * 21} L102 ${187 + i * 21} L102 ${188.4 + i * 21} L10 ${198.4 + i * 21} Z`} fill="#FFFFFF" opacity={0.7} />)}</g>
          <g clipPath={`url(#${id}-cr)`}>{[0, 1, 2].map((i) => <path key={i} d={`M150 ${176 + i * 21} L192 ${180 + i * 21} L192 ${190.5 + i * 21} L150 ${186.5 + i * 21} Z`} fill="#0A0C11" />)}</g>
        </g>
      ) : null}
      {/* light from the strips on the wing edges */}
      <g clipPath={`url(#${id}-cl)`} opacity={(0.35 + 0.65 * glow) * clamp01(run * 1.4)}><rect x={78} y={lerp(390, 0, clamp01(run))} width={24} height={400} fill={`url(#${id}-lit)`} /></g>
      {/* PlayStation-blue light strips: blocks lighting in turn, bottom to top */}
      {seg(0)}{seg(1)}
      <path d={WING_L} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={0.8} />
    </g>
  );
};

// ---- GTA 6 PS5 game case (2.5D): plastic shell only - the official box cover is laid on the front by the scene ----
// The cover (public/ps5-gta6/img/gta6_ps5_box.jpg, 817 x 1000) is a real image: shown unaltered (uniform scale, no
// overlay, no recolour), never wider than ~820 px, always with the credit "Image: Rockstar Games".
export const BOX_SRC = 'ps5-gta6/img/gta6_ps5_box.jpg';
export const CASE = {w: 640 * 0.817, h: 640, dx: 24, dy: 17, rim: 6};   // cover aspect 817 : 1000, never stretched

/** (x, y) = top-left of the cover on the front face. Draws the blue-grey plastic shell around / behind the cover. */
export const GameCase: React.FC<{id: string; x: number; y: number}> = ({id, x, y}) => {
  const {w, h, dx, dy, rim: r} = CASE, W2 = w + 2 * r, H2 = h + 2 * r;
  return (
    <g transform={`translate(${x - r} ${y - r})`}>
      <defs>
        <linearGradient id={`${id}-cr`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7F9CC2" /><stop offset="0.45" stopColor="#4A6288" /><stop offset="1" stopColor="#2C3C58" /></linearGradient>
        <linearGradient id={`${id}-ct`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#A9C2E2" /><stop offset="1" stopColor="#5D7BA6" /></linearGradient>
        <linearGradient id={`${id}-cf`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B4CBE8" /><stop offset="0.5" stopColor="#6F8DB6" /><stop offset="1" stopColor="#4A6288" /></linearGradient>
      </defs>
      {/* right edge (the opening side): two halves, a seam and two clasps */}
      <path d={`M${W2} 5 L${W2 + dx} ${5 - dy} L${W2 + dx} ${H2 - dy - 5} L${W2} ${H2 - 5} Z`} fill={`url(#${id}-cr)`} />
      <path d={`M${W2 + dx * 0.5 - 1} ${6 - dy * 0.5} L${W2 + dx * 0.5 + 1} ${6 - dy * 0.5} L${W2 + dx * 0.5 + 1} ${H2 - dy * 0.5 - 6} L${W2 + dx * 0.5 - 1} ${H2 - dy * 0.5 - 6} Z`} fill="#1B273C" opacity={0.75} />
      {[0.22, 0.74].map((f, i) => <path key={i} d={`M${W2 + 4} ${H2 * f} L${W2 + dx - 4} ${H2 * f - dy * 0.7} L${W2 + dx - 4} ${H2 * f - dy * 0.7 + 42} L${W2 + 4} ${H2 * f + 42} Z`} fill="#22314A" opacity={0.8} />)}
      <path d={`M${W2} 5 L${W2 + 3} ${5 - 2} L${W2 + 3} ${H2 - 7} L${W2} ${H2 - 5} Z`} fill="#FFFFFF" opacity={0.45} />
      {/* top edge */}
      <path d={`M5 0 L${5 + dx} ${-dy} L${W2 + dx} ${-dy} L${W2} 0 Z`} fill={`url(#${id}-ct)`} />
      <path d={`M${5 + dx * 0.5} ${-dy * 0.5 - 1} L${W2 + dx * 0.5} ${-dy * 0.5 - 1} L${W2 + dx * 0.5} ${-dy * 0.5 + 1} L${5 + dx * 0.5} ${-dy * 0.5 + 1} Z`} fill="#22314A" opacity={0.6} />
      {/* front rim of the shell (the cover sits inside it) */}
      <rect x={0} y={0} width={W2} height={H2} rx={9} fill={`url(#${id}-cf)`} />
      <rect x={1} y={1} width={W2 - 2} height={H2 - 2} rx={8} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.5} />
      <rect x={r - 1} y={r - 1} width={w + 2} height={h + 2} rx={4} fill="#0A0D14" />
    </g>
  );
};

// ---- "16 GB" GDDR6 memory chip ---------------------------------------------------------------------------
export const CHIP = {w: 260, h: 130};

/** (x, y) = top-left of the chip face. `pads` 0..1 = how many gold pads are lit (lighting in turn); `hi` = plate highlight. */
export const MemChip: React.FC<{id: string; x: number; y: number; pads?: number; hi?: number; sweep?: number}> = ({id, x, y, pads = 0, hi = 0, sweep = -1}) => {
  const {w, h} = CHIP, n = 15, dx = 12, dy = 9;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#232831" /><stop offset="0.4" stopColor="#0B0D12" /><stop offset="1" stopColor="#040507" /></linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C2CFDD" /><stop offset="0.5" stopColor={COL.steel} /><stop offset="1" stopColor="#6B7E94" /></linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F1D58A" /><stop offset="1" stopColor="#9A7424" /></linearGradient>
        <linearGradient id={`${id}-sw`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.5} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
        <clipPath id={`${id}-c`}><rect x={0} y={0} width={w} height={h} rx={8} /></clipPath>
      </defs>
      {/* thickness: top and right faces */}
      <path d={`M4 0 L${dx + 4} ${-dy} L${w + dx} ${-dy} L${w} 0 Z`} fill="#1A1E26" />
      <path d={`M${w} 0 L${w + dx} ${-dy} L${w + dx} ${h - dy - 4} L${w} ${h - 4} Z`} fill="#06070A" />
      {/* gold pads along the long edges (they light in turn) */}
      {Array.from({length: n}).map((_, i) => {
        const on = clamp01(pads * n - i), px = 12 + i * ((w - 24) / n);
        return (
          <g key={i}>
            <rect x={px} y={h - 3} width={(w - 24) / n - 5} height={11} rx={1.5} fill={`url(#${id}-g)`} />
            <rect x={px} y={h - 3} width={(w - 24) / n - 5} height={11} rx={1.5} fill="#FFF3C4" opacity={0.75 * on} />
            <rect x={px + dx * 0.4} y={-dy * 0.4 - 6} width={(w - 24) / n - 5} height={6} rx={1.5} fill="#B8923C" />
          </g>
        );
      })}
      {Array.from({length: 5}).map((_, i) => <rect key={i} x={-8} y={14 + i * 22} width={10} height={13} rx={1.5} fill={`url(#${id}-g)`} />)}
      {/* glossy black body */}
      <rect x={0} y={0} width={w} height={h} rx={8} fill={`url(#${id}-b)`} stroke="#3A414E" strokeWidth={1.5} />
      <g clipPath={`url(#${id}-c)`}>
        <path d={`M0 0 L${w * 0.62} 0 L${w * 0.3} ${h} L0 ${h} Z`} fill="#FFFFFF" opacity={0.05} />
        {sweep >= 0 && sweep <= 1 ? <rect x={lerp(-160, w + 30, sweep)} y={-20} width={130} height={h + 40} fill={`url(#${id}-sw)`} transform="skewX(-18)" /> : null}
      </g>
      <circle cx={18} cy={h - 18} r={5} fill="#000" stroke="#4A5260" strokeWidth={1} />
      <text x={16} y={32} fontFamily={FONT} fontWeight={600} fontSize={22} letterSpacing={3} fill="#C9D1DC" opacity={0.82}>GDDR6</text>
      <rect x={w - 76} y={16} width={60} height={5} rx={2} fill="#C9D1DC" opacity={0.3} /><rect x={w - 56} y={26} width={40} height={5} rx={2} fill="#C9D1DC" opacity={0.22} />
      {/* steel label plate */}
      <rect x={14} y={46} width={w - 28} height={66} rx={6} fill={`url(#${id}-s)`} stroke={mix('#DCE6F0', '#FFFFFF', hi)} strokeWidth={1.5 + 2 * hi} />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={18} y={52 + i * 10} width={w - 36} height={1.2} fill="#FFFFFF" opacity={0.16} />)}
      <rect x={14} y={46} width={w - 28} height={66} rx={6} fill="#FFFFFF" opacity={0.3 * hi} />
      <text x={24} y={96} fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing={-1} fill="#0A1018">16 GB</text>
      <text x={w - 22} y={92} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={22} letterSpacing={1.5} fill="#0A1018" opacity={0.85}>MEMORY</text>
    </g>
  );
};

/** small "illustration" tag for drawn hardware (credit size: 24 px) */
export const IllTag: React.FC<{x?: number; y?: number; o?: number; text?: string}> = ({x = 54, y = 1622, o = 1, text = 'ILLUSTRATION'}) => (
  <text x={x} y={y} fontFamily={MONO} fontSize={24} letterSpacing={3} fill="#FFFFFF" opacity={0.6 * o}>{text}</text>
);

export {alpha, mix, shade, tint};
