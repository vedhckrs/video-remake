"""Per-project score whose arc is locked to the film's scenes and words (Ved, 4-5 Dec 2026: the default bed read as
"corporate"; give TWO options and let him pick). Generalised from nvidia-number-one (B chosen, 5 Dec 2026).

usage (earshot python - rmcommon.EARSHOT_PY):
  compose_music.py <project> A|B      # -> public/<id>/music_<A|B>.wav (full length); copy the chosen one to music.wav
  compose_music.py <project> thin     # sfx_cues.json: drop 'sub' cues the score already hits (<= 0.35 s from a music
                                      #   impact), keep at most 3 subs in all - re-run after every `sound_design cues`
  A  dark synth pulse  - 112 BPM, 8th-note pluck bass, glass arps, four-on-the-floor from the drop
  B  cinematic tech    - 96 BPM, felt-piano ostinato, wide pad, half-time kick/clap, sub hits (Ved's pick for Nvidia)

script.json "music" (every key optional; missing arc points fall at a share of the film before the end card):
  {"key": "E minor",                                   # minor -> i-VI-III-VII, major -> I-V-vi-IV
   "arc": {"story": "S04", "explain": "S07", "drop": "S08:CUDA", "ai": "S10", "peak": "S12", "break": "S14",
           "rise": "S15"},                             # "<scene>" = its start, "<scene>:<word>" = that word's onset
   "impacts": ["S09B", "S12", "S13:one"]}              # sub + kick on each (the drop always gets one)
Sections: hook (sparse, hats build into the story downbeat) -> story groove -> explain -> DROP -> drive -> ai ->
peak -> break (breakdown) -> rise (hats build) -> half-time CTA under the end card, ring-out chord on the last words.
The bar grid puts a downbeat exactly on the story start. The Hinglish twin uses its own project (own scene times).
"""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rmcommon import ENGINE, project_paths  # noqa: E402

NOTES = {"C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4, "F": 5, "F#": 6, "GB": 6, "G": 7, "G#": 8,
         "AB": 8, "A": 9, "A#": 10, "BB": 10, "B": 11}
MINOR = [(0, 3, 7), (8, 12, 15), (3, 7, 10), (10, 14, 17)]     # i - VI - III - VII
MAJOR = [(0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)]      # I - V - vi - IV
SHARE = {"story": 0.11, "explain": 0.30, "drop": 0.40, "ai": 0.55, "peak": 0.70, "break": 0.86, "rise": 0.91}
ORDER = ["story", "explain", "drop", "ai", "peak", "break", "rise"]


def load(P):
    pj = json.loads((P.proj / "project.json").read_text(encoding="utf-8"))
    script = json.loads((P.proj / "script.json").read_text(encoding="utf-8"))
    words = json.loads((P.proj / "vo_words.json").read_text(encoding="utf-8"))["words"]
    return pj, script, words


def times(pj, script, words):
    fps = pj["canvas"]["fps"]
    dur = pj["durationInFrames"] / fps
    sc = {s["id"]: (s["from"] / fps, s["to"] / fps) for s in pj["scenes"]}
    cta = sc["END"][0] if "END" in sc else dur - 4.0

    def at(ref):
        sid, _, word = str(ref).partition(":")
        if sid not in sc:
            sys.exit(f"[music] unknown scene '{sid}' in script.json music")
        if not word:
            return sc[sid][0]
        w = next((x["start"] for x in words if sc[sid][0] <= x["start"] < sc[sid][1]
                  and x["w"].strip(".,!?\"'").lower().startswith(word.lower())), None)
        if w is None:
            print(f"[music] word '{word}' not found in {sid} - using the scene start")
        return w if w is not None else sc[sid][0]

    m = script.get("music") or {}
    arc = m.get("arc") or {}
    T = {k: (at(arc[k]) if k in arc else SHARE[k] * cta) for k in ORDER}
    for a, b in zip(ORDER, ORDER[1:]):          # keep the arc in order
        T[b] = max(T[b], T[a] + 0.5)
    imp = [T["drop"]] + [at(x) for x in m.get("impacts") or []]
    key = (m.get("key") or "E minor").split()
    root = NOTES.get(key[0].upper(), 4)
    prog = MAJOR if len(key) > 1 and key[1].lower().startswith("maj") else MINOR
    return dur, cta, T, sorted(set(imp)), root, prog


def compose(P, V):
    os.environ["REMAKE_NOTES_DIR"] = str(P.pub / "music_notes")
    import musiclib as ml  # noqa: E402  (earshot python)
    pj, script, words = load(P)
    dur, CTA, T, IMP, root, prog = times(pj, script, words)
    bpm = 112 if V == "A" else 96
    beat, bar = 60 / bpm, 240 / bpm
    g0 = T["story"] - bar * int(T["story"] / bar + 1)    # bar grid with a downbeat on the story start

    def sect(t):
        for name, nxt in (("hook", "story"), ("story", "explain"), ("explain", "drop"), ("drive", "ai"),
                          ("ai", "peak"), ("peak", "break"), ("break", "rise")):
            if t < T[nxt] - 0.01:
                return name
        return "rise" if t < CTA - 0.01 else "cta"

    S = ml.Song(dur)
    b = 0
    while True:
        t = g0 + b * bar
        b += 1
        if t > dur - 0.4:
            break
        if t + bar < 0:
            continue
        s = sect(max(t, 0))
        ch = prog[(b - 1) % 4]
        rm = 60 + root
        lvl = {"hook": -27, "story": -25, "explain": -24, "drive": -23, "ai": -24, "peak": -22, "break": -24,
               "rise": -23, "cta": -25}[s]
        S.pad([rm - 12 + x for x in ch], max(0, t), min(dur, t + bar), lvl, cutoff=900 if s in ("hook", "break") else 1500)
        if V == "A":
            step = {"hook": 2, "story": 1, "explain": 1, "drive": 1, "ai": 1, "peak": 0.5, "break": 2, "rise": 0.5, "cta": 2}[s]
            k = 0
            while k * step < 8:
                S.note("glass_pluck", rm + 12 + ch[k % 3] + (12 if s == "peak" and k % 4 == 3 else 0), t + k * step * beat / 2,
                       -25 if s == "hook" else -24, length=beat * 0.4, pan=(-0.3 if k % 2 else 0.3), send=0.25)
                k += 1
            if s in ("story", "explain", "drive", "ai", "peak", "rise"):
                for k in range(8):
                    S.note("pluck_bass", 36 + root + ch[0] + (12 if k == 7 else 0), t + k * beat / 2,
                           -13 if k % 2 == 0 else -16, length=beat * 0.42, send=0.0)
            for k in range(4):
                tb = t + k * beat
                if s in ("drive", "peak"):
                    S.hit("kick/soft", tb, -9, kick=True)
                    if k in (1, 3):
                        S.hit("clap/electro", tb, -16, pan=0.05, send=0.12)
                elif s in ("explain", "ai", "rise") and k in (0, 2):
                    S.hit("kick/soft", tb, -11, kick=True)
                elif s == "cta" and k == 0:
                    S.hit("kick/soft", tb, -11, kick=True)
                if s not in ("hook", "break", "cta"):
                    for e in (0, 0.5):
                        S.hit("hat/closed", tb + e * beat, -24 + (2 if e else 0), pan=0.22)
        else:
            pat = [0, 2, 1, 2, 0, 2, 1, 2]
            dens = {"hook": 4, "story": 8, "explain": 8, "drive": 8, "ai": 8, "peak": 8, "break": 4, "rise": 8, "cta": 4}[s]
            for k in range(dens):
                S.note("felt_piano", rm + ch[pat[k % 8]] + (12 if k % 4 == 3 and s == "peak" else 0), t + k * (bar / dens),
                       -16 if k % 4 == 0 else -19, length=bar / dens * 1.6, pan=(-0.15 if k % 2 else 0.15), send=0.3)
            if s in ("story", "explain", "ai"):
                S.note("muted_pluck", rm + 12 + ch[2], t + beat * 1.5, -24, length=beat * 0.5, pan=0.3)
                S.note("muted_pluck", rm + 12 + ch[1], t + beat * 3.5, -24, length=beat * 0.5, pan=-0.3)
            if s in ("drive", "peak", "rise"):
                S.note("pluck_bass", 36 + root + ch[0], t, -11, length=beat * 1.6, send=0.0)
                S.note("pluck_bass", 36 + root + ch[0], t + beat * 2.5, -13, length=beat * 1.0, send=0.0)
                S.sub(28 + root + ch[0], t, t + bar * 0.9, -20)
            if s in ("explain", "drive", "ai", "peak", "rise", "cta"):
                S.hit("kick/soft", t, -9, kick=True)
                if s in ("drive", "peak"):
                    S.hit("kick/soft", t + beat * 1.5, -12, kick=True)
                if s != "cta":
                    S.hit("clap/electro", t + beat * 2, -15, pan=0.05, send=0.2)
                if s in ("drive", "peak", "rise"):
                    for k in range(8):
                        S.hit("hat/closed", t + k * beat / 2, -25 + (2 if k % 2 else 0), pan=0.22)
            if s == "break":
                S.sub(28 + root + ch[0], t, t + bar, -17)
        if s == "hook" and t + bar >= T["story"] - 0.01:     # hats build into the story downbeat
            for k in range(8):
                S.hit("hat/closed", t + k * beat / 2, -27 + k, pan=0.2)
        if s == "rise" and t + bar >= CTA - 0.01:            # hats build into the CTA
            for k in range(8):
                S.hit("hat/closed", t + k * beat / 2, -26 + k * 0.8, pan=-0.2)

    for tt in IMP:                                           # sub + kick on the drop and every impact word
        S.sub(28 + root, tt, tt + 0.9, -14)
        S.hit("kick/soft", tt, -7, kick=True)
    end = dur - 1.8                                          # ring-out chord under the last words
    for j, x in enumerate(prog[0]):
        S.note("felt_piano", 60 + root + x, end + j * 0.03, -12, length=1.7)
    out = P.pub / f"music_{V}.wav"
    S.render(str(out))
    (P.pub / "music_impacts.json").write_text(json.dumps({"impacts": IMP, "arc": T, "cta": CTA}, indent=1))
    print(f"[music] {V}: {dur:.1f} s at {bpm} BPM, story downbeat {T['story']:.2f} s, drop {T['drop']:.2f} s, "
          f"impacts {IMP} -> {out}")


def thin(P, keep=3, near=0.35):
    pj, script, words = load(P)
    IMP = times(pj, script, words)[3]
    f = P.proj / "sfx_cues.json"
    c = json.loads(f.read_text(encoding="utf-8"))
    subs = [x for x in c["cues"] if x["role"] == "sub"]
    drop = [x for x in subs if any(abs(x["t"] - i) <= near for i in IMP)]
    rest = sorted((x for x in subs if x not in drop), key=lambda x: x["db"], reverse=True)[:keep]
    c["cues"] = [x for x in c["cues"] if x["role"] != "sub" or x in rest]
    c.setdefault("notes", [])
    if isinstance(c["notes"], list):
        c["notes"].append(f"compose_music thin: subs {len(subs)} -> {len(rest)} (the score hits {IMP})")
    f.write_text(json.dumps(c, indent=1), encoding="utf-8")
    print(f"[music] thin: {len(subs)} sub cues -> {len(rest)} at {[round(x['t'], 2) for x in rest]}")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[2] not in ("A", "B", "thin"):
        sys.exit(__doc__)
    P = project_paths(sys.argv[1])
    thin(P) if sys.argv[2] == "thin" else compose(P, sys.argv[2])
