// ps5-gta6-hi wiring. ONE set of worlds (projects/ps5-gta6/worlds) plays under both voices; cues use worlds/cue.ts.
import * as console_ from '../ps5-gta6/worlds/console';
import * as chip from '../ps5-gta6/worlds/chip';
import * as city from '../ps5-gta6/worlds/city';
import * as verdict from '../ps5-gta6/worlds/verdict';

export const SCENES = {
  S01: console_.S01, S02: console_.S02, S03: console_.S03, S04: chip.S04, S05: city.S05, S06: chip.S06,
  S07: chip.S07, S08: chip.S08, S09: verdict.S09, S10: city.S10, S11: city.S11, S12: city.S12,
  S13: console_.S13, S14: verdict.S14, S15: verdict.S15, S16: console_.S16, S17: verdict.S17,
};
