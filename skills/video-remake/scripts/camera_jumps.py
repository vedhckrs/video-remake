"""Where does the camera JUMP? A per-moment report for a render (Ved, 29 Nov 2026: "5 to 15 sec check camera where
jump tell me"), so a review note like "too much camera jump" becomes a list of fixable moments.

usage (core python):
  camera_jumps.py <project> [--video out/<id>.mp4] [--from 5 --to 15] [--speed 3.5] [--strips]

For every moment in the window where the measured camera (camera_motion.motion: tracked corners + RANSAC pan/zoom,
30 fps) moves faster than --speed px/frame (180-px-wide frame) or shakes, prints: time, scene, the scene's design
frame, the nearest spoken word, max speed, direction (pan dx/dy, zoom %/frame) and a likely cause. --strips writes
out/jumps/<t>.jpg (8 frames around each moment, 15 fps) - LOOK at them before fixing: a big bright object moving
across the frame (a net, a card) also measures as "camera"; only fix what really moves the whole picture.

Fixes that worked on the Face ID reel (5-15 s shake rms 1.06 -> 0.60):
- a big object/phone move that covers most of the frame: >= 1 s with one ease (a 0.4 s pose change read as a jump);
- don't double-ease (smooth(easeIO(..)) peaks at 2.25x the average speed): one ease per move;
- a scene that follows another at the same framing: WorldDef `openPush: false` (no 0.9 -> 1 opening push);
- NanoZoom dives: >= 2 s for a 3-4x span; shot camera punch-ins <= 1.08x with 2 s sine eases (shots.json).
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import camera_motion as cm  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--video")
    ap.add_argument("--from", dest="t0", type=float, default=0)
    ap.add_argument("--to", dest="t1", type=float, default=1e9)
    ap.add_argument("--speed", type=float, default=3.5)
    ap.add_argument("--strips", action="store_true")
    a = ap.parse_args()
    P = Path(a.project).resolve()
    pj = json.loads((P / "project.json").read_text(encoding="utf-8"))
    video = Path(a.video) if a.video else P / "out" / f"{pj['id']}.mp4"
    fps = pj.get("canvas", {}).get("fps", 60)
    base = pj.get("baseFps", 30)
    v = cm.motion(str(video), 30)
    sp = np.linalg.norm(v, axis=1)
    sh = np.linalg.norm(v - cm._smooth(v), axis=1)
    i0, i1 = int(a.t0 * 30), min(len(v), int(a.t1 * 30))
    hot = [i for i in range(i0, i1) if sp[i] > a.speed or sh[i] > a.speed]
    groups = []
    for i in hot:
        if groups and i - groups[-1][-1] <= 6:
            groups[-1].append(i)
        else:
            groups.append([i])
    cuts = [s["from"] / fps for s in pj["scenes"]]
    print(f"{video.name}: {a.t0:g}-{min(a.t1, len(v) / 30):g} s, shake rms {np.sqrt((sh[i0:i1] ** 2).mean()):.2f}, "
          f"max speed {sp[i0:i1].max():.1f}; {len(groups)} jump moment(s) over {a.speed} px/frame")
    for g in groups:
        k = max(g, key=lambda i: sp[i])
        t = k / 30
        sc = max((s for s in pj["scenes"] if s["from"] / fps <= t), key=lambda s: s["from"])
        rel = (t - sc["from"] / fps) * base
        words = {kk[2:]: vv for kk, vv in (sc.get("cues") or {}).items() if kk.startswith("w:")}
        near = min(words.items(), key=lambda kv: abs(kv[1] - rel))[0] if words else "-"
        dx, dy, dz = v[k]
        near_cut = min(abs(t - c) for c in cuts) < 0.4
        cause = ("scene change: framing differs across the dissolve (openPush / matching anchors)" if near_cut
                 else "zoom (dive / push / punch-in)" if abs(dz) > max(abs(dx), abs(dy)) * 0.8
                 else "pan or a big object crossing the frame (check the strip)")
        print(f"  {g[0] / 30:5.2f}-{g[-1] / 30:5.2f} s  {sc['id']} t={rel:5.1f} near '{near}'  speed {sp[k]:4.1f}  "
              f"dx {dx:+.1f} dy {dy:+.1f} zoom {dz:+.1f}%  -> {cause}")
        if a.strips:
            out = P / "out" / "jumps"
            out.mkdir(parents=True, exist_ok=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t - 0.27):.2f}", "-t", "0.55", "-i", str(video),
                            "-vf", "fps=15,scale=216:-1,tile=8x1", "-frames:v", "1", str(out / f"{t:06.2f}.jpg")],
                           stdin=subprocess.DEVNULL, check=False)
    if a.strips and groups:
        print(f"strips -> {P / 'out' / 'jumps'}")


if __name__ == "__main__":
    main()
