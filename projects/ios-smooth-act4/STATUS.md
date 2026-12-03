# ios-smooth-act4 "Why nobody copies it" - status (2 Dec 2026)

- Plan approved by Ved ("Yes, start Act 4") with defaults: real logos from Simple Icons (Apple, Swift, Android, Google,
  Qualcomm, Samsung, MediaTek if present; Metal / Core ML as text), rivals named fairly (no "laggy"/benchmark claims),
  ending = film title card only (no channel name), build a 3D glass layer-stack kit.
- All work on plan agents ($0 API; Act 4 $25 cap untouched). Voice ~2,600 ElevenLabs chars (~77,000 left).
- Running: research + script (research-brief.md) -> facts.md, script.json, script_table.md (Ved approves script first);
  layer-stack kit in sandbox D:\VideoBlueprint\remakes\sbx-act4-kit (brief.md; previews to out/previews).
- Next: script approval -> voice (save locally, delete from ElevenLabs) -> timeline -> kit previews approval -> scenes
  (3 plan agents) -> contact sheet -> render 1080p60 + `sound_design.py music` (don't forget!) + mix + checks incl.
  per-cue sync -> v1. Then final assembly + overnight 4K 120->60.

## 2 Dec 2026 evening
- Script approved with S08 edit ("And it gets in early at the factory."); voice approved: vo.mp3 178.1 s (2,603 chars),
  saved to deliverables/ios-smooth/voice/ios-smooth_act4_voice.mp3, ElevenLabs item deleted.
- Assets: 11 Simple Icons logos in public/ios-smooth-act4/logo/; 10 approved downloads in public/ios-smooth-act4/dl/
  (see assets.md; Snapdragon file was only a badge -> trimmed snapdragon_8_elite_badge.png). Skipped: Galaxy retail image,
  Pixel thumbnail, A17 Pro low-res, Exynos 2600 KV, Xcode.
- Stack kit (stack.tsx, stack_parts.tsx) approved, copied to engine + template (not yet PR'd).
- Timeline: 179.3 s, 10 scenes, all cuts (dissolve version out_project.dissolves.json); beats.md; world-brief.md.
- Scenes on 3 plan agents: sbx-act4-a "stack" S01-S03, sbx-act4-b "tools" S04-S06, sbx-act4-c "finale" S07-S10.
  S03->S04 framing must be aligned at merge. Reused from Act 3: chip_timer.tsx, fab_photo.tsx, fab_kit.tsx.

## 2 Dec 2026 19:20 - PAUSED by Ved ("we start Act 4 render tomorrow")
- Contact sheet sent; Ved's fixes done and merged: S07 iPad = transparent cutout dl/ipad_mini_cutout.png (white bg
  removed by magick floodfill, pixels otherwise unaltered) standing on its slab; S10 title beside the phone (phone to
  right third, "Why iOS feels" / "so smooth."). S08 opening no longer blank. S07 plates clear the MacBook lid.
- Ved said "Yes, render Act 4"; render started 19:0x and was STOPPED at ~27 % on Ved's word (no mp4 written).
- Sound DONE (sound agent): sound_hits.py (66 hits, new role slab_set), sfx_cues.json, earshot_cues.json,
  out/sound_spotting.md, public/ios-smooth-act4/music.wav (stereo, 179.3 s). mix.fade_out_s 0.8. Score ends on an open
  9th (resolve block) - fix in the whole-film score at final assembly.
- TOMORROW, in order (Ved starts it):
  1. `D:\VideoBlueprint\envs\core\Scripts\python.exe <skill>\scripts\render.py . video` in this folder (~70 min).
  2. copy out/ios-smooth-act4_raw.mp4 -> out/ios-smooth-act4_raw_v1.mp4; jig: `...python.exe D:\VideoBlueprint\remakes\sbx-act1-a\jig.py out/ios-smooth-act4_raw_v1.mp4 project.json` (gate rms <= 0.9 per scene).
  3. earshot python `sound_design.py . mix`, then `. listen` (check music_frac ok, side_to_mid ok).
  4. per-cue sync check (frames at sfx_cues.json onsets), cut pairs check.
  5. deliver deliverables/ios-smooth/ios-smooth_act4_v1.mp4.
- Not yet done: PR of stack kit + Act 4 project to vedhckrs/video-remake; then final assembly + overnight 4K 120->60.
