// Shared by the English (ps5-gta6) and Hinglish (ps5-gta6-hi) projects: the SAME worlds play under two voices.
// Never key an animation on one language's word. Use cue(beats, ['english', 'hinglish'], n) - it returns the design
// frame of the n-th spoken word (0-based) whose cleaned text is in the list, so one call works for both voices.
// Words are matched cleaned: lowercase, a-z 0-9 and ' only ("2026." -> "2026", "six-year-old" -> "sixyearold").
import type {SceneSpec} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';

export type Beat = NonNullable<SceneSpec['beats']>[number];

const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** design frame (scene-relative) of the n-th beat whose word is in `words`; `d` if none */
export const cue = (beats: Beat[] | undefined, words: string[], n = 0, d = -1): number => {
  const set = new Set(words.map(clean));
  let k = 0;
  for (const b of beats ?? []) {
    if (set.has(clean(b.word || b.w))) {
      if (k === n) return b.t;
      k++;
    }
  }
  return d;
};

/** like cue, but falls back to a fraction of the scene when the word is missing (never -1) */
export const cueOr = (beats: Beat[] | undefined, words: string[], dur: number, frac: number, n = 0) => {
  const f = cue(beats, words, n, -1);
  return f >= 0 ? f : Math.round(dur * frac);
};

/** 0..1 spring that starts at the cue (0 before it) */
export const at = (t: number, beats: Beat[] | undefined, words: string[], n = 0, name: 'pop' | 'settle' | 'bouncy' = 'settle', delay = 0) => {
  const f = cue(beats, words, n, -1);
  return f < 0 ? 0 : sp(t, f + delay, name);
};

/** every beat time (scene-relative) that is not a drift filler - for "something changes on most words" */
export const wordTimes = (beats: Beat[] | undefined) => (beats ?? []).filter((b) => b.kind !== 'drift').map((b) => b.t);
