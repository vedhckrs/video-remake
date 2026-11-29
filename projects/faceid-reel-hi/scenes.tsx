// faceid-reel-hi (Hinglish) wiring: the ENGLISH scenes played on a warped clock (warp.json from make_warp.py).
// faceid-reel wiring: every scene is drawn by a world agent (no presenter). Worlds live in ./worlds/*.tsx.
import React from 'react';
import type {SceneProps} from '../../src/kit/types';
import {ShotCam, type ShotKey} from '../../src/kit/explainer/shotcam';
import {faceScenes} from './worlds/face';       // S01 S02 S03 S11 S12 (agent A)
import {moduleScenes} from './worlds/module';   // S04 S05 S06 (agent B)
import {enclaveScenes} from './worlds/enclave'; // S07 S08 S09 S10 (agent C)
import {hookScenes} from './worlds/hook';       // S01 v2: microscopic rewind hook (agent D) - overrides face.tsx S01
import SHOTS from './shots.json';
import WARP from './warp.json';
type Warp = {pairs: [number, number][]; durEn: number; beats: unknown[]; cues: Record<string, number>};
const warpT = (w: Warp, t: number) => {
  const p = w.pairs;
  if (t <= p[0][0]) return p[0][1] + (t - p[0][0]);
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return p[i - 1][1] + ((t - p[i - 1][0]) / Math.max(0.001, p[i][0] - p[i - 1][0])) * (p[i][1] - p[i - 1][1]);
  return p[p.length - 1][1] + (t - p[p.length - 1][0]);
};
const keysFor = (id: string) => (SHOTS as Record<string, ShotKey[]>)[id];

// Shorts safe area: screen-locked fades outside the shot camera (same as quantum-search v3).
const SafeTop: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '15.5%', pointerEvents: 'none',
    background: 'linear-gradient(180deg, rgba(5,6,10,1) 0%, rgba(5,6,10,1) 64%, rgba(5,6,10,0) 100%)'}} />
);
const SafeBottom: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none',
    background: 'linear-gradient(180deg, rgba(5,6,10,0) 0%, rgba(5,6,10,0) 77%, rgba(5,6,10,0.92) 81.5%, rgba(5,6,10,1) 84%, rgba(5,6,10,1) 100%)'}} />
);
// v5 (camera-jump review): cancel the World opening push in S03 (it read as a jump through the S02 -> S03 dissolve)
const eio = (q: number) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
const Hold: React.FC<React.PropsWithChildren<{t: number}>> = ({t, children}) => {
  const q = eio(Math.min(1, Math.max(0, t / 60))), s = Math.exp(Math.log(0.9) * (1 - q));
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 44%', transform: `scale(${1 / s})`}}>{children}</div>;
};
const wrap = (S: React.FC<SceneProps>): React.FC<SceneProps> => {
  const C: React.FC<SceneProps> = (p) => {
    const w = (WARP as unknown as Record<string, Warp>)[p.spec.id];
    const te = w ? warpT(w, p.t) : p.t;
    const spec = w ? ({...p.spec, beats: w.beats, cues: w.cues} as SceneProps['spec']) : p.spec;
    const q = {...p, t: te, dur: w ? w.durEn : p.dur, spec};
    return <><ShotCam t={te} keys={keysFor(p.spec.id)} W={p.W} H={p.H}>{p.spec.id === 'S03' ? <Hold t={te}><S {...q} /></Hold> : <S {...q} />}</ShotCam><SafeTop /><SafeBottom /></>;
  };
  return C;
};
const all: Record<string, React.FC<SceneProps>> = {...faceScenes, ...moduleScenes, ...enclaveScenes, ...hookScenes};
export const SCENES = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, wrap(v)]));
