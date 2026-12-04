// GROUP city - screen-locked HUD parts: glass plates, tracking brackets, block chains (signals travel as blocks
// lighting in turn), the SSD module, the speed meter and the LOADING bar. All SVG, pure functions of t.
import React from 'react';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {alpha, mix, shade, tint} from '../../../src/kit/explainer/tokens';
import {BG0, COL, clamp01, lerp, rnd, smooth} from './city_kit';

const f1 = (n: number) => n.toFixed(1);
const GLASS = 'rgba(10,14,22,0.82)', EDGE = 'rgba(255,255,255,0.18)';

export const Eyebrow: React.FC<{x: number; y: number; children: React.ReactNode; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; ls?: number; opacity?: number}> = ({
  x, y, children, fill = 'rgba(255,255,255,0.66)', size = 28, anchor = 'start', ls = 3, opacity = 1}) => (
  <text x={x} y={y} fontFamily={MONO} fontWeight={600} fontSize={size} letterSpacing={ls} fill={fill} textAnchor={anchor} opacity={opacity}>{children}</text>
);
export const Title: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number}> = ({
  x, y, children, size = 44, fill = '#FFFFFF', anchor = 'start', weight = 700}) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={-0.5}>{children}</text>
);

/** dark glass plate; p = 0..1 appear (slides dx/dy while fading) */
export const Plate: React.FC<{x: number; y: number; w: number; h: number; p?: number; dx?: number; dy?: number; accent?: string; children?: React.ReactNode}> = ({
  x, y, w, h, p = 1, dx = 0, dy = 26, accent, children}) => {
  if (p <= 0.004) return null;
  return (
    <g transform={`translate(${f1(x + dx * (1 - p))} ${f1(y + dy * (1 - p))})`} opacity={Math.min(1, p * 1.5)}>
      <rect width={w} height={h} rx={14} fill={GLASS} stroke={EDGE} strokeWidth={1.5} />
      {accent ? <rect x={0} y={20} width={5} height={h - 40} rx={2.5} fill={accent} /> : null}
      {children}
    </g>
  );
};

/** four-corner tracking bracket around a screen box; p = appear 0..1 (settles in from a larger box), pulse 0..1 */
export const Bracket: React.FC<{x: number; y: number; w: number; h: number; p: number; o?: number; color?: string; pulse?: number; sw?: number}> = ({x, y, w, h, p, o = 1, color = COL.cpu, pulse = 0, sw = 3.5}) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const g = 1 + 0.9 * (1 - p) + 0.16 * pulse, hw = (w / 2) * g, hh = (h / 2) * g, l = Math.max(8, Math.min(w, h) * 0.3);
  const d = `M${f1(-hw)} ${f1(-hh + l)}V${f1(-hh)}H${f1(-hw + l)}M${f1(hw - l)} ${f1(-hh)}H${f1(hw)}V${f1(-hh + l)}M${f1(hw)} ${f1(hh - l)}V${f1(hh)}H${f1(hw - l)}M${f1(-hw + l)} ${f1(hh)}H${f1(-hw)}V${f1(hh - l)}`;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`} opacity={Math.min(1, p * 1.4) * o}>
      <path d={d} fill="none" stroke="#04070D" strokeWidth={sw + 3} strokeLinecap="square" opacity={0.55} />
      <path d={d} fill="none" stroke={mix(color, '#FFFFFF', 0.55 * pulse)} strokeWidth={sw} strokeLinecap="square" />
      <rect x={hw - 5} y={-hh - 5} width={10} height={10} fill={color} opacity={0.5 + 0.5 * pulse} />
    </g>
  );
};

/** points every `step` px along a polyline (index 0 = the source end) */
export const chainPts = (pts: [number, number][], step: number): [number, number][] => {
  const out: [number, number][] = [];
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 0.01) continue;
    let d = carry;
    while (d <= len) { out.push([x0 + ((x1 - x0) * d) / len, y0 + ((y1 - y0) * d) / len]); d += step; }
    carry = d - len;
  }
  return out;
};
/** blocks that light in turn: `lit(i, n)` returns 0..1 per block; drawn as 3 brightness bands + a faint bed */
export const Chain: React.FC<{pts: [number, number][]; size?: number; color: string; lit: (i: number, n: number) => number; bed?: number; opacity?: number}> = ({pts, size = 12, color, lit, bed = 0.12, opacity = 1}) => {
  const n = pts.length;
  if (!n || opacity <= 0.01) return null;
  const d = ['', '', '', ''], h = size / 2;
  pts.forEach(([x, y], i) => {
    const v = lit(i, n), k = v > 0.8 ? 3 : v > 0.45 ? 2 : v > 0.12 ? 1 : 0, s = k === 3 ? h * 1.25 : h;
    d[k] += `M${f1(x - s)} ${f1(y - s)}h${f1(s * 2)}v${f1(s * 2)}h${f1(-s * 2)}z`;
  });
  return (
    <g opacity={opacity}>
      {bed > 0 && d[0] ? <path d={d[0]} fill={color} opacity={bed} /> : null}
      {d[1] ? <path d={d[1]} fill={color} opacity={0.42} /> : null}
      {d[2] ? <path d={d[2]} fill={color} opacity={0.78} /> : null}
      {d[3] ? <path d={d[3]} fill={tint(color, 0.55)} stroke="#04070D" strokeWidth={1.5} /> : null}
    </g>
  );
};
/** a travelling group of lit blocks: index position `head`, tail `len` */
export const pulseAt = (i: number, head: number, len = 4) => { const d = head - i; return d < 0 || d > len ? 0 : 1 - d / (len + 0.001); };

// ---- S05: the CPU plate (round 3 sizes: eyebrows 28, title 72, numbers 72, units 40, chips 28) -------------------------
export const CPU_H = 164, CPU_STRIP = 74;
export const CpuPlate: React.FC<{p: number; cores: number[]; strip: number; chips: {on: number; slot: number}[]; act: number; t: number}> = ({p, cores, strip, chips, act, t}) => {
  const W = 960, H = CPU_H, SH2 = CPU_STRIP * strip;
  if (p <= 0.004) return null;
  const labels = ['CARS', 'PEOPLE', 'COPS'], cx = [206, 344, 518], cw = [124, 160, 124];
  return (
    <g transform={`translate(60 ${f1(424 - 70 * (1 - p))})`} opacity={Math.min(1, p * 1.5)}>
      <rect width={W} height={H + SH2} rx={14} fill={GLASS} stroke={EDGE} strokeWidth={1.5} />
      <rect x={0} y={20} width={5} height={H - 40} rx={2.5} fill={COL.cpu} />
      {/* chip icon: 8 cores */}
      <g transform="translate(26 26)">
        <path d={[0, 1, 2, 3, 4, 5].map((i) => `M${14 + i * 15.6} -5h8v8h-8zM${14 + i * 15.6} 109h8v8h-8zM-5 ${14 + i * 15.6}h8v8h-8zM109 ${14 + i * 15.6}h8v8h-8z`).join('')} fill="#C9A24A" />
        <rect width={112} height={112} rx={12} fill="#0B1726" stroke={COL.cpu} strokeWidth={2} />
        {cores.map((c, i) => (
          <rect key={i} x={11 + (i % 4) * 23.4} y={12 + Math.floor(i / 4) * 46} width={19.5} height={41} rx={4} fill={mix('#16314A', COL.cpu, clamp01(c))} stroke={alpha(COL.cpu, 0.5)} strokeWidth={1} />
        ))}
      </g>
      <Eyebrow x={164} y={52} ls={2}>THINKING BRAIN</Eyebrow>
      <Title x={162} y={132} size={72} weight={800}>CPU</Title>
      <rect x={442} y={28} width={1.5} height={H - 56} fill="rgba(255,255,255,0.14)" />
      <Eyebrow x={464} y={52} fill={alpha(COL.cpu, 0.95)} ls={2}>ZEN 2 CORES</Eyebrow>
      <text x={462} y={132} fontFamily={FONT} fontWeight={800} fontSize={72} fill="#FFFFFF">8<tspan fontSize={40} fontWeight={600} fill="rgba(255,255,255,0.78)" dx={10}>cores</tspan></text>
      <rect x={696} y={28} width={1.5} height={H - 56} fill="rgba(255,255,255,0.14)" />
      <Eyebrow x={718} y={52} fill={alpha(COL.cpu, 0.95)} ls={2}>UP TO</Eyebrow>
      <text x={716} y={132} fontFamily={FONT} fontWeight={800} fontSize={72} fill="#FFFFFF">3.5<tspan fontSize={40} fontWeight={600} fill="rgba(255,255,255,0.78)" dx={8}>GHz</tspan></text>
      {strip > 0.05 ? (
        <g opacity={smooth((strip - 0.3) / 0.7)}>
          <rect x={18} y={H - 1} width={W - 36} height={1.5} fill="rgba(255,255,255,0.14)" />
          <Eyebrow x={28} y={H + 46} fill={COL.cpu} ls={2}>TRACKING</Eyebrow>
          {labels.map((lb, i) => {
            const c = chips[i];
            if (c.slot <= 0.01) return null;
            return (
              <g key={lb} transform={`translate(${cx[i] + 14 * (1 - c.slot)} ${H + 12})`} opacity={c.slot}>
                <rect width={cw[i]} height={48} rx={10} fill={alpha(COL.cpu, 0.06 + 0.86 * c.on)} stroke={alpha(COL.cpu, 0.55)} strokeWidth={1.5} />
                <text x={cw[i] / 2} y={34} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill={mix('#9FD8FF', '#04121E', c.on)}>{lb}</text>
              </g>
            );
          })}
          {Array.from({length: 9}).map((_, i) => {
            const on = act > 0.02 ? clamp01(1 - (((t * 0.55 - i * 0.5) % 4.5 + 4.5) % 4.5) / 1.6) * act : 0;
            return <rect key={i} x={690 + i * 28} y={H + 22} width={20} height={28} rx={4} fill={COL.cpu} opacity={0.14 + 0.86 * on} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ---- S11: SSD module ---------------------------------------------------------------------------------------------
export const SSD_W = 940, SSD_H = 196;
/** act = 0..1 read activity (chips light in turn), ports = x (module-local) of the two stream ports on the top edge */
export const SsdModule: React.FC<{id: string; x: number; y: number; p: number; act: number; t: number; ports: number[]; rate?: number; flash?: number}> = ({id, x, y, p, act, t, ports, rate = 1, flash = 0}) => {
  if (p <= 0.004) return null;
  const W = SSD_W, H = SSD_H, chipX = [308, 458, 608, 758], cw = 132, ch = 144;
  const sweep = ((t * 9) % 1700) - 300;
  const caps: string[] = [];
  for (let i = 0; i < 26; i++) { const cx = 62 + rnd(i * 3.1) * 220, cy = (i % 2 ? 8 : 168) + rnd(i * 5.3) * 14; caps.push(`M${f1(cx)} ${f1(cy)}h13v7h-13z`); }
  for (let i = 0; i < 14; i++) caps.push(`M${f1(300 + i * 42 + 8 * rnd(i))} 176h12v7h-12z`);
  const pads: string[] = [];
  for (let i = 0; i < 22; i++) if (i !== 13 && i !== 14) pads.push(`M2 ${f1(5 + i * 8.5)}h40v5h-40z`);
  const phase = t * 0.16 * rate;
  return (
    <g transform={`translate(${f1(x + (SSD_W / 2) * 0.06 * (1 - p))} ${f1(y + 30 * (1 - p))}) scale(${(0.94 + 0.06 * p).toFixed(4)})`} opacity={Math.min(1, p * 1.25)}>
      <defs>
        <linearGradient id={`${id}-pcb`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#35277A" /><stop offset="0.5" stopColor="#231A52" /><stop offset="1" stopColor="#140E30" /></linearGradient>
        <linearGradient id={`${id}-pkg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B303C" /><stop offset="0.35" stopColor="#12151C" /><stop offset="1" stopColor="#07090D" /></linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A6A22" /><stop offset="0.5" stopColor="#F0D48A" /><stop offset="1" stopColor="#B08A34" /></linearGradient>
        <pattern id={`${id}-trace`} width={46} height={46} patternUnits="userSpaceOnUse"><path d="M0 12H20L32 24H46M0 36H10L22 24M30 0V10L40 20V46" stroke="#4A39A0" strokeWidth={2.2} fill="none" /><circle cx={22} cy={24} r={3} fill="#5B48B8" /></pattern>
        <clipPath id={`${id}-chips`}>{chipX.map((cxx) => <rect key={cxx} x={cxx} y={24} width={cw} height={ch} rx={8} />)}<rect x={74} y={34} width={128} height={128} rx={8} /></clipPath>
      </defs>
      {/* contact shadow + board thickness */}
      <rect x={14} y={22} width={W - 8} height={H} rx={16} fill="#000" opacity={0.5} />
      <rect x={0} y={10} width={W} height={H} rx={12} fill="#0C0820" />
      <rect width={W} height={H} rx={12} fill={`url(#${id}-pcb)`} stroke="#6B56C8" strokeWidth={1.5} />
      <rect x={46} y={4} width={W - 80} height={H - 8} fill={`url(#${id}-trace)`} opacity={0.55} />
      {/* key notch + gold fingers + mounting notch */}
      <path d={pads.join('')} fill={`url(#${id}-gold)`} />
      <rect x={-2} y={114} width={30} height={15} rx={4} fill={BG0} />
      <circle cx={W} cy={H / 2} r={24} fill={BG0} stroke={`url(#${id}-gold)`} strokeWidth={7} />
      <path d={caps.join('')} fill="#B58B4A" stroke="#3A2A12" strokeWidth={1} />
      {/* emissive edge strip (lights with activity) */}
      <rect x={50} y={0} width={W - 100} height={5 + 3 * flash} rx={2.5} fill={mix(COL.ssd, '#FFFFFF', 0.5 * flash)} opacity={0.3 + 0.6 * act} />
      {ports.map((px, i) => <g key={i}><rect x={px - 30} y={-9} width={60} height={20} rx={5} fill="#0B0D14" stroke={COL.ssd} strokeWidth={1.5} /><rect x={px - 20} y={-3} width={40} height={8} rx={3} fill={COL.ssd} opacity={0.25 + 0.75 * act} /></g>)}
      {/* controller */}
      <rect x={74} y={34} width={128} height={128} rx={8} fill={`url(#${id}-pkg)`} stroke="#3A4150" strokeWidth={1.5} />
      <text x={138} y={104} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill="#AEB7C6" opacity={0.85}>CTRL</text>
      <circle cx={88} cy={48} r={4} fill="#596274" />
      {[0, 1, 2, 3].map((i) => { const on = act * clamp01(1 - (((phase * 2 - i) % 4 + 4) % 4) / 1.5); return <rect key={i} x={92 + i * 24} y={124} width={18} height={10} rx={2} fill={COL.ssd} opacity={0.16 + 0.84 * on} />; })}
      <rect x={222} y={56} width={62} height={84} rx={6} fill={`url(#${id}-pkg)`} stroke="#3A4150" strokeWidth={1.5} />
      {/* flash chips */}
      {chipX.map((cxx, k) => {
        const turn = Math.max(flash, clamp01(1 - (((phase - k) % 4 + 4) % 4) / 1.2) * act);
        return (
          <g key={cxx} transform={`translate(${cxx} 24)`}>
            <rect width={cw} height={ch} rx={8} fill={`url(#${id}-pkg)`} stroke={mix('#3A4150', COL.ssd, 0.8 * turn)} strokeWidth={1.5 + 1.5 * turn} />
            <text x={cw / 2} y={60} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill="#B9C1CF" opacity={0.9}>NAND</text>
            <circle cx={14} cy={14} r={4} fill="#596274" />
            {[0, 1, 2, 3, 4].map((j) => [0, 1].map((r) => {
              const on = Math.max(flash * 0.9, act * clamp01(1 - (((phase * 5 - k * 5 - j - r * 2.5) % 20 + 20) % 20) / 3.2));
              return <rect key={`${j}-${r}`} x={14 + j * 21.6} y={84 + r * 24} width={17} height={17} rx={3} fill={mix('#241C46', COL.ssd, on)} stroke={alpha(COL.ssd, 0.35)} strokeWidth={1} />;
            }))}
          </g>
        );
      })}
      {/* one slow specular sweep across the glossy packages */}
      <g clipPath={`url(#${id}-chips)`}><path d={`M${f1(sweep)} 0L${f1(sweep + 70)} 0L${f1(sweep - 30)} ${H}L${f1(sweep - 100)} ${H}Z`} fill="#FFFFFF" opacity={0.1} /></g>
    </g>
  );
};

/** segmented bar: n blocks, `v` 0..1 filled, blocks light in turn */
const SegBar: React.FC<{x: number; y: number; w: number; h: number; n: number; v: number; color: string; t: number}> = ({x, y, w, h, n, v, color, t}) => {
  const bw = w / n;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const on = clamp01(v * n - i), run = on > 0.5 ? 0.14 * clamp01(1 - (((t * 0.6 - i) % n + n) % n) / 3) : 0;
        return <rect key={i} x={x + i * bw} y={y} width={bw - 4} height={h} rx={3} fill={mix('#1A2030', color, on)} opacity={0.45 + 0.55 * on} stroke={run > 0.02 ? '#FFFFFF' : 'none'} strokeOpacity={run * 4} strokeWidth={1.5} />;
      })}
    </g>
  );
};

/** S11 meter (plate 545 x 228, round 3 sizes): 5.5 GB/s raw -> ~9 GB/s with hardware decompression */
export const SpeedMeter: React.FC<{x: number; y: number; w: number; h: number; p: number; a: number; b: number; t: number}> = ({x, y, w, h, p, a, b, t}) => (
  <Plate x={x} y={y} w={w} h={h} p={p} dy={0} dx={40} accent={COL.ssd}>
    <Eyebrow x={24} y={46}>RAW</Eyebrow>
    <SegBar x={24} y={62} w={w - 244} h={28} n={13} v={a * (5.5 / 9)} color={COL.mem} t={t} />
    <text x={w - 20} y={92} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={56} fill="#FFFFFF" opacity={0.35 + 0.65 * smooth(a * 1.4)}>5.5<tspan fontSize={30} fontWeight={600} fill="rgba(255,255,255,0.74)" dx={8}>GB/s</tspan></text>
    <Eyebrow x={24} y={136} fill={alpha(COL.ssd, 0.95)} ls={1.5} opacity={0.35 + 0.65 * smooth(b * 3)}>WITH HARDWARE DECOMPRESSION</Eyebrow>
    <SegBar x={24} y={160} w={w - 244} h={32} n={13} v={b} color={COL.ssd} t={t} />
    <text x={w - 20} y={208} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={72} fill={mix('#FFFFFF', COL.ssd, 0.25)} opacity={0.25 + 0.75 * smooth(b * 1.4)}>~9<tspan fontSize={32} fontWeight={600} fill="rgba(255,255,255,0.74)" dx={8}>GB/s</tspan></text>
  </Plate>
);

// ---- S12: the LOADING bar that gets pushed out ---------------------------------------------------------------------
/** cx, y = centre of the bar; c = crumple 0..1 (accordion fold + bend around `hitX`), fade = 0..1 */
export const LoadingBar: React.FC<{id: string; cx: number; y: number; c: number; bend: number; hitX: number; o: number; t: number; shrink?: number}> = ({id, cx, y, c, bend, hitX, o, t, shrink = 0}) => {
  if (o <= 0.01) return null;
  const W = 780, H = 164, N = 10, sw = W / N, sq = 1 - 0.5 * c, dots = '.'.repeat(1 + (Math.floor(t / 5) % 3));
  const segs = 16, lit = 5;
  let dOn = '', dOff = '';
  for (let i = 0; i < segs; i++) { const r = `M${f1(32 + i * 45)} 98h36v34h-36z`; if (i < lit) dOn += r; else dOff += r; }
  const base = (lx: number) => -bend * Math.exp(-Math.pow((lx - (hitX - cx)) / 170, 2));
  const edge = (j: number) => { const lx = (j * sw - W / 2) * sq; return {x: lx, y: base(lx) + (j % 2 ? 1 : -1) * 20 * c}; };
  const content = (
    <g>
      <rect width={W} height={H} rx={14} fill="rgba(12,16,26,0.94)" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
      <text x={32} y={70} fontFamily={MONO} fontWeight={600} fontSize={46} letterSpacing={8} fill="#FFFFFF">LOADING{dots}</text>
      <path d={dOff} fill="#2C364C" />
      <path d={dOn} fill={COL.orange} />
    </g>
  );
  return (
    <g transform={`translate(${f1(cx)} ${f1(y)}) scale(${(1 - 0.45 * shrink).toFixed(3)})`} opacity={o}>
      <defs>{Array.from({length: N}).map((_, i) => <clipPath key={i} id={`${id}-lb${i}`}><rect x={i * sw - 0.6} y={-4} width={sw + 1.2} height={H + 8} /></clipPath>)}</defs>
      {c < 0.004 && Math.abs(bend) < 0.5 ? <g transform={`translate(${-W / 2} ${-H / 2})`}>{content}</g> : Array.from({length: N}).map((_, i) => {
        const a = edge(i), b = edge(i + 1), slope = (b.y - a.y) / Math.max(1, b.x - a.x), sx = (b.x - a.x) / sw;
        return (
          <g key={i} transform={`matrix(${sx.toFixed(4)} ${(slope * sx).toFixed(4)} 0 1 ${f1(a.x)} ${f1(a.y - H / 2)}) translate(${f1(-i * sw)} 0)`}>
            <g clipPath={`url(#${id}-lb${i})`}>{content}<rect x={i * sw} y={0} width={sw} height={H} fill={slope > 0 ? '#000' : '#FFF'} opacity={(slope > 0 ? 0.34 : 0.07) * c} /></g>
          </g>
        );
      })}
    </g>
  );
};

export {shade, lerp};
