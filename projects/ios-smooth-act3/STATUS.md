# ios-smooth-act3 "Into the chip" - status (2 Dec 2026)

- Script, voice (vo.mp3 167.6 s, local copy; ElevenLabs history item deleted) approved.
- Wafer kit v2 approved by Ved ("Yes, build scenes"): dark metal dies, light-driven broad rainbow band, pale tape,
  machined spindle. Files copied into engine + skill template `src/kit/cine3d/wafer*.tsx` (+ index export); engine tsc OK.
  v1 backup: `sbx-act3-kit/_backup_v1`, `out/previews_v1`. Not yet committed / PR'd to video-remake.
- API spend Act 3: $15.97 of $25 (research 2.90, wafer-kit 9.41, wafer-kit-2 3.66). Fix + scenes run on plan agents ($0).
- beats.md generated from project.json + script.json. Scene brief: world-brief.md.
- Scenes in progress on 3 plan agents (sandboxes sbx-act3-a/b/c):
  a "chip" S01-S04 -> worlds/chip.tsx (also master ActTimer); b "nano" S05-S07 -> worlds/nano.tsx (+ nano_timer);
  c "fab" S08-S11 -> worlds/fab.tsx (+ fab_timer). Merge timers onto chip's ActTimer when merging.
- Act 2 ends inside the die, so S01 opens on a hard cut to the A20 Pro package (chapter break).
- S10: Ved approved the blade in the kit previews, so the brief allows the blade (script note said no blade).
- Next: collect sheets, cross-review, contact sheet to Ved, merge into engine, render 1080p60, sound, checks, deliver v1.

## 2 Dec 2026 evening - v1 render
- Fixes approved by Ved: framed ASML photos with arrows + real ASML logo (public/ios-smooth-act3/logo/asml_logo.svg,
  Wikimedia, PD-textlogo), saw lifts out (wafer kit `bladeRaise`), GAA wrap on 3D model (transistor kit `crossCut`,
  `wrapSides`, `wrapAll`; defaults unchanged), new hair. Kit changes copied to engine + skill template (not yet PR'd).
- Render 1: camera jig fails S08 (card jump) and S10 (phone snap) + one-frame S01 snap -> all fixed.
- Sound: 67 hits (sound_hits.py), 2 new roles saw / card_set; first mix had NO music (music step never run) ->
  `sound_design.py . music` done (E Dorian ~93 BPM, 7 blocks). Render 2 + jig + mix + listen running.
- Known small pops: S02->S03 display/video labels vanish on the cut; S08->S09 tape-out card vanishes on the cut.
- Final film plan: overnight 4K 120 fps blended to 60 (see memory).

## 2 Dec 2026 - Act 3 CLOSED (Ved: "fix this and close this act, don't render")
- Delivered v1: deliverables/ios-smooth/ios-smooth_act3_v1.mp4 (2:49, 1080p60, -14.2 LUFS, score in).
- After v1, fixed in code and checked on stills only (NOT in any rendered video yet - they appear in the final
  4K render): S08 blueprint rebuilt (fab_blueprint.tsx, no overlaps, equal streets, labels fit), S02->S03 label
  fade + S03 tag at -8, S08->S09 tape-out card fades out, S10 phone parts fade (phone.tsx `depthAt`).
- Kit + project pushed to vedhckrs/video-remake (PR #16 kit, merged).
- Next: Act 4 (plan + cost first). Final film: overnight 4K 120->60 blend after all acts.
