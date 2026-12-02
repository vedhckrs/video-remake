// Act 3 group "chip": S01 (package -> glass -> die + memory, size, nano-SIM), S02 (the die as a city), S03 (the 8.3 ms
// deadline on silicon), S04 (the dive: GPU core -> logic -> transistors). ActTimer is exported for S06 / S11:
//   import {ActTimer} from './chip';  <ActTimer x={..} y={..} w={600} progress={0..1} done={0..1} appear={0..1} scale={0.7} />
export {ActTimer, type ActTimerProps} from './chip_timer';
export {S01} from './chip_s01';
export {S02, S03} from './chip_map';
export {S04} from './chip_s04';
