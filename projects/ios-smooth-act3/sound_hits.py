"""Spotting table for ios-smooth-act3 -> script.json scene `hits` + the `sound` / `music` blocks + scene `section`s
(sound design 2 Dec 2026, Acts 1-2's approved method and palette, + two Act 3 materials: saw, card_set).

Rows are written in each scene's DESIGN frames @30 - exactly the frames the scene code (worlds/*.tsx) uses for its
beats (lift, drop, lock, fill, cut, tick ...), so a sound sits on the frame its action happens. Frames that the fab
scenes take from the voice (wordAt) are read from project.json's word cues. Output time = scene.from/60 + f/30.
All scene joins in Act 3 are hard cuts, and the cuts stay quiet. Edit the table and re-run:

    <core python> sound_hits.py                                  # rewrites hits / sound / music / sections in script.json
    <earshot python> <skill>/scripts/sound_design.py <project> palette --roles saw,card_set   # only if those roles change
    <earshot python> <skill>/scripts/sound_design.py <project> cues
    <earshot python> <skill>/scripts/sound_design.py <project> spot

Row: (scene, design_frame, role, {db, pan, rate, take, at, run}, "what is on screen")
pan: -1 left .. +1 right = where it happens in the frame. db is relative to the role's level in sfx_palette.json.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 60

# score blocks (sound_design.music_tech_film reads the section): the same score language as Acts 1 and 2
SECTIONS = {"S01": "turn",       # break: the chapter opens on the package, the lid turns to glass (dark, one open note)
            "S02": "promise",    # lift: the die is a city
            "S03": "mechanism", "S04": "mechanism", "S05": "mechanism",   # one groove block: the 8.3 ms race, the dive, the switch
            "S06": "basics",     # FinFET vs GAA, the TSMC power card
            "S07": "mechanism",  # the scale ladder (groove again)
            "S08": "history", "S09": "history",   # build: design -> tape-out -> the fab, a layer every two bars
            "S10": "mechanism",  # dice, test, package, board, phone
            "S11": "handoff"}    # resolve: pulse + whole motif, open 9th - Act 4 follows

SOUND = {   # identical to Acts 1 and 2's approved sound block
    "palette": "sfx_palette.json", "auto_transitions": False, "hit_sub": False, "jitter_db": 0.8, "jitter_rate": 0.04,
    "mix": {"music_db": -15.5, "duck_voice_db": 6.5, "duck_fx_db": 2.0, "duck_window_s": 0.3, "duck_smooth_s": 0.35,
            "music_width": 1.7, "music_eq": "equalizer=f=2600:t=q:w=1.0:g=-3,highshelf=f=9000:g=1.5", "fx_room": 0.22,
            "fx_eq": "highshelf=f=7000:g=-2", "master_af": "highpass=f=28,equalizer=f=2200:t=q:w=1.2:g=-1.5",
            "lufs": -14.0, "tp_db": -1.0, "stems": True}}
MUSIC = {"style": "tech_film", "key": "E", "bpm": 93,
         "note": "Act 1's score language (E Dorian, ~93 BPM, felt piano / muted guitar / marimba / upright bass); blocks from the scene sections"}

T = [
    # ---------------- S01 package -> glass -> die 0-10.7 (chip_s01: WIPE 11-40, bars 155-178, SIM 208-238, PUSH 262-316)
    ("S01", 12, "glass_lift", dict(pan=0.0, db=-4, rate=1.1, take=1), "the metal lid turns to glass in one soft wipe"),
    ("S01", 172, "lock", dict(pan=0.0, db=-6, rate=1.2, take=1), "the 8.0 mm readout settles on its solid bar"),
    ("S01", 183, "lock", dict(pan=-0.3, db=-6, rate=1.3, take=2), "the 12.3 mm readout settles"),
    ("S01", 218, "card_set", dict(pan=-0.35, db=-1, take=1), "the nano-SIM card slides in beside the die and sets down at the same scale"),
    ("S01", 266, "node_ticks", dict(pan=0.0, db=-3, rate=1.05, take=1), "the slow push begins; the die's blocks light in a short sweep"),
    # ---------------- S02 the die is a city 10.7-28.9 (chip_map S02)
    ("S02", 42, "node_ticks", dict(pan=0.0, db=-3, take=2), "the blocks rise a few pixels in a quick stagger, like buildings"),
    ("S02", 160, "switch", dict(pan=0.2, db=-3, run=dict(n=2, dur=0.27, ease="lin", db_end=0, rate_end=0.05)), "the two super cores pulse in turn"),
    ("S02", 236, "switch", dict(pan=0.2, db=-5, rate=1.15, run=dict(n=4, dur=0.80, ease="lin", db_end=-2, rate_end=0.08)), "four efficiency cores fill one by one"),
    ("S02", 304, "switch", dict(pan=-0.3, db=-4, rate=1.05, run=dict(n=7, dur=0.90, ease="lin", db_end=-3, rate_end=0.1)), "the GPU district fills core by core"),
    ("S02", 365, "switch", dict(pan=0.1, db=-3, rate=0.9), "the two Neural Engines fill together"),
    ("S02", 413, "switch", dict(pan=0.2, db=-6, rate=1.2, run=dict(n=3, dur=0.33, ease="lin", db_end=-2, rate_end=0.06)), "the cache blocks fill between the districts"),
    # ---------------- S03 the 8.3 ms race on silicon 28.9-46.1 (chip_map S03)
    ("S03", 36, "lock", dict(pan=0.0, db=-3, take=1), "the timer's readout rolls to 8.3 ms and settles"),
    ("S03", 138, "glass_tap", dict(pan=0.55, db=-1, take=1), "'your finger moves': the touch-point ring at the die's edge ticks once"),
    ("S03", 175, "switch", dict(pan=0.2, db=-3), "one super core lights: the CPU works out what changes"),
    ("S03", 272, "node_ticks", dict(pan=0.1, db=-3, rate=1.05, take=2), "the cache banks light one after another like a row of windows"),
    ("S03", 334, "switch", dict(pan=-0.3, db=-5, rate=1.1, run=dict(n=7, dur=0.52, ease="lin", db_end=-3, rate_end=0.1)), "the GPU cores light in turn: the frame paints"),
    ("S03", 432, "glass_swipe", dict(pan=0.7, db=-2), "the frame reaches the phone; its feed scrolls one frame"),
    ("S03", 473, "clock_tick", dict(pan=0.0, db=1), "ON TIME: the timer stops with time to spare, the tick in its readout"),
    # ---------------- S04 the dive 46.1-59.4 (chip_s04 + chip_dive: fast leg 46-118, cells 138/155/180, billions 378)
    ("S04", 85, "air_long", dict(pan=0.0, at="peak", db=-3, take=1), "one continuous dive: the GPU core opens into its logic"),
    ("S04", 138, "switch", dict(pan=-0.25, db=-4, rate=1.0), "'add': the first logic cell lights"),
    ("S04", 155, "switch", dict(pan=0.0, db=-5, rate=1.1), "'compare'"),
    ("S04", 180, "switch", dict(pan=0.25, db=-6, rate=1.2), "'choose'"),
    ("S04", 380, "lock", dict(pan=0.35, db=-2, take=2), "the counter's '?' turns to 'billions'"),
    # ---------------- S05 the switch 59.4-72.2 (nano_s05: gate on 92, off 127, orbit 220-264, sides 264-290, GAA 346)
    ("S05", 92, "switch", dict(pan=-0.2, db=-1, rate=0.95), "voltage on the gate: the switch turns ON, the channel fills"),
    ("S05", 127, "switch", dict(pan=-0.2, db=-2, rate=0.85), "and OFF: the tint empties"),
    ("S05", 242, "air_short", dict(pan=0.0, at="peak", db=-4, rate=0.9, take=2), "one eased orbit brings the cut face round"),
    ("S05", 264, "lock", dict(pan=0.1, db=-7, rate=1.3, run=dict(n=4, dur=0.87, ease="lin", db_end=-1, rate_end=0.12)), "the gate wraps the sheet side by side: top, right, bottom, left"),
    ("S05", 346, "lock", dict(pan=0.0, db=-2, rate=0.95, take=3), "the 'gate-all-around (GAA)' card locks under the device"),
    # ---------------- S06 FinFET vs GAA 72.2-88.8 (nano_s06)
    ("S06", 53, "lock", dict(pan=-0.4, db=-7, rate=1.25, run=dict(n=3, dur=0.50, ease="lin", db_end=-1, rate_end=0.1)), "the FinFET's three gated sides fill in turn"),
    ("S06", 128, "node_ticks", dict(pan=-0.4, db=-5, rate=0.9, take=1), "grey leak dots step out under the FinFET's open side"),
    ("S06", 172, "slide", dict(pan=0.2, rate=0.9, db=-2, take=1), "one eased slide replaces the pair with the TSMC card"),
    ("S06", 242, "ratchet", dict(pan=-0.3, run=dict(n=8, dur=0.85, ease="out", db_end=-3, rate_end=-0.06)), "the readout rolls to -25 to 30 %, the power bar shrinks into its band"),
    ("S06", 269, "lock", dict(pan=-0.3, db=-2), "-25 to 30 % settles"),
    ("S06", 390, "ratchet", dict(pan=0.3, db=-1, rate=0.9, run=dict(n=2, dur=0.40, ease="lin", db_end=-1)), "the thermometer steps down two notches"),
    ("S06", 477, "clock_tick", dict(pan=0.0, db=0), "the 8.3 ms timer stops early: the tick"),
    # ---------------- S07 how small 88.8-104.7 (nano_s07: rolls 74/183/246, zoom 128-262, tens 302, ruler 374)
    ("S07", 74, "ratchet", dict(pan=0.5, db=-1, run=dict(n=10, dur=0.85, ease="out", db_end=-3, rate_end=-0.06)), "the hair rung rolls to 80,000 nm"),
    ("S07", 183, "ratchet", dict(pan=0.5, db=-3, rate=1.05, run=dict(n=8, dur=0.65, ease="out", db_end=-3, rate_end=-0.06)), "the red blood cell rung rolls to 7,000 nm"),
    ("S07", 205, "air_long", dict(pan=-0.1, at="peak", db=-4, take=2), "the zoom falls past the cell to the virus (log space, never stopping)"),
    ("S07", 246, "ratchet", dict(pan=0.5, db=-4, rate=1.1, run=dict(n=6, dur=0.50, ease="out", db_end=-3, rate_end=-0.06)), "the flu virus rung rolls to 100 nm"),
    ("S07", 302, "lock", dict(pan=0.0, db=-3, rate=1.1, take=1), "the bracket between two gates: 'tens of nm'"),
    ("S07", 374, "slide", dict(pan=0.1, rate=1.25, db=-6, take=3), "a tiny '2 nm' ruler slides in next to the gates and matches nothing"),
    # ---------------- S08 design -> tape-out 104.7-120.3 (fab_s08; voice cues: engineers 191, simulate 275.5, cheap 362, design#2 ~400)
    ("S08", 197, "node_ticks", dict(pan=-0.5, db=-1, take=1), "the code panel types its lines; each finished line fills a blueprint block"),
    ("S08", 278, "node_ticks", dict(pan=-0.5, db=-3, rate=1.1, take=2), "the test grid: check cells turn to ticks one by one"),
    ("S08", 300, "knock_dull", dict(pan=-0.4, db=-2, take=1), "one cell turns red: 'bug', its block blinks"),
    ("S08", 335, "lock", dict(pan=-0.3, db=-3, rate=1.1, take=1), "fixed: both turn green"),
    ("S08", 432, "card_set", dict(pan=0.1, db=0, rate=0.92, take=2), "the folded design file card slides onto the dark wafer"),
    ("S08", 444, "lock", dict(pan=0.1, db=-1, rate=0.9, take=2), "its title turns to TAPE-OUT"),
    # ---------------- S09 the fab 120.3-141.1 (fab_s09; cuts B 296, C 318.5, D 473.5, E 553.5, F 592)
    ("S09", 174, "lock", dict(pan=0.0, db=-3, take=3), "the diameter readout rolls to 300 mm and settles"),
    ("S09", 212, "node_ticks", dict(pan=0.0, db=-3, rate=0.95, take=1), "layer 1 prints field by field ON the wafer; the counter shows 1"),
    ("S09", 250, "ratchet", dict(pan=-0.6, db=0, take=1), "the layer counter steps to 2"),
    ("S09", 264, "ratchet", dict(pan=-0.6, db=-1, take=2), "and to 3"),
    ("S09", 318.5, "card_set", dict(pan=-0.4, db=-3, take=3), "hard cut: ASML's EUV wafer-stage photo arrives as a framed print (left)"),
    ("S09", 409, "lock", dict(pan=0.3, db=-3, rate=1.1, take=1), "'13.5 nm' wavelength readout settles"),
    ("S09", 558, "ratchet", dict(pan=0.3, db=-4, rate=1.1, run=dict(n=12, dur=1.25, ease="in", db_end=-2, rate_end=0.08)), "the step counter runs faster and faster, the month strip flips"),
    # ---------------- S10 dice -> phone 141.1-153.7 (fab_s10: blade 14-74, test 114-162, lift 177-192, die 198-212, memory 213-227, package 276-292, glass 316-325)
    ("S10", 18, "saw", dict(pan=0.1, db=0), "the diamond blade comes down and runs a street, then lifts out"),
    ("S10", 116, "node_ticks", dict(pan=0.0, db=-3, rate=1.1, take=2), "each die tested: a pass tint sweeps across, a few stay grey"),
    ("S10", 178, "glass_lift", dict(pan=0.2, db=-3, rate=1.15, take=2), "one good die lifts off the tape"),
    ("S10", 211, "set", dict(pan=-0.3, db=-4, rate=1.15, take=1), "the die drops onto the substrate"),
    ("S10", 226, "set", dict(pan=0.35, db=-5, rate=1.25, take=2), "the memory drops in beside it: side by side"),
    ("S10", 287, "seat", dict(pan=0.0, db=-3, rate=1.1, take=1), "the package drops into its place on the logic board"),
    ("S10", 323, "set", dict(pan=0.0, db=-2, rate=0.85, take=3), "the back glass comes down: the phone closes round the board"),
    # ---------------- S11 the act's end 153.7-168.8 (fab_s11; cues: fast 19, together 152, frame 246.5, time 270, recipe 316, why 370)
    ("S11", 28, "air_short", dict(pan=0.0, at="peak", db=-4, rate=0.85, take=3), "the phone turns to its back: x-ray, the A20 Pro lit"),
    ("S11", 168, "lock", dict(pan=0.0, db=-2, take=3), "'chip' and 'iOS' meet and lock into one card: Designed together"),
    ("S11", 245, "glass_swipe", dict(pan=0.0, db=-2, take=2), "the scroll ticks exactly one frame"),
    ("S11", 270, "clock_tick", dict(pan=0.0, db=1), "ON TIME: the 8.3 ms bar completes with a tick"),
    ("S11", 314, "set", dict(pan=-0.5, db=-5, rate=1.1, run=dict(n=3, dur=0.60, ease="lin", db_end=-1, rate_end=0.1)), "the recipe: blueprint, wafer and package tiles land in a row"),
    ("S11", 366, "slide", dict(pan=-0.35, rate=0.8, db=-3, take=2), "a second iPhone slides out beside it: dark, empty glass"),
]

SILENT = [
    ("S01", 0, "hard cut from Act 2's die to the A20 Pro package (chapter break): the score's open note, no air"),
    ("S01", 56, "the die and its memory appear under the glass; the 'A20 Pro die' / 'Memory' plates"),
    ("S01", 180, "'about 98 mm2' plate"),
    ("S01", 236, "the gold bars line up the two outlines"),
    ("S02", 8, "the 3D package fades as the 2D floorplan takes over (an invisible join)"),
    ("S02", 94, "'one job': a block lights"),
    ("S02", 330, "'up to 40 % faster' card"),
    ("S02", 491, "display and video blocks fill last (left to the voice)"),
    ("S03", 100, "the map dims on 'silicon'"),
    ("S03", 138, "the timer starts draining (no clock running under the voice)"),
    ("S03", 262, "the memory die lights; '50 % more bandwidth' card"),
    ("S03", 380, "the phone slides in at the right; the display engine lights"),
    ("S03", 494, "'then again': everything dims, the timer refills, the dive begins"),
    ("S04", 0, "hard cut (same framing): the dive carries on"),
    ("S04", 207, "'zoom again': the second, slower leg into one cell"),
    ("S04", 285, "the transistor field resolves; 'Transistors' plate"),
    ("S04", 333, "the counter box shows '?'"),
    ("S04", 384, "the field fades toward one device"),
    ("S05", 0, "hard cut to the 3D transistor in fog"),
    ("S05", 194, "the three nanosheets numbered 1, 2, 3"),
    ("S05", 304, "the gate wraps all three sheets at once, the switch turns on again (the side run just before carries it)"),
    ("S06", 0, "hard cut to the two cross-sections"),
    ("S06", 114, "the GAA gate wraps its sheets; 'less leakage' plate"),
    ("S06", 300, "the N3E footnote"),
    ("S06", 404, "the speed gauge rises and holds"),
    ("S06", 440, "the timer drops in at the top"),
    ("S07", 16, "'How small?' plate; the hair fills the frame"),
    ("S07", 263, "the row of gates appears beside the virus"),
    ("S07", 408, "'name of the generation'; the ruler fades on 'not a length you can measure'"),
    ("S08", 0, "hard cut to the blueprint floorplan"),
    ("S08", 76, "'Apple silicon team' card"),
    ("S08", 113, "the plan steps left, the bare wafer rises at the right: 'Not made yet'"),
    ("S08", 362, "'Fix it in code, not in silicon' card"),
    ("S08", 396, "the blueprint folds into one file card"),
    ("S09", 0, "hard cut: the bare wafer rises, turning slowly; 'TSMC - in Taiwan'"),
    ("S09", 112, "the sheen runs across the polish (a reflection, not a beam)"),
    ("S09", 296, "hard cut to the macro: layer 4 prints a finer pattern, 'EUV'"),
    ("S09", 350, "'EUV light' / 'wafer' / 'wafer stage' leaders on the photo"),
    ("S09", 473.5, "hard cut: the cleanroom engineer photo arrives (right) - the second and third prints arrive quiet, so a cut never gets a swipe"),
    ("S09", 489, "the ASML wordmark plate; the machine bracket"),
    ("S09", 553.5, "hard cut: the patterned wafer photo arrives (left); the step counter carries the sound"),
    ("S09", 592, "hard cut back to the 3D wafer, full rainbow sheen"),
    ("S10", 74, "the streets open row by row; the dies part on the tape: 'hundreds per wafer'"),
    ("S10", 196, "hard cut to the 2D module (substrate appears)"),
    ("S10", 274, "hard cut to the logic board"),
    ("S10", 290, "the lid closes, the vapor chamber slides over (the seat just before covers it)"),
    ("S10", 330, "the phone turns to a three-quarter front view, the feed on"),
    ("S11", 36, "'A fast chip' card slides in"),
    ("S11", 96, "the phone turns back to its screen; 'iOS' card"),
    ("S11", 208, "the timer drops in above the phone"),
    ("S11", 395, "'why can't anyone copy it?': one eased push back onto the real phone - left to the score's open end"),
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
