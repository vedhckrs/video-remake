// Act 2 wiring: each world file exports one React.FC<SceneProps> per scene id.
import {S01, S02, S04} from './worlds/inside';
import {S05, S09} from './worlds/chip';
import {S03, S06, S07, S08, S10} from './worlds/parts';

export const SCENES = {S01, S02, S03, S04, S05, S06, S07, S08, S09, S10};
