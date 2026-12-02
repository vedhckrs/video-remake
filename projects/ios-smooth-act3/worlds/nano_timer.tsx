// S06's timer: a thin adapter over the act's master ActTimer (chip_timer.tsx) so every scene shows the SAME timer.
// Keeps group "nano"'s frame-based API (appear at `at`, drain from `start`, stop at `stop` with `left` to spare, tick).
import React from 'react';
import {ActTimer as Master} from './chip_timer';

const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };

export type ActTimerProps = {t: number; at: number; start: number; stop: number; left?: number; tick?: number; out?: number; cx?: number; y?: number; w?: number; scale?: number};

export const ActTimer: React.FC<ActTimerProps> = ({t, at, start, stop, left = 0.38, tick, out, cx = 960, y = 92, w = 620, scale = 1}) => {
  const appear = sm((t - at) / 10) * (out !== undefined ? 1 - sm((t - out) / 10) : 1);
  const run = cl((t - start) / (stop - start));
  const progress = (1 - left) * run; // a linear clock up to the stop
  const done = sm((t - (tick ?? stop + 4)) / 8);
  const W = Math.min(w, 620);
  return <Master x={cx - (W * scale) / 2} y={y} w={W} scale={scale} progress={progress} done={done} appear={appear} />;
};
