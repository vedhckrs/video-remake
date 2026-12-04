"""Shot list for ShotCam (Ved, 27 Nov 2026: "visual too much hold frame long ... add more visual and camera zoom in").

usage: make_shots.py <project> [--video out/<id>.mp4] [--min 1.7] [--max 2.5] [--report]

Splits every scene into shots of --min..--max seconds, each starting on a spoken word (spec.beats), and gives each
shot a new framing (establish -> punch-in -> pan -> pull-back -> push ...) aimed at where the picture's action is.
The action point comes from a saliency pass over the PREVIOUS render (brightness-weighted centroid of the frame
between the caption band and the bottom safe zone), so punch-ins land on the lit tile / bar / chip, not on empty
space. Writes <project>/shots.json: {"S01": [{"t", "s", "x", "y", "r", "ease"}, ...]} in design frames, read by
the project's scenes.tsx through kit/explainer/shotcam.tsx.

--report prints the longest framing per scene. Overrides: <project>/shots_override.json {"S12": {"roll": 1.2}}
(roll = orbit feel in degrees, alternating sign), {"S08": {"max_scale": 1.12}} for close-ups.
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np

# framing pattern per shot inside a scene: (scale, pull of the origin toward the action point 0..1)
PATTERN = [(1.05, 0.3), (1.2, 1.0), (1.1, 0.7), (1.24, 1.0), (1.03, 0.2), (1.16, 0.9)]
# stills check 27 Nov: 1.28-1.34 punches cropped payoff readouts (80 vs 5000 cards, titles, corner tags); the LAST
# shot of a scene is always the wide (the payoff is usually complete there)
LAST = (1.03, 0.2)
SAL_TOP, SAL_BOT = 0.30, 0.80     # saliency band (fractions of the height): below the captions, above the safe zone


def saliency(video, fps=4, w=108):
    h = int(w * 16 / 9)
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(video), "-vf", f"fps={fps},scale={w}:{h},format=gray",
                        "-f", "rawvideo", "-"], capture_output=True, stdin=subprocess.DEVNULL)
    f = np.frombuffer(r.stdout, np.uint8).reshape(-1, h, w).astype(np.float32)
    a, b = int(h * SAL_TOP), int(h * SAL_BOT)
    ys, xs = np.mgrid[a:b, 0:w]
    out = []
    for fr in f:
        band = fr[a:b]
        thr = np.percentile(band, 92)
        wgt = np.clip(band - thr, 0, None) + 1e-3
        out.append(((xs * wgt).sum() / wgt.sum() / w, (ys * wgt).sum() / wgt.sum() / h))
    return np.array(out), fps


def cuts_for(beats, dur, lo, hi):
    """Shot starts (design frames) on word beats, lo..hi apart."""
    words = sorted(b["t"] for b in beats if b.get("kind") != "drift")
    starts = [0.0]
    for w in words:
        if w - starts[-1] >= lo and dur - w >= lo * 0.8:
            starts.append(w)
    # fill gaps longer than hi with evenly spaced starts (a word is not always there)
    out = [starts[0]]
    for s in starts[1:] + [dur]:
        gap = s - out[-1]
        if gap > hi:
            n = int(np.ceil(gap / hi))
            out += [out[-1] + gap * k / n for k in range(1, n)]
        if s < dur:
            out.append(s)
    return out


def busy_mask(video, thr=1.5):
    """Frames (30 fps) where the scene's OWN camera already moves fast (world pull-backs, NanoZoom dives). A ShotCam
    move stacked on top of those read as a jerk (v3 jiggle gate 1.11: S14 pull-back, S05 dive), so shots wait."""
    from camera_motion import motion
    v = motion(video, 30)
    return np.linalg.norm(v, axis=1) > thr


def dodge(starts, ease_of, sc_from_s, base, busy, lo):
    """Move each shot start (not the first) past any busy run its move would overlap; drop it if no room is left."""
    out = [starts[0]]
    for i, t0 in enumerate(starts[1:], 1):
        nxt = starts[i + 1] if i + 1 < len(starts) else None
        t = t0
        for _ in range(40):
            f0 = int((sc_from_s + t / base) * 30)
            f1 = int((sc_from_s + (t + ease_of) / base) * 30) + 1
            seg = busy[f0:f1]
            if not seg.any():
                break
            last = f0 + int(np.nonzero(seg)[0][-1])
            t = ((last + 3) / 30 - sc_from_s) * base
        if (nxt is None or nxt - t >= lo * 0.6) and t - out[-1] >= lo * 0.6:
            out.append(t)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--video")
    ap.add_argument("--min", type=float, default=1.7)
    ap.add_argument("--max", type=float, default=2.5)
    ap.add_argument("--report", action="store_true")
    a = ap.parse_args()
    P = Path(a.project)
    proj = json.loads((P / "project.json").read_text())
    base = proj.get("baseFps", 30)
    out_fps = proj.get("canvas", {}).get("fps", 60)
    k = out_fps / base
    video = Path(a.video) if a.video else P / "out" / f"{proj['id']}.mp4"
    sal, sfps = saliency(video)
    busy = busy_mask(video)
    ov = json.loads((P / "shots_override.json").read_text()) if (P / "shots_override.json").exists() else {}
    lo, hi = a.min * base, a.max * base
    shots = {}
    for sc in proj["scenes"]:
        sid = sc["id"]
        dur = (sc["to"] - sc["from"]) / k
        o = ov.get(sid, {})
        roll = float(o.get("roll", 0))
        smax = float(o.get("max_scale", 9))
        starts = cuts_for(sc.get("beats", []), dur, lo, hi)
        starts = [x for x in dodge(starts, 30, sc["from"] / out_fps, base, busy, lo) if x < dur - lo * 0.5]
        keys = []
        for i, t0 in enumerate(starts):
            t1 = starts[i + 1] if i + 1 < len(starts) else dur
            f0 = int((sc["from"] / out_fps + t0 / base) * sfps)
            f1 = max(f0 + 1, int((sc["from"] / out_fps + t1 / base) * sfps))
            cx, cy = np.median(sal[f0:f1], axis=0) if f0 < len(sal) else (0.5, 0.55)
            s, pull = PATTERN[i % len(PATTERN)] if (i == 0 or i + 1 < len(starts)) else LAST
            s = min(s, smax)
            x = 0.5 + (cx - 0.5) * pull
            y = 0.55 + (cy - 0.55) * pull
            r = 0.0
            if roll and i > 0:
                r = roll * (1 if i % 2 else -1)
                x, y = 0.5 + (x - 0.5) * 0.4, 0.55 + (y - 0.55) * 0.4   # roll around the middle (keeps corners covered)
            ease = float(min(40, max(24, (t1 - t0) * 0.6)))   # long sine moves: jiggle gate
            keys.append({"t": round(t0, 1), "s": round(s, 3), "x": round(float(np.clip(x, 0.12, 0.88)), 3),
                         "y": round(float(np.clip(y, 0.2, 0.85)), 3), "r": round(r, 2), "ease": round(ease, 1)})
        shots[sid] = keys
        if a.report:
            lens = np.diff([kk["t"] for kk in keys] + [dur]) / base
            print(f"{sid}: {len(keys)} shots, longest {lens.max():.1f}s, avg {lens.mean():.1f}s")
    (P / "shots.json").write_text(json.dumps(shots, indent=1))
    n = sum(len(v) for v in shots.values())
    print(f"[video-remake] {n} shots over {len(shots)} scenes -> {P / 'shots.json'}")


if __name__ == "__main__":
    main()
