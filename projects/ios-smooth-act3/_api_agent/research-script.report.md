# research-script - API agent report

spent $2.90 (act ledger: D:\VideoBlueprint\remakes\api_ledger\ios-smooth-act3.json)

I've written the Act 3 draft: `script.json`, `facts.md` and `script_table.md` are in the Act 3 folder, and `script_table.md` is the one to read for approval. It runs **444 words, about 2 min 39 s at 168 wpm**, which is the top of the 2:20–2:40 range.

**Checks I ran:** `script.json` parses. Its top-level keys match Act 2's. The `voice` and `music` blocks are identical to Act 2's. All 51 keywords appear exactly in their scene's text. Every sentence is 2–14 words. No scene runs over 17.1 s.

| Scene | Section | Words | Est. s |
|---|---|---|---|
| S01 lid to glass, die size | turn | 31 | 11.1 |
| S02 the die as a city | basics | 48 | 17.1 |
| S03 one frame's trip | mechanism | 45 | 16.1 |
| S04 zoom down | mechanism | 34 | 12.1 |
| S05 one transistor | mechanism | 35 | 12.5 |
| S06 FinFET vs new transistor, TSMC power figure | mechanism | 45 | 16.1 |
| S07 how small | basics | 42 | 15.0 |
| S08 designing it | turn | 45 | 16.1 |
| S09 building it at TSMC | mechanism | 45 | 16.1 |
| S10 wafer to phone | mechanism | 35 | 12.5 |
| S11 handoff to Act 4 | handoff | 39 | 13.9 |

The first line, "The lid turns to glass.", follows straight on from Act 2's ending. The last line sets up Act 4: "So if the recipe is no secret, why can't anyone copy it?"

I split outline beat 5 into two scenes (S05 the switch, S06 the power saving) so no scene runs over 25 s. That gives 11 scenes.

**New facts in this act** (all sourced in `facts.md`):
- **From Apple:**
  - 2 "super" cores and 4 efficiency cores.
  - A GPU up to 40 % faster than the A19 Pro, and 50 % more memory bandwidth. Both are shown on screen only, not spoken.
- **TSMC's own figure:** at the same speed, 25–30 % less power than its 3 nm N3E process. I read it in Tom's Hardware, not on TSMC's site (see below).
- **From ASML:** EUV light is 13.5 nm, only ASML makes the machines, and there are hundreds of steps. Wafers are 300 mm and are cut with a diamond saw.
- **Scale ladder:** hair, red blood cell and flu virus sizes from a US government nanotechnology site, Wikipedia and a published paper.

**Facts I could not confirm, so they are not in the script:**
- **A20 Pro transistor count:** Apple doesn't publish it, so the voice just says "billions".
- **The real A20 Pro floorplan:** none is public, so the map is tagged "illustration".
- **TSMC's real 2 nm spacing between transistors:** not published. The voice says "tens of nanometers".
- **"Planned years ahead":** I couldn't find a source for Apple's lead time. The voice says "long before any chip exists".
- **Apple's design centres (Israel, Munich):** I couldn't reach a primary source.
- **Which TSMC factory makes the chip:** unknown, so the voice only says "Taiwan". TSMC Arizona isn't planned to make 2 nm chips until 2029, so it isn't mentioned.
- **Directly from TSMC:** TSMC's and AnandTech's sites blocked automated reading. The N2 figures therefore come from Tom's Hardware's table of TSMC's numbers, which is a single source. Wikipedia quotes older, different targets; I didn't use those.

**Decisions for you:**
1. **Johny Srouji:** should his name appear on screen in S08? It isn't spoken, partly because the voice may mispronounce it. By default the card reads "Apple silicon team".
2. **ASML photos for S09:** a `photos.md` with your ASML photos appeared in the folder while I was working.
   - I use the cleanroom photo on "Only ASML makes those machines" and the wafer photo on "Hundreds of steps".
   - I left out the wafer-stage render because it shows EUV light as a beam, which breaks the no-beam rule.
   - "TSMC – Taiwan" is a text card over the 3D wafer, because none of the photos shows TSMC.
3. **S07:** add an on-screen "~45 nm" figure next to "tens of nm"? That number is a roadmap projection, not TSMC's real measurement. By default there is no number.
4. **Length:** if the recorded voice runs long, cut S02's last sentence or S06's "Less heat…" line first.

**What I'm unsure about:**
- **Die size:** "8 by 12 millimeters, the size of a nano-SIM card" relies on TechInsights' estimate, which is labelled as an estimate on screen. A nano-SIM is 12.3 × 8.8 mm.
- **Display and video blocks:** Apple named these for the A15, not specifically the A20 Pro.
- **"Hundreds of dies" per wafer:** this is my own arithmetic, at most about 720.
- **Words to check in the voice take:** "FinFET", "nano-SIM", "13.5" and "8.3".
