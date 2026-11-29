# World brief - "How Face ID sees your face in the dark" (faceid-reel, 29 Nov 2026)

You design WORLDS for one 9:16 tech explainer Short (55.5 s) rendered with Remotion (React + SVG in headless Chrome,
1080x1920 @ 60 fps; scene code works in DESIGN frames @30, fractional at 60). Everything is drawn in code: SVG/CSS that
reads as 3D (2.5D). No three.js/WebGL, no bitmap images, no new fonts, no brand logos (no Apple logo), no
presenter/character/mascot.

READ FIRST (in this order): the general world brief
`/Users/vedika/Desktop/Reverse/video-remake/skills/video-remake/references/example-explainer/fps-video/world-brief-v3.md`
(client notes, quality bar, how a World works, camera rules, safe area, rules, sandbox loop, report format) - it ALL
applies, except: the project is `faceid-reel`, paths are macOS (use `npx`, not `npx.cmd`), your sandbox is the folder
you are started in, and the safe area is the 25 Nov "higher" default: keep text, numbers and hero objects between 20 %
and 84 % of the frame height (captions own ~11-19 %), nothing readable in the bottom 15 % or top 8 %, no key text in
the right 14 % below the middle. Then read the World API `src/kit/explainer/world.tsx` (and `nano.tsx` if you do a
NanoZoom), the kit list in
`/Users/vedika/Desktop/Reverse/video-remake/skills/video-remake/references/styles/keyframes-explainer.md` ("The kit" +
"World mode" + "Camera rules" + "Hook"), and 2-3 approved worlds for level and code patterns:
`/Users/vedika/Desktop/Reverse/video-remake/projects/quantum-search/worlds/*.tsx` (latest, approved) and
`/Users/vedika/Desktop/Reverse/video-remake/projects/fps-explainer/worlds/*.tsx`. Read only what you need.
Never edit anything under `src/kit`. Scene timing + word beats: `projects/faceid-reel/project.json` (scene `from`/`to`
in OUTPUT frames @60; beats `t` in design frames @30 from the scene start; `cues["w:<word>"]` = design frame of that
word). Script with each scene's voice line and `visual`: `projects/faceid-reel/script.json` - the visual line is the
brief for that scene; make it richer, never poorer. Every spoken word must change the picture (the world, not the
camera); never still for more than 1.0 s.

## How your scenes plug in
Your file `projects/faceid-reel/worlds/<file>.tsx` exports ONE map (name fixed, see your section):
`export const <name>: Record<string, React.FC<SceneProps>> = { S01: ..., ... }` with `SceneProps` from
`../../../src/kit/types`. Each entry is usually `({t, dur, W, H, spec}) => <World def={...} t={t} dur={dur}
beats={spec.beats ?? []} W={W} H={H} />` (see `worlds/_placeholder.tsx`), or a NanoZoom component. `scenes.tsx` wraps
every scene in the shot camera and the safe-area fades - do not draw your own safe fades. You may add helper files
prefixed with your file name (e.g. `face_head.tsx`). Write ONLY your own files.

## Art direction (shared by all agents - stay consistent)
- Base: near-black graphite stage (#05060A .. #12141C), premium hardware illustration, dense micro-detail, real light,
  soft bloom, depth of field. Ved rejected flat/cartoon "code-drawn phones" before as cheap: the PHONE is shown as a
  premium dark-glass slab with a thin titanium rim, a small pill-shaped camera cut-out at the top, reflections and a
  lit lock screen - mostly at an angle, cropped close, or as the notch region; never a toy-like flat rectangle.
- The FACE: one neutral adult head in 3/4 view, NOT a character - drawn as a smooth sculpted grey bust lit from the
  phone side, or as its infrared look (monochrome warm-grey IR portrait, slightly grainy). The depth map version is
  the same head as a height-coloured mesh. Same proportions in every scene (no eyes-cartoon, no smile, closed neutral
  mouth).
- Colour = meaning: IR DOTS = deep red #FF2E4D with a soft glow (#FF6B7F), tiny (2-4 px) and dense; IR VIEW = warm
  grey monochrome; DEPTH = near cyan #3DF5FF -> far violet #7A5CFF; SECURE ENCLAVE / vault = gold #FFB020 edges;
  MATCH / unlock = green #34E89E; FAIL = red #FF4D5E with an X stamp; neutral UI = white/grey.
- Labels on glass plates (Callout), mono numbers as DrumCounter/HeroNumber, honest "illustration" footnote where a
  picture is a metaphor (the net, the vault).
- Facts (use exactly, nothing else numeric): over 30,000 invisible infrared dots (Apple, iPhone X launch 2017);
  TrueDepth camera = dot projector + infrared camera + flood illuminator; works in total darkness; device-specific
  random dot pattern; depth map + 2D infrared image; matching inside the Secure Enclave by a neural network that turns
  them into a mathematical representation; face images discarded, data never leaves the device; a printed photo has
  no depth; odds a random person unlocks it: less than 1 in 1,000,000; eyes must be open (attention aware).

## Rules recap
Pure functions of t (sin-hash seeds, no Math.random, no CSS animation, no timers). TypeScript strict passes
(`npx tsc --noEmit -p .` in your sandbox). Unique SVG ids prefixed with your scene id. A frame must render well under a
second (a few hundred SVG elements; for 30,000 dots use a few <pattern>-filled or batched paths, never 30,000 nodes).
Stills: `npx remotion still src/index.ts faceid-reel out/<name>.png --frame=<F> --scale=0.5` (F = scene `from` +
2*design frame). Motion: `npx remotion render src/index.ts faceid-reel out/<p>_motion.mp4 --frames=<a>-<b> --scale=0.4
--muted` + a 6 fps strip with ffmpeg. LOOK at every still (view_image), iterate at least twice per scene. No full
renders, no other sandboxes, never touch `~/VideoBlueprint/remakes/engine`, no git commands. Budget: you share a hard
$25 cap with two other agents - be economical (read little, render at scale 0.5 or less, batch commands).
Finish with a plain report: files, the stills you checked (paths), what is still weak.

## YOUR PART - agent A: file `worlds/face.tsx`, export `faceScenes` = S01 S02 S03 S11 S12
S01 (0-232, 3.9 s, the HOOK) + S02 (232-435) are the first 7 s: a BIG picture change every 0.5-0.7 s and every voice
pause filled; one layout holding > 1 s is a fail. S01: the phone (premium slab, angled) is already moving on frame 0;
on "firing" a cone of red IR dots bursts from the camera cut-out; a counter races to 30,000 on "thirty"; on
"invisible" the dots vanish for the eye then snap back in an IR-view tint; on "face" the dots wrap the 3/4 head.
S02: lock screen padlock springs open on "knows it's you"; on "darkness" every light goes out - only the IR view of
the face stays. S03 (2.8 s): a glowing grid net flies in flat and drapes over the head, bending around nose, cheeks,
eyes ("illustration" tag). S11 (payoff, 4.1 s): pull back to the S01 phone-and-face composition in a dark room, it
unlocks, the dot cloud shimmers once across the face and fades - mirror S01's opening framing so the reel loops.
S12 (CTA, 2.5 s): a clean "Follow for more" end card (kit social CTA template or your own glass card), NO handle, NO
channel name, over the fading dot field. Build the shared phone + head + dot-cloud drawing once in a helper
(`face_kit.tsx`) and reuse it across your scenes.
