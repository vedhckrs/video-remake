"""Spotting table for ios-smooth-act4 -> script.json scene `hits` + the `sound` / `music` blocks + scene `section`s
(sound design 2 Dec 2026, Acts 1-3's approved method and palette, + one Act 4 material: slab_set, the glass layer slabs).

Rows are written in each scene's DESIGN frames @30 - exactly the frames the scene code (worlds/stack.tsx, tools_s04-06,
finale_s07-10) uses for its beats (land, lift, lock, fill, light, tick ...), so a sound sits on the frame its action
happens. Frames the scenes take from the voice (wordAt) are read from project.json's word cues. Output time =
scene.from/60 + f/30. All scene joins in Act 4 are hard cuts, and the cuts stay quiet. This act ENDS THE FILM: S10 is the
score's resolve block, the title card lands on a single felt pulse and the picture fades to black over the last 0.8 s
(mix fade_out_s 0.8, the only change to the approved sound block). Edit the table and re-run:

    <core python> sound_hits.py                                  # rewrites hits / sound / music / sections in script.json
    <earshot python> <skill>/scripts/sound_design.py <project> palette --roles slab_set   # only if that role changes
    <earshot python> <skill>/scripts/sound_design.py <project> cues
    <earshot python> <skill>/scripts/sound_design.py <project> spot
    <earshot python> <skill>/scripts/sound_design.py <project> music

Row: (scene, design_frame, role, {db, pan, rate, take, at, run}, "what is on screen")
pan: -1 left .. +1 right = where it happens in the frame. db is relative to the role's level in sfx_palette.json.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 60

# score blocks (sound_design.music_tech_film reads the section): the same score language as Acts 1-3
SECTIONS = {"S01": "turn",       # break: the chapter opens on Act 3's last frame - two spec cards, same ingredients (open note)
            "S02": "promise",    # lift: the iPhone becomes the glass layer stack, one company
            "S03": "basics",     # groove (joins S04-S06 into one block): Android's stack, many makers
            "S04": "mechanism", "S05": "mechanism", "S06": "mechanism",   # a smaller job, the tools speak the chip, Core Animation
            "S07": "basics",     # groove: one family of chips across iPhone, iPad, Mac
            "S08": "history",    # build: the head start, a layer every two bars
            "S09": "mechanism",  # groove: why nobody copies it, the 8.3 ms frame
            "S10": "handoff"}    # resolve: pulse + whole motif under the scroll and the title card; the film ends

SOUND = {   # identical to Acts 1-3's approved sound block + fade_out_s = the picture's 0.8 s fade to black at the film's end
    "palette": "sfx_palette.json", "auto_transitions": False, "hit_sub": False, "jitter_db": 0.8, "jitter_rate": 0.04,
    "mix": {"music_db": -15.5, "duck_voice_db": 6.5, "duck_fx_db": 2.0, "duck_window_s": 0.3, "duck_smooth_s": 0.35,
            "music_width": 1.7, "music_eq": "equalizer=f=2600:t=q:w=1.0:g=-3,highshelf=f=9000:g=1.5", "fx_room": 0.22,
            "fx_eq": "highshelf=f=7000:g=-2", "master_af": "highpass=f=28,equalizer=f=2200:t=q:w=1.2:g=-1.5",
            "lufs": -14.0, "tp_db": -1.0, "stems": True, "fade_out_s": 0.8}}
MUSIC = {"style": "tech_film", "key": "E", "bpm": 93,
         "note": "Act 1's score language (E Dorian, ~93 BPM, felt piano / muted guitar / marimba / upright bass); blocks from the scene sections"}

T = [
    # ---------------- S01 same ingredients 0-19.5 (stack.tsx S01: cards 12.5 / 48, Hz roll 327.5-352, ticks 429.5 / 437, off 537.5)
    ("S01", 13, "card_set", dict(pan=0.45, db=-2, take=1), "the 'iPhone 18 Pro' spec card sets down beside the phone as it eases left"),
    ("S01", 49, "card_set", dict(pan=0.7, db=-3, rate=0.95, take=2), "the Galaxy S26 Ultra spec card sets down beside it (no phone drawn)"),
    ("S01", 328, "ratchet", dict(pan=0.7, db=-2, run=dict(n=8, dur=0.75, ease="out", db_end=-3, rate_end=-0.06)), "the Galaxy readout rolls up to 120 Hz"),
    ("S01", 352, "lock", dict(pan=0.7, db=-3, take=1), "'120 Hz' settles, level with the iPhone's ProMotion row"),
    ("S01", 431, "lock", dict(pan=0.3, db=-4, rate=1.2, take=2), "'same': the chip pair locks, a tick fills between the rows"),
    ("S01", 439, "lock", dict(pan=0.3, db=-5, rate=1.3, take=3), "'ingredients': the screen pair locks with its tick"),
    ("S01", 540, "slide", dict(pan=0.6, db=-4, rate=0.85, take=1), "'who makes it': the cards slide off right, one eased push back onto the iPhone"),
    # ---------------- S02 the layer stack 19.5-38.4 (S02: tip 12-66, layers lit 124/184/236/332, Apple marks 431-487, close 505-546)
    ("S02", 39, "air_short", dict(pan=0.0, at="peak", db=-5, rate=0.85, take=1), "the iPhone tips back flat and dissolves into four empty glass slabs"),
    ("S02", 125, "switch", dict(pan=0.1, db=-3, rate=0.9), "'the chip': the bottom slab lights with the die floorplan"),
    ("S02", 184, "switch", dict(pan=0.1, db=-4, rate=1.0), "'iOS': the second slab lights cool white"),
    ("S02", 236, "switch", dict(pan=0.1, db=-4, rate=1.1), "'frameworks and tools': the third slab lights, Swift / Metal / Core ML chips beside it"),
    ("S02", 332, "switch", dict(pan=0.1, db=-5, rate=1.2), "'the apps you use': the top slab lights"),
    ("S02", 436, "set", dict(pan=-0.1, db=-6, rate=1.25, run=dict(n=3, dur=1.53, ease="lin", db_end=-1, rate_end=0.08)), "Apple marks land on the chip, iOS and frameworks slabs, one per noun"),
    ("S02", 541, "slab_set", dict(pan=0.0, db=0, take=1), "'the whole stack': the four slabs close their gaps and sit edge to edge"),
    # ---------------- S03 another way 38.4-57.2 (S03: os drop 4-43, fw 154-175, apps 167-201, chips 254/279/325/384, seats 443-473)
    ("S03", 38, "slab_set", dict(pan=0.5, db=-3, rate=1.05, take=2), "the Android system slab settles on the right"),
    ("S03", 172, "slab_set", dict(pan=0.5, db=-4, rate=1.1, take=3, run=dict(n=2, dur=0.8, ease="lin", db_end=-1, rate_end=0.04)), "'many companies build the phones': the frameworks and apps slabs drop in above"),
    ("S03", 254, "slab_set", dict(pan=0.3, db=-5, rate=1.3, take=1), "Qualcomm's chip slab lands"),
    ("S03", 279, "slab_set", dict(pan=0.45, db=-5, rate=1.25, take=2), "MediaTek's lands beside it"),
    ("S03", 325, "slab_set", dict(pan=0.6, db=-5, rate=1.3, take=3), "Samsung's Exynos lands"),
    ("S03", 384, "slab_set", dict(pan=0.75, db=-5, rate=1.25, take=1), "Google's Tensor lands"),
    ("S03", 443, "lock", dict(pan=0.5, db=-7, rate=1.25, run=dict(n=4, dur=0.9, ease="lin", db_end=-1, rate_end=0.08)), "'adapts Android': each maker slab seats under the system in turn, a slight fit gap each"),
    # ---------------- S04 a smaller job 57.2-77.7 (tools_s04: fit 53-88, Tensor lift 118-165 / print 147, back 210-237, away 267-321,
    #                  chips 362-402, count 368-394, dots 446-480, seam 527-589)
    ("S04", 84, "knock_dull", dict(pan=0.5, db=-5, take=1), "'many different chips': the four maker plates sit unevenly, dark fit slivers open"),
    ("S04", 150, "card_set", dict(pan=0.65, db=-3, take=3), "Tensor's slab lifts; the real Tensor G5 photo arrives as a framed print"),
    ("S04", 233, "slab_set", dict(pan=0.75, db=-4, rate=1.2, take=2), "'builds Android for everyone's': it settles back into the row of four"),
    ("S04", 272, "slide", dict(pan=0.6, db=-4, rate=0.85, take=2), "'iOS has a smaller job': the Android stack slides off right as the camera comes onto the Apple stack"),
    ("S04", 363, "node_ticks", dict(pan=0.45, db=-3, take=1), "34 identical iPhone chips fill the grid one after another"),
    ("S04", 394, "lock", dict(pan=0.2, db=-3, take=2), "the counter settles on '30+ iPhone models'"),
    ("S04", 447, "node_ticks", dict(pan=0.45, db=-6, rate=1.1, take=2), "'every one has an Apple chip inside': a tiny Apple mark sweeps across every chip"),
    ("S04", 585, "slab_set", dict(pan=-0.3, db=1, rate=0.9, take=3), "'designed itself': the iOS slab lowers onto the chip slab and sits flush, the seam gone"),
    # ---------------- S05 the tools speak the chip 77.7-96.2 (tools_s05: block chain 188-224, CPU 225, window 259-279, GPU 297.5,
    #                  A7 print 338, Core ML landings 470.5 / 496 / 525)
    ("S05", 189, "node_ticks", dict(pan=0.0, db=-4, rate=1.05, take=2), "Swift's code card squeezed into one block: it drops through the glass as blocks lighting in turn"),
    ("S05", 225, "switch", dict(pan=-0.05, db=-3, rate=0.95), "it lands on the CPU district, which lights blue"),
    ("S05", 260, "glass_lift", dict(pan=-0.25, db=-4, rate=1.1, take=1), "'direct access': the iOS slab opens a square window under the Metal card"),
    ("S05", 298, "switch", dict(pan=-0.15, db=-3, rate=0.85), "straight through to the GPU district, which lights green"),
    ("S05", 340, "card_set", dict(pan=-0.7, db=-3, take=1), "'built for Apple's own A7': the A7 photo arrives as a framed print (left)"),
    ("S05", 470.5, "switch", dict(pan=0.1, db=-4, rate=1.0, run=dict(n=3, dur=1.82, ease="lin", db_end=-1, rate_end=0.12)), "Core ML's model block lands on the CPU, the GPU, the Neural Engine, in the order spoken"),
    # ---------------- S06 smoothness for free 96.2-113.4 (tools_s06: sheets lift 96-148, light 134-179, ticks 322-375, GPU 405-415,
    #                  render server 448-466, frames in the server from 499)
    ("S06", 100, "glass_lift", dict(pan=-0.2, db=-4, take=2), "the phone turns three-quarter and the screen comes apart into thin glass sheets"),
    ("S06", 137, "switch", dict(pan=-0.2, db=-6, rate=1.2, run=dict(n=7, dur=1.4, ease="lin", db_end=-2, rate_end=0.1)), "'every view has its own layer': the sheets light one by one, top to bottom"),
    ("S06", 323, "node_ticks", dict(pan=0.1, db=-3, rate=0.85, take=1), "'Core Animation does the rest': the sheet glides start to end, the frame blocks fill tick by tick"),
    ("S06", 407, "switch", dict(pan=0.15, db=-2, rate=0.9), "'dedicated graphics hardware': the GPU tile lights"),
    ("S06", 460, "set", dict(pan=0.15, db=-4, rate=1.05, take=2), "'remember the render server?': Act 1's server box returns between app and GPU"),
    ("S06", 499, "clock_tick", dict(pan=0.15, db=-1), "'that's where it runs': the frames tick on inside the server while the app is busy"),
    # ---------------- S07 one family of chips 113.4-131.0 (finale_s07: slabs 113-137 / 127-151 / 143-167, common plate 234-268,
    #                  app lift 428.5, lands 465-473, tick 494.5)
    ("S07", 136, "slab_set", dict(pan=-0.55, db=-4, rate=1.2, take=1), "'Apple silicon': a glass chip slab settles under the iPhone"),
    ("S07", 151, "slab_set", dict(pan=0.0, db=-4, rate=1.05, take=2), "a larger one under the iPad"),
    ("S07", 166, "slab_set", dict(pan=0.55, db=-3, rate=0.92, take=3), "the largest under the Mac: same block layout, three sizes"),
    ("S07", 236, "slide", dict(pan=-0.3, db=-3, rate=0.85, take=3), "'common architecture': one long glass plate slides in under all three"),
    ("S07", 430, "glass_lift", dict(pan=-0.5, db=-4, rate=1.1, take=2), "an app card lifts off the iPhone screen"),
    ("S07", 467, "card_set", dict(pan=0.5, db=-3, take=2), "it crosses and opens as a window on the Mac, the same look"),
    ("S07", 500, "lock", dict(pan=0.3, db=-3, rate=1.1, take=1), "'without changes': the tick fills on 'same app, no changes'"),
    # ---------------- S08 a head start 131.0-152.2 (finale_s08: chips light 79-143, 15 roll 116-136, Swift / Metal drop 181 / 198,
    #                  12 roll 217-231, CUT 261.5, 3 nm 425-435, 2 nm plate 481.5, capacity bar 540.5-574)
    ("S08", 80, "node_ticks", dict(pan=-0.1, db=-3, take=1), "'its own phone chips': a chip silhouette lights in each plate along the track"),
    ("S08", 116, "ratchet", dict(pan=0.0, db=-1, run=dict(n=8, dur=0.67, ease="out", db_end=-3, rate_end=-0.06)), "the counter rolls to 15"),
    ("S08", 137, "lock", dict(pan=0.0, db=-3, take=2), "'15+ years' settles"),
    ("S08", 181, "set", dict(pan=0.1, db=-4, rate=1.15, run=dict(n=2, dur=0.57, ease="lin", db_end=-1, rate_end=0.06)), "the Swift plate, then the Metal plate, drop onto the track at one point"),
    ("S08", 231, "lock", dict(pan=0.15, db=-4, rate=1.1, take=3), "'12 years ago' settles under the bracket"),
    ("S08", 430, "lock", dict(pan=0.2, db=-3, rate=0.95, take=1), "'3 nm' settles on the A17 Pro card: the industry's first 3 nm chip"),
    ("S08", 483, "card_set", dict(pan=0.2, db=-3, rate=0.95, take=3), "'for 2 nanometers': the '2 nm - A20 family' plate sets down"),
    ("S08", 542, "slide", dict(pan=0.1, db=-4, rate=0.8, take=4), "'booked a large share': the capacity bar fills a large part in Apple's colour"),
    # ---------------- S09 why nobody copies it 152.2-165.9 (finale_s09: dark phone 9.5-46.5, lone chip 82.5-106, lit 149.5/170/195,
    #                  merge 213-256, timer 320.5-374, done 372-384)
    ("S09", 12, "slide", dict(pan=-0.6, db=-3, rate=0.8, take=2), "'why can't anyone copy it?': the dark second iPhone slides in beside the stack"),
    ("S09", 104, "knock_dull", dict(pan=-0.35, db=-3, take=2), "'copying one part': a lone chip slab slides into the empty stack and sits with a fit gap"),
    ("S09", 150, "switch", dict(pan=0.3, db=-4, rate=0.95, run=dict(n=3, dur=1.5, ease="lin", db_end=-1, rate_end=0.12)), "the chip, iOS and frameworks slabs light in turn, one per noun"),
    ("S09", 252, "slab_set", dict(pan=0.3, db=0, rate=0.95, take=1), "'for each other': the slabs close their gaps flush"),
    ("S09", 374, "clock_tick", dict(pan=0.0, db=1), "ON TIME: the 8.3 ms bar stops with time to spare, the tick in its readout"),
    # ---------------- S10 the film's end 165.9-179.3 (finale_s10: fold -2-30, thumb 64, plates merge 135-149, on time 233-243,
    #                  title 311-343, black 377-401)
    ("S10", 28, "seat", dict(pan=0.0, db=-5, rate=1.1, take=2), "the glass stack folds back into the iPhone; its screen lights"),
    ("S10", 68, "glass_swipe", dict(pan=0.0, db=-1, take=1), "'your thumb moves': the touch ring ticks, the feed flicks (Act 1's scroll)"),
    ("S10", 147, "lock", dict(pan=0.35, db=-3, take=1), "'work as one': chip, iOS and app plates merge into one plate"),
    ("S10", 236, "clock_tick", dict(pan=0.8, db=0), "'every single one on time': the frame row fills, the tick"),
    ("S10", 318, "pulse", dict(pan=-0.3, db=-3), "the title lands: 'Why iOS feels so smooth.' - one felt pulse under the score's last bars"),
]

SILENT = [
    ("S01", 0, "Act 3's last frame carries on (a hard cut at the act change): the score's open note, no air"),
    ("S01", 8, "the dark second iPhone steps back and fades"),
    ("S01", 146, "the Samsung logo and 'Galaxy S26 Ultra' title build word by word"),
    ("S01", 231, "Snapdragon badge and 'Snapdragon 8 Elite Gen 5' (left to the voice)"),
    ("S01", 497, "'the secret isn't what's inside': the cards dim to 30 %"),
    ("S02", 0, "hard cut (same framing): the iPhone carries on"),
    ("S02", 54, "the slabs open their even gaps"),
    ("S02", 256, "Swift / Metal / Core ML chips appear on the frameworks label"),
    ("S02", 512, "'one company' bracket plate"),
    ("S03", 0, "hard cut: the Apple stack slides left and shrinks (one eased move)"),
    ("S03", 56, "'led by Google - open source (AOSP)' plate"),
    ("S03", 500, "'one maker' / 'many makers' captions, 'built for choice'"),
    ("S04", 0, "hard cut from S03's last framing"),
    ("S04", 180, "'Pixel - Tensor G5' plate"),
    ("S04", 330, "the iOS 27 icon and 'iOS 27 runs on' readout"),
    ("S04", 541, "'tuned for Apple chips' plate"),
    ("S05", 0, "hard cut: the camera rises to the frameworks slab"),
    ("S05", 20, "Swift, Metal and Core ML cards stand on the frameworks slab"),
    ("S05", 150, "the code card squeezes into one dense block"),
    ("S05", 272, "Metal's blocks pass straight through the window (the GPU light carries it)"),
    ("S06", 0, "hard cut to the real iPhone with a plain app"),
    ("S06", 260, "'start' / 'end' ghost plates"),
    ("S06", 490, "the card glides back; the app box shows its busy indicator"),
    ("S07", 0, "hard cut to the wide shot: iPhone, iPad print, MacBook"),
    ("S07", 61, "iPhone, iPad, Mac light as they are named (left to the voice)"),
    ("S07", 322, "the tools card rises behind the row, small copies land at each device"),
    ("S08", 0, "hard cut: the timeline track, 'head start' plate already settled"),
    ("S08", 262, "hard cut: the TSMC wordmark, the 3D wafer turning behind it"),
    ("S08", 338, "the A17 Pro chip package and the quote card"),
    ("S08", 612, "the source line 'DigiTimes, Commercial Times (2025)'"),
    ("S09", 0, "hard cut back to the glass stack"),
    ("S09", 33, "the half-built empty stack beside the dark phone"),
    ("S09", 270, "'for years': a short pile of year plates builds behind the stack"),
    ("S09", 300, "the dark phone and its stack fade out; the timer drops in"),
    ("S09", 325, "one frame passes up through the slabs (the timer carries it)"),
    ("S10", 0, "hard cut into the fold"),
    ("S10", 167, "the '120 frames / s' counter rolls (left to the voice)"),
    ("S10", 252, "'you never notice a thing': overlays clear, one slow push, only the phone scrolling"),
    ("S10", 377, "the fade to black: only the score's last chord, faded with the picture"),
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
