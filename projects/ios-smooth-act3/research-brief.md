# Brief - Act 3 research and script draft ("Why iOS feels so smooth", Act 3: "Into the chip")

You are the researcher and scriptwriter for Act 3 of a 4-act, 16:9 long-form YouTube explainer (English) about why
iOS feels so smooth. Your work folder is the Act 3 project. You produce `facts.md`, `script.json` and
`script_table.md` there. The owner (Ved, a senior graphic designer) approves the script before any voice is
generated, so write a draft he can approve with few changes. You are spending his money: read what you need, avoid
re-reading big files, finish cleanly.

## Read first (read-only)
- Act 1 and Act 2, both approved and final:
  `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\script.json` and `...\ios-smooth-act2\script.json`.
  Copy their STYLE exactly: voice (second person, present tense, calm, confident, short sentences of 4-14 words, plain
  words first and jargon only after the picture), the `scenes[]` shape (`id`, `section`, `bg`, `text`, `keywords`,
  `visual`), and the top-level keys of Act 2 (`style`, `output`, `handle`, `voice`, `music`, `gl`). Do NOT copy the
  `sound` block, `hits` or scene `section`-driven music data (sound is designed later; you still set `section`).
- Act 2 ends: "Battery, modem, radios, cameras, vault. Every part on this board serves one chip. The one that decides
  if your next frame is on time. So how do you design and build a chip like that? Let's go inside the A20 Pro." The
  picture ends with one continuous camera push into the A20 Pro's die. Act 3's first line continues from there.
- DO NOT REPEAT what the earlier acts already said: Act 1 told the frame deadline (120 Hz, 8.3 ms), the render server,
  the chip history (P.A. Semi, A4, A7, A11, M1, C1, N1) and "125 million dollars a day on research" with the FY2026
  $45.77 billion footnote. Act 2 told the A20 Pro's core counts (6-core CPU, 7-core GPU, two 16-core Neural Engines =
  32), memory beside the processor, the vapor chamber, C2, N1, Secure Enclave and Face ID. Act 3 may REFER back in a
  few words ("remember the 8.3 millisecond deadline?") but must add new information.
- Reference pack: `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\reference_pack.md` sections 3 (A20 Pro
  package and die: TechInsights die estimate about 8.0 x 12.3 mm, about 98 mm2, TSMC N2), 8 (2 nm gate-all-around
  nanosheet transistor) and 9 (wafer, EUV) - with drawing notes and uncertainties.
- Skill style rules: `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\styles\keyframes-explainer.md`
  (sections "The formula", "World mode", "Landscape 16:9 long-form") and `...\references\ved-preferences.md`.

## Act 3 outline (approved by Ved; you may merge or split scenes if the voice reads better, keep the order)
1. The dive - continuing Act 2's push: the lid turns to glass, the die appears beside its memory; how big the die is
   (only as confirmed or clearly labelled as an estimate).
2. The die as a city - the floorplan: CPU, GPU, Neural Engine, cache, display engine and media blocks, as a map
   (die floorplans are illustrations - say "illustration" on screen).
3. One frame's trip across the chip - Act 1's race now on silicon: the touch is processed on a CPU core, the GPU paints
   the frame, the display engine sends it to the screen, all inside the deadline. Only claims that are standard and
   safe (no invented internal bus names).
4. Zoom down - GPU block -> core -> logic -> transistors; how many transistors the A20 Pro has ONLY if a reliable
   source states it (Apple or two independent sources); otherwise say "billions" without a number.
5. One 2 nm transistor - a switch; the gate wraps all four sides of stacked silicon nanosheets (gate-all-around), so it
   leaks less and switches with less power than the older FinFET; less heat means it stays fast, frames stay on time.
   Use TSMC's own published N2 vs N3E claims (speed / power / density) only if you read them on TSMC's or reputable
   press pages; say which node it is compared with.
6. How small - a scale ladder (hair, red blood cell, virus, transistor features) with honest wording: "2 nanometer" is
   the name of the manufacturing generation, not one measured length. Use only sizes from good sources.
7. Designing it - how a chip like this is designed: architects plan it years ahead; engineers describe it in code,
   simulate and verify it before any silicon exists; the finished design is sent to the factory ("tape-out"). Only
   general, well-sourced facts about Apple's process (e.g. Apple's chip team, Johny Srouji, Israel/US design centers)
   - no invented team sizes or timelines.
8. Building it at TSMC - a 300 mm silicon wafer; patterns printed layer by layer with EUV light (13.5 nm wavelength)
   by machines from ASML; hundreds of process steps over weeks to months; where A20 Pro wafers are made (Taiwan;
   mention TSMC Arizona ONLY if a source says Apple's A20 / N2 chips are made there - otherwise do not).
9. Wafer -> chip -> phone - the wafer is cut into dies, each is tested, packaged with its memory side by side (the
   package type as confirmed in the reference pack: wafer-level multi-chip module), and placed on the board.
10. Handoff to Act 4 - one short beat on why this matters for smoothness (the chip and iOS are designed by the same
   company for each other), then the question Act 4 answers: why nobody can simply copy it. Act 4 covers hardware +
   software made together, developer tools (Swift, Metal, Core ML), competitors, patents and the ecosystem - set it up,
   do not start it. Do not repeat the R&D counter; if money is mentioned, use one new angle or leave it out.

## Research (facts.md)
Use bash with `curl -sL -A "Mozilla/5.0"` (generic user agent; send no personal data) to read public pages: Apple
Newsroom (A20 Pro / iPhone 18 Pro release), Apple's iPhone 18 Pro tech specs, TSMC's N2 technology page and press
releases, ASML's EUV pages, reputable press (AnandTech archive, Tom's Hardware, Ars Technica, The Verge, MacRumors,
AppleInsider, TechInsights summaries, IEEE Spectrum) and Wikipedia only to find primary sources. Strip HTML to text
(python with `-I`, a small regex / html.parser script) and read only the relevant parts. If a site blocks automated
fetches, move on - do not work around blocks. Download no files other than web page text.
For every fact you use: the claim, the number, the source URL, the date read, and confidence (confirmed by Apple /
confirmed by two independent sources / single source / uncertain). Prefer Apple's and TSMC's own words. Do NOT invent
numbers, transistor counts, die sizes, timelines or team sizes. Where sources disagree, say so and leave it out of the
script unless a primary source states it. Note anything that must carry an on-screen "illustration" tag.

## Script (script.json)
- Same top-level keys as Act 2 (`id: "ios-smooth-act3"`, `title: "Why iOS feels so smooth - Act 3: Into the chip"`,
  `style: "explainer"`, `handle: null`, `output: {width 1920, height 1080, fps 60}`, `gl: "angle"`, the SAME `voice`
  block as Act 2 so the voice matches, the same `music` key as Act 2), plus `facts_checked_2026_12_02` with one short
  entry per fact group citing the sources.
- Length: about 2 min 20 s - 2 min 40 s at the measured pace of 168 words per minute => 390-450 words total.
- Scenes: 9-11, one per outline beat (merge where natural), each 8-25 s of voice. `bg: "dark"` throughout. `section`
  per scene from: turn, promise, basics, mechanism, history, handoff (as Act 2 uses them).
- `keywords`: 2-5 per scene, `"select"` on the numbers, product names and the contrast words; each keyword must appear
  EXACTLY as a whitespace-separated token in that scene's `text` (including its trailing punctuation).
- `visual`: one detailed paragraph per scene describing what is on screen word by word, following Ved's rules:
  the real iPhone 18 Pro 3D model for any phone; the approved 3D internals kit (board, A20 Pro package with a lid that
  can turn to glass, memory beside the die, vapor chamber); the 2D silicon kit for dies and floorplans
  (`DieFloorplan`, `PackageStack`, `NanosheetFET`); the 3D transistor kit (`Transistor3D`, gate-all-around switch); a
  new 3D wafer kit (to be built for this act: 300 mm wafer with dies and a rainbow sheen, layer-by-layer exposure
  shown ON the wafer, dicing into dies); real photos only where a licence allows (photo layout with a small credit;
  a premium non-AI stock photo of a cleanroom or wafer is acceptable for scene 8). Hard rules: no drawn hands, fingers
  or eyes; no thin glowing lines across the picture (signals travel as blocks lighting in turn, not as lines); no
  light beams or glow / bloom blobs (EUV exposure is shown by the pattern appearing on the wafer, not by a beam); no
  overlapping labels or stamps; one signal at a time; smooth camera (one eased move per phrase, clean cuts); something
  visibly changes on almost every spoken word; key content inside x 4-96 %, y 5-77 % (captions sit at 80-88 %).
- Numbers: write them as digits in `text` where Acts 1-2 did; avoid tricky pronunciations (note per case, e.g.
  "2 nanometer", "13.5 nanometers", "EUV" - prefer words the voice says cleanly).
- First sentence continues straight from Act 2's last line ("Let's go inside the A20 Pro."); the last scene sets up
  Act 4 ("Why nobody copies it").

## Finish
1. Validate: `script.json` parses; every keyword is a token of its scene text; total words and per-scene words and
   estimated seconds at 168 wpm (print a table).
2. Write `facts.md` (sources table + uncertainties list) and a short `script_table.md`: scene | section | voice text |
   visual (one line) | est. seconds - this is what Ved reads.
3. Final reply: total words and estimated length, the facts you could NOT confirm and therefore left out, any
   decision Ved should make, and a short note on anything you are unsure about. No other files.
