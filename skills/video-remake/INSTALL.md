# Install: video-remake + video-blueprint (Claude skills)

Two skills that work together:
- **video-blueprint** analyses a finished video (shots, transitions, captions, voice, beats, SFX) into a
  blueprint, a Premiere/Resolve timeline and a report.
- **video-remake** uses that analysis to make a NEW English video that edits like a reference
  (ElevenLabs voice, Remotion render at 1080x1920 / 60 fps, real brand logos and screenshots), then
  re-analyses it and scores it against the reference.

They run locally in **Claude Code** (desktop app Code tab or terminal) on a **Windows PC with an NVIDIA GPU**
(sections 1-6) or on a **Mac with Apple silicon** (section 7 - Ved's MacBook Air M5; video making works fully, the
heaviest analysis models run on the CPU or are skipped). They do not run inside claude.ai's web chat sandbox.

## 1. Requirements (check / install with winget)
- Windows 10/11, NVIDIA GPU with 8 GB+ VRAM and a current driver, ~45 GB free disk
- Git (`winget install --id Git.Git -e`), Node.js 20+ (`winget install --id OpenJS.NodeJS.LTS -e`),
  FFmpeg on PATH (`winget install --id Gyan.FFmpeg -e`), uv (`winget install --id astral-sh.uv -e`)
- Python from python.org (signed - required when Windows Smart App Control is on):
  `winget install --id Python.Python.3.12 -e --scope user` and `winget install --id Python.Python.3.10 -e --scope user`
  (setup.ps1 installs them if missing)

## 2. Put the skills in place
Unzip so you get:
```
%USERPROFILE%\.claude\skills\video-blueprint\SKILL.md
%USERPROFILE%\.claude\skills\video-remake\SKILL.md
```
Both folders must sit side by side (video-remake calls video-blueprint).

## 3. Choose where the tools live (optional)
Default is `D:\VideoBlueprint`. For another drive/folder set it once:
`setx VB_HOME "E:\VideoBlueprint"` (open a new terminal afterwards).

## 4. Build the tools (one time, ~30-60 min, downloads ~15 GB)
```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.claude\skills\video-blueprint\scripts\setup.ps1"
& "$env:VB_HOME\envs\core\Scripts\python.exe" "$env:USERPROFILE\.claude\skills\video-remake\scripts\new_project.py" setup
```
(if VB_HOME is not set, use `D:\VideoBlueprint` in place of `$env:VB_HOME`)
Check: `& "<VB>\envs\core\Scripts\python.exe" "$env:USERPROFILE\.claude\skills\video-blueprint\scripts\blueprint.py" doctor`

## 4b. earshot (sound design + listening, ~1.5 GB)
video-remake makes every sound effect and the music in code with earshot (github.com/Leonxlnx/earshot, MIT)
and checks the mix with earshot's ears. If you already have an earshot clone with a `.venv`, set
`setx EARSHOT_HOME "<that folder>"`. Otherwise:
```powershell
git clone --depth 1 https://github.com/Leonxlnx/earshot "$env:VB_HOME\tools\earshot"
cd "$env:VB_HOME\tools\earshot"; & "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m venv .venv
.venv\Scripts\python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
.venv\Scripts\python -m pip install -e ".[listen,measure,images,mcp]" soundfile scipy
.venv\Scripts\python -m earshot doctor --fetch
```
(use the signed python.org Python for the venv - Smart App Control blocks unsigned ones)

## 5. Keys (never paste them into chat)
- ElevenLabs (voice): save the key in `%USERPROFILE%\.config\elevenlabs\api_key`
- Hugging Face (optional: speaker labels, SAM 3): token in `%USERPROFILE%\.config\huggingface\token`,
  and accept the terms of `pyannote/speaker-diarization-community-1` / request `facebook/sam3` on huggingface.co

## 5b. New Claude account (same PC or a new one) - what does and doesn't move
- **Skills** live in the Windows user's folder (`%USERPROFILE%\.claude\skills`), not in the Claude account. Same
  PC + same Windows user: they are already there after you sign in with the new account; just check that
  `%USERPROFILE%\.claude\skills\video-remake\SKILL.md` exists (unzip this suite over it to update). Other PC or
  Windows user: section 2.
- **Tools, keys and envs** (`D:\VideoBlueprint`, earshot, `%USERPROFILE%\.config\...`) belong to the PC, not the account.
- **Connectors belong to the account**: in the new account connect **Magnific** (claude.ai → Settings →
  Connectors) - used for covers (GPT Image 2.6 Flare) and stock photos in the upload package (step 10). Without
  it, Claude gives you the cover prompt + settings to paste on magnific.com and continues with the saved PNG.
- **Fable subagents** (`model: "fable"`, used to draw explainer worlds in parallel) need a plan that includes
  Claude Fable; otherwise Claude draws the worlds itself.
- **Claude's memory does not move.** Everything a new session needs is inside the skills: `video-remake/README.md`,
  `video-remake/references/ved-preferences.md` (your standing rules and decisions) and the worked examples.
- Phase A style studies (`video-blueprint/scripts/vision_api.py`) use an Anthropic API login made with
  `ant auth login` on the PC - also not tied to the Claude account.

## 6. Use
In Claude Code: "break down this video <path>" (video-blueprint) or
"make a video like <reference video> about <topic / repo / product>" (video-remake).
The script and the voice cost are shown for your OK before anything paid is generated.
After you approve a video: "make the upload package" → final 1080p60 master (120 fps blended to 60), a cover built
from the video's own real art (GPT Image 2.6 only if you ask - cost shown first), captions, and one zip with YouTube /
Instagram folders and step-by-step upload guides.

## 7. macOS (Apple silicon - e.g. MacBook Air M5)
Same skills, same GitHub repo, different machine. Everything that matters travels through Git; media, envs and keys
do not (see "Two machines" below).

**7.1 Requirements** (Homebrew, https://brew.sh):
```bash
brew install git gh node ffmpeg imagemagick uv python@3.12 python@3.10
```

**7.2 Skills from the repo** (not a zip - so `git pull` keeps them current):
```bash
mkdir -p ~/Developer && cd ~/Developer
git clone https://github.com/vedhckrs/video-remake.git      # sign in as vedhckrs when asked
mkdir -p ~/.claude/skills
ln -s ~/Developer/video-remake/skills/video-remake    ~/.claude/skills/video-remake
ln -s ~/Developer/video-remake/skills/video-blueprint ~/.claude/skills/video-blueprint
cd ~/Developer/video-remake && git config user.name "VED" && git config user.email "85392668+vedhckrs@users.noreply.github.com"
```

**7.3 Tools** (default root `~/VideoBlueprint`; another place: `export VB_HOME=...` in `~/.zshrc`):
```bash
bash ~/.claude/skills/video-blueprint/scripts/setup_mac.sh            # core, ocr, speech, music envs (CPU)
~/VideoBlueprint/envs/core/bin/python ~/.claude/skills/video-remake/scripts/new_project.py setup   # Remotion engine + npm install
~/VideoBlueprint/envs/core/bin/python ~/.claude/skills/video-blueprint/scripts/blueprint.py doctor
```
The scripts pick the right commands on their own (`npx` / `npm` instead of the Windows `.cmd` shims, `envs/<name>/bin/python`
instead of `Scripts\python.exe`, `~/VideoBlueprint` instead of `D:\VideoBlueprint`).

**7.4 earshot** (sound design + listening):
```bash
git clone --depth 1 https://github.com/Leonxlnx/earshot ~/VideoBlueprint/tools/earshot
cd ~/VideoBlueprint/tools/earshot && python3.12 -m venv .venv
.venv/bin/python -m pip install torch && .venv/bin/python -m pip install -e ".[listen,measure,images,mcp]" soundfile scipy
.venv/bin/python -m earshot doctor --fetch
```

**7.5 Keys** - the same files under your Mac home folder: `~/.config/elevenlabs/api_key`, `~/.config/higgsfield/api_key`,
`~/.config/anthropic/api_key`, optional `~/.config/huggingface/token` (`chmod 600` each). Never paste them into chat.

**7.6 What is different on the Mac**
- No NVIDIA GPU: every torch stage (whisperX, demucs, beat-this, OmniShotCut) runs on the CPU - slower but correct.
  SAM 3, AudioSep and All-In-One are not built on the Mac (CUDA-only pins); video-blueprint skips stages whose env is
  missing, so a breakdown has fewer layers there. Do heavy analyses on the PC.
- Remotion renders fine on Apple silicon; `--gl=angle` (used by `render120.py` and 3D scenes) runs on Metal.
- Adobe apps / ExtendScript, PowerShell and Windows paths in old briefs do not apply on the Mac.
- `gh` on the Mac: sign in as vedhckrs only (`gh auth login`); on the PC gh has two accounts (see ved-preferences).

**7.7 Two machines, one repo** (Ved works on the PC and the Mac, not at the same time):
1. **Start** every session: `git switch main && git pull` (the skills are the repo - the pull IS the update).
2. **End** every session: branch -> commit -> push -> PR -> merge (Ved's rule), so nothing lives on one machine only.
3. Media never goes into Git (voices, music, renders, the GTA / Apple art): to continue a video on the other machine,
   copy `<VB>/remakes/engine/public/<id>/` across (Google Drive / AirDrop) or re-create it. The project code
   (`<VB>/remakes/engine/projects/<id>`) comes from the repo's `projects/<id>` - copy it back into the engine.
4. Claude's memory is per machine; everything that matters is in the skills (`README.md`, `references/ved-preferences.md`).

## Licences to know
- All-In-One music-section weights are CC-BY-NC-SA (internal analysis only); SAM 3 uses Meta's SAM License.
- Brand logos come from Simple Icons (CC0 data; the marks belong to their owners - use them only to
  identify products the video talks about).
