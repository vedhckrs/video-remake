"""Face ID reel - themed sound pass (Ved, 29 Nov 2026: "the sound sfx is too much same").

v1-v3 used the generic UI palette: every dissolve = the same swish + accent pair (11x), plus pops/ticks.
This adds story sounds made with earshot (tape-scratch rewind, laser, scanner sweep, vault latch, glitch, paper,
stamp, power-down ...) to the project's sfx manifest, and gives every scene change its OWN transition sound.

usage (earshot python):
  sound_theme.py make <project>     # render the new roles into public/<id>/sfx and add them to manifest.json
  sound_theme.py hits <project>     # write the themed hits into script.json (English project only)
  sound_theme.py trans <project>    # after sound_design.py cues: replace the swish+accent pairs per scene
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROLES = {   # role: (earshot design, plain-words want, level dB, takes)
    "rewind":      ("record/scratch", "a fast tape rewind scratch as the picture scrubs backward", -9, 1),
    "rev_swell":   ("reverse_swell/cymbal", "a reversed cymbal swell rushing into a cut", -12, 2),
    "laser":       ("laser/pulse", "a short sci-fi infrared laser pulse firing", -12, 3),
    "scan":        ("shine/sweep", "a bright shimmer sweeping across a face like a scanner", -13, 3),
    "data":        ("blip/soft", "a soft short digital blip of data", -14, 4),
    "glitch":      ("glitch/data", "a short digital glitch stutter", -14, 2),
    "vault":       ("lock/latch", "a heavy metal vault latch snapping shut", -9, 1),
    "padlock":     ("switch/small", "a small crisp padlock unlocking click", -11, 3),
    "unlock_ok":   ("success/fifth", "two soft notes rising, a phone unlocked", -14, 2),
    "power_down":  ("power_down/synth", "lights switching off, a descending power-down", -12, 1),
    "power_up":    ("power_up/synth", "a rising sparkle as an infrared light switches on", -13, 1),
    "paper":       ("paper/crumple", "a photo crumpled into a ball", -12, 1),
    "stamp":       ("stamp/press", "a rubber stamp slammed onto a printed photo", -9, 1),
    "w_soft":      ("whoosh/soft", "a soft short whoosh between two scenes", -13, 2),
    "w_deep":      ("whoosh/deep", "a deep low whoosh diving into a small world", -11, 2),
    "w_pass":      ("whoosh/pass", "an object flying past with a falling pitch", -13, 2),
    "w_fast":      ("whoosh/fast", "a fast crisp whoosh", -13, 2),
    "suck":        ("suck/in", "a short inward suck of air", -13, 1),
    "sweep":       ("sweep/noise", "a filtered noise sweep rising into a new scene", -15, 2),
    "sub_drop":    ("sub_drop/pro", "a deep sub bass drop under a big arrival", -12, 1),
}

# scene change sound per scene (who it leads into); "sub" adds weight on the two big world changes
TRANS = {"S02": ["w_soft"], "S03": ["suck"], "S04": ["w_deep"], "S05": ["w_pass"], "S06": ["sweep"],
         "S07": ["w_deep"], "S08": ["rev_swell"], "S09": ["w_fast"], "S10": ["sweep"],
         "S11": ["rev_swell"], "S12": ["w_soft"]}

HITS = {   # English script.json hits (word or design frame); trimmed 29 Nov to ~6 sounds / 10 s (QA SFX density)
    "S01": [{"frame": 3, "sfx": "padlock"}, {"frame": 8, "sfx": "rewind"},{"word": "firing", "sfx": "laser"}, {"word": "thirty", "sfx": "data"},{"word": "invisible", "sfx": "glitch"}, {"word": "face.", "sfx": "w_deep", "db": -2}],
    "S02": [{"word": "Face", "sfx": "scan"}, {"word": "darkness.", "sfx": "power_down"}],
    "S03": [{"word": "throwing", "sfx": "w_pass"}],
    "S04": [{"word": "flood", "sfx": "power_up"}],
    "S05": [{"word": "fires", "sfx": "laser"}],
    "S06": [{"word": "reads", "sfx": "scan"}],
    "S07": [{"word": "locked", "sfx": "vault"}, {"word": "neural", "sfx": "data"}, {"word": "math.", "sfx": "glitch"}],
    "S08": [{"word": "enrolled.", "sfx": "success"}, {"word": "away,", "sfx": "paper"},
            {"word": "nothing", "sfx": "stamp", "db": -2}],
    "S09": [{"word": "fails.", "sfx": "stamp"}, {"word": "random,", "sfx": "glitch"}],
    "S10": [{"word": "million.", "sfx": "hit"}, {"word": "open.", "sfx": "padlock"}],
    "S11": [{"word": "unlocks", "sfx": "padlock"}],
    "S12": [{"word": "Follow", "sfx": "notify"}],
}


def proj(p):
    P = Path(p).resolve()
    pid = json.loads((P / "script.json").read_text())["id"]
    return P, P.parent.parent / "public" / pid / "sfx"


def make(p):
    from earshot import api
    P, sfx = proj(p)
    manp = sfx / "manifest.json"
    man = json.loads(manp.read_text())
    for role, (design, want, db, n) in ROLES.items():
        takes = []
        for k in range(1, n + 1):
            out = sfx / f"{role}_{k}.wav"
            api.make(want, str(out), sound=design, seed=k - 1)
            x, sr = sf.read(out, dtype="float32", always_2d=True)
            env = np.convolve(np.abs(x).max(axis=1), np.ones(240) / 240, mode="same")
            mx = env.max() or 1
            takes.append({"file": out.name, "onset_s": round(int(np.argmax(env > 0.05 * mx)) / sr, 4),
                          "peak_s": round(int(np.argmax(env)) / sr, 4), "dur_s": round(len(x) / sr, 3)})
        man[role] = {"design": design, "want": want, "level_db": db, "takes": takes, "ranking": []}
        print(f"{role:11s} <- {design} ({n} takes)")
    manp.write_text(json.dumps(man, indent=2))


def hits(p):
    P, _ = proj(p)
    s = json.loads((P / "script.json").read_text())
    for sc in s["scenes"]:
        sc["hits"] = HITS.get(sc["id"], sc["hits"])
    (P / "script.json").write_text(json.dumps(s, indent=2, ensure_ascii=False))
    print(sum(len(v) for v in HITS.values()), "themed hits")


def trans(p):
    P, sfx = proj(p)
    man = json.loads((sfx / "manifest.json").read_text())
    c = json.loads((P / "sfx_cues.json").read_text())
    keep, n = [], 0
    for q in c["cues"]:
        w = q.get("why", "")
        if w.startswith(("dissolve into", "cut accent")):
            continue
        keep.append(q)
    pj = json.loads((P / "project.json").read_text())
    fps = pj["canvas"]["fps"]
    for i, s in enumerate(pj["scenes"]):
        if not i:
            continue
        for j, role in enumerate(TRANS.get(s["id"], [])):
            tk = man[role]["takes"][n % len(man[role]["takes"])]
            keep.append({"t": round(s["from"] / fps, 4), "role": role, "file": tk["file"], "at": "peak" if role != "sub_drop" else "onset",
                         "why": f"transition into {s['id']}", "db": man[role]["level_db"], "pan": round(((n * 0.37) % 0.3) - 0.15, 3),
                         "rate": 1.0})
            n += 1
    keep.sort(key=lambda q: q["t"])
    c["cues"] = keep
    (P / "sfx_cues.json").write_text(json.dumps(c, indent=2))
    roles = {}
    for q in keep:
        roles[q["role"]] = roles.get(q["role"], 0) + 1
    print(len(keep), "cues:", dict(sorted(roles.items(), key=lambda x: -x[1])))


if __name__ == "__main__":
    {"make": make, "hits": hits, "trans": trans}[sys.argv[1]](sys.argv[2])
