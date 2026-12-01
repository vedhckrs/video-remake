# "Why iOS feels so smooth" - Act 2 "Open the phone" - where things stand (saved 1 Dec 2026, ~19:15)

Ved left for the day: "we start tomorrow render, I'm going to leave for now". **Do not start the full render until he
says so.** Act 1 is approved and final (v4); see ../ios-smooth-act1/STATUS.md.

## Done (approved by Ved)
- Script (10 scenes, 429 words) and voice `public/ios-smooth-act2/vo.mp3` (153.8 s, Liam; "48 megapixels" line re-voiced).
  Timeline `project.json`: 154.98 s, 9,299 frames @ 60, gl angle. Transitions: dissolve into S08 only; every other join is a cut.
- 3D internals kit (`src/kit/cine3d/internals.tsx`, `internals_parts.tsx`) - previews approved.
- Scenes: all ten drafted, cross-reviewed (Opus 5.5 on the Fable scenes, Fable on the Opus scenes) and joined in
  `worlds/` (inside*.tsx S01 S02 S04, chip_a20 S05, chip_faceid S09, parts*.tsx S03 S06 S07 S08 S10). Type-checks clean.
  Contact sheet approved: `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act2\act2_contact_sheet.jpg`
  (S09's lock screen was changed to a plain dark one after the sheet - no glowing wallpaper lines).
- API (Fable 5.2 + Opus 5.5, via `api_agent.py --auth profile`; the key file is rejected with 401): $22.80 of the $25 act
  cap, ledger `D:\VideoBlueprint\remakes\api_ledger\ios-smooth-act2.json`. All later work on plan agents.

## Not done
- **Full render:** started 19:01, stopped at frame ~3,200 of 9,299 on Ved's word. Nothing usable; restart from scratch:
  `D:\VideoBlueprint\envs\core\Scripts\python.exe <skill>\scripts\render.py . video` (about 30-35 min).
- **Sound:** spotting / palette / score prepared by the sound agent (see `out/sound_spotting.md` for its resume steps);
  mix, listen and the sync check need the new picture.
- **Checks after the render:** camera per scene with `D:\VideoBlueprint\remakes\sbx-act1-a\jig.py <raw mp4> project.json`
  (watch S03 - 0.91 before its last fix - and S04's direction reversals), every scene join frame by frame,
  `qa_explainer.py .`. Not yet seen rendered: three small S03 / S06 edits (gentler Taptic shake, longer moves, compare
  panel fading before the cut).

## Open points for Ved
- Face ID depth surface (oval mound, no features) - his call.
- S10 roll call is parts rising from the open phone, not five in a row.
- Act 3 plan: keep the API for research / script / reviews and draw on the plan (Fable on the API runs out mid-file).
