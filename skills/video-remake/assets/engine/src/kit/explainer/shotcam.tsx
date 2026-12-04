// ShotCam (Ved, 27 Nov 2026 after quantum-search v2: "visual too much hold frame long ... add more visual and camera
// zoom in ... dont hold same frame too long"). A screen-space shot layer around a scene: the scene keeps its own world
// camera, and ShotCam re-frames the result every ~1.7-2.5 s on a spoken word (push-in, punch, pan, pull-back, slight
// orbit roll), so the viewer never sees one framing for long.
// Rules kept from the v2 camera review ("smooth, not frame jiggle and hand-like"): every move is one long ease-in-out
// that starts and stops at zero speed (so camera_motion.py sees no direction reversals), no shake, no spring overshoot,
// and between moves only a slow push well under the "moving" threshold.
// Coverage: scale never drops below 1 and the zoom origin stays inside the frame, so no edge is ever revealed; a roll
// needs extra scale (see minScaleForRoll).
// shots.json is written by scripts/make_shots.py from the voice beats and a saliency pass over the previous render.
import React from 'react';

export type ShotKey = {t: number; s: number; x: number; y: number; r?: number; ease?: number};

// sine in-out: the lowest peak acceleration for a given move length (cubic failed the jiggle gate, rms 0.97)
const easeIO = (q: number) => 0.5 - 0.5 * Math.cos(Math.PI * q);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, q: number) => a + (b - a) * q;

/** Smallest scale that keeps a W x H frame covered when rolled by r degrees. */
export const minScaleForRoll = (r: number, W: number, H: number) => {
  const a = (Math.abs(r) * Math.PI) / 180;
  return Math.max((W * Math.cos(a) + H * Math.sin(a)) / W, (H * Math.cos(a) + W * Math.sin(a)) / H);
};

const HOLD_PUSH = 0.022;   // slow push while a framing holds (fraction of scale)
const HOLD_T = 75;         // ... reached over ~2.5 s (design frames)

export const shotState = (t: number, keys: ShotKey[]) => {
  if (!keys.length) return {s: 1, x: 0.5, y: 0.5, r: 0};
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1].t) i++;
  const k = keys[i];
  const prev = i > 0 ? keys[i - 1] : {...k, s: k.s * 1.04};
  const dur = k.ease ?? 30;
  const q = easeIO(clamp01((t - k.t) / dur));
  // where the previous framing had drifted to when this move started (continuous, no jump)
  const prevHold = Math.max(0, k.t - prev.t - (prev.ease ?? 30));
  const ps = prev.s * (1 + HOLD_PUSH * (1 - Math.exp(-prevHold / HOLD_T)));
  const hold = Math.max(0, t - k.t - dur);
  const push = 1 + HOLD_PUSH * (1 - Math.exp(-hold / HOLD_T));
  const s = Math.exp(lerp(Math.log(ps), Math.log(k.s), q)) * push;
  return {s, x: lerp(prev.x, k.x, q), y: lerp(prev.y, k.y, q), r: lerp(prev.r ?? 0, k.r ?? 0, q)};
};

export const ShotCam: React.FC<React.PropsWithChildren<{t: number; keys?: ShotKey[]; W: number; H: number}>> = ({t, keys, W, H, children}) => {
  if (!keys || !keys.length) return <>{children}</>;
  const c = shotState(t, keys);
  const s = Math.max(c.s, 1, c.r ? minScaleForRoll(c.r, W, H) : 1);
  const ox = Math.max(0, Math.min(1, c.x)) * 100, oy = Math.max(0, Math.min(1, c.y)) * 100;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${ox}% ${oy}%`, transform: `rotate(${c.r}deg) scale(${s})`}}>
        {children}
      </div>
    </div>
  );
};
