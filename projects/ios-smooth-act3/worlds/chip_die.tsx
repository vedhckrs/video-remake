// The act's die map: the silicon-kit DieFloorplan with Act 2's A20 Pro blocks (seed 20), turned neutral violet-grey and
// recoloured per this act's colour meaning (CPU blue, GPU green, Neural Engine amber, cache violet, display/video grey-cyan,
// memory steel). Drawn in die units: the logic die is 0..1600 x 0..1000, the memory die beside it 0..1600 x 1072..1822.
// Colour is laid with blend modes on the one kit drawing (no filters, no copies), so it is cheap at any scale.
import React from 'react';
import {DieFloorplan} from '../../../src/kit/explainer/silicon';
import {A20_BLOCKS, MEM, MEM_R, hueOf} from './chip_kit';

/** the memory die set beside the logic die (die units): MEM_R turned 90 degrees and scaled to the die's height */
export const MEM_SIDE = {x: 1672, y: 0, w: MEM_R.h * (1000 / MEM_R.w), h: 1000};
/** die + side memory footprint (die units) */
export const SIDE_W = MEM_SIDE.x + MEM_SIDE.w;
const sm01 = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

export type Spot = {x: number; y: number; w: number; h: number; col: string; a: number};
export type DieMapProps = {
  id: string;
  /** colour fill per block id 0..1 (the district "takes its colour") */
  fill?: Record<string, number>;
  /** a block lights (brighter, outlined) 0..1; colour = its hue, or `hotCol` for neutral blocks */
  hot?: Record<string, number>;
  hotCol?: string;
  /** every lit block uses hotCol (before any block is named) */
  hotNeutral?: boolean;
  /** darken everything that is not hot (0..1) */
  dim?: number;
  /** relief: blocks rise like buildings (0..1 per block) */
  rise?: Record<string, number>;
  /** violet-grey tint of the bare silicon 0..1 */
  violet?: number;
  /** memory die: drawn 0..1, steel colour 0..1, lit 0..1 */
  mem?: number; memFill?: number; memHot?: number;
  /** 0 = memory under the die (the package layout), 1 = memory turned and set beside the die's right edge (MEM_SIDE) */
  memSide?: number;
  /** extra lit rectangles (die units) */
  spots?: Spot[];
  shift?: number;
  detail?: 0 | 1 | 2;
  /** draw the die at all (the S04 dive stops drawing it once a core covers the frame) */
  die?: boolean;
};

const MemDie: React.FC<{id: string; a: number; f: number; h: number}> = ({id, a, f, h}) => {
  if (a <= 0.002) return null;
  const {x, y, w, h: hh} = MEM_R;
  const banks: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
    const bx = x + 70 + i * 184, by = y + 60 + j * 330;
    banks.push(<rect key={`${i}-${j}`} x={bx} y={by} width={172} height={300} rx={4} fill={`url(#${id}-dram)`} />);
  }
  return (
    <g opacity={a}>
      <defs>
        <pattern id={`${id}-dram`} patternUnits="userSpaceOnUse" width={8} height={6}>
          <rect width={8} height={6} fill="#262D3A" />
          <path d="M0 1H8M0 4H8" stroke="#000" strokeWidth={1} opacity={0.45} />
          <path d="M2 0V6" stroke="#fff" strokeWidth={0.8} opacity={0.12} />
        </pattern>
        <linearGradient id={`${id}-memsheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.14} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.02} /><stop offset="1" stopColor="#000" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={hh} rx={8} fill="#12161E" stroke="#5D6B82" strokeWidth={3} />
      {banks}
      <rect x={x + 70} y={y + 380} width={1460} height={8} fill="#3A4558" />
      <rect x={x} y={y} width={w} height={hh} rx={8} fill={MEM} opacity={0.32 * f + 0.3 * h} style={{mixBlendMode: 'color'}} />
      <rect x={x} y={y} width={w} height={hh} rx={8} fill={MEM} opacity={0.1 * f + 0.22 * h} />
      <rect x={x} y={y} width={w} height={hh} rx={8} fill={`url(#${id}-memsheen)`} />
      {h > 0.01 ? <rect x={x + 3} y={y + 3} width={w - 6} height={hh - 6} rx={7} fill="none" stroke="#DCE6F4" strokeWidth={7} opacity={h} /> : null}
    </g>
  );
};

export const DieMap: React.FC<DieMapProps> = ({id, fill = {}, hot = {}, hotCol = '#E8EEF8', hotNeutral = false, dim = 0, rise = {}, violet = 1, mem = 0, memFill = 0, memHot = 0, memSide = 0, spots = [], shift = 0.3, detail = 2, die = true}) => (
  <g style={{isolation: 'isolate'}}>
    {die ? (
      <>
        <DieFloorplan w={1600} blocks={A20_BLOCKS} seed={20} id={`${id}fp`} detail={detail} shift={shift} />
        {/* the bare silicon turns neutral: no hue until a block is named */}
        <rect x={17} y={17} width={1566} height={966} rx={5} fill="#808080" style={{mixBlendMode: 'saturation'}} />
        {violet > 0.01 ? <rect x={17} y={17} width={1566} height={966} rx={5} fill="#8A7DB4" opacity={0.42 * violet} style={{mixBlendMode: 'color'}} /> : null}
        {A20_BLOCKS.map((b) => {
          const f = fill[b.id] ?? 0, hue = hueOf(b.id);
          if (f <= 0.003 || !hue) return null;
          return (
            <g key={`f${b.id}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill={hue} opacity={f} style={{mixBlendMode: 'color'}} />
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill={hue} opacity={0.13 * f} />
              <rect x={b.x + 2} y={b.y + 2} width={b.w - 4} height={b.h - 4} rx={4} fill="none" stroke={hue} strokeWidth={3} opacity={0.55 * f} />
            </g>
          );
        })}
        {dim > 0.003 ? A20_BLOCKS.map((b) => {
          const k = dim * (1 - Math.min(1, hot[b.id] ?? 0));
          return k > 0.003 ? <rect key={`d${b.id}`} x={b.x - 1} y={b.y - 1} width={b.w + 2} height={b.h + 2} fill="#03050A" opacity={0.66 * k} /> : null;
        }) : null}
        {A20_BLOCKS.map((b) => {
          const r = rise[b.id] ?? 0;
          if (r <= 0.003) return null;
          const o = 7 * r;
          return (
            <g key={`r${b.id}`}>
              <path d={`M${b.x + b.w} ${b.y + o}h${o}v${b.h}h${-b.w}v${-o}h${b.w - o}Z`} fill="#000" opacity={0.6 * r} />
              <rect x={b.x} y={b.y} width={b.w} height={3.5} fill="#fff" opacity={0.22 * r} />
              <rect x={b.x} y={b.y} width={3.5} height={b.h} fill="#fff" opacity={0.16 * r} />
              <rect x={b.x + b.w - 4} y={b.y} width={4} height={b.h} fill="#000" opacity={0.35 * r} />
              <rect x={b.x} y={b.y + b.h - 4} width={b.w} height={4} fill="#000" opacity={0.35 * r} />
            </g>
          );
        })}
        {A20_BLOCKS.map((b) => {
          const h = Math.min(1, hot[b.id] ?? 0);
          if (h <= 0.003) return null;
          const col = hotNeutral ? hotCol : hueOf(b.id) ?? hotCol;
          return (
            <g key={`h${b.id}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill={col} opacity={0.3 * h} style={{mixBlendMode: 'screen'}} />
              <rect x={b.x + 3} y={b.y + 3} width={b.w - 6} height={b.h - 6} rx={5} fill="none" stroke={col} strokeWidth={6} opacity={h} />
            </g>
          );
        })}
      </>
    ) : null}
    {memSide < 0.999 ? <MemDie id={id} a={mem * (1 - sm01(memSide / 0.6))} f={memFill} h={memHot} /> : null}
    {memSide > 0.001 ? (
      <g transform={`translate(${MEM_SIDE.x + MEM_SIDE.w / 2 + 70 * (1 - sm01((memSide - 0.4) / 0.6))} ${MEM_SIDE.y + MEM_SIDE.h / 2}) rotate(90) scale(${MEM_SIDE.h / MEM_R.w}) translate(${-(MEM_R.x + MEM_R.w / 2)} ${-(MEM_R.y + MEM_R.h / 2)})`}>
        <MemDie id={`${id}s`} a={mem * sm01((memSide - 0.4) / 0.6)} f={memFill} h={memHot} />
      </g>
    ) : null}
    {spots.map((s, i) => (s.a > 0.003 ? (
      <g key={`s${i}`}>
        <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={3} fill={s.col} opacity={0.42 * s.a} style={{mixBlendMode: 'screen'}} />
        <rect x={s.x + 2} y={s.y + 2} width={s.w - 4} height={s.h - 4} rx={3} fill="none" stroke={s.col} strokeWidth={5} opacity={s.a} />
      </g>
    ) : null))}
  </g>
);
