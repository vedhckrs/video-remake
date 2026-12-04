# Ved's standing preferences and decisions (read before any video)

These came from Ved in the sessions that built this skill (23 Nov - 4 Dec 2026). They override defaults. When two
entries disagree, the one with the later date wins (later entries say what they replace).
Quotes are Ved's words. Apply them every time without asking again.

## Output
- **English** for video-remake videos. (Hinglish AlphaTech Shorts belong to remotion-video-producer.) 4 Dec 2026: when
  Ved asks, a **Hinglish twin** of the same video for Instagram (voice Bunty, mostly English tech words, numbers written as
  English words) - same scenes, own voice and timeline (SKILL.md "Two languages").
- **1080×1920, 60 fps MP4**, mastered to about −14 LUFS. ("give me 1080p 60fps mp4 file")
- **No creator handle and no channel name** on screen or in the CTA unless Ved gives one
  ("without handles @alphatechofficials and name of channel"). `"handle": null` in script.json.
  4 Dec 2026, Explivolt channel: "Explivolt small white on top right safe area entire video transparent watermark" ->
  `"watermark": {"text": "Explivolt"}` (top-right, below the apps' icons, 55 % white).
- A fresh standalone skill: **never build inside Ved's Remotion repo** (`D:\AlphaTech Youtube\Remotion`)
  and never add to remotion-video-producer ("new skill dont add anything"). Work in `<VB>\remakes\engine`.
- Never touch the `vedhckrs` GitHub account or `vedhckrs/Remotion` - the one exception is this skill's repo
  `vedhckrs/video-remake` (below).

## Look and motion
- Make it look real: **real SVG brand logos** (Simple Icons) and **real screenshots / feature images**
  of the product ("use real SVG logo like github and others … real features images").
- **More animation, smooth fluid motion**: camera drift on every shot, staggered entrances, springs,
  light sweeps, floating; nothing static.
- Ved's review of v2 (24 Nov): cropped card images and small/sparse layouts "not looks good"; "animation
  looks off". Rules that came out of it (also in SKILL.md "Layout and image rules"):
  - never show a subject cut by its frame — crop to one whole subject, or use the clamped `Shot` camera;
  - fill the frame (hero 80–90 % of width, content between ~25 % and ~82 % of the height);
  - comparisons = two whole subjects moving identically (Tilt3D) or a before/after slider, with the real
    measured number;
  - iris wipes start from an element of the outgoing shot;
  - check motion strips frame by frame, not only stills.

## Sound
- "for listening sound use always this repo" — **earshot** (github.com/Leonxlnx/earshot). Effects and
  music are **made in code with earshot**, not AI-generated, and **earshot's ears check them**
  (`sound_design.py palette/cues/music/mix/listen`). Ved asked for "next level" sound design.
- Every visible action gets a sound. 4 Dec 2026 ("sfx too loud"): fewer and quieter - about 1-2 sounds per event, no
  accent on a plain cut (the next hit carries it), short tick runs, sub only under the biggest impacts, effects bus -6 dB.
  (Replaces the 25 Nov line "every shot change is audible".)
- Music: the default bed read as "corporate" to Ved -> compose a per-project score and give TWO 20 s previews; he chose
  synthwave (100 BPM, E minor) for the PS5 / GTA 6 Short.
- Prefer real-action and product-UI designs; no long chimes/bells as effects (from meta-ads-video).
- Target: earshot `critique` "launch-grade" with no critical/major issues (achieved 0.974).
- After the earshot checks, ask Ved for one human listen on headphones (earshot's ears are models).

## Voice - decided 3 Dec 2026
- **English = "Mark - Natural Conversations" `UgBBYS2sOqTuMpoF3BR0`, Hinglish = "Bunty - Punchy, Crisp and Reel King"
  `FZkK3TvQ0pjyDmT8fzIW`** (Ved, 3 Dec 2026: "for hinglish always use bunty and for youtube english always use Mark").
  They replace "Task" `l7xeWgfGox5BLolkctWd` (a designed voice: its Hindi sounded English), Liam, Viraj and the clone
  `PvHlRtSEvXTDXri5NjCz`. Every video: English -> YouTube (global audience), Hinglish -> Instagram (India).
  The voice lives on the ElevenLabs account whose key is in the key file since 3 Dec 2026 (the old account's key gives
  404 voice_not_found). Settings: English (Mark) eleven_v4 with tags since 4 Dec 2026 (was eleven_multilingual_v2),
  speed 1.0; Hinglish (Bunty) eleven_v4 with tags, speed 1.0 - never speed a voice up (Hindi lost its accent at 1.23x).
- **After every take: keep it locally, delete it from ElevenLabs** ("after generating voice download local and delete
  from elevenlabs also"). `tts.py` does it automatically (vo.mp3 written first, then the history item deleted + checked;
  only this voice + this text, never other generations on the account). Same idea as Magnific covers: local copy,
  then remove it from the service.

## Money and approvals
- Show the script + ElevenLabs cost and **wait for Ved's yes** before generating the voice; any re-voice
  is asked again (re-voice of one line ≈ 266–604 characters). One recommended option, cost shown first.
- 4 Dec 2026: voice on **Eleven v4 with audio tags** ("use auto tags expression features and model ElevenLabs V4");
  first voice **only the hook (10-15 s) in both languages** for his listen and approval ("first give only hook ...
  listen and approval, than start"), then the full takes. Scripts must "think like human" - a friend talking, not
  a spec list; he caught "200-gigabyte city" (it is a game) and a hook line he misread (state both years plainly).
  He also had a rejected take deleted from ElevenLabs history AND locally - on request only.
- Keys: ElevenLabs `%USERPROFILE%\.config\elevenlabs\api_key`, read at use, never printed/logged/copied.
  On a 401 or a missing key file: say so and ask Ved — never look for keys elsewhere.

## Facts
- Research facts fresh and date them (stars, versions, prices). Example: reanimate had 2.3k stars on
  23 Nov and 2.4k on 24 Nov — the video was re-voiced to match.
- Licences: All-In-One music-section weights are CC-BY-NC-SA → internal analysis only; non-commercial
  tools (Essentia, CoTracker3, Ultralytics AGPL, VGGT original, Video Depth Anything B/L) are excluded
  from client work. SAM 3 uses Meta's SAM License (commercial OK, restrictions listed in video-blueprint
  `references/tools.md`).

## Work folder and GitHub - decided 25 Nov 2026
- Work folder moved: `C:\Users\VED\Documents\Local\Reverse` ("next work with this location") - deliverables,
  upload-packages, skill-zips, and the git repo `video-remake\` live there.
- **The two skills live in that repo** (`video-remake\skills\video-remake`, `...\video-blueprint`) and are linked into
  `%USERPROFILE%\.claude\skills\` as junctions (same pattern as the Remotion skills). Edit them in place.
- Ved: "connect github for every new feature update - push, branch, PR, commit and all". Repo
  **`vedhckrs/video-remake`, private** (https://github.com/vedhckrs/video-remake) - Ved chose vedhckrs and added the
  exception to his global CLAUDE.md: this is the ONLY vedhckrs repo to work in; `vedhckrs/Remotion` and everything
  else on vedhckrs stay off-limits, and none of this goes into creative2-cyber. Per-repo remote
  `https://vedhckrs@github.com/vedhckrs/video-remake.git`, local user VED / `85392668+vedhckrs@users.noreply.github.com`.
  Never change the global identity or the saved sign-ins.
- GitHub CLI (`C:\Program Files\GitHub CLI\gh.exe`; switch it to vedhckrs for this repo, see PC facts) is only for `gh repo` / `gh pr`. It must
  NOT be Git's credential helper (it would take over github.com and break the creative2-cyber pushes): at
  "Authenticate Git with your GitHub credentials?" answer n; check `git config --show-scope --get-all
  credential.https://github.com.helper` is empty.
- Every feature/fix: branch `feat/...` or `fix/...` from main -> `python tools/sync_projects.py` if a video project
  changed -> commit -> push -> PR into main (`gh pr create`) -> **merge it straight away** (Ved, 25 Nov 2026: "always
  merge and update latest features up to date") -> `git switch main` + `git pull` (live skills) -> rebuild the skill
  zips in `C:\Users\VED\Documents\Local\Reverse\skill-zips`. Never leave a feature branch checked out at the end.
- Tracks skills + per-video project code only; media (MP4/WAV/MP3/zips/renders) never goes into Git.

## Working style Ved asked for
- "give me plan first" on new requests; then build. Short status lines while long jobs run.
- When asked to "finish the skill properly": test cases + baselines + grading (skill-creator loop).
- Deliver zips of the skills in `C:\Users\VED\Documents\Local\Reverse\skill-zips\` (`video-remake-suite.zip` =
  both skills + INSTALL.md) whenever the skills change, so he can install them on another account.
- Don't load unrelated skills when Ved asks a direct question about this one.

## PC facts that matter here
- RTX 3050 8 GB, i7-14700F (28 threads), 32 GB RAM, Windows 11 Pro, work drive D:.
- **Smart App Control is ON** since the 23 Nov 2026 restart → envs on signed python.org Python only.
- earshot install is shared with meta-ads-video at `D:\Sumit\tools\earshot` (never reinstall).
- No WSL; Node 24 + Remotion 4.0.544; FFmpeg 9; Python 3.12.10 / 3.10.11 (python.org). GitHub CLI installed with TWO
  sign-ins: the ACTIVE account is creative2-cyber (Ved's other work); for a video-remake PR run
  `gh auth switch -h github.com -u vedhckrs`, then switch back to creative2-cyber. Commit, push and PR as separate commands.

## Explainer style (keyframes-explainer) - decided 24 Nov 2026
- Goal (Ved): reach the level of 12 code-made 2.5D tech explainers "and even better" - "full code, no 3d
  draw, no threejs, only 2d code look 3d". Style library: `references/styles/keyframes-explainer.md`.
- Phase A analysis ran on **Ved's own Anthropic API** with **Claude Fable 5.2** ("use my API for Fable 5.2
  model each"): `ant auth login` profile, org Onealphamend Pvt. Ltd (user "Anu"), $96 promotional API credit
  valid to 13 Dec 2026. Cost $36.28 for 12 videos + merge. Always show a free `estimate` first and keep a hard cap.
  Console on 26 Nov 2026 (Ved's screenshot): organization credits $197.71; spend this month $54.50 of a $100 monthly
  limit (resets 1 Dec), so about $45.50 usable before the reset whatever the credit balance says.
- Presenter: an **original character** ("Juno": pink hoodie, headphones round the neck, curly hair,
  freckles) - never the reference creator's mascot, name or handle. Pink is the presenter's colour only.
- Length 75-100 s; 1080x1920 @ 60; English; first proof topic "How does an SSD store your files?".
- **Later on 24 Nov (overrides the presenter line above): no presenter by default** - "remove presenter I don't
  want anymore"; "each word spoken I want visual change, camera zoom, animation and new world design" → world mode.
- **Camera** (Ved on v2): "camera jump too much ... I don't want the camera to jump every frame, only where
  required ... camera smoothly, not frame jiggle and hand-like camera jump every frame" → moves only to named
  things, one per phrase, eased, no shake; the visual change on every word comes from the world, not the camera.
  "I want nanoscopic zoom continue inside the chip world and make visual more powerful" → `NanoZoom` dives.
- **Fable 5.2 for drawing worlds: as Claude Code subagents (`model: "fable"`), not Ved's API** ("Fable 5.2 no
  api use, use in our plan"). Ved's API (above) was only for the Phase A analysis.
- **26 Nov 2026 - this is reversed for the work from now on (Ved): "upcoming work agent use Fable 5.2 high effort agent
  from API credit, each Act make API cap 25$ max".** World-drawing and kit-building agents now run on Ved's Anthropic
  API with `scripts/api_agent.py` (`claude-fable-5-2`, effort high), one ledger per act and a hard **$25 cap per act**
  (`--act <id> --cap 25`; the runner stops an agent before a request that could cross the cap). When the cap is
  reached: SWITCH TO PLAN subagents (Claude Code Fable agents, no API) for the rest of that act and tell Ved in the status - never raise the cap (Ved, later on 26 Nov: "if Act cap hit 25$ switch to plan, no API; each Act hard cap only 25$").
  Mind the Console's monthly spend limit too (raised to $200 on 30 Nov). Orchestration, review and
  small fixes by the main Claude session stay on the plan. Agents already running on the plan when he said this
  (chip kit, reference pack) were left to finish.

## Agents - decided 4 Dec 2026 (replaces the 26 Nov API rule above)
- Ved: "use in our plan, don't run agent" (no API agents), then "use subagent also fable 5.2 effort high and keep my
  opus 5.5 effort high main". -> main session Opus 5.5 / high; scene subagents Claude Code `model: "fable"`, effort high,
  on the plan, one sandbox each; resume the same agent for fix rounds. `api_agent.py` only when Ved asks.

## Upload packages - decided 24 Nov 2026
- After approval Ved wants: "final render file 1080p 60 fps with proper YouTube and Instagram upload package
  with thumbnail from Magnific, .md upload file detailed, both platforms separate in zip file". → step 10,
  `references/upload-package.md`, `scripts/upload_package.py`.
- **Covers/thumbnails: GPT Image 2.6, 9:16** on Magnific ("generate image using gpt 2.6 flare 9:16 ratio"):
  2K, Quality High, Thinking High, one image per video (175 credits each on 24 Nov 2026). Show the cost before
  generating; note the balance before and after.
- **25 Nov update:** "I want thumbnail more real, it looks AI" -> then "no no no, use GPT image only but create like
  viral thumbnail" (NOT a stock-photo composite) -> GPT 2.6 **Sunburst**, real-photo look, viral grammar (genuine
  expressive face, big red-vs-green comparison, neon). He caught a logic error ("how display opposite side, back side
  of mobile?"): a person can't watch a screen that faces the camera - he must SHOW it; natural proportions.
  Details + approved prompt: `references/upload-package.md` and `example-upload/fps-explainer/`.
- **"after generation thumbnail image download local AND delete from Magnific"**: save the PNG to
  `upload-packages\thumbnail-originals\`, verify it, then `creations_trash` it.
- Delivered to `C:\Users\VED\Documents\Local\Reverse\upload-packages\` (4 zips: SSD / Reanimate × YouTube / Instagram).
- Magnific stock (if used): `license: "premium"` + `ai_generated: "excluded"`; downloads cost 0 credits (Plus plan since
  27 Nov 2026) - still check the balance before/after and tell Ved at once if it drops.
- **4 Dec 2026 (latest, overrides the GPT-face covers above):** "I don't want human in thumbnail, only real GTA poster
  with PS5 ... or create from existing elements", then "if we show GTA poster on the case why again the same poster" ->
  covers are built in code from the video's own REAL elements (product + official box/key art, unaltered and credited)
  under the hook's headline; no person; never the same art twice. GPT Image 2.6 only when he asks for it.
- Two languages: ONE zip, English MP4 in `YouTube/`, Hinglish MP4 in `Instagram/`, one shared thumbnail.

## Full frame + caption pill - decided 4 Dec 2026 (overrides the dark top fade below)
- Ved: "why the black patch on top - I want you use entire frame for visual, and for caption only make caption
  background rounded like transparent". -> art fills 0-100 % of the height; captions on a frosted rounded pill
  (planner default since 4 Dec: `safe.fadeTo` 0, `caption_bg` "pill"). Text still stays out of the caption band and
  the apps' zones. Approved from before/after frames with the YouTube UI on top.
- Text sizes on the rendered 1080 frame: labels 28 px, titles 40, hero numbers 72, credits 24; one plate style.

## Shorts/Reels safe area - decided 25 Nov 2026
- Ved: "bottom part need 15% above shift my visual because YouTube username and description come - safe area ...
  also caption make 20% decrease size so top area also safe". → engine default `safe = {focusY 0.50, zoom 0.82}`
  (key content ~26-84 % of the height), captions 54 px (was 68). Details: style guide "Shorts/Reels safe area".
- He approved it from ONE before/after preview frame with the YouTube UI drawn on top (`safe_overlay.py`) before the
  final render ("give me one frame image how looks, after my approval do final render") - do the same for layout
  changes: preview frame first, full render only after his OK.
- `safe_check.py` (OCR) must PASS before delivery; text under the right-side buttons is reported, not failed
  (Ved has not asked to clear the right column; it would need zoom ~0.75).

## Hook and higher framing - decided 25 Nov 2026 (six-agents video)
- Ved on the first cut: "start 6 second no visual change, no powerful hook". The opening had a big "6" for 0.5 s,
  then ONE 3x2 wall of small cards held for 5.5 s (only small pills/moon changed) and nothing filled the voice pauses.
  Rule: in the first ~6 s a BIG picture change at least every 0.5-0.7 s (a full-screen hero per word, then a build,
  a flip, a payoff), and every voice pause gets its own picture event. A layout that holds > 1 s in the hook is a fail
  even if details inside it change. Approved hook: `projects/six-agents/worlds/frame_wall.tsx` (6 mascot slams ->
  big wall -> night clock + "Done" ticks -> all cards flip "Works for you 24/7" -> price ladder FREE ... $100+/mo).
- The same review: "why above blank area and below my visual - I want shift all visual above". Visuals started at
  ~27 % of the height under a dark caption fade. Fix (per video, script.json): `caption_y: 0.115`, `safe: {focusY:
  0.44, zoom: 0.86, fadeTo: 0.21}`, no scene `chapter` labels (rail off) -> captions 11.5-18.5 %, visuals ~20-84 %.
  He approved it from a before/after preview with the YouTube UI on top, and then said "Yes, make it default" -> it is
  the plan_timeline default since 25 Nov 2026 (no need to set it per video; the rail is opt-in now).
- A whip-cut hero montage reads as "jiggle" to `camera_motion.py` (1.54 rms with it, 0.47 without).
- **4 Dec 2026 (overrides the "full-screen hero per word" / whip montage above):** Ved: "start 6 sec camera jump multiple
  times". A hook of 10 one-frame cuts, 6 of them between two framings of the SAME object, read as camera jumps. Now:
  4-6 genuinely different pictures in the first ~6 s, one smooth eased camera move inside each, the 0.5-0.7 s change
  coming from animation inside the picture; cut only to a new subject; no whip-zooms. `cut_audit.py` lists every jump
  inside a scene - each must be an intended cut. Example: `projects/ps5-gta6/worlds/console_hook.tsx`.
- Final picture (4 Dec 2026): render at 120 fps and blend to 60 (`render120.py`); blend PAIRS (2k, 2k+1) - the old
  `tmix,fps=60` put a ghost frame on every cut.

## Real 3D for the phone and the transistor only (cine3d) - decided 26 Nov 2026
- Ved rejected the code-drawn phones ("cheap", "poor and fake") and the flat transistor in the 16:9 iOS explainer,
  supplied the real iPhone 18 Pro 3D model (Apple's own AR model, GLB) with his 3D film kit, and asked to use it.
  He approved three.js **for the real phone and the hero transistor only**. This is the one exception to
  "no threejs, only 2d code look 3d": boards, chips, dies, packages and diagrams stay 2D code.
- **The Apple model never goes into Git or any zip** (not this repo, not a skill zip, not an upload package). It
  lives only in `D:\VideoBlueprint\remakes\engine\public\models\` (HDRIs in `public\hdri\`); `.gitignore` blocks
  `*.glb`, `*.usdz`, `*.hdr`, `models/`, `hdri/`. Source package: `D:\VideoBlueprint\remakes\incoming\iphone-18-pro-3d-model\`.
- Kit: `src/kit/cine3d` (kit.md "cine3d (real 3D)"). Proof: `projects/cine3d-demo`, previews in
  `C:\Users\VED\Documents\Local\Reverse\previews\cine3d-demo\` (9 stills + 2 motion strips). **Ved has not approved
  the previews yet - no film scene is changed until he does.**
- A project with 3D sets `"gl": "angle"` in script.json (GPU). Measured on this PC (RTX 3050, 1920x1080, render.py
  flags, concurrency 50 %, start-up included): phone shot 360 frames in 78 s (0.22 s a frame), phone x-ray with the
  2D board inside 100 s (0.28), transistor 67 s (0.19), 1,024-transistor field about 0.5 s a frame (120 frames in 84 s). A single still is
  0.7-1.5 s (2.5 s for the first one). Software GL (no flag) needs about 22 s per 3D frame - never render 3D without
  the flag. One 120-frame transistor run took 166 s for no visible reason (not reproduced): if a 3D render stalls,
  run it again before changing code.
- Side effect to know: with `--gl=angle` the 2D scenes of the same project also draw on the GPU. In a test
  (ios-smooth-act1 frames 2000-2359) that was 23 s instead of 121 s, but thin 2D lines are anti-aliased slightly
  differently (0.37 % of pixels changed, PSNR 44 dB, not visible at normal size). 2D-only projects carry no flag and
  render exactly as before (checked: 0 pixels changed).
- The model's finish is burgundy (Apple's 2026 colour); no other finish is built. The transistor is an illustration
  with stretched proportions - the scene must show an "illustration" tag.
- Transistor round 2 (same day): Ved approved nothing on the first transistor ("blocky", low-poly next to the real
  phone) and asked for a premium macro render before any scene is fixed. `Transistor3D` was rebuilt as a technical
  cut model of one device in a row (layered gate stack with a clean cut face, faceted epitaxial crystals, trench
  contacts, two copper levels, neighbours fading into fog and depth of field, eased on/off with `fetSwitch`).
  Previews `06`-`10` replaced; the first versions are kept as `06_v1.png` / `07_v1.png`. Still waiting for his OK.
  New times (1920x1080, same flags): transistor switching 360 frames in 58 s (0.16 s a frame), deep cut-away 360 in
  77 s (0.21), field 120 in 56 s, single still 0.8-0.9 s.
- 26 Nov 2026: Ved asked for a code-built 3D MacBook Air M1 from his six reference images ("as per this image create 3d
  model of macbook air m1 ... and replace"; no purchased model) - built as cine3d `MacShot`. 3D now covers the phone,
  the transistor and this laptop only.

## Speed rule for scene agents - decided 1 Dec 2026
- Ved ("why taking long" -> "yes make faster but smartly"): scene agents check camera motion on quick strips (every 6th
  output frame at 0.25 scale) and fix obvious snaps; the every-frame camera measurement (`camera_motion.py`) runs ONCE,
  on the act's full render, per scene with `jig.py`. Agents never run more than one stills render at a time (one GPU).
  Only a scene that fails the gate on the full render is fixed and re-rendered on its own.

- **Explivolt end card on every video (3 Dec 2026):** English / YouTube film ends on the WEBSITE card
  (vedikageneration.com, Mark), Hinglish / Instagram film on the KIT card (Comment "kit", Bunty, "kar dunga").
  A new line from the bank every video. `references/end-card.md`, `scripts/end_card.py`.

## Face ID reel decisions - 29 Nov 2026 ("How Face ID sees your face in the dark", 55 s + Hinglish 75 s)
- **Topic first when Ved asks for one** ("give me topic"): offer 5 short topics with a hook line each, one recommended
  (the "no topic suggestions" rule is for when he hands over a reference video).
- **Hook = microscopic world + rewind** (Ved: "camera module microscopic world shot ... first 3 sec hook like rewind"):
  open ON THE PAYOFF (the phone unlocks), a VHS "REWIND" (backwards timecode, tracking lines, RGB split) scrubs back
  while ONE continuous dive enters the part, a microscopic macro of it (the dot projector's laser die) does the key
  action on the key word, then one pull-back to the next scene's framing. Fast but one smooth curve, never cuts.
- **"too much camera jump"** (twice): run `scripts/camera_jumps.py <project> --from A --to B --strips`, tell Ved the
  moments (time, scene, word, cause), fix after his OK. Rules that came out of it (also in the style guide):
  shot-camera punch-ins <= 1.08x with 2 s sine eases; a big object/phone move that covers the frame >= 1 s with ONE
  ease (never smooth(easeIO(..))); a scene that follows another at the same framing gets `openPush: false`;
  NanoZoom dives >= 2 s for a 3-4x span. The rewind hook may stay fast (it is the hook) - say so in the hand-over.
- **Real iPhone everywhere the phone is the hero** (Ved: "use my real iphone 18 pro ... real interface of display",
  then "use real iphone 18 pro wallpaper on screen"): kit `cine3d/phone2d.tsx` places the real model at any 2D pose
  inside SVG/World scenes, `cine3d/ios.tsx` draws the iOS UI (lock screen, Face ID in the Dynamic Island, unlock,
  home screen with generic tiles) over the model's OWN wallpaper texture. No Apple icons or app names. On this Mac the
  GLB came from `~/Remotion/project/downloads/iphone-18-pro-ar/` (read only) -> `<VB>/remakes/engine/public/models/`.
  Projects with it set `"gl": "angle"`; a 55 s Short then renders in ~4 min on the M-series GPU.
- **Sound "too much same"**: every dissolve used to be the same swish + accent (11x). Now story roles on the matching
  moments (rewind, laser, scan, data, glitch, vault, padlock, unlock_ok, power_down/up, paper, stamp, sub_drop) and the
  palette's `transition_pool` (a different whoosh/suck/sweep/reverse swell per scene change, or script.json
  `trans_sfx`). Face ID: 36 sounds from 22 designs, none more than 3 times; density 6.3 / 10 s.
- **Hindi = professional Hinglish** (Ved: "less hindi word and more pro tech english word"), written only after the
  English cut is final, same scene split. `scripts/translate_version.py create/warp/hits` re-uses the English scenes
  on a warped clock (kit `warp.tsx`), so visuals keep their order. Voice **Viraj - Energetic, Clear Narrator**
  (`FmBhnvP58BK0vz65OOj7`, in Ved's ElevenLabs library); transcribe the take in Hindi AND English to catch stumbles
  ("se bhi k- se bhi kam" was fixed with `tts.py --redo`). Captions stay Roman; YouTube: upload as Hindi (Latin).
- **One cover can serve both language versions** (English headline "30,000 DOTS / ON YOUR FACE" reads for both).
- **Magnific: after downloading the cover, delete it AND purge it from the trash** (Ved: "delete from Magnific and
  even in trash"): `creations_trash` then `trash_purge` (items). A `creations_get` right after may still list it.
- **API key on this Mac**: Ved saved his agent key himself in `~/.config/anthropic/api_key_video` (never pasted in
  chat). Launch agents with `ANTHROPIC_API_KEY="$(cat ~/.config/anthropic/api_key_video)"` on the command only; never
  print it. A normal key can't read the credit balance - Ved checks Console -> Billing. Act cap still $25.
- **Plan Fable limit**: when Claude Code's Fable quota is used up, plan agents continue on Opus 5.5 (no API cost) -
  say so in the status. (29 Nov: Fable reset 1 Dec 14:30 IST.)
- **Repos (Ved, 28-29 Nov)**: this reel's code lives on `vedhckrs/video-remake` branch `feat/short-reel` (clone
  `~/Desktop/Reverse/video-remake-shorts`, never merged into main there); skill updates go to the private
  `vedv0987-cloud/video-remake` (branch -> PR -> merge).

- **Explivolt end card on every video (3 Dec 2026):** English / YouTube film ends on the WEBSITE card
  (vedikageneration.com, Mark), Hinglish / Instagram film on the KIT card (Comment "kit", Bunty, "kar dunga").
  A new line from the bank every video. `references/end-card.md`, `scripts/end_card.py`.

## Nvidia decisions - 5 Dec 2026 ("Why Nvidia sells 9 of 10 graphics cards", 109 s English + 113 s Hinglish)
- **Pacing:** "more shots ... dont hold visual above 1.5 sec ... scene changes as per word but think like human" -> every
  shot 0.45-1.5 s, cut on the word that names something new, `hold_check.py` is a must-pass gate (SKILL.md "Shot pacing").
- **Hero:** "hero in factory and graphics card design details" -> one hero scene (where the product is made) with its own
  voiced line, and one detailed hero object drawn once and reused, also on the cover. Local glows, no full-frame flashes.
- **Music:** two code-made options with the voice; Ved picked **B** (96 BPM felt piano, half-time drums) - `compose_music.py`.
- **End card voice:** "use same voice for end card also" -> same voice, model and settings as the film (eleven_v4).
- **Render:** `~/.claude/RENDER_SETUP.md` for every final (120 fps blended to 60, -14 LUFS, true peak <= -1.5); the
  package step iterates gain + an oversampled limiter until both hold (the old limiter pass landed at -15.6 LUFS).
- **Hinglish twin:** the warp follows Hindi word order and stretched shots to 3.4 s -> `fit_cuts.py` after `warp`; cuts are
  snapped between 60 fps frames so the blend never leaves a ghost frame.
- **Working style:** "so you waste my time and token right?" - start the scene agents in parallel right after the script
  is approved, review ONE contact sheet per round for all scenes, never stills one by one; status answers are short.
- **Instagram caption:** "first need to have video title" -> the caption opens with the video's title; the "kit" line
  comes after the story (replaces the 3 Dec "kit line first").
- **Package = a FOLDER, no zip** ("from next time i dont want zip file i want only fodler"): `build` writes and verifies
  `<Name>_Final_Upload/` only; `--zip` only when he asks (replaces the 25 Nov "one zip").
- **Posting times:** English Short on YouTube at 5:00-6:30 AM IST (US evening); Hinglish Reel on Instagram 7-10 PM IST.
