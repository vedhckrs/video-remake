# Scene brief - "Why iOS feels so smooth", Act 2 "Open the phone" (ios-smooth-act2, 1 Dec 2026)

You build scenes for a 16:9 long-form tech explainer rendered with Remotion (React + SVG/CSS + three.js for the 3D
devices, headless Chrome, **1920x1080 @ 60 fps**; scene code works in DESIGN frames @30, fractional at 60). English.
No creator handle or channel name anywhere. You are spending the owner's money: read only what you need, render many
frames per call, finish cleanly.

## The client and his rules (Ved, senior graphic designer - every item is a past rejection or approval; all are hard rules)
- Act 1 is approved; Act 2 must look like the SAME film at the same level. Look at the approved Act 1 frames first:
  `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act1\act1_contact_sheet_v2.jpg`, `phone_group_v4.jpg`,
  `s07_macbook_hero.png`, `late_treatment_new.png`; and the approved Act 2 kit previews
  `C:\Users\VED\Documents\Local\Reverse\previews\internals-demo\*.png` (view a few, max_side 1280).
- Every phone on screen is the REAL iPhone 18 Pro model (`PhoneShot`). Its inside is the approved code-built 3D kit
  (`PhoneInternals3D`). Boards, chips, dies in 2D use the silicon kit. No drawn phones.
- NO drawn hands, fingers, thumbs, eyes or faces. A touch = a soft contact point with a ripple on real glass.
- NO thin glowing lines across the picture (no heartbeat lines, traces drawn over boards, wires to objects, scan
  lines as decoration). Callout leader lines for labels are fine: thin, few, short.
- NO overlaid glow / bloom blobs, light spots, flares or haloes. Light comes from the parts themselves (emissive on
  the part, a specular sweep on its surface, the `highlight` prop of the kit) or from the studio light.
- NO overlapping text or labels; no rubber stamps over objects; red used sparingly and only for a single meaning.
- Radio / signal graphics: ONE signal at a time, no concentric ring clutter, labels in one tidy column in free space.
- Camera: smooth. One eased move per phrase to the thing being named; between moves a slow dolly. Shot changes are
  either clean HARD CUTS between clearly different pictures, or one continuous move. No whips, no zoom snaps, no
  word-triggered camera kicks, no spring overshoot, no two near-identical framings in a row. (Act 1 failed a camera
  gate until this was fixed; target jiggle rms <= 0.9.)
- Something visibly changes on most spoken words (the part lights, moves, fills, opens, a label lands) - never a
  layout holding > 1 s without a visible event.
- Labels: dark glass plate, small tracked eyebrow + bold title, thin border, short leader - the film's callout
  language. Text >= 26 px on screen where it matters; key content inside x 4-96 %, y 5-77 % (captions sit at 80-88 %;
  the engine draws them - do not draw captions).
- Facts: ONLY what is in `projects/ios-smooth-act2/script.json` (voice) and `facts.md`. No invented numbers, no real
  part numbers, no company logos except the Apple mark (Simple Icons `siApple`) where the kit already uses it; Qualcomm
  appears only as plain text. Teardown-based layout (sandwich board, chip outside, coil in the back glass, IR camera
  under the screen, storage inside the sandwich) carries a small "illustration" tag when it is the subject.

## How scenes work
- Your world file exports one `React.FC<SceneProps>` per scene id (`{t, dur, W, H, spec}`; t = design frames from the
  scene start; `spec.beats`, `spec.cues['w:word']`). Keep the export names; `scenes.tsx` imports them. You may use the
  World system (`src/kit/explainer/world.tsx`, helper `./_scene`) or your own scene component with your own camera
  (most Act 1 3D scenes did the latter: one eased camera curve per shot, hard cuts between shots).
- Timeline, voice text, every word's design frame and a draft visual per scene: `projects/ios-smooth-act2/beats.md`
  (read this; do NOT open project.json). The draft visuals are a starting point written before the kit existed -
  improve them where the kit or the rules suggest better pictures; keep the order of ideas.
- Kits (read the API notes in `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\kit.md`,
  sections "cine3d (real 3D)", "MacShot", "Silicon kit", "PhotoStage"; never edit anything under `src/kit`):
  `src/kit/cine3d` - `PhoneShot`, `phoneView`, `xrayShell`, `PhoneInternals3D`, `internalsView` (anchors), `explodeShell`,
  `PartsFloor`, `Transistor3D`, `Stage3D`, camera keys; `src/kit/explainer/silicon*.tsx` - 2D boards, chips, `DieFloorplan`;
  `premium.tsx`, `stage.tsx`, `tokens.ts`. Working examples to copy from: the Act 1 phone scenes
  `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\worlds\phone_s01.tsx`, `phone_s02.tsx`, `phone_s09.tsx`,
  and the kit demo `D:\VideoBlueprint\remakes\engine\projects\internals-demo\worlds\internals.tsx` (exact use of
  `PhoneInternals3D` for each approved preview - start from its poses and cameras).
- Seams: scene S01 starts on a CUT and must continue Act 1's last picture (the camera pushing into the real phone,
  ending on the board interior filling the frame). Other `transitionIn` values are in beats.md (`dissolve`): a
  dissolve between scenes needs the incoming scene's first frame to be close to the outgoing scene's last frame, or
  pick a clean hard cut instead and tell the main session in your report (it can change the transition).

## Rules
- Pure functions of `t`: no Math.random (seeded), no CSS animation, no timers, no effects with side effects.
- TypeScript strict: `npx.cmd tsc --noEmit -p .` in your sandbox. Unique SVG ids per scene.
- Performance: about 1-1.5 s per 1920x1080 frame; at most one or two WebGL canvases on screen at once.
- Write ONLY your own world file(s) in `projects/ios-smooth-act2/worlds/` (names in your spec; other files there are
  placeholders owned by other agents) and scratch files under `out/`.
- No git, nothing paid, no downloads, never read or print API keys.

## Your loop
1. Read beats.md, your spec, the kit notes you need, one Act 1 phone scene and the internals demo world.
2. Write the scenes; type-check.
3. Stills, MANY frames per call: `node stills.mjs ios-smooth-act2 <f1,f2,...> 0.5 <prefix>` (OUTPUT frames @60 =
   scene from + 2 x design frame; scale 0.5 -> 960x540 in `out/`). Contact sheet:
   `magick montage out/<prefix>*.png -tile 4x -geometry 480x270+4+4 out/<prefix>_sheet.jpg`; view it (max_side 1920)
   and 2-3 single frames.
4. Motion strip per scene: `node stills.mjs ios-smooth-act2 <from>:<to>:6 0.25 m<id>_` then
   `magick montage out/m<id>_*.png -tile 10x -geometry 240x135+2+2 out/m<id>_strip.jpg` - consecutive tiles must flow.
5. Critique hard against the rules above and the approved frames; fix; re-render. At least two look-and-fix rounds.
6. Deliver `out/final_<group>_sheet.jpg` (4+ frames per scene) and a short report: files, what animates on which words,
   transitions you need changed, render time per frame, what is still weak.
