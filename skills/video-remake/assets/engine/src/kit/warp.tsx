// kit/warp.tsx - play a finished project's scenes on a WARPED clock (other-language versions). Added 29 Nov 2026
// (Face ID reel, Hinglish version: "after complete english you give me hindi script ... professional hinglish").
//
// Every world was timed on the source voice (word beats, fixed-frame curves). A translated voice says the same things
// at other times and often in another word order, so the translated project re-uses the SOURCE scenes and feeds them
// t_src = warp(t_new): a smooth monotone curve through matched-word pairs (warp.json from scripts/translate_version.py warp).
// Pairs that would run backwards are dropped there, so motion only slows down or speeds up - it never reverses.
// The scene also gets the SOURCE beats/cues/dur, so every at(beats, 'word') lookup keeps working.
//
// projects/<new>/scenes.tsx:
//   import {SCENES as SRC} from '../<source>/scenes';
//   import WARP from './warp.json';
//   import {warpScenes} from '../../src/kit/warp';
//   export const SCENES = warpScenes(SRC, WARP);
import React from 'react';
import type {SceneProps} from './types';

export type WarpEntry = {pairs: [number, number][]; durEn: number; beats: unknown[]; cues: Record<string, number>};

// t_src = warp(t_new) through the matched-word pairs. 3 Dec 2026: a monotone cubic (Fritsch-Butland tangents) instead of
// straight segments - the straight version changed the playback speed in a step at every pair, which read as camera
// jiggle (bot-scan-reel-hi v2: rms 0.99 > 0.9). The curve still passes through every pair and never runs backwards.
export const warpT = (w: WarpEntry, t: number) => {
  const p = w.pairs;
  const n = p.length;
  if (n < 2 || t <= p[0][0]) return p[0][1] + (t - p[0][0]);
  if (t >= p[n - 1][0]) return p[n - 1][1] + (t - p[n - 1][0]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / Math.max(0.001, p[i + 1][0] - p[i][0]));
  const m = p.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    const a = d[i - 1], b = d[i];
    return a > 0 && b > 0 ? 2 / (1 / a + 1 / b) : 0;
  });
  let i = 1;
  while (t > p[i][0]) i++;
  const x0 = p[i - 1][0], x1 = p[i][0], h = Math.max(0.001, x1 - x0), s = (t - x0) / h;
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  return h00 * p[i - 1][1] + h10 * h * m[i - 1] + h01 * p[i][1] + h11 * h * m[i];
};

export const warpScenes = (src: Record<string, React.FC<SceneProps>>, warp: unknown): Record<string, React.FC<SceneProps>> => {
  const W = warp as Record<string, WarpEntry>;
  return Object.fromEntries(Object.entries(src).map(([id, S]) => {
    const C: React.FC<SceneProps> = (p) => {
      const w = W[id];
      if (!w) return <S {...p} />;
      const spec = {...p.spec, beats: w.beats, cues: w.cues} as SceneProps['spec'];
      return <S {...p} t={warpT(w, p.t)} dur={w.durEn} spec={spec} />;
    };
    return [id, C];
  }));
};
