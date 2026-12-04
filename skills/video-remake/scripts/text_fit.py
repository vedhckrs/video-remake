#!/usr/bin/env python3
"""Text-fit check: finds text that does not fit its card, is cut, or runs into other text (3 Dec 2026).

Why: Ved found these bugs in bot-scan-reel v2 by eye: "remote control over the network" running out of
the Docker API card, "EXPOSED TO THE INTERNET" spilling past the 2375 card, and the "pi" wordlist chip hanging
off its panel. The cause: world code types fixed card widths by hand (`w={210}`, `c.length * 14 + 24`). SVG text
never wraps or clips, so a longer text, a label that changes, or a font that runs wider than guessed spills out.
OCR stills at 0.5x and the motion gates cannot see that. This check measures the real on-screen boxes in Chrome.

  text_fit.py <project dir> [--every 6] [--from F] [--to F] [--min-run 0.4] [--no-crops]
  (a world agent in its sandbox: text_fit.py <sandbox>/projects/<id> --engine <sandbox> --from F --to F)

Renders every Nth frame with inputProps {textProbe: true} (kit/textprobe.tsx logs the boxes, engine
tools/text_fit.mjs collects them; about 10 s for an 85 s video at every 6th frame), then groups the findings:
  overflow / off-card / clipped / covered / text-overlap seen for >= --min-run seconds (0.4) in a row -> FAIL (shorter = a card flying past)
  frame-edge (text partly outside the frame, usually a camera move) and shorter blips          -> info
Writes out/text_fit.json + out/text_fit.md and, when the render out/<id>.mp4 exists, one crop per finding in
out/text_fit/ (look at every crop: the check also flags deliberate designs, such as a digit rolling inside a
counter window, which you may keep: add {"scene": "S05", "kind": "off-card", "text": "re:[0-9]", "why": "..."} to
"text_fit_allow" in script.json - an entry without "why" is ignored).
Exit code 1 when a FAIL remains.
"""
import argparse
import collections
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rmcommon import ENGINE, SKILL, npm_cmd, project_paths  # noqa: E402
import new_project  # noqa: E402

HARD = {"overflow", "off-card", "clipped", "covered", "text-overlap"}
WHY = {
    "overflow": "text sticks out of its own card/chip",
    "off-card": "chip/label hangs half off the card it sits on",
    "clipped": "text cut by a clip or window edge",
    "covered": "a solid shape is drawn on top of the text",
    "text-overlap": "two texts run into each other",
    "frame-edge": "text partly outside the frame (camera)",
}


def ensure_engine_files(engine):
    """Older engines lack the probe: copy it from the skill template (setup() does the same for every kit file)."""
    tpl = SKILL / "assets" / "engine"
    for rel in ("tools/text_fit.mjs", "src/kit/textprobe.tsx", "src/kit/Remake.tsx", "src/kit/fit.ts"):
        src, dst = tpl / rel, engine / rel
        if src.exists() and (not dst.exists() or src.read_bytes() != dst.read_bytes()):
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)


def runs(frames, step):
    """Split sorted sample frames into runs of consecutive samples."""
    out, cur = [], [frames[0]]
    for f in frames[1:]:
        if f - cur[-1] <= step:
            cur.append(f)
        else:
            out.append(cur)
            cur = [f]
    out.append(cur)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--every", type=int, default=None, help="probe every Nth frame (default: fps/10)")
    ap.add_argument("--from", dest="f0", type=int, default=0)
    ap.add_argument("--to", dest="f1", type=int, default=None)
    ap.add_argument("--min-run", type=float, default=0.4, help="seconds a finding must last to FAIL")
    ap.add_argument("--no-crops", action="store_true")
    ap.add_argument("--engine", help="another Remotion engine folder (an agent sandbox); default: the shared engine")
    a = ap.parse_args()

    P = project_paths(a.project)
    pj = json.loads((P.proj / "project.json").read_text(encoding="utf-8"))
    script = json.loads((P.proj / "script.json").read_text(encoding="utf-8")) if (P.proj / "script.json").exists() else {}
    fps = pj["canvas"]["fps"]
    every = a.every or max(1, round(fps / 10))
    P.out.mkdir(exist_ok=True)
    raw = P.out / "text_fit_raw.jsonl"

    engine = Path(a.engine).resolve() if a.engine else ENGINE
    ensure_engine_files(engine)
    if not a.engine:
        new_project.register()
    cmd = ["node", "tools/text_fit.mjs", P.id, str(raw), "--every", str(every), "--from", str(a.f0)]
    if a.f1 is not None:
        cmd += ["--to", str(a.f1)]
    if pj.get("gl"):
        cmd += ["--gl", pj["gl"]]
    subprocess.run(cmd, cwd=engine, check=True, stdin=subprocess.DEVNULL)

    # ---- group: (kind, scene, text) -> sample frames
    groups = collections.defaultdict(list)
    for line in raw.read_text(encoding="utf-8").splitlines():
        d = json.loads(line)
        for it in d["i"]:
            kind, scene, text, val, x0, y0, x1, y1 = it[:8]
            by = it[8] if len(it) > 8 else ""
            groups[(kind, scene, text)].append({"f": d["f"], "v": val, "box": [x0, y0, x1, y1], "by": by})
    allow = script.get("text_fit_allow", [])  # [{"scene": "S05", "text": "0", "kind": "clipped", "why": "..."}]

    def allowed(kind, scene, text):
        # "text" may be an exact text, "*" (any text of that scene/kind) or "re:<regex>"
        def tx(pat):
            if pat in (None, "*"):
                return True
            if pat.startswith("re:"):
                import re
                return re.fullmatch(pat[3:], text) is not None
            return pat == text
        return any(x.get("scene") in (scene, "*") and tx(x.get("text")) and x.get("kind", kind) == kind and x.get("why") for x in allow)

    min_n = max(2, round(a.min_run * fps / every))
    findings = []
    for (kind, scene, text), L in groups.items():
        L.sort(key=lambda r: r["f"])
        frames = sorted({r["f"] for r in L})
        for run in runs(frames, every):
            hits = [r for r in L if run[0] <= r["f"] <= run[-1]]
            worst = max(hits, key=lambda r: r["v"])
            secs = (len(run) * every) / fps
            hard = kind in HARD and len(run) >= min_n and not allowed(kind, scene, text)
            findings.append({"kind": kind, "scene": scene, "text": text, "from": run[0], "to": run[-1],
                             "seconds": round(secs, 2), "worst": worst["v"], "frame": worst["f"], "box": worst["box"],
                             "by": worst["by"], "fail": hard, "allowed": allowed(kind, scene, text)})
    findings.sort(key=lambda x: (not x["fail"], x["from"]))
    fails = [x for x in findings if x["fail"]]

    # ---- crops from the real render (what the viewer sees)
    video = P.out / f"{P.id}.mp4"
    cdir = P.out / "text_fit"
    if cdir.exists():
        shutil.rmtree(cdir)
    if fails and video.exists() and not a.no_crops:
        cdir.mkdir()
        W, H = pj["canvas"]["width"], pj["canvas"]["height"]
        vw = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width",
                                 "-of", "csv=p=0", str(video)], capture_output=True, text=True).stdout.strip() or W)
        k = vw / W
        for i, x in enumerate(fails, 1):
            x0, y0, x1, y1 = x["box"]
            m = 140
            cx0, cy0 = max(0, x0 - m), max(0, y0 - m)
            cw, ch = min(W, x1 + m) - cx0, min(H, y1 + m) - cy0
            name = f"{i:02d}_{x['scene']}_{x['kind']}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{x['frame'] / fps:.3f}", "-i", str(video), "-frames:v", "1",
                            "-vf", f"crop={int(cw * k)}:{int(ch * k)}:{int(cx0 * k)}:{int(cy0 * k)}", str(cdir / name)], check=False)
            x["crop"] = str(cdir / name)

    rep = {"project": P.id, "every": every, "fps": fps, "min_run_s": a.min_run, "fails": len(fails), "findings": findings}
    (P.out / "text_fit.json").write_text(json.dumps(rep, indent=1, ensure_ascii=False), encoding="utf-8")
    md = [f"# Text fit - {P.id}", "", f"{len(fails)} FAIL (>= {a.min_run} s), probed every {every} frames.", "",
          "| | scene | what | text | time | worst | crop |", "|---|---|---|---|---|---|---|"]
    for x in findings:
        if not x["fail"] and x["kind"] != "frame-edge" and x["seconds"] < a.min_run:
            continue
        tag = "FAIL" if x["fail"] else ("allowed" if x["allowed"] else "info")
        unit = "%" if x["kind"] in ("covered", "text-overlap") else "px"
        md.append(f"| {tag} | {x['scene']} | {WHY[x['kind']]} | `{x['text']}` | {x['from'] / fps:.2f}-{x['to'] / fps:.2f} s | "
                  f"{x['worst']}{unit} | {Path(x['crop']).name if x.get('crop') else ''} |")
    (P.out / "text_fit.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    for x in fails:
        unit = "%" if x["kind"] in ("covered", "text-overlap") else "px"
        print(f"FAIL  {x['scene']} {x['from'] / fps:6.2f}-{x['to'] / fps:6.2f} s  {x['kind']:12s} {x['worst']:>4}{unit}  {x['text']}")
    print(f"[video-remake] text fit: {len(fails)} FAIL -> {P.out / 'text_fit.md'}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
