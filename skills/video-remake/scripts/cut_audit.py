"""Camera + cut audit of a finished render (Ved, 4 Dec 2026: "start 6 sec camera jump multiple times").

usage (core python):  cut_audit.py <video.mp4> <project dir>
1. Per scene: camera jiggle rms and direction reversals per minute (camera_motion.py; gates 0.9 and 6/min).
2. Every frame-difference JUMP that is not a scene boundary (60 fps, 135x240 grey, a frame whose difference is >= 12
   and >= 4x its neighbourhood), with its time and scene.

camera_motion measures smoothness INSIDE a shot, so a cut between two framings of the SAME object (a jump cut: the
case, then the same case smaller; the PS5, then a closer PS5) passes it but reads as a camera snap. Every jump listed
in (2) must be an intended cut to a NEW subject - list them in the hand-over; reframes of the same subject are fixed
by one continuous eased camera move instead. Fast whole-frame motion (whip-zooms, big objects flying) also shows here.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import camera_motion as cm  # noqa: E402

FPS = 30


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    video, proj = sys.argv[1], Path(sys.argv[2])
    p = json.loads((proj / "project.json").read_text(encoding="utf-8"))
    cf = p["canvas"]["fps"]
    v = np.asarray(cm.motion(video, FPS), dtype=float)
    d = np.linalg.norm(v - cm._smooth(v), axis=1)
    print(f"overall jiggle rms {np.sqrt((d ** 2).mean()):.2f}")
    fails = 0
    for s in p["scenes"]:
        a, b = int(s["from"] / cf * FPS) + 12, int(s["to"] / cf * FPS) - 12
        seg = d[a:b]
        if len(seg) == 0:
            continue
        vv = v[a:b, :2]
        sp = np.linalg.norm(vv, axis=1)
        rev = int((((vv[1:] * vv[:-1]).sum(1) < 0) & (sp[1:] > 0.6) & (sp[:-1] > 0.6)).sum())
        per_min = rev / max((b - a) / FPS / 60, 1e-6)
        rms = float(np.sqrt((seg ** 2).mean()))
        bad = rms > 0.9 or per_min > 6
        fails += bad
        print(f"{s['id']} {'FAIL' if bad else 'ok'} rms {rms:.2f} rev/min {per_min:.0f}")
    W, H = 135, 240
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=60,scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    diff = np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2))
    k = 60 / cf
    cuts = [round(s["from"] * k) for s in p["scenes"][1:]]
    sc_of = lambda f: next((s["id"] for s in reversed(p["scenes"]) if s["from"] * k <= f), p["scenes"][0]["id"])
    jumps = []
    for i, x in enumerate(diff):
        f = i + 1
        if any(abs(f - c) <= 2 for c in cuts):
            continue
        local = float(np.median(diff[max(0, i - 15): i + 15]))
        if x > max(12, 4 * local):
            jumps.append((f, float(x), local))
    print(f"jumps inside scenes: {len(jumps)} - each must be an intended cut to a NEW subject")
    for f, x, local in jumps:
        print(f"  {f / 60:6.2f}s  frame {f}  {sc_of(f)}  diff {x:.1f} vs {local:.1f}")
    print("camera gate:", "FAIL" if fails else "PASS")


if __name__ == "__main__":
    main()
