// Group 'console' internals, drawn flat in mm (they sit on the PS5 core's left face through an affine matrix, or
// top-down for close-ups): chassis, 120 mm fan, heatsink with copper heat pipes, main board with the APU, GDDR6
// memory and SSD chips, block traces. Pure functions of props; ids are prefixed by the caller.
import React from 'react';
import {siAmd} from 'simple-icons';
import {COL, FONT, MONO, clamp01, lerp, mix, rnd, smooth, type V2} from './console_parts';

// ---- 120 mm fan (centred at 0,0; r = 60) -----------------------------------------------------------------------------
const BLADES = 19;
const bladePath = (() => {
  const pt = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  return `M${pt(21, 0)} Q${pt(40, 0.1)} ${pt(55.5, 0.5)} L${pt(55.5, 0.66)} Q${pt(38, 0.34)} ${pt(21, 0.2)} Z`;
})();
export const Fan: React.FC<{id: string; ang: number; blur?: number; lit?: number}> = ({id, ang, blur = 0, lit = 1}) => {
  const set = (rot: number, o: number, key: string) => (
    <g key={key} transform={`rotate(${rot})`} opacity={o}>
      {Array.from({length: BLADES}).map((_, i) => <path key={i} transform={`rotate(${(i * 360) / BLADES})`} d={bladePath} fill={`url(#${id}-blade)`} stroke="#5A6474" strokeWidth={0.35} />)}
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-blade`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mix('#1A1E26', '#4A5362', lit)} /><stop offset="1" stopColor={mix('#0C0E12', '#1E232C', lit)} /></linearGradient>
        <radialGradient id={`${id}-hub`} cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#3A414E" /><stop offset="1" stopColor="#0C0E13" /></radialGradient>
        <radialGradient id={`${id}-well`}><stop offset="0.3" stopColor="#020304" /><stop offset="1" stopColor="#0B0D12" /></radialGradient>
      </defs>
      <rect x={-67} y={-67} width={134} height={134} rx={12} fill="#12151B" stroke="#2B313C" strokeWidth={0.6} />
      {[[-59, -59], [59, -59], [-59, 59], [59, 59]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={3.4} fill="#07080B" stroke="#3A414E" strokeWidth={0.4} /><rect x={x - 2} y={y - 0.4} width={4} height={0.8} fill="#596273" /></g>)}
      <circle r={62} fill={`url(#${id}-well)`} stroke="#3A414E" strokeWidth={0.8} />
      <circle r={58.5} fill="none" stroke="#000" strokeWidth={2.4} opacity={0.7} />
      {blur > 0.02 ? set(ang - 5, 0.45 * blur, 'g1') : null}
      {set(ang, 1 - 0.2 * blur, 'main')}
      {blur > 0.02 ? <circle r={38.5} fill="none" stroke="#3B4350" strokeWidth={34} opacity={0.16 * blur} /> : null}
      {/* fixed speculars on the spinning disc + the ring */}
      <path d="M -40 -34 A 52.5 52.5 0 0 1 4 -52.4" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.05 + 0.1 * blur * lit} />
      <path d="M -56 -24 A 61 61 0 0 1 -20 -57.6" fill="none" stroke="#FFFFFF" strokeWidth={1.1} strokeLinecap="round" opacity={0.35 * lit} />
      <path d="M 56 24 A 61 61 0 0 1 20 57.6" fill="none" stroke="#FFFFFF" strokeWidth={0.8} strokeLinecap="round" opacity={0.15 * lit} />
      <circle r={20} fill={`url(#${id}-hub)`} stroke="#566072" strokeWidth={0.6} />
      <g transform={`rotate(${ang})`}>
        <circle r={12.5} fill="#C3C9D2" /><circle r={12.5} fill="none" stroke="#7B8493" strokeWidth={0.5} />
        <rect x={-8} y={-3.4} width={16} height={1.5} rx={0.6} fill="#5A6270" /><rect x={-6} y={0.2} width={12} height={1.1} rx={0.5} fill="#8891A0" /><rect x={-6} y={2.8} width={8} height={1.1} rx={0.5} fill="#8891A0" />
      </g>
      <circle r={2.4} fill="#111419" stroke="#6B7484" strokeWidth={0.4} />
    </g>
  );
};

// ---- heatsink (0..204 x 0..180) --------------------------------------------------------------------------------------------
export const HS = {w: 204, h: 180};
const PIPES: {y: number; side: number; yc: number}[] = [
  {y: 26, side: -1, yc: 72}, {y: 90, side: -1, yc: 90}, {y: 154, side: -1, yc: 108},
  {y: 26, side: 1, yc: 72}, {y: 90, side: 1, yc: 90}, {y: 154, side: 1, yc: 108},
];
/** heat(i) 0..1 per fin block -> colour steel -> amber -> red; cool 0..1 turns everything steel blue */
export const Heatsink: React.FC<{id: string; heat?: (x: number, y: number) => number; cool?: number; pipeLit?: (i: number, u: number) => number; depth?: V2}> = ({id, heat, cool = 0, pipeLit, depth}) => {
  const body = (
    <g>
      <rect width={HS.w} height={HS.h} rx={4} fill={`url(#${id}-al)`} stroke="#DDE2E9" strokeWidth={0.5} />
      {[[4, 76], [124, 76]].map(([x, w], i) => (
        <g key={i}>
          <rect x={x} y={7} width={w} height={166} rx={1.5} fill={`url(#${id}-fins)`} />
          <rect x={x} y={7} width={w} height={166} rx={1.5} fill={`url(#${id}-finsh)`} />
          <rect x={x} y={62} width={w} height={2.6} fill="#3F4652" /><rect x={x} y={116} width={w} height={2.6} fill="#3F4652" />
        </g>
      ))}
      <rect x={82} y={7} width={40} height={166} fill="#6E7683" /><rect x={82} y={7} width={40} height={166} fill={`url(#${id}-finsh)`} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-al`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C6CCD5" /><stop offset="0.5" stopColor="#8E96A3" /><stop offset="1" stopColor="#5F6875" /></linearGradient>
        <pattern id={`${id}-fins`} width={2.4} height={10} patternUnits="userSpaceOnUse"><rect width={2.4} height={10} fill="#39404B" /><rect x={0.3} width={1.2} height={10} fill="#C9D0DA" /><rect x={1.5} width={0.4} height={10} fill="#7F8896" /></pattern>
        <linearGradient id={`${id}-finsh`} x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" /><stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="1" stopColor="#0A0E16" stopOpacity="0.42" /></linearGradient>
        <linearGradient id={`${id}-cu`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0B079" /><stop offset="0.5" stopColor="#C2743C" /><stop offset="1" stopColor="#7C421B" /></linearGradient>
      </defs>
      {depth ? [1, 0.66, 0.33].map((q) => <rect key={q} x={depth[0] * q} y={depth[1] * q} width={HS.w} height={HS.h} rx={4} fill={mix('#1B2029', '#444C59', 1 - q)} />) : null}
      {body}
      {/* heat map on the fins (blocks) */}
      {heat ? [4, 124].map((x0) => Array.from({length: 40}).map((_, q) => {
        const i = q % 5, j = Math.floor(q / 5), x = x0 + 1.5 + i * 15, y = 9 + j * 20.6;
        const hv = clamp01(heat(x + 7, y + 10)); if (hv < 0.03 && cool < 0.03) return null;
        const col = mix(hv < 0.5 ? mix('#FFC56B', COL.amber, hv * 2) : mix(COL.amber, COL.red, (hv - 0.5) * 2), '#6FA8E8', cool);
        return <rect key={`${x0}-${q}`} x={x} y={y} width={13} height={18.6} rx={1.5} fill={col} opacity={Math.max(hv, cool * 0.7) * 0.72} />;
      })) : null}
      {/* copper cold plate + heat pipes */}
      <rect x={85} y={54} width={34} height={72} rx={2.5} fill={`url(#${id}-cu)`} stroke="#F7C89A" strokeWidth={0.5} />
      {PIPES.map((p, i) => {
        const x1 = p.side < 0 ? 9 : 195, cx1 = 102 + p.side * 34, cx2 = 102 + p.side * 44, d = `M102 ${p.yc} C${cx1} ${p.yc} ${cx2} ${p.y} ${102 + p.side * 62} ${p.y} L${x1} ${p.y}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="#3A1E0C" strokeWidth={9} strokeLinecap="round" opacity={0.55} transform="translate(0.8 1.4)" />
            <path d={d} fill="none" stroke="#B5682F" strokeWidth={7.4} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#E9A56B" strokeWidth={3.6} strokeLinecap="round" transform="translate(0 -1)" />
            <path d={d} fill="none" stroke="#FFE3C4" strokeWidth={1} strokeLinecap="round" transform="translate(0 -2.1)" opacity={0.85} />
            {pipeLit ? Array.from({length: 9}).map((_, q) => {
              const u = (q + 0.5) / 9, b = pipeLit(i, u); if (b < 0.03) return null;
              const x = lerp(102 + p.side * 62, x1, u);
              return <rect key={q} x={x - 3.2} y={p.y - 3.1} width={6.4} height={6.2} rx={1.4} fill="#FFE9CF" opacity={0.85 * b} />;
            }) : null}
          </g>
        );
      })}
      {[[90, 60], [114, 60], [90, 120], [114, 120]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={2.6} fill="#D5DAE2" stroke="#4A515D" strokeWidth={0.4} /><rect x={x - 1.6} y={y - 0.35} width={3.2} height={0.7} fill="#4A515D" /></g>)}
      {[[8, 3.5], [196, 3.5], [8, 176.5], [196, 176.5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#2A2F38" stroke="#C9D0DA" strokeWidth={0.3} />)}
    </g>
  );
};

// ---- chips (flat, top-down, mm) -----------------------------------------------------------------------------------------------
/** GDDR6 package: glossy black 2:1 rectangle, gold pads on the edges, silver laser text. (0..w, 0..h) */
export const MemArt: React.FC<{id: string; w?: number; h?: number; lit?: number; text?: string; color?: string}> = ({id, w = 26, h = 13, lit = 0, text = 'GDDR6', color = COL.mem}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2A2E36" /><stop offset="0.35" stopColor="#111318" /><stop offset="1" stopColor="#060709" /></linearGradient>
      <pattern id={`${id}-px`} width={1.7} height={1.2} patternUnits="userSpaceOnUse"><rect x={0.3} width={1} height={1.2} fill="#E0B95A" /></pattern>
      <pattern id={`${id}-py`} width={1.2} height={1.7} patternUnits="userSpaceOnUse"><rect y={0.3} width={1.2} height={1} fill="#E0B95A" /></pattern>
    </defs>
    <rect x={0.5} y={0.9} width={w} height={h} rx={0.9} fill="#000" opacity={0.5} />
    <rect x={1} y={-0.75} width={w - 2} height={1.1} fill={`url(#${id}-px)`} /><rect x={1} y={h - 0.35} width={w - 2} height={1.1} fill={`url(#${id}-px)`} />
    <rect x={-0.75} y={1} width={1.1} height={h - 2} fill={`url(#${id}-py)`} /><rect x={w - 0.35} y={1} width={1.1} height={h - 2} fill={`url(#${id}-py)`} />
    <rect width={w} height={h} rx={0.9} fill={`url(#${id}-b)`} stroke={mix('#3B4250', color, lit)} strokeWidth={0.3 + 0.35 * lit} />
    {lit > 0.01 ? <rect width={w} height={h} rx={0.9} fill={color} opacity={0.2 * lit} /> : null}
    <polygon points={`0.6,0.6 ${w * 0.42},0.6 ${w * 0.2},${h - 0.6} 0.6,${h - 0.6}`} fill="#FFFFFF" opacity={0.07} />
    <circle cx={2.1} cy={h - 2.1} r={0.7} fill="#59616F" />
    <text x={w / 2} y={h / 2 + 1.5} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={Math.min(4.2, h * 0.33)} letterSpacing={0.5} fill={mix('#AEB6C2', '#FFFFFF', lit)}>{text}</text>
    <rect x={w / 2 - 6} y={h / 2 + 3.2} width={12} height={0.5} fill="#69717E" opacity={0.7} />
  </g>
);

/** The one AMD chip: green-black substrate, SMD caps round the edge, brushed lid, the real AMD mark. Centred, S = 56. */
export const APU_S = 56, LID = 39;
const lidR = (a: number) => (LID / 2) / Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), 1 / 5);
export const ApuArt: React.FC<{id: string; t: number; pool?: number; logo?: number;
  heat?: number; heatMax?: number; cool?: number;         // heat map on the lid: growth 0..1, peak 0..1, cool 0..1
  metal?: number; metalSweep?: number; ripple?: number}> = ({id, t, pool = 0, logo = 1, heat = 0, heatMax = 1, cool = 0, metal = 0, metalSweep = -1, ripple = -1}) => {
  const caps: React.ReactNode[] = [];
  for (let side = 0; side < 4; side++) for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) {
    const v = rnd(side * 17 + r * 5 + i * 1.3); if (v < 0.16) continue;
    const a = -24 + i * 3.4 + (r ? 0.6 : 0), d = 21.6 + r * 3.1, big = v > 0.86;
    const l = big ? 2.8 : 2.2, wd = big ? 1.7 : 1.15, horiz = side % 2 === 0;
    const x = side === 0 ? a : side === 2 ? a : side === 1 ? d : -d - wd, y = side === 0 ? -d - wd : side === 2 ? d : a;
    const bw = horiz ? l : wd, bh = horiz ? wd : l, body = v > 0.55 ? '#8A6536' : '#5E4526';
    caps.push(<g key={`${side}-${r}-${i}`}><rect x={x} y={y} width={bw} height={bh} rx={0.25} fill="#DDBB62" />
      <rect x={x + (horiz ? l * 0.22 : 0)} y={y + (horiz ? 0 : l * 0.22)} width={horiz ? l * 0.56 : wd} height={horiz ? wd : l * 0.56} fill={body} /></g>);
  }
  const blob: V2[] = Array.from({length: 40}).map((_, i) => {
    const a = (i / 40) * Math.PI * 2, r = Math.min(lidR(a) * 0.94, 30 * metal * (1 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5 + 2.3)) + 0.01);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const G = 8, cell = (LID - 5) / G;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-lid`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E3E7EC" /><stop offset="0.28" stopColor="#D2D7DE" /><stop offset="1" stopColor="#8E96A3" /></linearGradient>
        <pattern id={`${id}-brush`} width={7} height={0.62} patternUnits="userSpaceOnUse"><rect width={7} height={0.2} fill="#FFFFFF" opacity={0.22} /><rect y={0.31} width={7} height={0.14} fill="#39404B" opacity={0.16} /></pattern>
        <pattern id={`${id}-via`} width={1.9} height={1.9} patternUnits="userSpaceOnUse"><circle cx={0.95} cy={0.95} r={0.28} fill="#1E5A40" /></pattern>
        <radialGradient id={`${id}-pool`}><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.26" /><stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0.06" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-lm`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.3" stopColor="#D7DDE5" /><stop offset="0.6" stopColor="#8D97A5" /><stop offset="0.85" stopColor="#C9D1DB" /><stop offset="1" stopColor="#737D8C" /></linearGradient>
        <clipPath id={`${id}-lmc`}><polygon points={blob.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ')} /></clipPath>
      </defs>
      <rect x={-APU_S / 2 + 0.7} y={-APU_S / 2 + 1.2} width={APU_S} height={APU_S} rx={1.6} fill="#000" opacity={0.55} />
      <rect x={-APU_S / 2} y={-APU_S / 2} width={APU_S} height={APU_S} rx={1.6} fill="#0E2A1E" stroke="#051009" strokeWidth={1.1} />
      <rect x={-APU_S / 2 + 1.2} y={-APU_S / 2 + 1.2} width={APU_S - 2.4} height={APU_S - 2.4} rx={1} fill={`url(#${id}-via)`} />
      <rect x={-APU_S / 2 + 1.2} y={-APU_S / 2 + 1.2} width={APU_S - 2.4} height={APU_S - 2.4} rx={1} fill="none" stroke="#2C7A57" strokeWidth={0.25} opacity={0.8} />
      <polygon points={`${-APU_S / 2 + 1.4},${-APU_S / 2 + 4.6} ${-APU_S / 2 + 4.6},${-APU_S / 2 + 1.4} ${-APU_S / 2 + 1.4},${-APU_S / 2 + 1.4}`} fill="#DDBB62" />
      {caps}
      {/* lid */}
      <rect x={-LID / 2 + 0.5} y={-LID / 2 + 0.9} width={LID} height={LID} rx={3.4} fill="#000" opacity={0.6} />
      <rect x={-LID / 2} y={-LID / 2} width={LID} height={LID} rx={3.4} fill={`url(#${id}-lid)`} />
      <rect x={-LID / 2} y={-LID / 2} width={LID} height={LID} rx={3.4} fill={`url(#${id}-brush)`} />
      <rect x={-LID / 2 + 0.35} y={-LID / 2 + 0.35} width={LID - 0.7} height={LID - 0.7} rx={3.1} fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.75} />
      <path d={`M${-LID / 2 + 3.4} ${LID / 2 - 0.3} H${LID / 2 - 3.4} A3.1 3.1 0 0 0 ${LID / 2 - 0.3} ${LID / 2 - 3.4} V${-LID / 2 + 3.4}`} fill="none" stroke="#3F4753" strokeWidth={0.6} opacity={0.7} />
      {/* laser-etched AMD mark */}
      <g transform="translate(-12.6 -12.3) scale(1.05)" opacity={0.25 + 0.75 * logo}>
        <path d={siAmd.path} fill="#4A090C" transform="translate(0.18 0.26)" opacity={0.55} />
        <path d={siAmd.path} fill="#ED1C24" />
      </g>
      {[0, 1, 2].map((i) => <rect key={i} x={-9 + i * 0.01} y={6.2 + i * 1.5} width={18 - i * 5} height={0.42} fill="#5C6470" opacity={0.55} />)}
      {/* heat map on the lid: blocks growing from the centre */}
      {heat > 0.005 ? Array.from({length: G * G}).map((_, q) => {
        const i = q % G, j = Math.floor(q / G), x = -LID / 2 + 2.5 + i * cell, y = -LID / 2 + 2.5 + j * cell;
        const d = Math.hypot(i - (G - 1) / 2, j - (G - 1) / 2) / 5;
        const a = smooth((heat * 1.5 - d) / 0.35); if (a < 0.01) return null;
        const hv = clamp01(heatMax * (1.08 - d * 0.75) + 0.06 * Math.sin(t * 0.3 + q));
        const col = mix(hv < 0.55 ? mix('#FFD27A', COL.amber, hv / 0.55) : mix(COL.amber, COL.red, (hv - 0.55) / 0.45), '#7FB2EA', cool);
        const rp = ripple > 0 && ripple < 1.4 ? Math.exp(-Math.pow((d - ripple) * 5, 2)) : 0;
        return <rect key={q} x={x + 0.25} y={y + 0.25} width={cell - 0.5} height={cell - 0.5} rx={0.7} fill={mix(col, '#FFFFFF', 0.75 * rp)} opacity={a * (0.8 - 0.3 * cool)} />;
      }) : null}
      {/* liquid metal spreading over the lid */}
      {metal > 0.005 ? (
        <g>
          <polygon points={blob.map((p) => `${(p[0] + 0.3).toFixed(2)},${(p[1] + 0.5).toFixed(2)}`).join(' ')} fill="#20252D" opacity={0.6} />
          <g clipPath={`url(#${id}-lmc)`}>
            <rect x={-22} y={-22} width={44} height={44} fill={`url(#${id}-lm)`} />
            <path d="M-22 6 C-10 -2 -4 14 8 4 S 20 -4 24 2 V 24 H-22 Z" fill="#5C6675" opacity={0.42} />
            <path d="M-22 -8 C-12 -16 -2 -4 8 -12 S 20 -14 24 -10" fill="none" stroke="#FFFFFF" strokeWidth={2.6} opacity={0.75} strokeLinecap="round" />
            <path d="M-16 13 C-8 9 2 16 12 11" fill="none" stroke="#FFFFFF" strokeWidth={1.1} opacity={0.6} strokeLinecap="round" />
            {metalSweep > -0.3 && metalSweep < 1.3 ? <polygon points={`${-34 + metalSweep * 60},-22 ${-22 + metalSweep * 60},-22 ${-32 + metalSweep * 60},22 ${-44 + metalSweep * 60},22`} fill="#FFFFFF" opacity={0.85} /> : null}
          </g>
          <polygon points={blob.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ')} fill="none" stroke="#F4F7FA" strokeWidth={0.45} opacity={0.9} />
        </g>
      ) : null}
      {pool > 0.01 ? <circle r={42} fill={`url(#${id}-pool)`} opacity={pool} /> : null}
    </g>
  );
};

// ---- main board (APU at 0,0; board spans -108..108 x -92..104) ----------------------------------------------------------------
export type Route = {pts: V2[]; col: string; kind: 'mem' | 'ssd' | 'io'};
const lanes = (xs: number[], y0: number, y1: number, col: string, kind: Route['kind']): Route[] => xs.map((x) => ({pts: [[x, y0], [x, y1]], col, kind}));
export const ROUTES: Route[] = [
  {pts: [[-29, -12], [-37, -12], [-37, -34.5]], col: COL.mem, kind: 'mem'},
  ...lanes([-9, -4.5, 0, 4.5, 9], -29, -34.5, COL.mem, 'mem'),
  {pts: [[29, -12], [37, -12], [37, -34.5]], col: COL.mem, kind: 'mem'},
  {pts: [[-29, 12], [-36, 12], [-36, 34.5]], col: COL.ssd, kind: 'ssd'},
  ...lanes([-12, -7.5, -3], 29, 34.5, COL.ssd, 'ssd'),
  {pts: [[29, 12], [36, 12], [36, 34.5]], col: COL.ssd, kind: 'ssd'},
  {pts: [[-29, 0], [-62, 0]], col: COL.cpu, kind: 'io'},
  {pts: [[29, 0], [62, 0]], col: COL.cpu, kind: 'io'},
];
const routeBlocks = (r: Route): {x: number; y: number; h: boolean}[] => {
  const out: {x: number; y: number; h: boolean}[] = [];
  for (let s = 0; s < r.pts.length - 1; s++) {
    const [x0, y0] = r.pts[s], [x1, y1] = r.pts[s + 1], len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 3.1));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; out.push({x: lerp(x0, x1, u), y: lerp(y0, y1, u), h: Math.abs(x1 - x0) > Math.abs(y1 - y0)}); }
  }
  return out;
};
const RB = ROUTES.map(routeBlocks);
export const MEM_POS: V2[] = [[-44.5, -48], [-13, -48], [18.5, -48]];
export const SSD_POS: {x: number; y: number; w: number; text: string}[] = [{x: -40, y: 35, w: 16, text: 'SSD'}, {x: -18, y: 35, w: 26, text: 'SSD'}, {x: 14, y: 35, w: 26, text: 'SSD'}];

const boardCaps = (() => {
  const out: {x: number; y: number; h: boolean; v: number}[] = [];
  for (let gy = 0; gy < 15; gy++) for (let gx = 0; gx < 17; gx++) {
    const v = rnd(gx * 3.7 + gy * 9.1 + 4);
    const x = -104 + gx * 12.4 + rnd(gx + gy * 2.2) * 6, y = -62 + gy * 11 + rnd(gx * 1.7 + gy) * 5;
    if (v < 0.3) continue;
    if (Math.abs(x) < 50 && y > -52 && y < 55) continue;          // APU + chip rows
    if (y < -58 || y > 98 || Math.abs(x) > 102) continue;
    out.push({x, y, h: v > 0.6, v});
  }
  return out;
})();

export const Board: React.FC<{id: string; t: number;
  route?: (i: number, u: number) => number;      // brightness of the block at position u (0..1) on route i
  memLit?: number; ssdLit?: number; shade?: number; children?: React.ReactNode}> = ({id, t, route, memLit = 0, ssdLit = 0, shade = 0, children}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-pcb`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#123526" /><stop offset="0.5" stopColor="#0B2219" /><stop offset="1" stopColor="#06130E" /></linearGradient>
      <pattern id={`${id}-tr`} width={14} height={14} patternUnits="userSpaceOnUse">
        <path d="M0 3 H5 L8 6 H14 M0 9 H3 L6 12 H14 M10 0 V3 L12 5 M2 14 V11" fill="none" stroke="#1A4C36" strokeWidth={0.32} />
        <circle cx={5} cy={3} r={0.5} fill="#215E43" /><circle cx={12} cy={5} r={0.5} fill="#215E43" /><circle cx={3} cy={9} r={0.45} fill="#215E43" />
      </pattern>
      <linearGradient id={`${id}-ic`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B2F37" /><stop offset="0.4" stopColor="#13151A" /><stop offset="1" stopColor="#08090B" /></linearGradient>
      <linearGradient id={`${id}-ch`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8D95A1" /><stop offset="1" stopColor="#3E4550" /></linearGradient>
      <radialGradient id={`${id}-can`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#E3E7EC" /><stop offset="1" stopColor="#6C7582" /></radialGradient>
    </defs>
    <rect x={-107} y={-90.6} width={216} height={196} rx={3} fill="#000" opacity={0.5} />
    <rect x={-108} y={-92} width={216} height={196} rx={3} fill={`url(#${id}-pcb)`} stroke="#2A7553" strokeWidth={0.4} />
    <rect x={-108} y={-92} width={216} height={196} rx={3} fill={`url(#${id}-tr)`} />
    {/* fan-out bundles around the APU (static copper, matte) */}
    <path d={Array.from({length: 4}).map((_, s) => Array.from({length: 26}).map((__, i) => {
      const a = -25 + i * 2, o = 28.6, e = 33.5 + (i % 3) * 0.9;
      return s === 0 ? `M${a} ${-o}V${-e}` : s === 1 ? `M${o} ${a}H${e}` : s === 2 ? `M${a} ${o}V${e}` : `M${-o} ${a}H${-e}`;
    }).join('')).join('')} fill="none" stroke="#2F8A60" strokeWidth={0.38} opacity={0.8} />
    {/* VRM row: chokes + polymer cans */}
    {Array.from({length: 8}).map((_, i) => (
      <g key={i} transform={`translate(${-100 + i * 25.6} -88)`}>
        <rect x={0.5} y={0.8} width={13} height={13} rx={1.4} fill="#000" opacity={0.5} />
        <rect width={13} height={13} rx={1.4} fill={`url(#${id}-ch)`} stroke="#B9C0CA" strokeWidth={0.3} />
        <rect x={2.2} y={2.2} width={8.6} height={8.6} rx={0.8} fill="#2B3039" /><rect x={3} y={3} width={7} height={1.2} fill="#596271" />
        <circle cx={19.5} cy={4} r={3.6} fill={`url(#${id}-can)`} stroke="#3B424D" strokeWidth={0.3} /><path d="M16.2 2.6 A3.6 3.6 0 0 1 22.8 2.6 Z" fill="#2B3039" />
        <circle cx={19.5} cy={11.5} r={2.6} fill={`url(#${id}-can)`} stroke="#3B424D" strokeWidth={0.3} />
      </g>
    ))}
    {/* side + bottom ICs and connectors */}
    {[[-100, -30, 22, 22], [-98, 6, 16, 26], [78, -34, 24, 18], [80, -6, 20, 20], [-70, 66, 30, 22], [-28, 70, 22, 22], [40, 64, 34, 16], [58, 26, 18, 18], [-76, 38, 18, 14], [4, 72, 20, 14]].map(([x, y, w, h], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect x={-0.9} y={1.4} width={w + 1.8} height={h - 2.8} fill="#C9A44E" opacity={0.85} /><rect x={1.4} y={-0.9} width={w - 2.8} height={h + 1.8} fill="#C9A44E" opacity={i % 2 ? 0.85 : 0} />
        <rect width={w} height={h} rx={0.8} fill={`url(#${id}-ic)`} stroke="#3B4250" strokeWidth={0.3} />
        <rect x={w * 0.2} y={h * 0.36} width={w * 0.6} height={0.7} fill="#737C8A" opacity={0.7} /><rect x={w * 0.2} y={h * 0.36 + 2.2} width={w * 0.4} height={0.6} fill="#737C8A" opacity={0.5} />
        <circle cx={1.8} cy={h - 1.8} r={0.6} fill="#59616F" />
      </g>
    ))}
    {[[-108, 78, 9, 22], [99, 72, 9, 26], [99, 34, 9, 30], [-108, 44, 7, 24]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} rx={0.8} fill={`url(#${id}-can)`} stroke="#3B424D" strokeWidth={0.3} /><rect x={x + 1.5} y={y + 2} width={w - 3} height={h - 4} fill="#2B3039" opacity={0.55} /></g>)}
    {boardCaps.map((c, i) => {
      const l = c.v > 0.88 ? 3.2 : 2.3, w = c.v > 0.88 ? 1.8 : 1.15, bw = c.h ? l : w, bh = c.h ? w : l;
      return <g key={i}><rect x={c.x} y={c.y} width={bw} height={bh} rx={0.25} fill="#D9DCE0" /><rect x={c.x + (c.h ? l * 0.22 : 0)} y={c.y + (c.h ? 0 : l * 0.22)} width={c.h ? l * 0.56 : w} height={c.h ? w : l * 0.56} fill={c.v > 0.7 ? '#8A6536' : c.v > 0.5 ? '#B79E78' : '#22252B'} /></g>;
    })}
    {[[-102, -86.5], [102, -66], [-102, 98], [102, 98]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={3.6} fill="#C9A44E" /><circle cx={x} cy={y} r={2.1} fill="#05080B" /></g>)}
    {/* block traces: pads that light in turn */}
    {RB.map((blocks, ri) => blocks.map((bk, i) => {
      const br = route ? clamp01(route(ri, (i + 0.5) / blocks.length)) : 0, col = ROUTES[ri].col;
      const w = bk.h ? 2.3 : 1.7, h = bk.h ? 1.7 : 2.3;
      return <rect key={`${ri}-${i}`} x={bk.x - w / 2} y={bk.y - h / 2} width={w} height={h} rx={0.45} fill={br < 0.6 ? mix('#17402E', col, br / 0.6) : mix(col, '#FFFFFF', (br - 0.6) / 0.4 * 0.7)} stroke="#2F8A60" strokeWidth={0.12} />;
    }))}
    {MEM_POS.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><MemArt id={`${id}-m${i}`} lit={memLit * (0.75 + 0.25 * Math.sin(t * 0.35 + i * 2))} /></g>)}
    {SSD_POS.map((c, i) => <g key={i} transform={`translate(${c.x} ${c.y})`}><MemArt id={`${id}-s${i}`} w={c.w} h={16} text={c.text} color={COL.ssd} lit={ssdLit * (0.75 + 0.25 * Math.sin(t * 0.35 + i * 2 + 1))} /></g>)}
    {children}
    {shade > 0.005 ? <rect x={-109} y={-93} width={218} height={198} rx={3} fill="#03050A" opacity={shade} /> : null}
  </g>
);

// ---- chassis (the core's left face, 244 x 358 mm) ---------------------------------------------------------------------------------
export const FAN_POS: V2 = [122, 80], HS_POS: V2 = [20, 162], BOARD_POS: V2 = [122, 250];
export const Chassis: React.FC<{id: string}> = ({id}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1B1F27" /><stop offset="0.5" stopColor="#0E1015" /><stop offset="1" stopColor="#07080B" /></linearGradient>
      <pattern id={`${id}-rib`} width={6} height={6} patternUnits="userSpaceOnUse"><rect width={6} height={6} fill="#0D0F14" /><rect width={6} height={1} fill="#1C2028" /></pattern>
      <pattern id={`${id}-vent`} width={4} height={7} patternUnits="userSpaceOnUse"><rect x={0.8} y={0.8} width={2.2} height={5.2} rx={1} fill="#020203" /></pattern>
    </defs>
    <rect width={244} height={358} rx={5} fill={`url(#${id}-sh)`} stroke="#343A46" strokeWidth={0.8} />
    <rect x={5} y={5} width={234} height={348} rx={3} fill={`url(#${id}-rib)`} opacity={0.55} />
    <rect x={8} y={8} width={30} height={142} rx={2} fill={`url(#${id}-vent)`} /><rect x={206} y={8} width={30} height={142} rx={2} fill={`url(#${id}-vent)`} />
    <rect x={12} y={154} width={220} height={198} rx={4} fill="#050608" stroke="#2B313C" strokeWidth={0.6} />
    {[[10, 10], [234, 10], [10, 348], [234, 348], [10, 152], [234, 152]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={3} fill="#07080B" stroke="#4A515D" strokeWidth={0.4} /><rect x={x - 1.8} y={y - 0.35} width={3.6} height={0.7} fill="#6B7484" /></g>)}
  </g>
);

export {FONT};
