// The 2D map camera shared by S02-S04 and the S03 -> S04 dive: ONE monotone depth curve (log10 px per die unit,
// monotone cubic through keys - it slows but never stops between levels), centre converging on the target transistor.
import {A20_BLOCKS} from './chip_kit';

export type Cam2 = {cx: number; cy: number; s: number};
/** die units -> 1920 x 1080 frame px (the camera centre sits at (960, 443), the middle of the key-content band) */
export const toScreen = (c: Cam2, u: number, w: number) => ({x: (u - c.cx) * c.s + 960, y: (w - c.cy) * c.s + 443});
/** S02's last / S03's framing: die + side memory (2141 x 1000 units) at x 90..1400, y 200..812; the right column is free
 *  for the plates and the phone, the top for the timer */
const S3S = 1310 / 2141;
export const CAM_S03: Cam2 = {cx: 2141 / 2 + (960 - 745) / S3S, cy: 500 - (506 - 443) / S3S, s: S3S};
/** the floorplan sheen offset, continuous S02 -> S03 -> S04 */
export const SHIFT_S03 = 0.55 + 546 / 1400;
/** every district in its colour (S02's end state) */
export const FULL_FILL: Record<string, number> = Object.fromEntries(A20_BLOCKS.map((b) => [b.id, ['pcore', 'ecore', 'gpu', 'npu', 'cache'].includes(b.kind) || b.id === 'dsp' || b.id === 'media' ? 1 : 0]));

/** the dive target: one transistor inside a shader tile of GPU core 5 (die units) */
export const TGT = {x: 394, y: 452.3};
export const CORE = {x: 263, y: 346, w: 180, h: 264};

// depth keys (u = S04 design frame; S03's last 24 frames, from "Then again", run u -24..0)
const K: [number, number][] = [[-24, Math.log10(S3S)], [0, Math.log10(0.95)], [46, 0.42], [85, 1.2], [118, 2.05], [200, 2.2], [240, 2.6], [290, 2.78], [326, 2.82], [356, 2.84]];
const slopes = (() => {
  const n = K.length, d: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
  for (let i = 1; i < n - 1; i++) {
    const ha = K[i][0] - K[i - 1][0], hb = K[i + 1][0] - K[i][0], w1 = 2 * hb + ha, w2 = hb + 2 * ha;
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  m[0] = 0; m[n - 1] = 0;
  return m;
})();
/** monotone cubic Hermite through K (Fritsch-Carlson-style harmonic slopes, flat at both ends) */
export const depthAt = (u: number) => {
  if (u <= K[0][0]) return K[0][1];
  const n = K.length;
  if (u >= K[n - 1][0]) return K[n - 1][1];
  let i = 0;
  while (u > K[i + 1][0]) i++;
  const [x0, y0] = K[i], [x1, y1] = K[i + 1], h = x1 - x0, q = (u - x0) / h;
  const h00 = 2 * q ** 3 - 3 * q ** 2 + 1, h10 = q ** 3 - 2 * q ** 2 + q, h01 = -2 * q ** 3 + 3 * q ** 2, h11 = q ** 3 - q ** 2;
  return h00 * y0 + h10 * h * slopes[i] + h01 * y1 + h11 * h * slopes[i + 1];
};
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (6 * c - 15) + 10); };
/** the whole dive (and S04's pull back inside the last level) */
export const diveCam = (u: number): Cam2 => {
  let D = depthAt(u);
  if (u > 356) D = D + (2.42 - 2.84) * sm((u - 356) / 32);
  const s = Math.pow(10, D), s0 = CAM_S03.s, k = Math.pow(s0 / s, 2);
  return {cx: TGT.x + (CAM_S03.cx - TGT.x) * k, cy: TGT.y + (CAM_S03.cy - TGT.y) * k, s};
};
