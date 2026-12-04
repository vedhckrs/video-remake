"""Hold check: no visual may stay on screen longer than --max seconds (Ved, 4 Dec 2026: 1.5 s).

usage: hold_check.py <video.mp4> [--max 1.5] [--thresh 4] [--skip-end 5.2] [--from 0] [--to 0]
Detects hard cuts with ffmpeg's scdet filter, then lists every gap between cuts that is longer than --max.
--skip-end ignores the last N seconds (the end card is allowed to hold). Exit code 1 when anything fails.
"""
import argparse
import re
import subprocess
import sys


def cuts(video, thresh, a, b):
    args = ["ffmpeg", "-nostdin", "-hide_banner"]
    if a:
        args += ["-ss", str(a)]
    if b:
        args += ["-to", str(b)]
    args += ["-i", video, "-vf", f"scale=270:-2,scdet=threshold={thresh}", "-an", "-f", "null", "-"]
    err = subprocess.run(args, capture_output=True, text=True).stderr
    return [float(x) + (a or 0) for x in re.findall(r"lavfi\.scd\.time:\s*([0-9.]+)", err)]


def duration(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
                         capture_output=True, text=True).stdout
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--max", type=float, default=1.5)
    ap.add_argument("--thresh", type=float, default=4.0)
    ap.add_argument("--skip-end", type=float, default=5.2)
    ap.add_argument("--from", dest="a", type=float, default=0.0)
    ap.add_argument("--to", dest="b", type=float, default=0.0)
    o = ap.parse_args()
    end = o.b or duration(o.video)
    c = cuts(o.video, o.thresh, o.a, o.b)
    pts = [o.a] + c + [end - o.skip_end if not o.b else end]
    bad = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1) if pts[i + 1] - pts[i] > o.max + 0.05]
    print(f"[hold] {len(c)} cuts, {len(pts) - 1} shots, mean {(pts[-1] - pts[0]) / max(1, len(pts) - 1):.2f} s")
    for s, e in bad:
        print(f"  HOLD {s:7.2f} - {e:7.2f}  ({e - s:.2f} s)")
    print("[hold] PASS" if not bad else f"[hold] FAIL: {len(bad)} holds over {o.max} s")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
