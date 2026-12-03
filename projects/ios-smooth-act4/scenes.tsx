// Act 4 wiring: each world file exports one React.FC<SceneProps> per scene id.
import {S01, S02, S03} from './worlds/stack';
import {S04, S05, S06} from './worlds/tools';
import {S07, S08, S09, S10} from './worlds/finale';

export const SCENES = {S01, S02, S03, S04, S05, S06, S07, S08, S09, S10};
