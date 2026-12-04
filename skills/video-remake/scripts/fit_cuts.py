"""Shot-aware warp for a translated version (Ved, 5 Dec 2026: "don't hold a visual above 1.5 sec" - also in Hinglish).

usage (core python):  fit_cuts.py <new project> --cuts <cuts.json> [--max 1.48] [--min 0.45]
  cuts.json: {"S01": [0.8, 1.53, 2.4], ...}  scene-local SOURCE seconds of every hard cut (the CUTS_<id> each scene
  exports). Run after `translate_version.py warp` (which pairs words), then `translate_version.py hits` + `sound_design cues`.

Why: the word warp follows the new language word by word. Hindi word order differs, so some stretches of a scene play
slower than others and a 1.4 s English shot can last 3 s in Hinglish. This keeps the word warp's idea of WHERE each cut
lands (its new time), then fits the shot lengths into [min, max] with the scene length fixed, and rewrites the scene's
warp as straight lines between cuts: every shot plays at one even speed (calm camera), cuts stay near their words.
Cuts are snapped between 60 fps frames (no ghost frame in the 120->60 blend).
Scenes without cuts (the end card) are left alone. The old warp.json is kept as warp_words.json.
"""
import argparse
import json
from pathlib import Path

FPS = 30.0   # warp pairs are design frames @30: [new frame, source frame]


def interp(p, x, a=1, b=0):
    """y at x along the polyline p (pairs sorted by index a)."""
    p = sorted(p, key=lambda q: q[a])
    for i in range(1, len(p)):
        if x <= p[i][a]:
            x0, x1 = p[i - 1][a], p[i][a]
            y0, y1 = p[i - 1][b], p[i][b]
            return y0 + (x - x0) / max(1e-6, x1 - x0) * (y1 - y0)
    return p[-1][b] + (x - p[-1][a])


def fit(lengths, total, lo, hi):
    """Lengths as close to `lengths` as possible, each in [lo, hi], summing to `total`."""
    L = [min(hi, max(lo, x)) for x in lengths]
    for _ in range(200):
        d = total - sum(L)
        if abs(d) < 1e-6:
            break
        free = [i for i, x in enumerate(L) if (x < hi - 1e-9 if d > 0 else x > lo + 1e-9)]
        if not free:
            break
        w = sum(L[i] for i in free)
        for i in free:
            L[i] = min(hi, max(lo, L[i] + d * L[i] / w))
    return L


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--cuts", required=True)
    ap.add_argument("--max", type=float, default=1.48)
    ap.add_argument("--min", type=float, default=0.45)
    a = ap.parse_args()
    P = Path(a.project)
    W = json.loads((P / "warp.json").read_text())
    bak = P / "warp_words.json"
    if not bak.exists():
        bak.write_text(json.dumps(W, indent=1))
    else:                                  # always start from the word warp, so re-runs do not compound
        W = json.loads(bak.read_text())
    cuts = json.loads(Path(a.cuts).read_text())
    pj = json.loads((P / "project.json").read_text())
    dur_new = {s["id"]: (s["to"] - s["from"]) / pj["canvas"]["fps"] for s in pj["scenes"]}
    worst = 0.0
    for sid, w in W.items():
        if sid not in cuts or not cuts[sid]:
            continue
        pairs = w["pairs"]
        src_end = max(q[1] for q in pairs)
        new_end = dur_new.get(sid, max(q[0] for q in pairs) / FPS) * FPS
        src_end = max(src_end, w.get("durEn", 0) * (FPS if w.get("durEn", 0) < 100 else 1))
        sc = [c * FPS for c in cuts[sid] if 0 < c * FPS < src_end]
        ideal = [interp(pairs, c, a=1, b=0) for c in sc]                 # where the word warp puts each cut
        bounds = [0.0] + ideal + [new_end]
        lens = [(bounds[i + 1] - bounds[i]) / FPS for i in range(len(bounds) - 1)]
        L = fit(lens, new_end / FPS, a.min, a.max)
        t, new = 0.0, [[0.0, 0.0]]
        for x, c in zip(L[:-1], sc):
            t += x * FPS
            # snap the cut between two 60 fps frames (Ved's final is 120 fps blended pairwise into 60): output frame n
            # averages design times n/2 and (n+0.5)/2, so a cut at (n+0.75)/2 never lands inside a pair. A cut that does
            # makes one half/half ghost frame - seen as a smear, and it splits the change so hold_check misses the cut
            # (nvidia-number-one-hi, 5 Dec 2026: 12 false holds)
            n = round(t * 2 - 0.75)
            new.append([(n + 0.75) / 2, round(c, 3)])
        new.append([round(new_end, 2), round(src_end, 2)])
        w["pairs"] = new
        worst = max(worst, max(L))
        moved = max(abs(n[0] - i) / FPS for n, i in zip(new[1:-1], ideal)) if ideal else 0
        print(f"{sid}: {len(L)} shots, longest {max(L):.2f} s (word warp {max(lens):.2f} s), cuts moved up to {moved:.2f} s")
    (P / "warp.json").write_text(json.dumps(W, indent=1))
    print(f"[fit_cuts] longest shot now {worst:.2f} s -> {P / 'warp.json'} (word warp kept in warp_words.json)")


if __name__ == "__main__":
    main()
