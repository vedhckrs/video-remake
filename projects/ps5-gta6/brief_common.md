# Scene brief - "What's inside the PS5 that runs GTA 6" (ps5-gta6 + ps5-gta6-hi, 4 Dec 2026)

You build scenes for a **9:16 YouTube Short / Instagram Reel**, rendered with Remotion (React + SVG/CSS in headless
Chrome, **1080x1920 @ 60 fps**; scene code works in DESIGN frames @30, fractional at 60). Everything is drawn in code
(2.5D SVG that reads as 3D). No three.js/WebGL, no bitmap photos, no AI images, no new fonts.

**The SAME scene code plays under TWO voices**: English (`ps5-gta6`, voice Mark) and Hinglish (`ps5-gta6-hi`, voice
Bunty). Each voice has its own timing and its own scene length. So:
- key EVERY animation on a spoken word through `projects/ps5-gta6/worlds/cue.ts`:
  `cue(spec.beats, ['english', 'hinglish'], n)` -> design frame of the n-th matching word (0-based), `-1` if missing;
  `at(t, spec.beats, [...], n)` -> 0..1 spring from that word; `cueOr(...)` -> never -1 (falls back to a fraction).
  The word pairs per scene are in `projects/ps5-gta6/beats.md` (EN and HI word@frame lists, both output frame ranges).
- fill each scene to ITS `dur` (prop). The Hinglish scenes can be up to ~35 % longer or shorter. After the last cue,
  keep things gently alive (slow settle, light sweep, small idle motion) - never a frozen frame, never empty.
- Render stills of BOTH projects for your scenes (the same code must look right under both timings).

## The client (Ved, senior graphic designer) - hard rules from his past reviews
- Premium, rich, FULL frame: real materials (glossy black plastic, matte white panels, brushed metal, copper, gold
  pads, green-black PCB, emissive light strips), dense micro detail, depth (foreground/background layers), light that
  comes from the parts (emissive edges, specular sweeps, light pools on surfaces). NOTHING flat, small or empty.
- NO glow / bloom blobs, flares, haloes or light beams. NO thin glowing lines across the picture - signals travel as
  BLOCKS LIGHTING IN TURN. NO rubber stamps. NO drawn hands, fingers, eyes, faces or people (pedestrians in a top-down
  city may be small dots). No emoji.
- Something visibly changes on most spoken words; a layout never holds > 1 s without a visible event.
- Objects that appear settle over ~0.3-0.5 s (spring/ease), never pop in 1-2 frames (exception: the hook's slams in
  scene S01 may land in ~6-8 design frames with motion).
- Camera: smooth, one eased move per phrase, continuous in position AND velocity (no snaps, whips, word-triggered kicks,
  overshoot, shake). A slow continuous drift/dolly during holds is good. All scene joins are HARD CUTS.
- Labels: the series' callout language - dark glass plate (rgba(10,14,22,0.82) + thin 1.5 px border
  rgba(255,255,255,0.18), radius 14), a tracked MONO eyebrow (22-26 px) and a bold Poppins title (36-60 px).
  Text sized to FIT its box; never overlapping; nothing under 22 px.
- Facts: ONLY the list below. No invented numbers.
- No creator handle, no channel name anywhere.

## Shorts safe area (the app UI covers parts of a 9:16 frame) - y in % of 1920
- Captions are drawn by the engine at y 11.5-18.5 % (220-355 px). Do NOT draw captions. Keep y < 21 % (403 px) dark
  and quiet (no text, no busy detail) - the engine does NOT add a caption fade for non-World scenes, so make your own
  top 0-22 % fade to your background if your art reaches up there.
- Key content (text, numbers, hero objects): y 21-84 % (403-1613 px), x 4-96 %. Nothing readable in the bottom 15 %
  (y > 1632) or the top 8 %. Avoid key text at x > 86 % between y 50-86 % (like/comment/share buttons).
- Hero objects fill 80-90 % of the width where the scene is about them.

## Shared look (all four groups use the same objects - match these specs exactly)
- Background: deep night navy, vertical gradient #04060B -> #0A1222, with depth layers. Each scene its own accent mood.
- Colour meaning: PlayStation blue light strip #2F8CFF; CPU blue #62C8FF; GPU green #35E08A; memory steel #8FA3B8;
  SSD violet #B79BFF; heat amber #FF9A3D -> red #FF4D3D (red ONLY for heat / limit); game & city neon: sunset pink
  #FF4FA3, sunset orange #FFB03D, teal #2EE6D6.
- **PS5 console** (original PS5, standing upright, seen slightly from the front-left): a glossy black central core
  with two matte WHITE curved side panels (wings) that flare wider at the top and narrow toward the base, a thin
  PlayStation-blue light strip along the inner edges where the wings meet the core, a small black stand at the base.
  The real PlayStation 5 logo from Simple Icons (`import {siPlaystation5} from 'simple-icons'`, 24x24 path; white on
  the black core).
- **GTA 6 card**: plain bold Poppins wordmark "GTA 6" (white, 800 weight) with the real Rockstar Games logo
  (`siRockstargames`, its yellow #FCAF17) and a small mono line "ROCKSTAR GAMES · 2026". Do NOT imitate the official
  GTA VI logo artwork (no gradient "VI" lettering) - type only + the real Rockstar mark.
- **Game block "200+ GB"**: an isometric 2.5D cube; faces graded sunset pink #FF4FA3 (top) -> orange #FFB03D (bottom),
  top and right faces darker; the front face carries an etched dark neon-city skyline silhouette with tiny teal
  window dots; big white bold "200+ GB" on the front, mono eyebrow "GTA 6 · GAME".
- **Memory chip "16 GB"**: a GDDR6 package - glossy black rectangle (about 2:1) with gold pads along the edges,
  silver laser text "GDDR6", and a steel #8FA3B8 label plate "16 GB" + mono "MEMORY".
- **APU (the one AMD chip)**: a square green-black substrate (#0E2A1E, darker rim) with rows of tiny brown/gold SMD
  capacitors around the edge; a centred brushed-metal lid (rounded square, #D2D7DE -> #8E96A3 gradient, fine
  brushing lines) with the real AMD logo (`siAmd`, red #ED1C24) laser-etched in the middle.
- Fonts: `FONT` (Poppins) and `MONO` from `src/kit/explainer/stage.tsx`. Springs: `sp(t, at, 'pop'|'settle'|'bouncy')`
  from `src/kit/explainer/tokens.ts` (also `alpha`, `mix`, `shade`, `tint`).
- Drawn hardware internals carry a tiny mono 'illustration' tag (22 px, 55 % white) at about x 5 %, y 82 %.

## Facts (use exactly these; nothing else numeric)
GTA 6 came out 19 Nov 2026 (PS5 and Xbox Series X|S) · the PS5 came out in Nov 2020 -> "six years" · GTA 6 download
is over 200 GB -> "200+ GB" · PS5 memory: 16 GB GDDR6, 448 GB/s, shared by CPU and GPU · one AMD chip (APU): CPU =
8 Zen 2 cores up to 3.5 GHz; GPU = 36 compute units up to 2.23 GHz, about 10 trillion calculations per second ·
SSD: 825 GB, 5.5 GB/s raw, about 9 GB/s with hardware decompression · cooling: liquid metal between chip and
heatsink, a 120 mm fan, a large heatsink with copper heat pipes · 30 frames per second = 33 ms per frame · a blink
lasts about 100-400 ms · Digital Foundry: GTA 6 targets 30 fps at about 1440p on PS5 and PS5 Pro, no 60 fps mode;
the Pro adds AI upscaling (PSSR) toward 4K and ray-traced shadows.

## How scenes work
- Your file exports one `React.FC<SceneProps>` per scene id: `({t, dur, W, H, spec}) => ...` (`src/kit/types.ts`);
  `t` and `dur` in DESIGN frames from the scene start (fractional at 60 fps); `spec.beats` = that voice's words.
  Draw in SCREEN px (W 1080 x H 1920): an absolutely positioned `<svg width={W} height={H}>` (plus HTML if needed).
  Own camera = your own eased transform (no `World` needed; you may use it if you like).
- Kit (read, never edit anything under `src/kit`): `src/kit/explainer/{tokens,stage,premium,hardware,iso}.tsx`.
  Quality references (look at them first, `view` the sheets): approved six-agents hook
  `D:\VideoBlueprint\remakes\engine\projects\six-agents\worlds\frame_wall.tsx`, the SSD explainer worlds and sheet
  `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\example-explainer\ssd-video-v3\`
  (`contact_sheet.jpg`, `worlds\*.tsx`), the iOS film Act 3 sheet
  `C:\Users\VED\Documents\Local\Reverse\previews\ios-smooth-act3\act3_contact_sheet.jpg` (label style, materials).
- Pure functions of `t`: no Math.random (use a sin-hash seed), no CSS animation, no timers, no effects.
  TypeScript strict: `npx.cmd tsc --noEmit -p .` in your sandbox. Prefix every SVG id with your scene id (`s05-...`).
  A frame must render in about 1 s or less: a few hundred SVG elements, at most one or two small blur filters.

## Rules for your sandbox
- Write ONLY your own file(s) in `projects/ps5-gta6/worlds/` (your group file + helpers with your group prefix) and
  scratch files under your sandbox `out/`. Leave cue.ts, scenes.tsx and other groups' files alone (they are
  placeholders here). No git, nothing paid, no downloads, never read or print API keys. Do not touch other
  sandboxes or `D:\VideoBlueprint\remakes\engine`.

## Your loop
1. Read beats.md, your group spec below, cue.ts, and the closest references.
2. Write the scenes; type-check.
3. Stills, MANY frames per call: `node stills.mjs ps5-gta6 <f1,f2,...> 0.5 <prefix>` and
   `node stills.mjs ps5-gta6-hi <...> 0.5 <prefix>hi` (OUTPUT frames @60 = scene `from` + 2 x design frame; ranges
   for both voices are in beats.md; first bundle takes 1-2 min - run with a long timeout). Contact sheet:
   `magick montage out/<prefix>*.png -tile 6x -geometry 270x480+4+4 out/<prefix>_sheet.jpg`. LOOK at the pngs.
4. Motion: per scene render every 6th output frame at 0.25 scale and compare neighbours - no jumps, no pops.
5. Critique hard against the rules above; fix; re-render. At least two look-and-fix rounds.
6. Deliver `out/final_<group>_sheet.jpg` (4+ frames per scene, both voices, scale 0.5) and a SHORT report: files,
   what animates on which words, render time per frame, anything still weak.
