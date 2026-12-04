#!/usr/bin/env bash
# macOS (Apple silicon, e.g. Ved's MacBook Air M5) twin of setup.ps1: builds the per-stage Python envs under
# $VB_HOME/envs (default ~/VideoBlueprint). There is no NVIDIA GPU, so every torch stage gets the default macOS
# wheels (CPU / Apple MPS) and the scripts fall back to the CPU by themselves ("cuda" if available else "cpu").
# Usage:  bash setup_mac.sh [core ocr speech music omnishotcut]      (no names = core + ocr + speech + music)
# Env names and Python versions match setup.ps1 so blueprint finds them (envs/<name>/bin/python).
# Needs (Homebrew):  brew install git node ffmpeg imagemagick uv python@3.12 python@3.10
# Not built on the Mac: sam3 (Triton / CUDA only), audiosep and allin1 (old CUDA-era pins) - blueprint skips stages
# whose env is missing. video-remake itself needs only core (+ ocr for safe_check.py) and earshot (INSTALL.md).
set -euo pipefail
VB="${VB_HOME:-$HOME/VideoBlueprint}"
PY312="$(command -v python3.12 || true)"; PY310="$(command -v python3.10 || true)"
[ -n "$PY312" ] || { echo "python3.12 missing: brew install python@3.12"; exit 1; }
command -v uv >/dev/null || { echo "uv missing: brew install uv"; exit 1; }
mkdir -p "$VB/envs" "$VB/models" "$VB/repos" "$VB/remakes"
want() { [ $# -eq 0 ] && return 0; for n in "${ONLY[@]}"; do [ "$n" = "$1" ] && return 0; done; return 1; }
ONLY=("$@"); [ ${#ONLY[@]} -eq 0 ] && ONLY=(core ocr speech music)
venv() { local n="$1" py="$2"; [ -x "$VB/envs/$n/bin/python" ] || "$py" -m venv "$VB/envs/$n"; echo "$VB/envs/$n/bin/python"; }

if want core; then   # PySceneDetect, OpenTimelineIO (+EDL, FCPXML, FCP7 XML adapters), OpenCV, librosa, Playwright
  p=$(venv core "$PY312")
  uv pip install --python "$p" "scenedetect>=0.7.3" av opentimelineio otio-cmx3600-adapter otio-fcpx-xml-adapter \
    otio-fcp-adapter librosa soundfile scikit-learn numpy pillow jsonschema opencv-python requests playwright anthropic
  "$p" -m playwright install chromium
fi
if want omnishotcut; then   # transition detector (CPU on the Mac: slow but works)
  [ -n "$PY310" ] || { echo "python3.10 missing for omnishotcut: brew install python@3.10"; exit 1; }
  p=$(venv omnishotcut "$PY310")
  uv pip install --python "$p" torch torchvision
  uv pip install --python "$p" "git+https://github.com/UVA-Computer-Vision-Lab/OmniShotCut.git" transformers==4.57.3 \
    ffmpeg-python huggingface_hub "numpy<2.3" opencv-python
fi
if want ocr; then   # PaddleOCR on the CPU (captions, safe_check.py)
  p=$(venv ocr "$PY312")
  uv pip install --python "$p" paddlepaddle==3.2.0 paddleocr
fi
if want speech; then   # whisperX on the CPU (int8)
  p=$(venv speech "$PY312")
  uv pip install --python "$p" whisperx
fi
if want music; then   # demucs stems + beat-this beats
  p=$(venv music "$PY312")
  uv pip install --python "$p" torch torchaudio "git+https://github.com/adefossez/demucs" beat-this librosa soundfile
fi
echo "done. check with: $VB/envs/core/bin/python $(cd "$(dirname "$0")" && pwd)/blueprint.py doctor"
