---
name: video-remake
description: Makes a NEW English video (1080x1920, 60 fps; on request also a Hinglish twin for Instagram from the same scenes) that edits like a reference video - same pacing, shot lengths, transitions, captions, voice pace, music tempo and SFX - on Ved's topic - script, ElevenLabs voice, code-drawn Remotion scenes with real logos and screenshots, earshot sound, render, then a metric-by-metric compare with the reference (via video-blueprint). Also makes 2.5D code-drawn tech explainers from a topic alone (a visual change on every spoken word, smooth cinematic camera, nanoscopic zoom dives), and after approval builds the upload package - 1080p60 master (120 fps blended to 60), a cover built from the video's own real art, captions, one package folder (no zip) with YouTube and Instagram folders and guides. Use whenever Ved says "make a video like this", "remake this format", "make an explainer on" a topic, "final render", "upload package", or gives a reel plus a new topic, repo or product - even without naming the skill. Not for a breakdown only (video-blueprint), an exact rebuild (reverse-any-video) or Hinglish AlphaTech Shorts (remotion-video-producer).
---

> **Render:** follow `~/.claude/RENDER_SETUP.md` (120 fps master → blended 60 fps → 1080p60 H.264 CRF 16 BT.709,
> −14 LUFS). It wins over any render setting in this skill.

# Video remake

**First, every session:** read `README.md` (what this skill is, paths, files, solved problems, open
items) and `references/ved-preferences.md` (Ved's standing rules - English (+ Hinglish twin on request), 1080x1920 60 fps, no handle,
real logos/screenshots, earshot sound, approvals). They carry everything earlier sessions learned; a new
Claude account or PC knows nothing else. Then check the tools: `blueprint.py doctor` (video-blueprint)
and earshot's python (`rmcommon.EARSHOT_PY`); if missing, follow `INSTALL.md`.

Make a new video on Ved's topic that **edits like** a reference: the structure, rhythm and design
system transfer; the content never does (new script, new visuals, own voice - no footage, fonts,
logos or assets lifted from the reference). English; when Ved asks for an Instagram version, a Hinglish twin of the
SAME scenes (own voice take, own timeline, worlds keyed with `cue(beats, ['english', 'hinglish'])` - see "Two languages").

Works in `<VB>/remakes/engine` (one shared Remotion 4.0.544 project) - never in Ved's Remotion repo.
**Ved works on his Mac (MacBook Air M5) since 4 Dec 2026:** VB = `$VB_HOME` or `~/VideoBlueprint`; scripts run with
`~/VideoBlueprint/envs/core/bin/python <skill>/scripts/<script>.py ...` where `<skill>` is this folder
(`~/.claude/skills/video-remake`, a link to `~/Desktop/Reverse/video-remake-suite/video-remake`) - below: `rm/<script>`.
Sound scripts (sound_design, compose_music) and PIL work run with earshot's python (`rmcommon.EARSHOT_PY`, on the Mac
`~/VideoBlueprint/tools/earshot/.venv/bin/python`; the system python3 has no PIL). On the Windows PC the same paths are
`D:\VideoBlueprint` and `<VB>\envs\core\Scripts\python.exe`; `npx`/`npm`, venv paths and earshot are picked per OS by
`rmcommon` - setup and the two-machine Git routine: INSTALL.md section 7.
**One copy of this skill only (5 Dec 2026):** edit scripts, kit and docs HERE (the folder the skill link points to) - never in
a recovered or backup copy, and never only in the engine: `rm/new_project setup` copies `assets/engine` over
`<VB>/remakes/engine/src/kit`, so a kit fix made only in the engine is lost on the next new video. A kit change goes in
both (engine to test, `assets/engine` to keep). Analysis uses the
**video-blueprint** skill (installed beside this one) and its toolchain; read its SKILL.md when you
run it. First time on a PC: `INSTALL.md` at the zip root, then `rm/new_project setup`.

**Output** (Ved's standard): 1080x1920 at 60 fps, mastered to −14 LUFS. Scenes are designed at the
reference's size and fps (e.g. 720x1280 @ 30): set `"output": {"width": 1080, "height": 1920, "fps": 60}`
in script.json - the engine samples the same motion at 60 fps (fractional `t`) and renders at 1.5x
device scale, so vectors, text and 2x screenshots stay sharp.
**No creator handle or channel name** unless Ved gives one (`"handle": null`). For his **Explivolt** channel he asked
(4 Dec 2026) for the channel name as a small watermark on every frame: `"watermark": {"text": "Explivolt"}` in script.json
(engine draws it top-right, white 55 %, below the apps' icons).

## Explivolt end card on EVERY video (Ved, 3 Dec 2026; voice rule 5 Dec 2026)
Every video ends with Ved's Explivolt end card as its last scene, without him asking: the **WEBSITE card**
(vedikageneration.com, Mark speaks a line from the English bank) on the English / YouTube film, the **KIT card**
(Comment "kit", Bunty speaks a "kar dunga" line from the Hinglish bank) on the Hinglish / Instagram film. Never
swapped, never both on one film, never the same line as the previous video. The line is spoken by the SAME voice, model
and settings as the film (both on `eleven_v4`), so it sounds like one take: `end_card.py` re-voices a bank line saved
with another model (5 Dec 2026, Ved: the v2 take sounded different). Read `references/end-card.md` (build steps + Ved's
full spec, and `~/.claude/endcard/CHANNEL-END-CARD.md`) and look at `assets/brand/instagram-sheet.jpg` /
`youtube-sheet.jpg` before the first video of a session. The engine draws it (`kit/endcard.tsx`, real logo
`assets/brand/explivolt-logo.png`): `rm/end_card <project> add` before the voice, `rm/end_card <project> clips` after the
draft, `rm/end_card <project> check` before Ved sees the film (checklist + `out/endcard_compare.jpg` against the
reference sheet). A video is not finished without it.

## Explainer style (topic only, no reference video)
When Ved gives a tech topic and wants "an explainer", "a 2.5D video", "like the keyframes videos", "like
those 12 explainers" or does not name a reference video: use the **keyframes-explainer** style library -
read `references/styles/keyframes-explainer.md` (workflow, kit, recipes, sound map) and its
`style_system.md`. It skips steps 1-2 below (`"style": "explainer"` in script.json makes plan_timeline use
the library recipe, presenter, explainer captions and rail), draws scenes with `src/kit/explainer/`, and
ends with `rm/qa_explainer <id>` (37 gates: measured ones must pass, manual ones ticked on the contact sheet).
**Default since 24 Nov 2026 (Ved): no presenter, world mode** - every scene is a World with named anchors; the
camera director changes the picture on every spoken word (`spec.beats`). Scenes join with HARD CUTS between clearly
different pictures (`"transition": "cut"` per scene; Ved, 2 and 4 Dec 2026) - portal zoom-throughs only inside one
continuous move. Own scene components (no World) with their own eased cameras are fine.
See "World mode" in the style guide. **Camera:** smooth cinematic moves only to named things (one per phrase), never per-word
jumps or shake; continuous dives into small things use `NanoZoom` (style guide: "Camera rules after Ved's v2 review").
**Shot pacing - the Nvidia standard (Ved, 4-5 Dec 2026: "more shots ... dont hold visual above 1.5 sec ... scene
changes as per word but think like human so viewer not get bored"; replaces the 27 Nov 1.7-2.5 s ShotCam rhythm):**
- Every shot 0.45-1.5 s (Nvidia: 101 shots, mean 1.03 s). A shot = one picture; a new one lands on a spoken word that
  names something new - not on every word, never mid-word. Group words like a human editor: a 3-word phrase about one
  thing is one shot; the payoff number gets a beat of its own.
- Each world exports `CUTS_<scene>` (scene-local seconds of every hard cut); collect them in `<project>/cuts.json`
  ({"S01": [0.8, 1.53, 2.4], ...}) - the Hinglish twin needs it (`fit_cuts.py`).
- Gate: `rm/hold_check <out/<id>.mp4> --max 1.5 --skip-end <end card s + 1>` must PASS (scdet threshold 4) on every draft
  and on the final. `ShotCam` / `rm/make_shots` (`kit/explainer/shotcam.tsx`) is still there for slow eased moves inside a
  shot, never as the cut rhythm.
- One **hero scene** per film where the story's object is made or opened up (Nvidia: the factory, S09B - its own voiced
  line), and one **detailed hero object** drawn once as a shared component (`worlds/rtx_card.tsx`: views, fan spin,
  glint, light, chip bloom as props) and reused in every scene it appears in AND on the cover - one look all through.
- Light: local glows on the object (bloom, edge light, a pool under it) - no full-frame white flashes.
- A merge / transform that carries the idea (two things becoming one) gets 1.5-2 s of slow eased motion inside its shot.
- Agents report their scenes' `CUTS_*` and a contact strip; review one sheet per round (all scenes), not stills one by one.
**Safe area (25 Nov 2026):** the YouTube/Instagram UI covers the bottom 15 % (username, description) and the top 8 %.
Default framing: captions 54 px at 11.5 % of the height, worlds lifted to `project.safe` focusY 0.44 / zoom 0.86, no
progress rail - key text and numbers ~20-84 % of the height. **Full frame + caption pill (4 Dec 2026, the planner
default):** the ART fills the whole frame (no dark top band - Ved: "why the black patch on top, use entire frame"); each
caption phrase sits on a rounded frosted pill (`"caption_bg": "pill"`). Only TEXT stays out of the caption band and the
apps' zones. Check previews with `rm/safe_overlay` and pass `safe_check.py` (OCR env) before delivery - it also reads
decorative print (chip silk, floor reflections of digits): remove or blur those in the bottom 15 %.
**Text fit (Ved, 3 Dec 2026):** every card/chip/plate is sized from its text with `kit/fit.ts` (never a hand-typed
width), and `scripts/text_fit.py <project>` must report 0 FAIL (text out of its card, chip off its panel, text cut,
covered or overlapping, >= 0.4 s; crops in `out/text_fit/`) - qa_explainer runs it (style guide: "Text fit").
**Hook:** the first ~6 s carry 4-6 genuinely different pictures, each with ONE smooth eased camera move; the change
every 0.5-0.7 s comes from things animating inside the picture (slams, numbers, lights, blocks). Cut only to a NEW
subject - never between two framings of the same object (a jump cut reads as a camera snap; Ved, 4 Dec 2026), no
whip-zooms. Fill every voice pause (style guide: "Hook"). Check with `rm/cut_audit`.
**Landscape 16:9 (26 Nov 2026, long-form):** `"output": {"width": 1920, "height": 1080, "fps": 60}` in script.json switches
plan_timeline and the engine to landscape: a 1920x1080 design canvas (worlds drawn 1920x1080, centre 960,540; `unit` = 1,
render scale 1), no Shorts safe-area shift (`safe` focusY 0.5 / zoom 1 / no top fade), captions as a centred lower third
(36 px, 80-88 % of the height, above the YouTube control bar, on a soft scrim) - keep key content in x 4-96 %, y 5-77 %. Real photographs use the kit
`Photo` (full-bleed or framed, slow Ken-Burns); every scene showing one carries `"credit": "<source>"` in script.json,
which draws "Source: <source>" bottom-right (`SourceCredit`). `safe_check` / `safe_overlay` are 9:16-only and skip.
Style guide: "Landscape 16:9 long-form". Portrait output is unchanged.

**Scene agents (Ved, 4 Dec 2026 - replaces the 26 Nov API rule):** the main session stays on **Opus 5.5, effort high**;
world / scene drawing goes to Claude Code subagents with `model: "fable"`, `effort: "high"` on Ved's PLAN (not his API
credit), one isolated sandbox each (`<VB>\remakes\sbx-<project>-<group>`: copied src + projects, junctioned node_modules
and public, a `brief.md` = common rules + the group's scenes). Resume the same agent (SendMessage) for fix rounds - it keeps
its context. Merge their files into the engine, then review contact sheets of BOTH languages yourself.
`rm/api_agent` (Ved's API, hard $ cap per act) is used only when Ved asks for it.

## The loop

**1. Analyse the reference** (skip if a checked blueprint exists). Run video-blueprint fully -
including its boundary review and vision pass, because the recipe is only as good as the checked
transitions and the narrative it reads.

**2. Recipe.** `rm/new_project create <id>` (prints the project folder), then
`rm/recipe <reference work folder> <project folder>`. Read `recipe.md`: it is the brief -
shot count and length curve, transition vocabulary and where the background flips, caption
position/size/lead, voice pace, BPM, SFX density and offset, narrative section shares, look notes.

**3. Script** (`script.json`, template in `assets/script.template.json`). Write it to the recipe:
- the same sections in the same proportions (hook / proof / reveal / example / advice / CTA ...);
- the same number of scenes (± 2) - one scene per spoken sentence or clause, sized so the voice
  at the recipe's pace gives the recipe's shot lengths (words per scene ≈ shot_s × wpm / 60);
- `bg` per scene following the recipe's act pattern (e.g. `D D D D D D L L L ... D` - dark hook,
  light middle, dark CTA);
- `keywords` 1 per caption page (`select` = italic serif in the selection box, `bold`), `hits`
  for SFX on the words where something appears (pop on cards, ding on numbers, click on UI);
- facts about the topic researched and true today (repo stars, prices, versions...), with the
  source noted in `visual` or a comment line; nothing invented;
- `visual`: one line per scene saying what it draws, in the recipe's look (UI mock-ups, cards,
  counters, terminals ...), never a copy of a reference frame.
- the **last scene is the Explivolt end card**: `rm/end_card <project> add` appends it (scene `END`, the next
  line from the bank). Its line is a saved take (`assets/brand/endcard_voice/`, model recorded in its json): tts splices
  it at no cost when the take was made on the film's model; otherwise the line is voiced once on that model and saved.
Total words ≈ recipe length × wpm / 60. **Show Ved the script table (scene, text, visual) and the
voice cost, and wait for his yes** before anything paid.

**4. Voice.** `rm/tts <project> --estimate` (free: characters + balance), then after Ved's yes
`rm/tts <project> --yes` → `vo.mp3` + exact word times. The take is saved locally FIRST, then tts deletes it from
ElevenLabs history and verifies the delete (Ved, 3 Dec 2026: "after generating voice download local and delete from
elevenlabs also"); only items with this voice id AND this text are touched. The previous take stays as `vo_take<N>.mp3`.
`rm/tts <project> --purge-history` cleans up older takes of a project; `--keep-history` skips the delete.

**4b. Sound design with earshot** (Ved: "for listening sound use always this repo" -
github.com/Leonxlnx/earshot; effects and music are made in code, never AI-generated). Run
`sound_design.py` with **earshot's python** (`rmcommon.EARSHOT_PY`; on Ved's PC
`D:\Sumit\tools\earshot\.venv\Scripts\python.exe` - shared with meta-ads-video, never reinstall):
- `palette` - for each role in `assets/sfx_palette_ui.json` (pop, tap, click, tick, type_run, swish,
  whoosh_in, iris, riser, hit, success, notify, glint, zip, shutter) render the candidate designs, let
  earshot RANK them against the role's plain-words `want`, render the winner as several takes.
  New role or a weak winner: add candidates (`earshot sounds --search "<words>"`), rerun `--roles x --fresh`.
- In script.json give every visible action a sound: scene `hits: [{word|frame, sfx: role, db?, offset?, at?}]`
  (card appears → pop, logo tile → tap, input lights → click, typed text → type_run, counter → zip,
  number/X lands → hit, check/match → success, banner → notify, light sweep → glint, REC → shutter).
- `cues` (after plan_timeline) - transitions get sounds automatically (iris → big whoosh + a riser ending on
  it, zoom → whoosh_in, dissolve → swish), whooshes aligned by PEAK, hits by ONSET, takes/pitch/pan varied.
- `music` - a score from earshot instruments (felt piano, glass/muted plucks, pluck bass, kick/clap/hats +
  pad/sub) at the recipe BPM/key: sparse hook, downbeat on the first act change, groove in the light act,
  breakdown in the dark "advice" act, half-time CTA, ring-out chord.
- `mix` (after `render.py video`) - voice + effects + music ducked up to 7 dB under the voice and 4 dB under
  effects; master chain proven on Ved's ads (EQ, loudnorm −14, resample before limiter, AAC `-aac_pns 0`)
  → `out/<id>.mp4`.
- `listen` - earshot `sheet` (PNG: frames, events, spectrogram, loudness, sync - LOOK at it), `timeline`
  with the picture cues, `critique` vs 7 professional launch films (fixes with timestamps), `describe`
  on the music (mood), `measure` → `out/listen_report.md`. Fix what it flags, re-mix, listen again; then
  ask Ved for one human listen on headphones (earshot's ears are models).
**Levels and density (Ved, 4 Dec 2026: "sfx too loud"):** about 1-2 sounds per visible event, no accent on plain cuts
(a cut is heard through the next hit), runs of ticks at most 4 takes, the sub only under the 3-4 biggest impacts; in
script.json `"sound": {"auto_transitions": false, "hit_sub": false, "mix": {"fx_db": -6, "lufs": -14, "tp_db": -1.0}}`.
**Music (4-5 Dec 2026):** the default bed read as "corporate" to Ved. Compose a per-project score with its arc locked to
the scene times and words: `rm/compose_music <project> A` and `B` (earshot python; arc + impact words from script.json
`"music"`: story / explain / drop ("S08:CUDA") / ai / peak / break / rise, `"impacts"`), then give Ved TWO 20 s previews
(with the voice and effects) to choose from and copy his pick to `public/<id>/music.wav`. Nvidia: B (96 BPM felt piano,
half-time drums) chosen; PS5 / GTA 6: a synthwave. Then `rm/compose_music <project> thin` after every
`sound_design cues`: the score already hits the drop and the impact words, so the sub sound effects there go (at most 3
subs left). Never re-run `sound_design.py music` over the chosen `music.wav`. The Hinglish twin runs compose_music on
its own project (its own scene times).
Voice (Ved's rule, 4 Dec 2026 - always): YouTube English, long or Short -> **Mark - Natural Conversations**
(`UgBBYS2sOqTuMpoF3BR0`, American male); Instagram-only Reels and every Hinglish video -> **Bunty - Punchy,
Crisp and Reel King** (`FZkK3TvQ0pjyDmT8fzIW`, Indian male). Both are in Ved's ElevenLabs library. Do not swap
the voice to match the reference; match only its pace and energy with the voice settings.
Model (Ved, 4 Dec 2026): **Eleven v4** (`"model": "eleven_v4"` in script.json) with **audio tags** - `[curious]`,
`[excited]`, `[whispers]`, `[impressed]`, `[mischievously]`, `[laughs softly]`, `[sighs]`... at most 1-2 per line, where
the feeling changes. v4 has no style/speed sliders (tts.py sends neither); tags + punctuation (`...`, `?`) set the
delivery. Tags are dropped from the word timings, so captions never show them. Hinglish: write numbers as English
words ("two hundred", "sixteen GB", "twenty twenty-six") - with digits Bunty read "200" in Hindi ("do sau").
Before the full take, voice ONLY the hook (first 10-15 s, both languages) and wait for Ved's OK on it.
Scripts sound like a person talking to a friend, not a spec sheet: specs go on screen as labels. Name things right (a
game is a "game"; a chip "draws frames") and never leave a date or number a viewer could pin on the wrong thing (state
both years: "GTA 6 came out in 2026. Your PS5 came out in 2020.").
Speed: 1.0, never sped up (Ved's global rule, 3 Dec 2026 - a sped-up voice loses its accent; it replaces the 1.25x
`--speedup` used on PS5 / GTA 6). Pace comes from the script: fewer words per scene, not a faster voice.

**Two languages (4-5 Dec 2026):** English (YouTube, Mark) + Hinglish (Instagram, Bunty) = two projects (`<id>` and
`<id>-hi`), each with its own script, voice and timeline, and ONE set of worlds in `<id>/worlds/`; the `-hi` scenes.tsx
imports them. Two ways, pick one per film:
- **Warp (default once the English cut is approved - Nvidia, 5 Dec 2026):** the `-hi` project plays the English scenes on
  a warped clock (`kit/warp.tsx`), then `fit_cuts.py` keeps every shot 0.45-1.5 s - section "Other-language versions".
- **Cue-keyed (when both languages are built together - PS5 / GTA 6, 4 Dec 2026):** worlds key every animation with
  `cue(beats, ['english', 'hinglish'], n)` and fill each scene to its own `dur` (Hinglish scenes run up to ~35 % longer).
Render stills and run every gate for BOTH.

**5. Timeline.** `rm/plan_timeline <project>` → `project.json`: scene frames cut in the voice's
pauses, transition per scene (iris on background flips, the reference's in-act type otherwise,
the reference's median length), caption pages with each word `lead_ms` early, SFX placed,
per-scene `cues` (frame of every word, relative to the scene start: `cues["w:animation"]`).

**5b. Real media** - make it look like the real product, not a mock-up:
- *Brand logos*: real SVG marks from **Simple Icons** (in the engine; `import {siGithub, siVercel} from 'simple-icons'`,
  draw with `<Logo icon={siGithub} color="brand|#fff"/>` or `<LogoTile …/>`). Check a slug exists first:
  `node -e "console.log(!!require('simple-icons').siStripe)"` (run in the engine). Use marks only to
  identify products the video talks about, unaltered.
- *Screenshots*: `rm/capture <project> <name> <url> [--dark] [--selector CSS | --full] [--hide …]`
  (Playwright, 2x) → `public/<id>/img/<name>.png`; crop regions with PIL for each scene (repo header,
  README sections, demo images, tables). Show them with `<Shot src=… url=… focus=[{at,x,y,scale}]/>` -
  a browser-framed screenshot whose camera eases between regions on word cues. Capture public pages
  about the topic only, today's state (re-check numbers like stars on the capture).

**6. Scenes** (`projects/<id>/scenes.tsx`): one React component per scene id, exported as
`SCENES`. A complete worked example that scored 11/11 against its reference is in
`references/example-reanimate/` (script.json, scenes.tsx, recipe.md, compare.md) - start from it.
Read `references/kit.md` first - the kit (`src/kit/ui.tsx`, `motion.ts`) has cards,
windows, counters, type-on, terminal, line chart, icon grid, stepper, notification, cursor,
strike, glyphs, and entrance/exit/pop helpers; `src/kit/fx.tsx` adds the fluid layer -
`Camera` (wrap EVERY scene: slow push + drift, so no frame is static), `Float`, `Shine` (light sweep
on a hero card when its word lands), `MaskReveal`, `Underline`, `Particles`, `springTo`, plus
`Logo`/`LogoTile`/`Shot`. Grids and lists build with a 5-8 frame ripple/stagger, never all at once
(a whole layout appearing in 1-2 frames reads as a hard cut to the compare step). Each element enters on a word cue
(`spec.cues['w:stars']`) so visuals land on the voice like the reference's do. The kit draws
transitions, backdrop, captions, handle and audio - scenes only draw their content.
**Layout and image rules** (Ved's review, 24 Nov 2026: cropped cards and sparse frames looked off):
- Fill the frame: the hero element spans 80-90 % of the width; the content block sits between ~25 % and
  ~82 % of the height (below the caption line); no big empty half. Minimums ON THE RENDERED 1080-wide frame (after any
  camera / CSS-3D scale; Ved 4 Dec 2026): labels and mono eyebrows 28 px, plate titles and body 40, hero numbers 72,
  credits and tags 24. One plate style per video (dark glass, thin border, mono eyebrow + bold title, same padding).
- Never show a subject cut by its frame: crop each image to ONE whole subject (a card, a panel, a table
  row) and show it complete (`Img` at its own aspect), or use `Shot` whose camera centres + clamps.
  No fixed small panes over a big screenshot.
- A comparison = two whole subjects side by side moving identically (`Tilt3D` with one path) or a
  `CompareSlider`; prove it with the real measured number from the source (e.g. "Δ 0.4 px").
- Iris wipes start from an element of the outgoing scene (`origin` in script.json at that element's
  position), never from empty middle or on top of text.
- After stills, render motion strips of 2-3 scenes (`ffmpeg select … tile`) and look at the motion
  frame by frame, not only single frames.

Then `rm/render <project> stills` and LOOK at `out/stills_sheet.jpg` (and individual stills)
before the full render: layout inside the safe area, nothing under the caption line or handle,
text readable, every scene matching its `visual`. Fix and re-still.

**7. Render.** `rm/render <project> video` → `out/<id>_raw.mp4` (picture; Remotion's own audio is only a
preview), then `sound_design.py <project> mix` builds the real soundtrack and writes `out/<id>.mp4`, then
`sound_design.py <project> listen`, `rm/cut_audit <out/<id>.mp4> <project>` (camera gate + every jump inside a scene)
and `safe_check.py`. After the first (draft) render run `rm/end_card <project> clips` (three clips of this film for the
end card's reel cards) and render again. The FINAL picture is `rm/render <project> video --blend120` (step 10;
`render120.py` is retired). (Without earshot, `rm/render <project> master` loudness-masters the
Remotion preview mix to −14 LUFS as a fallback.)

**8. Compare.** `rm/compare <project>` runs video-blueprint on the render and writes
`compare.md`: length, shot count, avg shot, hard cuts, transition mix, cut-follows-voice,
caption y and lead, voice wpm, BPM, SFX density - each with a pass band. Fix what fails
(usually: scene lengths → script/word split; transition mix → `transition` overrides;
captions → `caption_y`/`caption_size`), re-plan, re-render, compare again (max 3 rounds).
Transition mix and hard cuts are compared **raw detector vs raw detector** (OmniShotCut on both
videos, before any human review), because the reference recipe was hand-corrected and the detector
misreads fast iris wipes as cuts on both. Still check the strips in `check/keyframes/` before
"fixing" a mismatch.

Gotchas already fixed in the engine (do not reintroduce): scene components reach the composition
through a closure in `Root.tsx`, never `defaultProps` (Remotion serialises props to JSON and drops
functions - every scene renders "missing scene component"); iris wipes grow steadily from a visible
dot (an ease-in reads as a hard cut); the caption selection box uses dark text on its light fill.

**9. Hand over.** Nothing reaches Ved before every gate passes on the EXACT file he gets (each language):

| Gate | Command | Pass |
|---|---|---|
| Shot length | `rm/hold_check <mp4> --skip-end <end card s + 1>` | no shot > 1.5 s |
| Camera | `rm/camera_motion <mp4>`, `rm/camera_jumps <project>` | jiggle rms <= 0.9, 0 jumps |
| Text | `rm/text_fit <project>`, `safe_check.py` | 0 FAIL |
| End card | `rm/end_card <project> check` + look at `out/endcard_compare.jpg` | all PASS |
| Format | ffprobe | 1080x1920 (or its size), 60/1, H.264 yuv420p, BT.709, AAC 48 kHz |
| Loudness | ebur128 (`upload_package master` does it) | -14 LUFS ±0.5, true peak <= -1.5 |
| Look | contact strip of the whole film | by eye, one pass |

Then the MP4 path, a side-by-side note (`compare.md` numbers), what is
approximate (fonts are Inter + Instrument Serif, not the reference's; code-made music), cost
spent, and the project folder for edits. Offer the upload package (step 10) when Ved wants to post.

**10. Upload package** (after Ved approves the final cut - "good to go", "final render", "upload package").
**Final render first (Ved, 3 Dec 2026): `rm/render <project> video --blend120` then `rm/sound_design <project> mix`.**
It renders at 120 fps and blends each pair 50/50 into 60 fps (soft natural motion blur; done as two 60 fps passes,
the second half a frame later via inputProps `{subframe: 0.5}` / `kit/subframe.ts` - so every new clock in kit code
must read `useCurrentFrame() + SUBFRAME`), H.264 CRF 16 slow, BT.709; audio mastered to -14 LUFS, AAC 320k. Same for
Shorts (1080x1920) and long videos (their own size). Takes about 2x a normal render.
Read `references/upload-package.md` first; worked examples are in `references/example-upload/`. Per video,
ONE verified FOLDER, `<Name>_Final_Upload/` - **no zip** (Ved, 5 Dec 2026: "from next time I don't want zip file, I
want only folder"; `build --zip` only when he asks): the master MP4 (1080x1920 60 fps, picture
stream-copied, audio re-mastered at AAC 320k) and the final thumbnail once in the main folder, a generated
`README.md`, and `YouTube/` (detailed `UPLOAD_YOUTUBE.md`, `captions_en.srt`, fallback frame) and `Instagram/`
(detailed `UPLOAD_INSTAGRAM.md`, grid preview) folders. Two languages: the English MP4 goes in `YouTube/`, the
Hinglish MP4 in `Instagram/`: `master` both projects, then `build --add "Instagram/<Name>_Hinglish_1080x1920_60fps.mp4=<hi
project>/upload/<...>.mp4"` (re-probed in the package; UPLOAD_INSTAGRAM.md must name it; example `Nvidia_Number_One_Final_Upload`). Two separate
folders only when Ved asks (`build --layout split`):
`rm/upload_package <project> master --name <Name> --title "<title>"` → cover: **no person, no AI face** (Ved, 4 Dec
2026) - build it in code from the video's own REAL elements (the product, the official game/box art, unaltered and
credited) plus the hook's headline, as a 1-frame composition (`projects/ps5-gta6-cover`, `worlds/cover.tsx`); never two
copies of the same art (a box cover already carries the poster). GPT Image 2.6 on Magnific only when Ved asks
(`simulate_cost` first - 175 credits - then download and delete from Magnific) →
`frames` (pick a fallback frame) → `cover <png> --frame <sec>` → write the two guides into `<project>/upload/`
with the one-folder file names → `build --dest "<Ved's folder>" --note "<version>" --note "<QA>"` (checks specs,
loudness, faststart, captions, guide file names; every file in the folder SHA-256-identical to its source, every
video re-probed).

## Other-language versions (Hinglish) - 29 Nov 2026, process 3 Dec 2026
Read `references/hinglish-version.md` first (Ved's 9-step process). After the English cut is approved: write the same
lines as English, **Hindi words in Devanagari, tech words in English letters, numbers as English words**, energetic and
pro-tech, plus a word-for-word Roman twin for the captions; show the table + cost -> `rm/translate_version create <src>
<src>-hi --lines <devanagari> --captions <roman twin>` (Bunty voice, `eleven_v4`) -> `rm/tts <new> --estimate` / `--yes`
(tags stripped, Roman captions mapped, take purged by request id; no Whisper check) -> `rm/translate_version tempo <new>
1.10` if it runs over 1.1x the English -> `rm/plan_timeline <new>` -> `rm/translate_version warp <new> --map
warp_map.json` (2+ word pairs per scene) -> **`rm/fit_cuts <new> --cuts <src>/cuts.json`** (Hindi word order moved
Nvidia's cuts so far that shots played 3.4 s; fit_cuts keeps each cut near its word, fits every shot into 0.45-1.48 s with
the scene length fixed, plays each shot at one even speed and snaps every cut between two 60 fps frames - a cut inside
a 120->60 blend pair leaves a half/half ghost frame that hold_check cannot see as a cut) -> `hits` -> `compose_music`
(own scene times) + `sound_design cues` + `compose_music thin` -> gates on the Hinglish cut ->
`render --blend120` -> `mix` -> checks -> package. The new project re-uses the source scenes (kit `warp.tsx`), so any
later scene fix in the source shows up in both; re-render both. The end card: `create` drops the English WEBSITE card
from the lines and adds the KIT card (a Devanagari line for Bunty + Roman twin from the bank); after the draft run
`rm/end_card <new> clips`, and `rm/end_card <new> check` before delivery.
Warp-map pitfalls (Nvidia, 5 Dec 2026): a Hindi word that appears twice in a scene (बचा) pairs with the FIRST one - map
the English word to a word that appears once ("alive" -> "liya"); a cut that `fit_cuts` moves by more than ~1 s means a
bad pair: fix `warp_map.json`, re-run `warp`, then `fit_cuts`. `[voice tags]` are not words and the END scene is never
warped (`hits` skips both).

## Sound variety and camera jumps - 29 Nov 2026
- Give story moments their own sound (palette roles rewind, laser, scan, data, glitch, vault, padlock, unlock_ok,
  power_down/up, paper, stamp, sub_drop - run `sound_design.py palette --roles ...` for the ones a video uses). Dissolves
  rotate through the palette's `transition_pool` (or script.json `trans_sfx` per scene). Keep any role <= 3 uses and
  the density gate at 4-6 per 10 s - trim hits that double a transition.
- When Ved says the camera jumps: `rm/camera_jumps <project> --from A --to B --strips`, report the moments, fix after his
  OK (rules in the style guide, "Camera-jump review").
- A hero phone is the real iPhone 18 Pro via kit `cine3d/phone2d.tsx` + `ios.tsx` (iOS UI over Apple's wallpaper);
  set `"gl": "angle"`.

## Rules
- English (a Hinglish twin only when Ved asks); Ved approves the script and the voice cost before generation (hook
  preview first); one voice take, re-voice only on his request.
- A frame is a pure function of the frame number: no `Math.random` (use `rand(seed)`), no CSS
  transitions/animations, no timers or effects in scenes.
- Keys: ElevenLabs key read from `~/.config/elevenlabs/api_key` (PC: `%USERPROFILE%\.config\elevenlabs\api_key`) at
  use, never printed.
- Ved's global rules live in `~/.claude/CLAUDE.md`, `~/.claude/VOICE_AND_LANGUAGE_RULES.md`, `~/.claude/RENDER_SETUP.md`
  and `~/.claude/endcard/CHANNEL-END-CARD.md`; they win over this skill. This skill points to them and never repeats
  their numbers in a way that could drift.
- Never write into `D:\AlphaTech Youtube` or touch vedhckrs - except this skill's own repo `vedhckrs/video-remake`
  (Ved's exception, 25 Nov 2026); everything else lives under `<VB>`.
- Logos/brand marks: real marks from Simple Icons for the products the video is about or names;
  generic glyphs for everything else; never imply a brand endorses the video.
