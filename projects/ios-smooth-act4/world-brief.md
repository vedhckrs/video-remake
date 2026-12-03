# Scene brief - "Why iOS feels so smooth", Act 4 "Why nobody copies it" (ios-smooth-act4, 2 Dec 2026)

You build scenes for a 16:9 long-form tech explainer rendered with Remotion (React + SVG/CSS + three.js for the 3D,
headless Chrome, **1920x1080 @ 60 fps**; scene code works in DESIGN frames @30, fractional at 60). English. No creator
handle or channel name anywhere. Act 4 is the LAST act: it ends the whole film. Render many frames per call, finish cleanly.

## The client and his rules (Ved, senior graphic designer - every item is a past rejection or approval; hard rules)
- Acts 1-3 are approved; Act 4 must look like the SAME film. Look first (view a few, max_side 1280):
  `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act3\act3_contact_sheet.jpg`,
  `...\previews\ios-smooth-act3\fix_photos_logo_saw.jpg` (framed photo prints with short arrows + side panels + real
  logo on a white plate - Ved approved this treatment for real images), `...\previews\ios-smooth-act3\s08_blueprint_fixed.png`,
  `...\previews\ios-smooth-act2\act2_contact_sheet.jpg`, and the approved layer-stack kit previews
  `C:\Users\VED\Documents\Local\Reverse\previews\stack-demo\*.png`.
- Every iPhone on screen is the REAL iPhone 18 Pro model (`PhoneShot`); a Mac is the code-built `MacShot`. No drawn or
  dashed phones, tablets or devices. Other brands' phones are NOT drawn: they appear as spec cards with real logos.
- NO drawn hands, fingers, eyes, faces or people. A touch = a soft contact point with a ripple.
- NO thin glowing lines across the picture; signals travel as BLOCKS LIGHTING IN TURN. Callout leaders: thin, few,
  short (under about 120 px) with a small arrowhead where they point into a photo.
- NO glow / bloom blobs, flares, haloes or light beams. Light comes from the parts (emissive panel, specular sweep).
- NO overlapping text or labels; NO rubber stamps; red only for one meaning (none needed in this act).
- Camera: smooth, one eased move per phrase; clean HARD CUTS between clearly different pictures, or one continuous
  move. No whips, zoom snaps, word-triggered kicks, overshoot, or two near-identical framings in a row. Camera gate:
  jiggle rms <= 0.9 per scene - the main session measures it. Make every camera curve continuous in position AND
  velocity (Act 3 failed on: a drift that stopped dead on one frame, two timers driving one move, a fast 10-frame snap).
  Objects that appear must fade/settle over at least ~0.4 s, never pop in 1-2 frames.
- Something visibly changes on most spoken words; never a layout holding > 1 s without a visible event.
- Labels: the film's callout language (dark glass plate, tracked mono eyebrow, bold title, thin border). Text >= 26 px
  where it matters; mono labels >= 22 px; text sized to FIT its box (measure; wrap; never overflow). Key content inside
  x 4-96 %, y 5-77 % (captions at 80-88 %; the engine draws them - do NOT draw captions).
- Colour meaning from Act 3 stays: CPU blue #62C8FF, GPU green #35E08A, Neural Engine amber #FFC766, cache violet
  #B79BFF, display/video #BFE3EA, memory steel #8FA3B8.
- Facts: ONLY what is in `projects/ios-smooth-act4/script.json` (voice + visual notes) and `facts.md`. No invented
  numbers. Rivals are named plainly and FAIRLY: a different model, never "worse", "laggy", broken or cracked.
- Real logos (Ved approved): `public/ios-smooth-act4/logo/<slug>.svg` and `<slug>_white.svg` (Simple Icons: samsung,
  qualcomm, snapdragon, android, google, mediatek, swift, apple, xcode, ios, macos). Show them unaltered (own colour or
  the white version, exact aspect ratio, never stretched). A dark-coloured logo (Apple, iOS, macOS black; Samsung navy)
  goes in white on dark, or in its own colour on a small white plate. The Android robot needs the small credit line
  "Android robot: Google, CC BY 3.0" when it is on screen (tiny mono, bottom-left above the caption band).
- Downloaded official images in `public/ios-smooth-act4/dl/`: `snapdragon_8_elite_badge.png` (145 px badge),
  `tensor_g5.webp` (Tensor G5 chip photo, 2000x1127), `dimensity_9500.png` (chip badge, transparent), `exynos_logo.svg`
  (Samsung Exynos wordmark, black), `metal.png`, `coreml.png` (Apple framework icons, 512 px), `ios27.png` ("27" icon),
  `apple_a7.jpg` (real A7 chip photo, 1268x1402), `tsmc_wordmark.svg` (red wordmark), `ipad/Apple-iPad-mini-blue-241015.jpg`
  (iPad mini press photo on white). Show real images unaltered, in the approved FRAMED PRINT treatment where they are
  photos (`worlds/fab_photo.tsx` from Act 3 is copied into this project - reuse it), each with its credit on screen:
  Qualcomm -> "Image: Qualcomm", Tensor -> "Image: Google", Dimensity -> "Image: MediaTek", Metal / Core ML / iOS 27 /
  iPad -> "Image: Apple", A7 -> "Photo: Henriok / Wikimedia Commons". Small icons (Metal, Core ML, 27) may sit on cards
  without a frame, with a tiny credit.
- Illustrations (the glass layer stack, floorplans, code-drawn chips) carry a small 'illustration' tag bottom-left.

## How scenes work
- Your world file exports one `React.FC<SceneProps>` per scene id (`{t, dur, W, H, spec}`; t = design frames from the
  scene start). Keep the export names; `scenes.tsx` imports them. Own scene components with own eased cameras (as Act 3).
- Timeline, voice text, every word's design frame and the approved visual note per scene:
  `projects/ios-smooth-act4/beats.md` (read this; do NOT open project.json). Follow the notes, with the decisions below
  overriding them. All joins are hard CUTS.
- Kits (never edit anything under `src/kit`; read `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\kit.md`
  "cine3d (real 3D)", "Wafer3D", "Silicon kit", "PhotoStage"):
  - NEW `LayerStack3D` / `stackView` in `src/kit/cine3d/stack.tsx` (glass layer stack; props: layers [{id, label?,
    tint?, logos?, pattern?: 'die'|'ui'|'grid'|'blocks'|'none'}], gap, lit, align, misalign {seed, amount}, explode,
    merge, highlight, shims, spin, pose, scale, size, glass, keyFrom; anchors layer(id).front/top/left/right/back/
    center/frontLeft/frontRight/backRight, top, base, gap(idA,idB), shim(k), at(), world()). Its demo world shows exact
    use for each approved preview: `D:\VideoBlueprint\remakes\sbx-act4-kit\projects\stack-demo\worlds\stack.tsx`.
    On the "other model" apps layer use plain app tiles - NO Spotify / Meta / Uber or other app logos.
  - `PhoneShot` / `phoneView` / `xrayShell`, `MacShot`, `PhoneInternals3D`, `Wafer3D`, `Transistor3D`, `Stage3D`.
  - 2D: `src/kit/explainer/silicon*.tsx` (`DieFloorplan`), `premium.tsx`, `stage.tsx`, `tokens.ts`.
  - Reusable from Act 3 (copied into this project's worlds/): `chip_timer.tsx` (`ActTimer`, the act's 8.3 ms timer -
    use it unchanged for any timer), `fab_photo.tsx` + `fab_kit.tsx` (framed print, arrow, label chip, credit).
  - Working examples: Act 3 worlds `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act3\worlds\*.tsx` (fab_s09 =
    framed photos; fab_s10/fab_s11 = PhoneShot with feed, x-ray; chip_map = floorplan + timer) and Act 1
    `...\ios-smooth-act1\worlds\phone_s01.tsx` (the scroll, the 120 Hz feed) and `phone_s09.tsx`, `s07` MacShot use.

## Rules
- Pure functions of `t`: no Math.random (seeded), no CSS animation, no timers. TypeScript strict:
  `npx.cmd tsc --noEmit -p .` in your sandbox. Unique SVG ids per scene. About 1-1.5 s per 1080p frame; at most two
  WebGL canvases on screen at once.
- Write ONLY your own world file(s) in `projects/ios-smooth-act4/worlds/` (names in your spec; you may ADD helpers with
  your prefix) and scratch files under your sandbox's `out/`. Do not edit chip_timer.tsx, fab_photo.tsx, fab_kit.tsx or
  other groups' files. No git, nothing paid, no downloads, never read or print API keys.

## Your loop
1. Read beats.md, your spec, the kit notes you need, and the closest examples.
2. Write the scenes; type-check.
3. Stills, MANY frames per call, from your sandbox: `node stills.mjs ios-smooth-act4 <f1,f2,...> 0.5 <prefix>`
   (OUTPUT frames @60 = scene from + 2 x design frame; output in `out/`; first bundle ~1-2 min, run long commands in
   the background or with a long timeout). Contact sheet: `magick montage out/<prefix>*.png -tile 4x -geometry 480x270+4+4 out/<prefix>_sheet.jpg`.
4. Motion check per scene: render every 4th output frame across each camera move at 0.25 scale and compare neighbours -
   no jumps, no pops. Also a strip per scene every 12th frame.
5. Critique hard against these rules and the approved frames; fix; re-render. At least two look-and-fix rounds.
6. Deliver `out/final_<group>_sheet.jpg` (4+ frames per scene, scale 0.5) and a short report: files, what animates on
   which words, render time per frame, what is still weak.
