// module worlds (agent B): S04 TrueDepth module + flood wash, S05 dot projector side view, S06 depth map.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {S04} from './module_s04';
import {S05} from './module_s05';
import {S06} from './module_s06';
export const moduleScenes: Record<string, React.FC<SceneProps>> = {S04, S05, S06};
