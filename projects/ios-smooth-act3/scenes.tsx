// Act 3 wiring: each world file exports one React.FC<SceneProps> per scene id.
import {S01, S02, S03, S04} from './worlds/chip';
import {S05, S06, S07} from './worlds/nano';
import {S08, S09, S10, S11} from './worlds/fab';

export const SCENES = {S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11};
