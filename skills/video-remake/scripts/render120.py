"""RETIRED 5 Dec 2026: use `render.py <project> video --blend120` (two 60 fps passes, subframe 0 / 0.5, proven on
nvidia-number-one); this chunked version needs the engine prop fpsScale, which the kit does not have.

Final picture at 120 fps blended to 60 fps (Ved, 4 Dec 2026: "120 fps frame blend into 1080p 60 fps").

usage (core python):  render120.py <project dir> [--tabs 8] [--redo S01,S07]
Renders the project at 2x its frame rate (engine input prop fpsScale 2, muted) SCENE BY SCENE into
<project>/out/r120/c<NN>_<id>.mp4 - finished chunks are kept and skipped on a re-run, so after a fix only the
changed scenes are rendered again (--redo deletes their chunks first) - joins them and blends each frame PAIR
(2k, 2k+1) into one 60 fps frame -> <project>/out/<id>_raw.mp4, the picture sound_design.py `mix` uses.

The pairing matters: `tmix=frames=2,fps=60` averages (2k-1, 2k), and every hard cut (always on an even 120-fps frame)
then gets ONE half/half ghost frame. Here tmix (frame n = avg(n-1, n)) is followed by select='mod(n,2)', keeping the odd
frames = avg(2k, 2k+1), so a cut never ghosts. Measured on Ved's PC (RTX 3050, 1080x1920, 2D worlds, --gl=angle,
8 tabs): about 1,000-1,900 frames a minute; an 82 s Short = 9,852 frames in about 8 min, the blend about 1 min.
"""
import sys as _sys
_sys.exit("render120.py is retired - run: render.py <project> video --blend120")
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rmcommon import ENGINE, NPX, project_paths  # noqa: E402

BLEND = "tmix=frames=2:weights=1 1,select='mod(n,2)',setpts=N/(60*TB)"


def frames_of(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    try:
        return int(r.stdout.strip())
    except ValueError:
        return -1


def log(m):
    print(time.strftime("%H:%M:%S"), m, flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--tabs", type=int, default=8, help="Remotion concurrency (8 is fine for 2D; 4 for cine3d 3D scenes)")
    ap.add_argument("--redo", default="", help="comma list of scene ids whose 120-fps chunks are rendered again")
    a = ap.parse_args()
    P = project_paths(a.project)
    pj = json.loads((P.proj / "project.json").read_text(encoding="utf-8"))
    if pj["canvas"]["fps"] != 60:
        sys.exit(f"project renders at {pj['canvas']['fps']} fps - this script makes a 60 fps master from 120")
    work = P.out / "r120"
    work.mkdir(parents=True, exist_ok=True)
    redo = {x.strip() for x in a.redo.split(",") if x.strip()}
    n120 = pj["durationInFrames"] * 2
    chunks, t_all = [], time.time()
    for k, sc in enumerate(pj["scenes"]):
        f0 = sc["from"] * 2
        f1 = (pj["durationInFrames"] if k == len(pj["scenes"]) - 1 else pj["scenes"][k + 1]["from"]) * 2 - 1
        c = work / f"c{k:02d}_{sc['id']}.mp4"
        chunks.append(c)
        if sc["id"] in redo and c.exists():
            c.unlink()
        if c.exists() and frames_of(c) == f1 - f0 + 1:
            continue
        for attempt in (1, 2):   # a chunk occasionally stops with no error under load - a second run is fine
            t0 = time.time()
            with (work / "render.log").open("a", encoding="utf-8") as lf:
                r = subprocess.run([NPX, "remotion", "render", "src/index.ts", P.id, str(c), "--codec=h264", "--muted",
                                    "--props=" + json.dumps({"fpsScale": 2}), f"--frames={f0}-{f1}", "--crf=14",
                                    "--x264-preset=slow", "--color-space=bt709", f"--concurrency={a.tabs}",
                                    "--timeout=180000", "--gl=angle"], cwd=ENGINE, stdin=subprocess.DEVNULL,
                                   stdout=lf, stderr=subprocess.STDOUT)
            got = frames_of(c) if c.exists() else -1
            dt = time.time() - t0
            log(f"{sc['id']}: {got}/{f1 - f0 + 1} frames in {dt / 60:.1f} min ({(f1 - f0 + 1) / max(dt, 1) * 60:.0f}/min), exit {r.returncode}")
            if r.returncode == 0 and got == f1 - f0 + 1:
                break
        else:
            sys.exit(f"{sc['id']} failed twice - see {work / 'render.log'}")
    lst = work / "chunks.txt"
    lst.write_text("".join(f"file '{c.as_posix()}'\n" for c in chunks), encoding="utf-8")
    raw120 = work / f"{P.id}_120.mp4"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    str(raw120)], check=True)
    if frames_of(raw120) != n120:
        sys.exit("joined frame count wrong")
    raw = P.out / f"{P.id}_raw.mp4"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(raw120), "-vf", BLEND, "-r", "60",
                    "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
                    "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(raw)], check=True)
    got = frames_of(raw)
    log(f"120 -> 60 blend: {got}/{n120 // 2} frames -> {raw}  (total {(time.time() - t_all) / 60:.1f} min)")
    if got != n120 // 2:
        sys.exit("blend frame count wrong")


if __name__ == "__main__":
    main()
