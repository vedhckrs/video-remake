"""Hinglish version: per-scene time warp (Hinglish design time -> English design time) through matched words.

Every world was built on the English voice (word beats, fixed-frame curves). Instead of re-timing each world, the
Hinglish scenes.tsx plays the ENGLISH scene with a warped clock: t_en = warp(t_hi), piecewise linear through
(Hinglish word time, English word time) pairs. Pairs that would run backwards (Hinglish word order differs) are
dropped (longest increasing chain), so motion only ever slows down or speeds up, never reverses.
Writes warp.json: {scene: {"pairs": [[t_hi, t_en], ...], "durEn": .., "beats": [...en beats], "cues": {...en cues}}}.
"""
import json
import re
from pathlib import Path

HI = Path(__file__).resolve().parent
EN = HI.parent / "faceid-reel"

# English word (occurrence) -> Hinglish word (occurrence), per scene. Words not listed are left to interpolation.
MAP = {
    "S01": {"right": "abhi", "now": "moment", "your": "aapka", "phone": "phone", "firing": "par", "thirty": "thirty",
            "thousand": "thousand", "invisible": "invisible", "dots": "dots", "at": "fire", "face": "hai"},
    "S02": {"how": "tarah", "face": "face", "id": "id", "knows": "recognise", "total": "total", "darkness": "darkness"},
    "S03": {"think": "simple", "throwing": "face", "net": "net", "face": "throw"},
    "S04": {"first": "first", "flood": "flood", "illuminator": "illuminator", "washes": "wash", "infrared": "infrared",
            "light": "light", "invisible": "invisible", "bright": "full", "day": "daylight"},
    "S05": {"dot": "dot", "projector": "projector", "fires": "pattern", "pattern": "karta", "wherever": "jahan",
            "skin": "skin", "closer": "closer", "dots": "dots", "different": "different", "spot": "spot"},
    "S06": {"infrared": "infrared", "camera": "camera", "reads": "read", "every": "har", "shift": "shift",
            "builds": "ek", "3d": "3d", "depth": "depth", "map": "build"},
    "S07": {"inside": "ye", "locked": "jaata", "vault": "hai", "called": "secure", "enclave": "enclave",
            "neural": "neural", "network": "network", "map": "ko", "math": "convert"},
    "S08": {"it": "ye", "checks": "math", "against": "enrolled", "face": "face", "enrolled": "match", "images": "images",
            "thrown": "delete", "away": "jaati", "nothing": "kabhi", "leaves": "bahar", "phone": "jaata"},
    "S09": {"printed": "printed", "photo": "photo", "depth": "depth", "fails": "fail", "phone's": "phone",
            "dot": "dot", "pattern": "pattern", "random": "random", "unique": "device", "device": "unique"},
    "S10": {"odds": "random", "stranger": "stranger", "unlocks": "unlock", "less": "chances", "one": "one",
            "million": "million", "eyes": "aapki", "even": "eyes", "open": "open"},
    "S11": {"next": "next", "time": "time", "dark": "dark", "unlocks": "unlock", "thirty": "thirty",
            "thousand": "thousand", "dots": "dots", "said": "ne", "hello": "hello"},
    "S12": {"follow": "follow"},
}


def clean(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def word_times(scene, text):
    words = [clean(w) for w in text.split()]
    return [(w, scene["cues"].get(f"i:{i}")) for i, w in enumerate(words) if scene["cues"].get(f"i:{i}") is not None]


def lis(pairs):
    """longest chain increasing in both coordinates (pairs sorted by t_hi)"""
    best = []
    for i, p in enumerate(pairs):
        cand = [p]
        for c in best:
            if c[-1][0] < p[0] and c[-1][1] < p[1] and len(c) + 1 > len(cand):
                cand = c + [p]
        best.append(cand)
    return max(best, key=len) if best else []


def main():
    en = json.loads((EN / "project.json").read_text())
    hi = json.loads((HI / "project.json").read_text())
    en_txt = {s["id"]: s["text"] for s in json.loads((EN / "script.json").read_text())["scenes"]}
    hi_txt = {s["id"]: s["text"] for s in json.loads((HI / "script.json").read_text())["scenes"]}
    k = en.get("canvas", {}).get("fps", 60) / en.get("baseFps", 30)
    out = {}
    for se, sh in zip(en["scenes"], hi["scenes"]):
        sid = se["id"]
        dur_en, dur_hi = (se["to"] - se["from"]) / k, (sh["to"] - sh["from"]) / k
        we, wh = word_times(se, en_txt[sid]), word_times(sh, hi_txt[sid])
        pairs = []
        for e_word, h_word in MAP.get(sid, {}).items():
            te = next((t for w, t in we if w == clean(e_word)), None)
            th = next((t for w, t in wh if w == clean(h_word)), None)
            if te is not None and th is not None:
                pairs.append((th, te))
        pairs = lis(sorted(pairs))
        chain = [(0.0, 0.0)] + [p for p in pairs if 0 < p[0] < dur_hi and 0 < p[1] < dur_en] + [(dur_hi, dur_en)]
        out[sid] = {"pairs": [[round(a, 2), round(b, 2)] for a, b in chain], "durEn": dur_en,
                    "beats": se.get("beats", []), "cues": se.get("cues", {})}
        print(f"{sid}: {dur_hi / 30:.2f}s hi vs {dur_en / 30:.2f}s en, {len(chain) - 2} word pairs")
    (HI / "warp.json").write_text(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
