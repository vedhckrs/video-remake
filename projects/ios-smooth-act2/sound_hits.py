"""Spotting table for ios-smooth-act2 -> script.json scene `hits` + the `sound` / `music` blocks + scene `section`s
(sound design 1 Dec 2026, Act 1's approved method and palette).

Rows are written in each scene's DESIGN frames @30 - exactly the frames the scene code (worlds/*.tsx) uses for its
beats (lift, light, open, land ...), so a sound sits on the frame its action happens. Output time = scene.from/60 + f/30.
Edit the table and re-run:

    <core python> sound_hits.py                                  # rewrites hits / sound / music / sections in script.json
    <earshot python> <skill>/scripts/sound_design.py <project> cues
    <earshot python> <skill>/scripts/sound_design.py <project> spot

Row: (scene, design_frame, role, {db, pan, rate, take, at, run}, "what is on screen")
pan: -1 left .. +1 right = where it happens in the frame. db is relative to the role's level in sfx_palette.json.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 60

# score blocks (sound_design.music_tech_film reads the section): the same score language as Act 1
SECTIONS = {"S01": "turn",       # break: dark, the motif an octave down at half speed, one open note (continues Act 1's open end)
            "S02": "promise",    # lift: the teardown
            "S03": "mechanism", "S04": "mechanism", "S05": "mechanism",   # one groove block, phases A / B / C
            "S06": "history",    # build: forward motion, a layer every two bars (the radios)
            "S07": "history",    # lift2: full band (Act 1 used it for the same N1 / Wi-Fi / Bluetooth / Thread beat)
            "S08": "basics", "S09": "mechanism",   # one groove block again: quiet helpers (A), Face ID (B)
            "S10": "handoff"}    # resolve: pulse + whole motif, open 9th - Act 3 follows

SOUND = {   # identical to Act 1's approved sound block
    "palette": "sfx_palette.json", "auto_transitions": False, "hit_sub": False, "jitter_db": 0.8, "jitter_rate": 0.04,
    "mix": {"music_db": -15.5, "duck_voice_db": 6.5, "duck_fx_db": 2.0, "duck_window_s": 0.3, "duck_smooth_s": 0.35,
            "music_width": 1.7, "music_eq": "equalizer=f=2600:t=q:w=1.0:g=-3,highshelf=f=9000:g=1.5", "fx_room": 0.22,
            "fx_eq": "highshelf=f=7000:g=-2", "master_af": "highpass=f=28,equalizer=f=2200:t=q:w=1.2:g=-1.5",
            "lufs": -14.0, "tp_db": -1.0, "stems": True}}
MUSIC = {"style": "tech_film", "key": "E", "bpm": 93,
         "note": "Act 1's score language (E Dorian, ~93 BPM, felt piano / muted guitar / marimba / upright bass); blocks from the scene sections"}

T = [
    # ---------------- S01 inside 0-9.7: dark interior, the parts wake one by one | cut: top-down, labels
    ("S01", 112, "hum_on", dict(pan=0.0, db=-3, take=1), "the interior powers up: key light and rim light come up on the parts"),
    ("S01", 116, "switch", dict(pan=-0.25, db=-3), "battery catches light (wakes)"),
    ("S01", 124, "switch", dict(pan=0.05, db=-4, rate=1.05), "logic board wakes"),
    ("S01", 138, "switch", dict(pan=0.3, db=-5, rate=1.1), "camera rings wake"),
    ("S01", 150, "switch", dict(pan=-0.45, db=-6, rate=1.0), "Taptic Engine wakes"),
    ("S01", 161, "switch", dict(pan=-0.55, db=-7, rate=1.12), "speaker wakes"),
    ("S01", 171, "switch", dict(pan=0.45, db=-7, rate=1.2), "Face ID module wakes"),
    # ---------------- S02 layer by layer 9.7-23.8
    ("S02", 30, "slide", dict(pan=-0.2, rate=0.8, db=-1, at="onset"), "the phone separates into the exploded stack (one eased move)"),
    ("S02", 95, "glass_lift", dict(pan=-0.25), "back glass lifts off the stack"),
    ("S02", 198, "slide", dict(pan=-0.2, rate=0.72, db=-1, take=2), "battery slides out, the biggest part"),
    ("S02", 261, "slide", dict(pan=-0.15, rate=0.95, db=-3, take=3), "logic board slides out"),
    ("S02", 373, "set", dict(pan=-0.2, rate=0.9), "the stack closes and the phone stands up"),
    ("S02", 393, "glass_swipe", dict(pan=-0.3, db=-1), "thumb flicks the live feed on the display (Act 1's scroll)"),
    # ---------------- S03 modules 23.8-38.6
    ("S03", 152, "taptic", dict(pan=-0.1, take=1), "Taptic Engine jolts: 'taps'"),
    ("S03", 169, "taptic", dict(pan=-0.1, take=2, db=-1), "jolt: 'clicks'"),
    ("S03", 182, "taptic", dict(pan=-0.1, take=3, db=-4), "a smaller jolt: 'feel'"),
    ("S03", 222, "pulse", dict(pan=-0.6, db=-5, rate=1.25), "bottom speaker (L) cone pulses"),
    ("S03", 232, "pulse", dict(pan=0.6, db=-5, rate=1.3), "earpiece speaker (R) pulses"),
    ("S03", 266, "lock", dict(pan=-0.15, db=-6, rate=1.3, take=1), "main lens steps forward"),
    ("S03", 278, "lock", dict(pan=0.05, db=-7, rate=1.38, take=2), "ultra wide lens steps forward"),
    ("S03", 290, "lock", dict(pan=0.25, db=-8, rate=1.46, take=3), "telephoto lens steps forward"),
    # ---------------- S04 the board 38.6-54.3
    ("S04", 54, "glass_lift", dict(pan=0.0, db=-2, rate=0.85, take=2), "the logic board lifts out of the phone"),
    ("S04", 86, "hinge", dict(pan=0.1, take=1), "the board hinges open like a sandwich"),
    ("S04", 188, "node_ticks", dict(pan=0.1, db=-1, rate=1.08), "the contact ring round the edge lights in a running sequence"),
    ("S04", 262, "set", dict(pan=0.0, rate=1.05, db=-1, take=2), "the two halves close: stacked"),
    ("S04", 452, "plate_seat", dict(pan=0.1, take=1), "the vapor chamber lowers onto the A20 Pro: contact"),
    # ---------------- S05 A20 Pro 54.3-74.9
    ("S05", 72, "switch", dict(pan=0.15, db=-3, run=dict(n=6, dur=0.42, ease="lin", db_end=-3, rate_end=0.1)), "6-core CPU: the tiles light 2 + 4"),
    ("S05", 108, "switch", dict(pan=-0.25, db=-4, rate=1.15, run=dict(n=7, dur=0.40, ease="lin", db_end=-3, rate_end=0.1)), "7-core GPU: seven tiles light one by one"),
    ("S05", 168, "node_ticks", dict(pan=0.35, take=2), "two 16-core Neural Engines fill in a quick wave"),
    ("S05", 229, "ratchet", dict(pan=0.4, run=dict(n=10, dur=0.70, ease="out", db_end=-3, rate_end=-0.06)), "16 -> 32 drum counter rolls"),
    ("S05", 251, "lock", dict(pan=0.4, db=-2), "32 locks"),
    ("S05", 305, "slide", dict(pan=0.1, rate=0.95, db=-2, take=4), "the memory slides off the die to sit beside it"),
    ("S05", 450, "plate_seat", dict(pan=0.0, db=1, take=2), "the chip presses straight onto the vapor chamber: contact (hero)"),
    ("S05", 502, "air_short", dict(pan=0.1, at="peak", db=-4, rate=0.8, take=1), "the chamber outline grows to 3x its old area"),
    # ---------------- S06 C2 modem 74.9-88.6
    ("S06", 90, "switch", dict(pan=0.6, db=-4), "the packet reaches the cell tower; its light comes on"),
    ("S06", 236, "lock", dict(pan=0.4, db=-4, rate=1.1), "-15 % readout settles"),
    ("S06", 350, "slide", dict(pan=0.3, rate=1.1, db=-3, take=2), "the C2 slides out of the US Pro Max board"),
    ("S06", 373, "set", dict(pan=0.0, rate=1.15, db=-2, take=3), "the Qualcomm package drops into its place"),
    # ---------------- S07 N1 88.6-98.9
    ("S07", 20, "switch", dict(pan=-0.3, db=-4, rate=0.95), "N1 lights"),
    ("S07", 147, "lock", dict(pan=0.5, db=-6, rate=1.3, take=1), "Wi-Fi 7: the packet reaches the router"),
    ("S07", 206, "lock", dict(pan=0.5, db=-7, rate=1.38, take=2), "Bluetooth 6: reaches the earbuds"),
    ("S07", 289, "lock", dict(pan=0.5, db=-8, rate=1.46, take=3), "Thread: reaches the smart-home hub"),
    # ---------------- S08 support 98.9-117.4 (the quiet helpers: the sparsest scene)
    ("S08", 112, "hum_on", dict(pan=0.4, db=-4, take=2), "one battery feeds the power chips (charge fills)"),
    ("S08", 236, "hinge", dict(pan=-0.1, take=2, db=-1), "the board opens like the sandwich again"),
    ("S08", 310, "node_ticks", dict(pan=-0.5, db=-2, rate=0.95), "photo and app tiles stream into the storage chip"),
    ("S08", 400, "set", dict(pan=-0.1, rate=1.08, db=-2, take=1), "the sandwich closes"),
    ("S08", 487, "lock", dict(pan=0.1, db=-1, rate=0.95), "Secure Enclave: the padlock snaps shut"),
    # ---------------- S09 Face ID 117.4-140.6
    ("S09", 68, "switch", dict(pan=0.1, db=-4), "dot projector switches on in the ghosted phone"),
    ("S09", 94, "air_short", dict(pan=0.2, rate=1.15, db=-3, take=3), "thousands of dots fan out onto the relief"),
    ("S09", 254, "node_ticks", dict(pan=-0.2, db=-2, rate=0.9), "the infrared camera reads them: dots brighten row by row"),
    ("S09", 360, "air_short", dict(pan=0.0, at="peak", db=-2, rate=0.85, take=2), "the depth map turns once: 3D shape"),
    ("S09", 452, "lock", dict(pan=0.0, db=-2, take=2), "the padlock in the vault closes"),
    ("S09", 520, "slide", dict(pan=-0.2, rate=1.1, db=-3, take=3), "the depth map flies into the vault"),
    ("S09", 545, "node_ticks", dict(pan=0.0, db=-2, rate=1.1, take=2), "it turns into math: the numbers fill in"),
    ("S09", 600, "seat", dict(pan=0.0, db=-3, rate=1.2), "MATCH: the grids lock together, the padlock goes green"),
    ("S09", 641, "lock", dict(pan=0.0, db=-3, rate=0.85, take=3), "the phone unlocks"),
    # ---------------- S10 handoff 140.6-155.0
    ("S10", 7, "set", dict(pan=-0.1, rate=0.85, db=-2, take=1), "roll call: the battery rises to camera"),
    ("S10", 24, "set", dict(pan=0.2, rate=1.0, db=-4, take=2), "the C2 rises"),
    ("S10", 39, "set", dict(pan=0.3, rate=1.1, db=-5, take=3), "the N1 rises"),
    ("S10", 56, "set", dict(pan=0.4, rate=0.95, db=-5, take=1), "the camera block rises"),
    ("S10", 73, "set", dict(pan=0.0, rate=1.15, db=-4, take=2), "the vault on the chip rises"),
    ("S10", 140, "hum_on", dict(pan=0.0, db=-5, take=1), "everything dims but the A20 Pro: every part serves one chip"),
    ("S10", 228, "clock_tick", dict(pan=0.4, db=1), "ON TIME: Act 1's frame card lands on time"),
    ("S10", 331, "air_long", dict(pan=0.0, at="peak", db=-2, take=2), "one continuous push into the die (Act 3 opens here)"),
]

SILENT = [
    ("S01", 0, "the first frames: Act 1's push carries straight on - the score's low piano, no air"),
    ("S01", 60, "'dark and packed tight': the grazing dolly and the glints on the parts' edges"),
    ("S01", 184, "hard cut to top-down (the cut stays quiet)"),
    ("S01", 210, "'nothing in here is wasted': the highlight runs across the parts"),
    ("S01", 247, "the six label plates land two at a time"),
    ("S02", 121, "the charging coil warms to copper"),
    ("S02", 303, "the camera block rises out of its bracket (the board slide just before covers the gesture)"),
    ("S02", 366, "the display lights with the feed"),
    ("S03", 30, "'One job' plate; the camera opens on the modules"),
    ("S03", 76, "the battery's charge fills green (Act 1's battery fill was silent too)"),
    ("S03", 240, "the second pair of speaker pulses (two are enough to say stereo)"),
    ("S03", 307, "the 48 MP plates on each lens"),
    ("S03", 387, "the Face ID module turns to camera; dot projector and IR camera light"),
    ("S04", 0, "hard cut to the logic board"),
    ("S04", 143, "Board 1 / Board 2 plates"),
    ("S04", 250, "the footprint hatch: space saved"),
    ("S04", 342, "the A20 Pro lid rises on the outer face, camera turns to the cross-section"),
    ("S05", 20, "log zoom into the lid; the lid turns to glass"),
    ("S05", 356, "last year's dashed memory outline lifts away"),
    ("S05", 570, "sustained-performance bar fills"),
    ("S06", 66, "the radio packet travels to the tower (Act 1: a radio 'ping' read as a cheap synth beep - waves stay silent)"),
    ("S06", 104, "the compare panel slides in; C1X / C2 tiles"),
    ("S06", 166, "upload and energy bars race up"),
    ("S06", 272, "hard cut to the US Pro Max board"),
    ("S07", 104, "each radio packet's flight (silent; only its arrival is heard)"),
    ("S08", 40, "the quiet helpers light in a stagger - kept quiet, as the voice says"),
    ("S08", 162, "the four voltage bars rise"),
    ("S08", 430, "push onto the A20 Pro lid, lid turns to glass"),
    ("S08", 450, "hard cut to the die"),
    ("S09", 0, "hard cut to the real phone front"),
    ("S09", 180, "hard cut to the infrared camera under the screen"),
    ("S09", 284, "hard cut to the depth map; it builds in colour"),
    ("S09", 474, "the vault walls draw round the Secure Enclave"),
    ("S09", 628, "hard cut back to the phone"),
    ("S09", 657, "the ring closes round the face data: it stays on this iPhone"),
    ("S10", 92, "hard cut to the board; C2 / N1 / PMIC highlight"),
    ("S10", 203, "the frame card slides in"),
    ("S10", 263, "the gold lid turns to glass over the die"),
]


def main():
    sp = HERE / "script.json"
    script = json.loads(sp.read_text(encoding="utf-8"))
    pj = json.loads((HERE / "project.json").read_text(encoding="utf-8"))
    start = {s["id"]: s["from"] / FPS for s in pj["scenes"]}
    hits = {sid: [] for sid in start}
    for sid, f, role, o, note in T:
        hits[sid].append({"frame": f, "sfx": role, **o, "note": note})
    for s in script["scenes"]:
        s["hits"] = hits.get(s["id"], [])
        s["section"] = SECTIONS[s["id"]]
    script["sound"] = SOUND
    script["music"] = MUSIC
    script["sound_silent_beats"] = sorted(({"t": round(start[sid] + f / 30, 2), "note": n} for sid, f, n in SILENT), key=lambda x: x["t"])
    sp.write_text(json.dumps(script, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"script.json: {len(T)} hits ({sum(1 for r in T if 'run' in r[3])} runs), {len(SILENT)} beats left silent")


if __name__ == "__main__":
    main()
