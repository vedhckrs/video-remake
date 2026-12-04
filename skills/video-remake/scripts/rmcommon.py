"""Shared paths for the video-remake scripts."""
import os
import re
from pathlib import Path
from types import SimpleNamespace

# ---- Windows (Ved's PC) and macOS (his MacBook Air M5) - Ved, 4 Dec 2026: "I work same skill on my MacBook Air M5".
IS_WIN = os.name == "nt"


def default_vb_home(win: bool = IS_WIN) -> Path:
    """<VB> root (envs, models, repos, remakes): D:\\VideoBlueprint on Windows, ~/VideoBlueprint on macOS / Linux."""
    return Path(r"D:\VideoBlueprint") if win else Path.home() / "VideoBlueprint"


def venv_python(venv, win: bool = IS_WIN) -> Path:
    """The python of a virtual env folder: <venv>\\Scripts\\python.exe on Windows, <venv>/bin/python elsewhere."""
    return Path(venv) / ("Scripts/python.exe" if win else "bin/python")


def node_tool(name: str, win: bool = IS_WIN) -> str:
    """npx / npm: Windows needs the .cmd shims when they are run without a shell."""
    return f"{name}.cmd" if win else name


NPX, NPM = node_tool("npx"), node_tool("npm")
npm_cmd = node_tool            # older scripts call npm_cmd("npx")
VB_HOME = Path(os.environ.get("VB_HOME") or default_vb_home())
ENGINE = VB_HOME / "remakes" / "engine"          # the one Remotion project every remake renders in
SKILL = Path(__file__).resolve().parent.parent
BLUEPRINT_SKILL = SKILL.parent / "video-blueprint"
CORE_PY = venv_python(VB_HOME / "envs" / "core")


def _earshot_home() -> Path:
    """earshot clone with its .venv (sound design + listening). EARSHOT_HOME wins; then <VB>/tools/earshot;
    then Ved's existing install: D:\\Sumit\\tools\\earshot on the PC (shared with meta-ads-video - never reinstall
    it), ~/tools/earshot on the Mac."""
    other = r"D:\Sumit\tools\earshot" if IS_WIN else str(Path.home() / "tools" / "earshot")
    for c in (os.environ.get("EARSHOT_HOME"), VB_HOME / "tools" / "earshot", other):
        if c and venv_python(Path(c) / ".venv").exists():
            return Path(c)
    return VB_HOME / "tools" / "earshot"


# Master chain proven on Ved's ads (sfxlib.finish): EQ, loudnorm -14, resample BEFORE the limiter. Used by
# sound_design.py mix (AAC 192k for review) and upload_package.py master (AAC 320k for upload) - keep it in one place.
MASTER_AF = ("highpass=f=30,lowshelf=f=110:g=-1.5,equalizer=f=2000:t=q:w=1.2:g=-2,loudnorm=I=-14:TP=-2:LRA=11,"
             "aresample=48000,alimiter=limit=0.8:attack=1:release=40:level=disabled,aresample=48000")

EARSHOT = _earshot_home()
def _earshot_python() -> Path:
    """earshot's python. On macOS a `uv tool install earshot` venv (~/.local/share/uv/tools/earshot) also counts."""
    p = venv_python(EARSHOT / ".venv")
    if p.exists() or IS_WIN:
        return p
    uv = Path.home() / ".local" / "share" / "uv" / "tools" / "earshot"
    return venv_python(uv) if venv_python(uv).exists() else p


EARSHOT_PY = _earshot_python()


def project_paths(project_dir) -> SimpleNamespace:
    """A remake project lives in ENGINE/projects/<id>/ ; its audio in ENGINE/public/<id>/."""
    proj = Path(project_dir).resolve()
    pid = proj.name
    return SimpleNamespace(id=pid, proj=proj, pub=ENGINE / "public" / pid, out=proj / "out")


# ---- ElevenLabs audio tags (Eleven v3 / v4): "[curious] So how ..." - the tag steers delivery and is not spoken
AUDIO_TAG = re.compile(r"\[[^\]]*\]")


def spoken(text: str) -> str:
    """Scene text without [audio tags] - what the voice actually says (captions, word counts)."""
    return " ".join(AUDIO_TAG.sub(" ", text).split())


def voice_settings(v: dict) -> dict:
    """ElevenLabs voice_settings for script.json "voice". Eleven v4 has no style/speed controls (tags + punctuation
    steer the delivery), so those are only sent to the older models."""
    vs = {"stability": v.get("stability", 0.4), "similarity_boost": v.get("similarity", 0.8), "use_speaker_boost": True}
    if not str(v.get("model", "eleven_multilingual_v2")).startswith("eleven_v4"):
        vs.update(style=v.get("style", 0.25), speed=v.get("speed", 1.0))
    return vs
