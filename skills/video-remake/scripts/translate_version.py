"""Make another-language version (e.g. professional Hinglish) of a FINISHED video project, re-using its scenes.

Added 29 Nov 2026 (Face ID reel). Ved: "after complete english you give me hindi script but professional hinglish less
hindi word and more pro tech english word". Hinglish = Hindi sentence glue with professional English tech nouns and
numbers; keep the source's scene split so every visual is re-used. Show the script + ElevenLabs cost first (as always).

usage (core python):
  translate_version.py create <src project> <new id> --lines <file> [--captions <file>] [--model eleven_v4]
                      [--voice-id ID --voice-name NAME] [--lang hinglish]
      --lines: Hindi words in Devanagari, tech words + brand names in English letters, numbers as English words,
      optional eleven_v4 tags ("[energetic]"). --captions: the same lines in Roman letters, word for word (tags left out),
      so the on-screen captions stay readable Hinglish. See references/hinglish-version.md.
      <file>: one line per scene, in scene order (a line may hold several sentences). Writes
      <engine>/projects/<new id>/ with script.json ("source", "language", the voice) and a scenes.tsx that plays the
      SOURCE scenes through kit/warp.tsx. Default voice: "Bunty - Reel King" FZkK3TvQ0pjyDmT8fzIW (3 Dec 2026: Hinglish = Bunty, English = Mark).
  (then: tts.py <new> --estimate -> Ved's OK -> --yes; listen for stumbles; plan_timeline.py <new>)
  translate_version.py warp <new project> [--map warp_map.json]
      warp.json: per scene, pairs (new-voice word time, source word time) from words the two scripts SHARE (tech terms
      kept in English match by themselves) plus an optional hand map {"S03": {"throwing": "throw"}} (source word ->
      new word) for words that differ. Pairs running backwards are dropped (longest increasing chain), so the visuals
      keep their order and only change speed. Prints the pairs per scene - check scenes with 0-1 pairs.
  translate_version.py tempo <new project> 1.10      # speed the voice up, pitch kept, word times scaled (aim 0.9-1.1x the source length)
  translate_version.py hits <new project>
      copies the source's sound hits through the inverse warp as design-frame hits (sound stays on the picture).
  (then: sound_design.py <new> cues -> optional project sound_theme pass -> render.py video -> mix -> checks)

The source project must stay in the engine (the new scenes.tsx imports it). Re-run `warp` and `hits` after any
re-voice or plan_timeline change of either project.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rmcommon import ENGINE  # noqa: E402

VIRAJ = ("FZkK3TvQ0pjyDmT8fzIW", "Bunty - Punchy, Crisp and Reel King")  # Hinglish voice (3 Dec 2026); name kept for callers


def clean(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def words(scene, text):
    out = []
    for i, w in enumerate(text.split()):
        t = scene["cues"].get(f"i:{i}")
        if t is not None:
            out.append((clean(w), t))
    return out


def lis(pairs):
    best = []
    for p in pairs:
        cand = [p]
        for c in best:
            if c[-1][0] < p[0] and c[-1][1] < p[1] and len(c) + 1 > len(cand):
                cand = c + [p]
        best.append(cand)
    return max(best, key=len) if best else []


def proj(p):
    P = Path(p).resolve()
    s = json.loads((P / "script.json").read_text(encoding="utf-8"))
    return P, s


def create(a):
    src = (ENGINE / "projects" / a.src) if not Path(a.src).exists() else Path(a.src).resolve()
    ss = json.loads((src / "script.json").read_text(encoding="utf-8"))
    lines = [x.strip() for x in Path(a.lines).read_text(encoding="utf-8").splitlines() if x.strip()]
    # the Explivolt end card (3 Dec 2026): the source's END scene is not translated; the new version gets its own card
    # (Hinglish -> KIT line from the bank, end_card.py), so the lines file covers the film scenes only
    has_end = bool(ss["scenes"]) and ss["scenes"][-1].get("id") == "END"
    if has_end:
        ss["scenes"] = ss["scenes"][:-1]
    if len(lines) != len(ss["scenes"]):
        sys.exit(f"{len(lines)} lines for {len(ss['scenes'])} scenes - one line per scene (the END card is added for you)")
    caps = [x.strip() for x in Path(a.captions).read_text(encoding="utf-8").splitlines() if x.strip()] if a.captions else []
    if caps:
        for i, (t, c) in enumerate(zip(lines, caps), 1):   # Roman twin: same words as the spoken line (tags excluded)
            if len(re.sub(r"\[[^\]]*\]\s*", "", t).split()) != len(c.split()):
                sys.exit(f"line {i}: the captions line has a different word count than the voice line")
    dst = ENGINE / "projects" / a.new_id
    if dst.exists():
        sys.exit(f"{dst} exists")
    (dst / "out").mkdir(parents=True)
    d = json.loads(json.dumps(ss))
    d.update({"id": a.new_id, "source": src.name, "language": a.lang,
              "voice": {**ss["voice"], "name": a.voice_name, "voice_id": a.voice_id, "model": a.model,
                        "stability": 0.45, "style": 0.3, "speed": 1.0}})
    for i, (sc, t) in enumerate(zip(d["scenes"], lines)):
        sc["text"] = t
        if caps:
            sc["caption_text"] = caps[i]           # tts.py maps it onto the voice words -> Roman on-screen captions
        ws = {clean(w) for w in sc.get("caption_text", t).split()}
        sc["keywords"] = {k: v for k, v in sc.get("keywords", {}).items() if clean(k) in ws}
        sc["hits"] = []                       # filled by `hits` after the voice exists
    (dst / "script.json").write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding="utf-8")
    if has_end or a.endcard:
        subprocess.run([sys.executable, str(Path(__file__).with_name("end_card.py")), str(dst), "add"], check=True)
    for f in ("shots.json", "recipe.json"):
        if (src / f).exists():
            shutil.copy(src / f, dst / f)
    (dst / "scenes.tsx").write_text(
        f"// {a.new_id}: the {src.name} scenes on a warped clock (kit/warp.tsx, warp.json from translate_version.py warp)\n"
        f"import {{SCENES as SRC}} from '../{src.name}/scenes';\nimport WARP from './warp.json';\n"
        "import {warpScenes} from '../../src/kit/warp';\n\nexport const SCENES = warpScenes(SRC, WARP);\n", encoding="utf-8")
    (dst / "warp.json").write_text("{}", encoding="utf-8")
    sfx_src, sfx_dst = ENGINE / "public" / src.name / "sfx", ENGINE / "public" / a.new_id / "sfx"
    if sfx_src.exists() and not sfx_dst.exists():
        shutil.copytree(sfx_src, sfx_dst)     # same sound palette (and any themed roles) as the source
    print(f"created {dst} ({len(lines)} scenes, voice {a.voice_name}); next: tts.py {dst} --estimate")


def warp(a):
    P, s = proj(a.project)
    src = ENGINE / "projects" / s["source"]
    sp = json.loads((src / "project.json").read_text(encoding="utf-8"))
    hp = json.loads((P / "project.json").read_text(encoding="utf-8"))
    st = {x["id"]: x["text"] for x in json.loads((src / "script.json").read_text(encoding="utf-8"))["scenes"]}
    # caption_text: the Roman twin of a script written in Devanagari (3 Dec 2026), same words as vo_words.json
    ht = {x["id"]: x.get("caption_text") or x["text"] for x in s["scenes"]}
    hand = json.loads(Path(a.map).read_text(encoding="utf-8")) if a.map else {}
    k = sp.get("canvas", {}).get("fps", 60) / sp.get("baseFps", 30)
    out = {}
    for se, sh in zip(sp["scenes"], hp["scenes"]):
        sid = se["id"]
        if sid == "END" or (sh.get("props") or {}).get("endcard"):
            continue   # the end card is drawn on its own word cues (kit/endcard.tsx), never warped
        de, dh = (se["to"] - se["from"]) / k, (sh["to"] - sh["from"]) / k
        we, wh = words(se, st[sid]), words(sh, ht[sid])
        pairs, used_h = [], set()
        m = {clean(x): clean(y) for x, y in hand.get(sid, {}).items()}
        for ew, te in we:
            target = m.get(ew, ew)
            th = next((t for w, t in wh if w == target and t not in used_h), None)
            if th is not None:
                pairs.append((th, te))
                used_h.add(th)
        chain = lis(sorted(pairs))
        chain = [(0.0, 0.0)] + [p for p in chain if 0 < p[0] < dh and 0 < p[1] < de] + [(dh, de)]
        out[sid] = {"pairs": [[round(x, 2), round(y, 2)] for x, y in chain], "durEn": de,
                    "beats": se.get("beats", []), "cues": se.get("cues", {})}
        print(f"{sid}: {dh / 30:5.2f}s new vs {de / 30:5.2f}s source, {len(chain) - 2} word pairs")
    (P / "warp.json").write_text(json.dumps(out, indent=1), encoding="utf-8")


def hits(a):
    P, s = proj(a.project)
    src = ENGINE / "projects" / s["source"]
    W = json.loads((P / "warp.json").read_text(encoding="utf-8"))
    ss = json.loads((src / "script.json").read_text(encoding="utf-8"))
    sp = {x["id"]: x for x in json.loads((src / "project.json").read_text(encoding="utf-8"))["scenes"]}

    def inv(p, te):
        for i in range(1, len(p)):
            if te <= p[i][1]:
                x, y = p[i - 1], p[i]
                return x[0] + (te - x[1]) / max(1e-3, y[1] - x[1]) * (y[0] - x[0])
        return p[-1][0] + (te - p[-1][1])

    n = 0
    for se, sh in zip(ss["scenes"], s["scenes"]):
        if se["id"] not in W:      # the end card is never warped: it keeps its own word hits (5 Dec 2026)
            n += len(sh.get("hits", []))
            continue
        # voice tags ("[mischievously]") are not words: the source cues "i:<n>" count spoken words only (5 Dec 2026)
        ws = [clean(w) for w in re.sub(r"\[[^\]]*\]", " ", se["text"]).split()]
        out = []
        for h in se.get("hits", []):
            if "frame" in h:
                te = h["frame"]
            else:
                i = ws.index(clean(h["word"]))
                te = sp[se["id"]]["cues"][f"i:{i}"] + h.get("offset", 0)
            hh = {k: v for k, v in h.items() if k not in ("word", "offset")}
            hh["frame"] = round(inv(W[se["id"]]["pairs"], te), 1)
            out.append(hh)
        sh["hits"] = out
        n += len(out)
    (P / "script.json").write_text(json.dumps(s, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"{n} hits mapped through the warp")


def tempo(a):
    """Speed the new voice up (or down) keeping its pitch, and scale every word time to match (3 Dec 2026: the
    eleven_v4 Hinglish take ran 1.23x the English length; the guide wants 0.9-1.1x, so 1.10 brought it to 1.12x and
    202 wpm). The untouched take stays as vo_raw_<len>s.mp3 / vo_words*_raw.json."""
    import subprocess
    P, s = proj(a.project)
    pub = ENGINE / "public" / P.name
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                str(pub / "vo.mp3")], capture_output=True, text=True).stdout)
    raw = pub / f"vo_raw_{dur:.0f}s.mp3"
    shutil.copy(pub / "vo.mp3", raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={a.factor}", "-ar", "44100",
                    "-b:a", "192k", str(pub / "vo.mp3")], check=True)
    for f in ("vo_words.json", "vo_words_script.json"):
        if (P / f).exists():
            d = json.loads((P / f).read_text(encoding="utf-8"))
            (P / f.replace(".json", "_raw.json")).write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
            for w in d["words"]:
                w["start"], w["end"] = round(w["start"] / a.factor, 3), round(w["end"] / a.factor, 3)
            (P / f).write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"voice {dur:.1f}s -> {dur / a.factor:.1f}s (x{a.factor}); now re-run plan_timeline + warp + hits")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("create")
    c.add_argument("src")
    c.add_argument("new_id")
    c.add_argument("--lines", required=True)
    c.add_argument("--voice-id", default=VIRAJ[0])
    c.add_argument("--voice-name", default=VIRAJ[1])
    c.add_argument("--lang", default="hinglish")
    c.add_argument("--captions", help="Roman twin of --lines (one line per scene, same words) for on-screen captions")
    c.add_argument("--model", default="eleven_v4", help="ElevenLabs model (Ved's Hinglish guide: eleven_v4 + tags)")
    c.add_argument("--endcard", action="store_true", help="add the Explivolt end card even if the source has none")
    w = sub.add_parser("warp")
    w.add_argument("project")
    w.add_argument("--map")
    t = sub.add_parser("tempo")
    t.add_argument("project")
    t.add_argument("factor", type=float, help="1.10 = 10%% faster")
    h = sub.add_parser("hits")
    h.add_argument("project")
    a = ap.parse_args()
    {"create": create, "warp": warp, "hits": hits, "tempo": tempo}[a.cmd](a)


if __name__ == "__main__":
    main()
