# Round 3 - Ved's review of the delivered video (4 Dec 2026, evening). Applies to ALL groups.

Your sandbox was just synced: latest engine (frosted caption PILL, no engine top fade), both projects re-planned, and
ALL groups' final world files (so neighbouring scenes are real now, not placeholders). Edit ONLY your own group's files.

## 1. Use the ENTIRE frame for the picture (Ved: "why the black patch on top - I want you use entire frame for visual")
- Remove every top fade / dark band / "keep the top 22 % quiet" treatment you drew. The artwork (backgrounds, boards,
  city, rooms, floors) must extend edge to edge, 0-100 % of the height, on every frame.
- Captions now sit in a rounded frosted pill (engine) at y 11.5-18.5 % OVER your art - so the art may run behind them.
  Still keep YOUR OWN text and key numbers out of the caption band (y 10.5-19.5 %), out of the app's top icons
  (y < 8 %) and bottom overlay (y > 85 %), and out of x > 86 % between y 50-86 % (like/comment/share).
  Hero objects may be big and may extend past those zones; the readable text must not.
- The "Explivolt" watermark is drawn by the engine top-right (y ~9.4-10.6 %); nothing important under it.

## 2. On-screen text and layout (Ved: "text on screen and layout placement of text")
Measure on the RENDERED 1080x1920 frame (after any camera zoom / CSS-3D scale), not the code number:
- minimum sizes: mono eyebrows / small labels >= 28 px cap-height-equivalent font size; plate titles and body >= 40 px;
  hero numbers >= 72 px; credits ("Image: Rockstar Games", "Source: Digital Foundry", "illustration") >= 24 px.
- one plate style across the video: dark glass plate rgba(10,14,22,0.82), 1.5 px border rgba(255,255,255,0.18),
  radius 14-16, tracked MONO eyebrow + bold Poppins title. Same padding everywhere (about 18-24 px).
- each label sits CLOSE to what it names (short leader only if needed), never overlaps art details it covers badly,
  never overlaps another label, never cut by the frame edge; aligned to a clear grid (left edges line up).
- no orphan tiny text (decorative silk/printing on chips can stay only if it is clearly texture, not a label).
- Render 1 frame per text event and check every label against these rules; list what you changed.

## 3. Camera - no jumps (Ved: "check camera were jump or issue")
Measured on the delivered render (camera_motion: jiggle rms per scene, limit 0.9; >6 direction reversals/min fails).
Fix the moves listed in your group section. Rules:
- big moves (zoom/pan to a new subject) ease in-out over >= 30 design frames (1 s), zoom in log space, continuous in
  position AND velocity, no overshoot, no spring bounce on the camera;
- "slams" (objects landing) may be quick but arrive with an ease-out over >= 8-10 design frames; the CAMERA does not
  kick or shake when they land;
- an intended hard picture change inside a scene is an instant CUT (one frame), never a 3-6 frame whip-zoom.
- Check: render your scenes' frame ranges muted at scale 0.5 into out/<g>_cam.mp4
  (`npx.cmd remotion render src/index.ts ps5-gta6 out/<g>_cam.mp4 --frames=<a>-<b> --scale=0.5 --muted --gl=angle`)
  and run `D:\VideoBlueprint\envs\core\Scripts\python.exe C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\scripts\camera_motion.py out/<g>_cam.mp4 --fps 30`
  per scene; report rms and reversals/min before and after. Do the same for at least your worst scene in ps5-gta6-hi.

## Deliver
`out/round3_<group>_sheet.jpg` (both voices, 4+ frames per scene, scale 0.5) and a short report: what changed for
1/2/3 per scene, camera numbers before/after, anything you could not fix.
