// faceid-reel wiring: every scene is drawn by a world agent (no presenter). Worlds live in ./worlds/*.tsx.
import React from 'react';
import type {SceneProps} from '../../src/kit/types';
import {ShotCam, type ShotKey} from '../../src/kit/explainer/shotcam';
import {faceScenes} from './worlds/face';       // S01 S02 S03 S11 S12 (agent A)
import {moduleScenes} from './worlds/module';   // S04 S05 S06 (agent B)
import {enclaveScenes} from './worlds/enclave'; // S07 S08 S09 S10 (agent C)
import {hookScenes} from './worlds/hook';       // S01 v2: microscopic rewind hook (agent D) - overrides face.tsx S01
import SHOTS from './shots.json';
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
// v5 (camera-jump review, 7.2 s): every World opens with a 0.9 -> 1 push over 60 frames; S03 follows S02 at the
// same framing, so that push read as a jump through the dissolve. Hold cancels it (inverse scale, same ease).
const eio = (q: number) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
const Hold: React.FC<React.PropsWithChildren<{t: number}>> = ({t, children}) => {
  const q = eio(Math.min(1, Math.max(0, t / 60))), s = Math.exp(Math.log(0.9) * (1 - q));
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 44%', transform: `scale(${1 / s})`}}>{children}</div>;
};
const wrap = (S: React.FC<SceneProps>): React.FC<SceneProps> => {
  const C: React.FC<SceneProps> = (p) => (
    <><ShotCam t={p.t} keys={keysFor(p.spec.id)} W={p.W} H={p.H}>{p.spec.id === 'S03' ? <Hold t={p.t}><S {...p} /></Hold> : <S {...p} />}</ShotCam><SafeTop /><SafeBottom /></>
  );
  return C;
};
const all: Record<string, React.FC<SceneProps>> = {...faceScenes, ...moduleScenes, ...enclaveScenes, ...hookScenes};
export const SCENES = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, wrap(v)]));
