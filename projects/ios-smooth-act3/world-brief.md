# Scene brief - "Why iOS feels so smooth", Act 3 "Into the chip" (ios-smooth-act3, 2 Dec 2026)

You build scenes for a 16:9 long-form tech explainer rendered with Remotion (React + SVG/CSS + three.js for the 3D
devices, headless Chrome, **1920x1080 @ 60 fps**; scene code works in DESIGN frames @30, fractional at 60). English.
No creator handle or channel name anywhere. Render many frames per call and finish cleanly.

## The client and his rules (Ved, senior graphic designer - every item is a past rejection or approval; all are hard rules)
- Acts 1 and 2 are approved; Act 3 must look like the SAME film at the same level. Look at the approved frames first
  (view a few, max_side 1280): `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act1\act1_contact_sheet_v2.jpg`,
  `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act2\act2_contact_sheet.jpg`, the approved kit previews
  `C:\Users\VED\Documents\Local\Reverse\previews\internals-demo\*.png` and the approved wafer kit previews
  `C:\Users\VED\Documents\Local\Reverse\previews\wafer-demo\*.png` (01-07).
- Every phone on screen is the REAL iPhone 18 Pro model (`PhoneShot`). Its inside is the approved code-built 3D kit
  (`PhoneInternals3D`). Boards, chips, dies, floorplans in 2D use the silicon kit. No drawn or dashed phones.
- NO drawn hands, fingers, thumbs, eyes, faces or people. A touch = a soft contact point with a ripple.
- NO thin glowing lines across the picture (no signal lines, traces drawn over dies, wires, scan lines as decoration).
  Signals travel as BLOCKS LIGHTING IN TURN. Callout leader lines for labels are fine: thin, few, short. Dimension
  brackets are solid bars, not hairlines.
- NO overlaid glow / bloom blobs, light spots, flares, haloes or LIGHT BEAMS (EUV exposure is shown by the pattern
  appearing on the wafer, never a beam or cone). Light comes from the parts themselves (emissive fill on the part, a
  specular sweep on its surface, the kits' highlight props) or from the studio light.
- NO overlapping text or labels; NO rubber stamps; red used sparingly and only for one meaning (a bug / fail).
- Camera: smooth. One eased move per phrase to the thing being named; between moves a slow dolly. Shot changes are
  either clean HARD CUTS between clearly different pictures, or one continuous move. No whips, no zoom snaps, no
  word-triggered camera kicks, no spring overshoot, no two near-identical framings in a row. Camera gate: jiggle rms
  <= 0.9 (the main session measures it).
- Something visibly changes on most spoken words (the part lights, moves, fills, a label lands) - never a layout
  holding > 1 s without a visible event.
- Labels: dark glass plate, small tracked eyebrow + bold title, thin border, short leader - the film's callout
  language (copy it from Act 2's code). Text >= 26 px on screen where it matters; key content inside x 4-96 %,
  y 5-77 % (captions sit at 80-88 %; the engine draws them - do NOT draw captions).
- Colour meaning for the die, fixed for the whole act: CPU blue, GPU green, Neural Engine amber, cache violet,
  display / video neutral light grey-cyan, memory a cool steel. Same hues in every scene that shows the floorplan.
- Facts: ONLY what is in `projects/ios-smooth-act3/script.json` (voice + visual notes) and `facts.md`. No invented
  numbers, transistor counts, part numbers or team sizes. No company logos except the Apple mark (Simple Icons
  `siApple`) where a kit already uses it; TSMC and ASML appear as plain text only. Illustrations carry a small
  'illustration' tag (bottom-left, above the caption band) as the visual notes say.
- Photos (S09 only): Ved's ASML photos in `public/ios-smooth-act3/img/` are shown UNALTERED (no recolour, no
  crop that removes the subject; a slow push is fine) with the credit 'Source: ASML'. `public/ios-smooth-act3/ref/`
  is a drawing reference only - never shown.

## How scenes work
- Your world file exports one `React.FC<SceneProps>` per scene id (`{t, dur, W, H, spec}`; t = design frames from the
  scene start; `spec.beats`, `spec.cues['w:word']`). Keep the export names; `scenes.tsx` imports them. You may use the
  World system (`src/kit/explainer/world.tsx`, helper `./_scene`) or your own scene component with your own camera
  (most Act 1-2 3D scenes did the latter: one eased camera curve per shot, hard cuts between shots).
- Timeline, voice text, every word's design frame and the APPROVED visual note per scene:
  `projects/ios-smooth-act3/beats.md` (read this; do NOT open project.json). The visual notes are approved by Ved -
  follow them; improve only where a kit gives a clearly better picture, and keep the order of ideas.
- Kits (read the API notes in `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\kit.md`,
  sections "cine3d (real 3D)", "Silicon kit", "PhotoStage" (NanoZoom lives in `src/kit/explainer/nano.tsx`; read its header); never edit anything under `src/kit`):
  - `src/kit/cine3d`: `PhoneShot`, `phoneView`, `xrayShell`, `PhoneInternals3D`, `internalsView` (anchors),
    `Transistor3D`, `Stage3D`, camera keys, and the NEW wafer kit `Wafer3D` / `waferView` / `WaferStudio` in
    `wafer.tsx` (props: layers, expose{layer,progress}, sheen, bare, ring, dice, blade, bladeSpin, separate, test,
    pick{col,row,lift}, highlightDie, macro, spin, pose; anchors center, notch, diameterA/B, rimTop/Right/Left,
    currentField, blade, bladeHub, pickedDie, frameTop, die(col,row), dieQuad, fieldPoint, at([x,y,z] mm)). Its demo
    world shows exact use for each approved preview: `D:\VideoBlueprint\remakes\sbx-act3-kit\projects\wafer-demo\worlds\wafer.tsx`.
  - `src/kit/explainer/silicon*.tsx`: `DieFloorplan`, `PackageStack`, `NanosheetFET`, 2D boards/chips;
    `premium.tsx`, `stage.tsx`, `tokens.ts`; NanoZoom and PhotoStage as kit.md describes.
  - Working examples to copy from: Act 2 scenes `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act2\worlds\*.tsx`
    (chip.tsx and chip_a20.tsx = the A20 Pro package / lid / die; parts.tsx = labels, callouts, the 'ON TIME' plate,
    S10 handoff), Act 1 phone scenes `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\worlds\phone_s01.tsx`,
    `phone_s09.tsx` (PhoneShot, scrolling feed, the 8.3 ms timer language), the internals demo
    `D:\VideoBlueprint\remakes\engine\projects\internals-demo\worlds\internals.tsx`.
- All joins in Act 3 are hard CUTS (transitionIn cut). Where the visual note says a scene starts on the previous
  scene's final framing, match it closely (same subject, same size, same place) so the cut reads as continuous.

## Rules
- Pure functions of `t`: no Math.random (seeded), no CSS animation, no timers, no effects with side effects.
- TypeScript strict: `npx.cmd tsc --noEmit -p .` in your sandbox. Unique SVG ids per scene.
- Performance: about 1-1.5 s per 1920x1080 frame; at most one or two WebGL canvases on screen at once.
- Write ONLY your own world file(s) in `projects/ios-smooth-act3/worlds/` (names in your spec; the other files there
  are placeholders owned by other agents - leave them) and scratch files under `out/` of YOUR sandbox.
- No git, nothing paid, no downloads, never read or print API keys.

## Your loop
1. Read beats.md, your spec, the kit notes you need, and the example files closest to your scenes.
2. Write the scenes; type-check.
3. Stills, MANY frames per call, from your sandbox folder: `node stills.mjs ios-smooth-act3 <f1,f2,...> 0.5 <prefix>`
   (OUTPUT frames @60 = scene from + 2 x design frame; scale 0.5 -> 960x540 in `out/`; bundling takes ~1-2 min the
   first time, so run long commands in the background or with a long timeout). Contact sheet:
   `magick montage out/<prefix>*.png -tile 4x -geometry 480x270+4+4 out/<prefix>_sheet.jpg`; view it and 2-3 single frames.
4. Motion strip per scene: `node stills.mjs ios-smooth-act3 <from>:<to>:12 0.25 m<id>_` then
   `magick montage out/m<id>_*.png -tile 10x -geometry 240x135+2+2 out/m<id>_strip.jpg` - consecutive tiles must flow.
5. Critique hard against the rules above and the approved frames; fix; re-render. At least two look-and-fix rounds.
6. Deliver `out/final_<group>_sheet.jpg` (4+ frames per scene, scale 0.5) and a short report: files, what animates on
   which words, render time per frame, what is still weak.
