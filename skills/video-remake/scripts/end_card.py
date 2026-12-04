"""Explivolt channel end card (Ved, 3 Dec 2026: every video ends with it). Spec: references/end-card.md.

  end_card.py <project> add [--kind kit|site] [--line k3]   # append the END scene to script.json (before tts)
  end_card.py <project> clips [--video out/<id>.mp4]       # cut 3 clips of THIS film for the reel cards
  end_card.py <project> check                              # section-4 checklist + last-6 s vs reference sheets
  end_card.py log                                          # which line every video used
  end_card.py voice [--yes] [--only k3]                    # ONE-TIME: voice every bank line, save in the skill

The end lines are voiced ONCE (Ved, 3 Dec 2026: "only 1 time narrator generation ... reuse same so no cost") and kept
in assets/brand/endcard_voice/<id>.mp3 + <id>.json (Roman word timings). tts.py voices only the film and splices the
saved take after it at a real pause (0.45 s), so the end card costs nothing per video.

kind: Hinglish film (script "language" hi / hinglish) -> kit (Instagram, Bunty); otherwise site (YouTube, Mark).
`add` picks the least recently used line of the bank (never the line the previous video used) from
assets/brand/endcard_lines.json, logs it in ~/VideoBlueprint/remakes/endcard_lines_log.json, and writes an "END"
scene whose props.endcard makes the engine draw the card (kit/endcard.tsx); its word cues come from plan_timeline,
so the voice line is generated in the same tts call as the film. `clips` needs a render of the film (draft is fine).
"""
import argparse
import datetime
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from rmcommon import ENGINE

SKILL = Path(__file__).resolve().parent.parent
BANK = SKILL / "assets" / "brand" / "endcard_lines.json"
LOGO = SKILL / "assets" / "brand" / "explivolt-logo.png"
SHEETS = {"kit": SKILL / "assets" / "brand" / "instagram-sheet.jpg", "site": SKILL / "assets" / "brand" / "youtube-sheet.jpg"}
LOG = ENGINE.parent / "endcard_lines_log.json"
VOICE_DIR = SKILL / "assets" / "brand" / "endcard_voice"
VOICES = {   # references/voices.md: Bunty for Hinglish, Mark for English, speed 1.0
    "kit": {"name": "Bunty - Punchy, Crisp and Reel King", "voice_id": "FZkK3TvQ0pjyDmT8fzIW", "model": "eleven_v4",
            "stability": 0.45, "similarity": 0.8, "style": 0.3, "speed": 1.0, "tag": ""},
    "site": {"name": "Mark - Natural Conversations", "voice_id": "UgBBYS2sOqTuMpoF3BR0", "model": "eleven_v4",
             "stability": 0.4, "similarity": 0.8, "style": 0.3, "speed": 1.0, "tag": ""},
}
PAUSE = 0.45   # silence between the film's last word and the end line


def saved_take(line_id):
    """(mp3 path, words) of a pre-voiced end line, or None.
    Ved, 5 Dec 2026: the end card must sound like the film - same voice, SAME MODEL and settings. A take saved with
    another model (the first site bank was eleven_multilingual_v2 while films are eleven_v4) counts as not saved, so
    `end_card.py voice --only <id>` re-voices it once with the film's settings and every later film reuses it."""
    m, j = VOICE_DIR / f"{line_id}.mp3", VOICE_DIR / f"{line_id}.json"
    if not (m.exists() and j.exists()):
        return None
    d = load(j)
    kind = d.get("kind") or ("kit" if line_id.startswith("k") else "site")
    if d.get("model") != VOICES[kind]["model"]:
        return None
    return m, d["words"]


KEY = {"kit": ["kit", "dm", "comment", "workflow"], "site": ["website", "link"]}


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def save(p, d):
    Path(p).write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def kind_of(script):
    lang = str(script.get("language", "en")).lower()
    return "kit" if lang.startswith(("hi", "hinglish")) else "site"


def history():
    return load(LOG) if LOG.exists() else []


def pick(kind, want=None, project=None):
    bank = load(BANK)[kind]
    if want:
        line = next((x for x in bank if x["id"] == want), None)
        if not line:
            sys.exit(f"no line {want} in the {kind} bank")
        return line
    used = [h for h in history() if h["kind"] == kind and h.get("project") != project]
    last = used[-1]["line"] if used else None
    when = {x["id"]: -1 for x in bank}
    for i, h in enumerate(used):
        if h["line"] in when:
            when[h["line"]] = i
    cands = [x for x in bank if x["id"] != last] or bank
    return min(cands, key=lambda x: (when[x["id"]], bank.index(x)))


def end_scene(kind, line, sub_i=0):
    d = load(BANK)
    if kind == "kit":
        sc = {"id": "END", "section": "endcard", "bg": "dark", "text": line["voice"], "caption_text": line["caption"],
              "keywords": {"kit.": "select"},
              "hits": [{"word": "DM", "sfx": "swish"}, {"word": "kit.", "sfx": "pop"}, {"word": "kit.", "sfx": "success", "offset": 4}],
              "props": {"endcard": "kit", "sub": d["kit_sub"][sub_i % len(d["kit_sub"])], "handle": d["handle"], "line_id": line["id"]}}
        # keyword / hit words must be spelled as in the caption twin
        last = line["caption"].split()[-1]
        if last.lower().strip(".") != "kit":
            sc["keywords"] = {"kit": "select"}
            for h in sc["hits"]:
                if h["word"] == "kit.":
                    h["word"] = "kit"
    else:
        ws = line["voice"].split()
        site = next(w for w in ws if w.lower().startswith("website"))
        link = next(w for w in ws if w.lower().startswith("link"))
        sc = {"id": "END", "section": "endcard", "bg": "dark", "text": line["voice"], "keywords": {site: "select"},
              "hits": [{"word": site, "sfx": "pop"}, {"word": link, "sfx": "swish"}],
              "props": {"endcard": "site", "sub": d["site_sub"], "website": d["website"], "line_id": line["id"]}}
    sc["transition"] = "dissolve"
    sc["visual"] = "Explivolt end card (engine kit/endcard.tsx), see references/end-card.md"
    return sc


def log_use(project, kind, line_id):
    h = [x for x in history() if x.get("project") != project]
    h.append({"date": datetime.date.today().isoformat(), "project": project, "kind": kind, "line": line_id})
    save(LOG, h)


def add(a):
    P = Path(a.project).resolve()
    s = load(P / "script.json")
    kind = a.kind or kind_of(s)
    line = pick(kind, a.line, P.name)
    sub_i = len([h for h in history() if h["kind"] == kind and h.get("project") != P.name])
    s["scenes"] = [x for x in s["scenes"] if x.get("id") != "END"] + [end_scene(kind, line, sub_i)]
    save(P / "script.json", s)
    log_use(P.name, kind, line["id"])
    print(f"END scene ({kind}, line {line['id']}): {line.get('caption', line['voice'])}")
    print("next: tts.py (voices the whole script with the end line), plan_timeline.py, then end_card.py clips")


def clips(a):
    P = Path(a.project).resolve()
    s = load(P / "script.json")
    pj = load(P / "project.json")
    end = next((x for x in pj["scenes"] if (x.get("props") or {}).get("endcard")), None)
    if not end:
        sys.exit("no end-card scene in project.json - run `end_card.py add`, tts.py and plan_timeline.py first")
    vid = Path(a.video) if a.video else next((p for p in [P / "out" / f"{P.name}.mp4", P / "out" / f"{P.name}_draft.mp4"] if p.exists()), None)
    if not vid or not vid.exists():
        sys.exit("no render of the film yet - render a draft first (render.py video --draft) or pass --video")
    film = end["from"] / pj["canvas"]["fps"]            # clips only from the film, never from the card itself
    pub = ENGINE / "public"
    (pub / "brand").mkdir(parents=True, exist_ok=True)
    shutil.copy(LOGO, pub / "brand" / "explivolt-logo.png")
    out = []
    for i, frac in enumerate((0.06, 0.5, 0.86)):         # opening, middle, near the end
        d = pub / P.name / "endcard" / f"c{i}"
        if d.exists():
            shutil.rmtree(d)
        d.mkdir(parents=True)
        at = max(0.0, min(film - 2.6, film * frac))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{at:.2f}", "-t", "2.5", "-i", str(vid),
                        "-vf", "fps=20,scale=360:-2", "-q:v", "3", str(d / "f%03d.jpg")], check=True)
        n = len(list(d.glob("f*.jpg")))
        out.append({"base": f"{P.name}/endcard/c{i}", "count": n, "fps": 20})
        print(f"clip {i}: {at:.1f}s +2.5s -> {n} frames")
    for sc in s["scenes"]:
        if sc.get("id") == "END":
            sc.setdefault("props", {})["clips"] = out
    save(P / "script.json", s)
    end.setdefault("props", {})["clips"] = out
    save(P / "project.json", pj)
    print("clips written to script.json and project.json; render the final")


def check(a):
    P = Path(a.project).resolve()
    s = load(P / "script.json")
    pj = load(P / "project.json")
    fps = pj["canvas"]["fps"]
    base = pj.get("baseFps", fps)
    bank = load(BANK)
    rows = []

    def row(ok, what, got):
        rows.append(ok)
        print(f"{'PASS' if ok else 'FAIL'}  {what}: {got}")

    last = pj["scenes"][-1]
    p = last.get("props") or {}
    want = kind_of(s)
    row(p.get("endcard") == want, "film ends on the right card", f"{p.get('endcard')} (wanted {want}: {'Hinglish/Instagram KIT' if want == 'kit' else 'English/YouTube WEBSITE'})")
    sl = next((x for x in s["scenes"] if x["id"] == last["id"]), {})
    ids = {x["id"]: x for x in bank[want]}
    line = ids.get(p.get("line_id"))
    row(bool(line) and (line["voice"] == sl.get("text")), "line from the bank, spoken as written", p.get("line_id"))
    if want == "kit":
        row("dunga" in (sl.get("caption_text") or ""), "male form 'kar dunga'", "yes" if "dunga" in (sl.get("caption_text") or "") else "no")
    row(s.get("voice", {}).get("voice_id") == ("FZkK3TvQ0pjyDmT8fzIW" if want == "kit" else "UgBBYS2sOqTuMpoF3BR0") and float(s.get("voice", {}).get("speed", 1)) == 1.0,
        "voice Bunty (kit) / Mark (site), speed 1.0", f"{s.get('voice', {}).get('name')} {s.get('voice', {}).get('speed')}")
    h = [x for x in history() if x["kind"] == want]
    me = next((i for i, x in enumerate(h) if x.get("project") == P.name), None)
    prev = h[me - 1]["line"] if me else None
    row(prev != p.get("line_id"), "not the same line as the previous video", f"previous {prev}, this {p.get('line_id')}")
    dur = (last["to"] - last["from"]) / fps
    row(4.8 <= dur <= 7.0, "card length 5-6 s (never > 7 s)", f"{dur:.2f} s")
    cues = last.get("cues") or {}
    miss = [w for w in KEY[want] if f"w:{w}" not in cues]
    row(not miss, "key words land (cues found)", "all" if not miss else f"missing {miss}")
    cl = p.get("clips") or []
    okc = len(cl) == 3 and all(c["count"] > 10 and (ENGINE / "public" / c["base"] / "f001.jpg").exists() for c in cl)
    row(okc, "three reel cards play clips of THIS film", f"{len(cl)} clips")
    row((ENGINE / "public" / "brand" / "explivolt-logo.png").exists(), "real logo file in public/brand", "explivolt-logo.png")
    tail = (last["to"] - last["from"]) / fps - (max(cues.values()) / base if cues else 0)
    row(tail <= 2.5, "spoken in full, hold after the last word ~0.5 s", f"{tail:.2f} s after the last word starts")
    vid = P / "out" / f"{P.name}.mp4"
    if vid.exists():
        sheet = P / "out" / "endcard_compare.jpg"
        t0 = last["from"] / fps
        ts = [t0 + dur * k for k in (0.12, 0.4, 0.68, 0.95)]
        ins, flt = [], []
        for i, t in enumerate(ts):
            ins += ["-ss", f"{t:.2f}", "-i", str(vid)]
            flt.append(f"[{i}:v]trim=end_frame=1,scale=540:960[v{i}]")
        ref = SHEETS[want]
        ins += ["-i", str(ref)]
        flt.append("".join(f"[v{i}]" for i in range(4)) + "hstack=4[top]")
        flt.append("[4:v]scale=2160:-2[ref]")
        flt.append("[top][ref]vstack[o]")
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[o]", "-frames:v", "1", str(sheet)], check=True)
        print(f"look: {sheet} (top = this film's card, bottom = reference sheet). Compare before sending.")
    else:
        print("info  no final render yet: render, then run check again for the comparison sheet")
    print(f"[end-card] {sum(rows)}/{len(rows)} PASS" + ("" if all(rows) else " - fix the FAIL lines before delivery"))
    print("by eye: no 1.5 s still, text inside x 90-990 and above y 1340 (safe_check.py), lime #C8F51E, -14 LUFS (qa_explainer)")


def voice(argv):
    import base64
    import time
    import requests
    import tts
    ap = argparse.ArgumentParser(prog="end_card.py voice")
    ap.add_argument("--yes", action="store_true", help="Ved approved the one-time cost")
    ap.add_argument("--only", help="comma list of line ids")
    ap.add_argument("--redo", action="store_true", help="re-voice lines that are already saved")
    a = ap.parse_args(argv)
    bank = load(BANK)
    todo = [(k, x) for k in ("kit", "site") for x in bank[k]
            if (not a.only or x["id"] in a.only.split(",")) and (a.redo or not saved_take(x["id"]))]
    chars = sum(len(VOICES[k]["tag"] + x["voice"]) for k, x in todo)
    print(f"[end-card] {len(todo)} line(s) to voice, {chars} characters")
    if not todo or not a.yes:
        print("[end-card] estimate only - rerun with --yes after Ved approves" if todo else "[end-card] all lines saved")
        return
    h = {"xi-api-key": tts.key()}
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    for k, x in todo:
        v = VOICES[k]
        text = v["tag"] + x["voice"]
        body = {"text": text, "model_id": v["model"],
                "voice_settings": {"stability": v["stability"], "similarity_boost": v["similarity"], "style": v["style"],
                                   "use_speaker_boost": True, "speed": v["speed"]}}
        t0 = int(time.time()) - 120
        r = requests.post(f"{tts.API}/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128",
                          headers={**h, "Content-Type": "application/json"}, json=body, timeout=120)
        if not r.ok:
            sys.exit(f"{x['id']}: ElevenLabs HTTP {r.status_code} {r.text[:200]}")
        res = r.json()
        mp3 = VOICE_DIR / f"{x['id']}.mp3"
        mp3.write_bytes(base64.b64decode(res["audio_base64"]))          # saved locally first
        words = tts.words_from_alignment(res.get("alignment") or res.get("normalized_alignment"))
        cap = (x.get("caption") or x["voice"]).split()
        if len(cap) != len(words):
            sys.exit(f"{x['id']}: {len(words)} spoken words vs {len(cap)} caption words - check the take")
        words = [{**w, "w": c} for w, c in zip(words, cap)]
        save(VOICE_DIR / f"{x['id']}.json", {"id": x["id"], "kind": k, "voice": v["name"], "model": v["model"], "text": x["voice"],
                                               "caption": " ".join(cap), "words": words})
        print(f"[end-card] {x['id']} ({v['name'].split(' -')[0]}): {words[-1]['end']:.2f} s -> {mp3.name}")
        tts.purge_history(h, v["voice_id"], [text], since_unix=t0, header_id=r.headers.get("history-item-id"),
                          request_id=r.headers.get("request-id"))


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "voice":
        return voice(sys.argv[2:])
    if len(sys.argv) > 1 and sys.argv[1] == "log":
        for h in history():
            print(f"{h['date']}  {h['kind']:4}  {h['line']}  {h['project']}")
        return
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    sp = ap.add_subparsers(dest="cmd", required=True)
    x = sp.add_parser("add")
    x.add_argument("--kind", choices=["kit", "site"])
    x.add_argument("--line")
    x = sp.add_parser("clips")
    x.add_argument("--video")
    sp.add_parser("check")
    a = ap.parse_args()
    {"add": add, "clips": clips, "check": check}[a.cmd](a)


if __name__ == "__main__":
    main()
