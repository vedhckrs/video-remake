// module_kit.tsx - small shared pieces for agent B's scenes (glass label plates, batched dot paths, colours).
import React from 'react';
import {FONT, MONO} from '../../../src/kit/explainer/stage';

export const COL = {
  dot: '#FF2E4D', dotGlow: '#FF6B7F', near: '#3DF5FF', far: '#7A5CFF', gold: '#FFB020', ok: '#34E89E', fail: '#FF4D5E',
  ir: '#F2E6D8', ink: '#05060A', stage: '#12141C',
};
/** many round dots as ONE path (zero-length segments with round caps) */
export const dotsD = (pts: ArrayLike<number>[]) => {
  let d = '';
  for (const p of pts) d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`;
  return d;
};
/** Glass label plate drawn in SVG (world px). Centre-top anchored at (x, y); lines are uppercase, tracked. */
export const Plate: React.FC<{
  x: number; y: number; w: number; lines: string[]; size?: number; o?: number; accent?: string; active?: number; sub?: string; mono?: boolean; pop?: number;
}> = ({x, y, w, lines, size = 30, o = 1, accent = '#FFFFFF', active = 1, sub, mono, pop = 1}) => {
  if (o <= 0.01) return null;
  const lh = size * 1.16, h = lines.length * lh + (sub ? size * 0.82 : 0) + size * 0.84;
  const k = 0.9 + 0.1 * pop;
  return (
    <g transform={`translate(${x} ${y + h / 2}) scale(${k}) translate(${-x} ${-(y + h / 2)})`} opacity={o}>
      <rect x={x - w / 2} y={y + 5} width={w} height={h} rx={16} fill="#000" opacity={0.35} />
      <rect x={x - w / 2} y={y} width={w} height={h} rx={16} fill="rgba(14,16,23,0.86)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} />
      <rect x={x - w / 2 + 10} y={y + 1.5} width={w - 20} height={1.6} rx={1} fill="#fff" opacity={0.28} />
      <rect x={x - w / 2 + 1} y={y + h - 5} width={w - 2} height={4} rx={2} fill={accent} opacity={0.15 + 0.85 * active} />
      {lines.map((l, i) => (
        <text key={i} x={x} y={y + size * 0.42 + lh * (i + 0.72)} textAnchor="middle" fontFamily={mono ? MONO : FONT} fontWeight={700} fontSize={size}
              letterSpacing={size * 0.07} fill={active > 0.5 ? '#FFFFFF' : '#AEB4C2'} opacity={0.62 + 0.38 * active}>{l.toUpperCase()}</text>
      ))}
      {sub ? <text x={x} y={y + size * 0.42 + lh * lines.length + size * 0.62} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={size * 0.62}
                   fill={accent} opacity={0.9}>{sub}</text> : null}
    </g>
  );
};
/** leader: dot on the part + line to a plate */
export const Leader: React.FC<{d: string; x: number; y: number; o?: number; draw?: number; color?: string}> = ({d, x, y, o = 1, draw = 1, color = '#FFFFFF'}) => (
  <g opacity={o}>
    <path d={d} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    <circle cx={x} cy={y} r={6} fill={color} />
    <circle cx={x} cy={y} r={11} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={2} />
  </g>
);
