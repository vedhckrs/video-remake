// enclave worlds (agent C): S07 vault + neural net, S08 match / discard / stays on device, S09 flat photo fails + unique
// dot patterns, S10 one in a million + eyes open.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {World, type Beat, type WorldDef} from '../../../src/kit/explainer/world';
import {s07} from './enclave_s07';
import {s08} from './enclave_s08';
import {s09} from './enclave_s09';
import {s10} from './enclave_s10';

/** wrap a world; `target` sends the camera to an anchor on a given spoken word (one smooth move per phrase) */
const scene = (def: WorldDef, target: Record<string, string> = {}): React.FC<SceneProps> => {
  const C: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
    const beats = React.useMemo(() => ((spec.beats ?? []) as Beat[]).map((b) => (target[b.word] ? {...b, target: target[b.word]} : b)), [spec.beats]);
    return <World def={def} t={t} dur={dur} beats={beats} W={W} H={H} />;
  };
  return C;
};

export const enclaveScenes: Record<string, React.FC<SceneProps>> = {
  S07: scene(s07),
  S08: scene(s08, {thrown: 'phone'}),
  S09: scene(s09),
  S10: scene(s10),
};
