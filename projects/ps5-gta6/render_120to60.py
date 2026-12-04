"""Final picture for the PS5 / GTA 6 Short (Ved, 4 Dec 2026: "120 fps frame blend into 1080p 60 fps").
Renders one project at 1080x1920 **120 fps** (engine input prop fpsScale 2, muted), scene by scene (a stop loses at most
one scene; finished chunks are kept and skipped on a re-run), joins them, then blends each frame pair to **60 fps**
(ffmpeg tmix=frames=2) -> projects/<id>/out/<id>_raw.mp4, the picture sound_design.py `mix` puts the soundtrack on.

usage (core python): render_120to60.py <project id> [--tabs 8]
"""
import argparse, json, subprocess, sys, time
from pathlib import Path

ENGINE = Path(r"D:\VideoBlueprint\remakes\engine")


def frames_of(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    try:
        return int(r.stdout.strip())
    except ValueError:
        return -1


def log(m):
    print(time.strftime("%H:%M:%S"), m, flush=True)


ap = argparse.ArgumentParser()
ap.add_argument("pid")
ap.add_argument("--tabs", type=int, default=8)
a = ap.parse_args()
pj = json.loads((ENGINE / "projects" / a.pid / "project.json").read_text(encoding="utf-8"))
out = ENGINE / "projects" / a.pid / "out"
work = out / "r120"
work.mkdir(parents=True, exist_ok=True)
n120 = pj["durationInFrames"] * 2
chunks, t_all = [], time.time()
for k, sc in enumerate(pj["scenes"]):
    f0 = sc["from"] * 2
    f1 = (pj["durationInFrames"] if k == len(pj["scenes"]) - 1 else pj["scenes"][k + 1]["from"]) * 2 - 1
    c = work / f"c{k:02d}_{sc['id']}.mp4"
    chunks.append(c)
    if c.exists() and frames_of(c) == f1 - f0 + 1:
        log(f"{sc['id']} already rendered")
        continue
    for attempt in (1, 2):
        t0 = time.time()
        with (work / "render.log").open("a", encoding="utf-8") as lf:
            r = subprocess.run(["npx.cmd", "remotion", "render", "src/index.ts", a.pid, str(c), "--codec=h264", "--muted",
                                "--props=" + json.dumps({"fpsScale": 2}), f"--frames={f0}-{f1}", "--crf=14",
                                "--x264-preset=slow", "--color-space=bt709", f"--concurrency={a.tabs}", "--timeout=180000",
                                "--gl=angle"], cwd=ENGINE, stdin=subprocess.DEVNULL, stdout=lf, stderr=subprocess.STDOUT)
        got = frames_of(c) if c.exists() else -1
        dt = time.time() - t0
        log(f"{sc['id']}: frames {f0}-{f1} -> {got}/{f1 - f0 + 1} in {dt / 60:.1f} min ({(f1 - f0 + 1) / max(dt, 1) * 60:.0f} frames/min), exit {r.returncode}")
        if r.returncode == 0 and got == f1 - f0 + 1:
            break
    else:
        sys.exit(f"{sc['id']} failed twice - see {work / 'render.log'}")
lst = work / "chunks.txt"
lst.write_text("".join(f"file '{c.as_posix()}'\n" for c in chunks), encoding="utf-8")
raw120 = work / f"{a.pid}_120.mp4"
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw120)], check=True)
got = frames_of(raw120)
log(f"joined: {got}/{n120} frames at 120 fps")
if got != n120:
    sys.exit("joined frame count wrong")
raw = out / f"{a.pid}_raw.mp4"
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(raw120), "-vf", "tmix=frames=2:weights=1 1,select='mod(n,2)',setpts=N/(60*TB)", "-r", "60",  # pair (2k, 2k+1): tmix frame n = avg(n-1, n); keep odd n so a hard cut on an even 120-fps frame never ghosts
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(raw)], check=True)
got = frames_of(raw)
log(f"blend 120 -> 60: {got}/{n120 // 2} frames -> {raw}  (total {(time.time() - t_all) / 60:.1f} min)")
if got != n120 // 2:
    sys.exit("blend frame count wrong")
