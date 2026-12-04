"""Two music options for the PS5 / GTA 6 Short (Ved, 4 Dec 2026: "need to work on background music" - the first bed
read as generic corporate). Code-made with earshot instruments (musiclib), arc locked to THIS project's scene times:
  hook (S01) -> groove from S02 -> drop on "the real magic" (S09) -> groove back for the city (S10-S12) ->
  tension (S13-S15: heat, maxed out, no 60 fps) -> payoff lift (S16) -> half-time CTA + ring-out (S17).
  A = synthwave (100 BPM, E minor): octave synth bass, gated snare, 16th arpeggio, saw-lead motif on the payoff.
  B = dark cinematic tech (90 BPM, E minor): dark drone, ticking muted plucks, heartbeat kick, low piano motif.
usage (earshot python): compose_music.py <project dir> A|B   -> public/<id>/music_<A|B>.wav
"""
import json, math, os, sys
from pathlib import Path

proj = Path(sys.argv[1]); opt = sys.argv[2].upper()
pid = proj.name
pub = proj.parents[1] / "public" / pid
os.environ["REMAKE_NOTES_DIR"] = str(pub / "music_notes")
sys.path.insert(0, r"C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\scripts")
import musiclib as ml  # noqa: E402

pj = json.loads((proj / "project.json").read_text(encoding="utf-8"))
fps = pj["canvas"]["fps"]
dur = pj["durationInFrames"] / fps
T = {s["id"]: s["from"] / fps for s in pj["scenes"]}
how = T["S01"] + next((b["t"] for b in pj["scenes"][0]["beats"] if b["word"] in ("how", "toh")), 150) / pj.get("baseFps", 30)
bpm = 100.0 if opt == "A" else 90.0
beat, bar = 60 / bpm, 240 / bpm
g0 = T["S02"] - math.ceil(T["S02"] / bar) * bar          # bar grid with a downbeat exactly on the cut into S02
root = 4                                                 # E
prog = [(0, 3, 7), (8, 12, 15), (3, 7, 10), (10, 14, 17)]   # Em  C  G  D
S = ml.Song(dur)


def section(t):
    if t < T["S02"] - 0.01: return "hook"
    if T["S09"] - 0.01 <= t < T["S10"] - 0.01: return "magic"
    if T["S13"] - 0.01 <= t < T["S16"] - 0.01: return "tension"
    if T["S16"] - 0.01 <= t < T["S17"] - 0.01: return "payoff"
    if t >= T["S17"] - 0.01: return "cta"
    return "main"


nbar = int((dur - g0) / bar) + 2
for b in range(nbar):
    t = g0 + b * bar
    if t > dur - 0.3:
        break
    ch = prog[b % 4]
    r = 52 + root                      # E3-based voicings
    sec = section(max(t, 0))
    if opt == "A":
        # ---------------- synthwave
        S.pad([r - 12 + x for x in ch], max(0, t), min(dur, t + bar), {"hook": -25, "magic": -22, "tension": -27}.get(sec, -24), cutoff=1900)
        if sec != "tension":
            for k in range(8):           # octave synth bass, 8ths
                S.note("round_bass" if k % 2 == 0 else "pluck_bass", 28 + root + ch[0] + (12 if k % 2 else 0), t + k * beat / 2,
                       (-13 if sec in ("main", "payoff") else -16), length=beat * 0.45, send=0.0)
        else:
            S.note("round_bass", 28 + root + ch[0], t, -14, length=bar * 0.95, send=0.0)
        if sec in ("hook", "main", "magic", "payoff"):
            for k in range(16):          # 16th arpeggio
                if sec == "hook" and k % 2:
                    continue
                S.note("glass_pluck", r + 12 + ch[k % 3] + (12 if k % 8 >= 6 else 0), t + k * beat / 4,
                       -24 if sec != "magic" else -21, length=beat * 0.22, pan=(-0.35 if k % 2 else 0.35))
        if sec in ("main", "payoff"):
            for k in range(4):
                tb = t + k * beat
                if k in (0, 2):
                    S.hit("kick/soft", tb, -8, kick=True)
                if k in (1, 3):
                    S.hit("snare/electro", tb, -15, pan=0.0, send=0.35, length=0.18)
                for e in (0, 0.5):
                    S.hit("hat/closed", tb + e * beat, -24 + (2 if e == 0.5 else 0), pan=0.2)
        if sec == "tension":
            S.hit("kick/soft", t, -10, kick=True)
            S.hit("kick/soft", t + 2 * beat, -14, kick=True)
            for k in range(8):
                S.hit("hat/closed", t + k * beat / 2, -28, pan=0.2)
        if sec == "cta":
            S.hit("kick/soft", t, -10, kick=True)
            S.hit("snare/electro", t + 2 * beat, -16, send=0.4, length=0.2)
        if sec == "payoff":                # saw-lead motif on the payoff
            for j, (dm, dt) in enumerate(((7, 0), (10, 1), (12, 1.5), (14, 2.5))):
                S.note("saw_lead", r + 12 + ch[0] + dm - 7, t + dt * beat, -21, length=beat * 0.9, send=0.3)
        if sec == "hook" and t + bar > how - 0.01 and t < T["S02"]:   # build into the groove from "how"
            for k in range(16):
                tk = t + k * beat / 4
                if tk >= how:
                    S.hit("hat/closed", tk, -27 + 8 * (tk - how) / max(0.1, T["S02"] - how), pan=-0.15)
    else:
        # ---------------- dark cinematic tech
        S.pad([r - 12 + x for x in ch], max(0, t), min(dur, t + bar), {"magic": -24, "payoff": -22}.get(sec, -27), cutoff=900)
        for k in range(16):              # ticking muted-pluck pulse
            if sec in ("cta",) and k % 2:
                continue
            S.note("muted_pluck", r + 12 + (ch[0] if k % 4 else 0) + (7 if k % 8 == 6 else 0), t + k * beat / 4,
                   -26 if sec in ("hook", "tension") else -24, length=beat * 0.2, pan=(-0.25 if k % 2 else 0.25))
        S.note("round_bass", 28 + root + ch[0], t, -14 if sec != "magic" else -17, length=bar * 0.9, send=0.0)
        if sec in ("hook", "magic", "payoff"):
            S.note("felt_piano", r + ch[0], t, -16, length=bar * 0.9)
            S.note("felt_piano", r + 12 + ch[2], t + 2 * beat, -19, length=bar * 0.45)
        if sec in ("main", "payoff", "tension"):
            S.hit("kick/soft", t, -9, kick=True)
            S.hit("kick/soft", t + 0.75 * beat, -15, kick=True)   # heartbeat
            if sec != "tension":
                S.hit("kick/soft", t + 2 * beat, -10, kick=True)
                S.hit("rim/click", t + beat, -20, pan=0.1)
                S.hit("rim/click", t + 3 * beat, -20, pan=0.1)
        if sec == "main" and b % 4 == 0:
            S.hit("tom/mid", t, -17, send=0.3)
        if sec == "hook" and t + bar > how - 0.01 and t < T["S02"]:
            for k in range(16):
                tk = t + k * beat / 4
                if tk >= how:
                    S.hit("rim/click", tk, -26 + 9 * (tk - how) / max(0.1, T["S02"] - how))
# dark drone (B) / air pad (A) under the whole piece
if opt == "B":
    for t in [x * 4.5 for x in range(int(dur / 4.5) + 1)]:
        S.place("music", ml.src("drone/dark"), t, -24, 0, 5.0, 0.2, fade=0.6)
# impacts that mark the arc: a roll into the groove, hits on the drop and the payoff
S.place("drums", ml.src("drum/roll"), max(0, T["S02"] - 2.0), -20, 0, 2.0, 0.2)
S.hit("tom/mid", T["S09"], -14, send=0.4)
S.hit("tom/mid", T["S16"], -13, send=0.4)
# final chord rings out
end = dur - 1.7
for j, x in enumerate(prog[0]):
    S.note("felt_piano", 52 + root + 12 + x, end + j * 0.04, -13, length=1.6)
out = pub / f"music_{opt}.wav"
S.render(str(out), pump=0.4 if opt == "A" else 0.3)
print(f"music {opt}: {dur:.1f} s at {bpm:g} BPM, groove downbeat on S02 at {T['S02']:.2f} s, drop at S09 {T['S09']:.2f} s, payoff S16 {T['S16']:.2f} s")
