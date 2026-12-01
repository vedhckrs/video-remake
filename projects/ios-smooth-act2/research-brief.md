# Brief - Act 2 research and script draft ("Why iOS feels so smooth", Act 2: "Open the phone")

You are the researcher and scriptwriter for Act 2 of a 4-act, 16:9 long-form YouTube explainer (English) about why
iOS feels so smooth. Your work folder is the Act 2 project. You produce two files there: `facts.md` and `script.json`.
The owner (Ved, a senior graphic designer) approves the script before any voice is generated, so write a draft he can
approve with few changes. You are spending his money: read what you need, avoid re-reading big files, finish cleanly.

## Read first (read-only)
- Act 1, approved and final: `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\script.json` - copy its STYLE
  exactly: voice (second person, present tense, calm, confident, short sentences of 4-14 words, plain words first and
  jargon only after the picture), the `scenes[]` shape (`id`, `section`, `bg`, `text`, `keywords`, `visual`), and its
  top-level keys `style`, `output`, `handle`, `voice`, `music`, `gl`. Do NOT copy its `sound` block or `hits` (sound is
  designed later). Act 1 ends: "Eighteen years of work, for one feeling under your thumb. So where does all of it
  actually sit? Let's open the phone." - and the picture ends with the camera pushing inside the real phone.
- The reference pack from Act 1: `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\reference_pack.md`
  (sections 2, 3, 4: iPhone 18 Pro internals / teardown, A20 Pro, C1/C2/N1 - with drawing notes and uncertainties).
- Skill style rules: `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\styles\keyframes-explainer.md`
  (sections "The formula", "World mode", "Landscape 16:9 long-form") and `...\references\ved-preferences.md`.

## Act 2 outline (approved by Ved; you may merge or split scenes if the voice reads better, keep the order)
1. Inside - the camera has just arrived inside the real iPhone 18 Pro; the interior lights up. (No greeting, no recap
   longer than one short sentence.)
2. Layer by layer - the phone separates into its layers: back glass, wireless charging coil, battery, logic board,
   cameras, display.
3. The modules - one job each: battery, Taptic Engine, speakers, camera modules, the Face ID module.
4. The logic board - lifts out and opens into its stacked layers (if the iPhone 18 Pro board is a stacked "sandwich",
   say so only if your sources confirm it).
5. A20 Pro - 6-core CPU, 7-core GPU, 32-core Neural Engine, memory packaged beside the processor (only as confirmed).
6. C2 modem - Apple's own 5G modem, 15 % lower energy use than C1X, with the caveat that the US iPhone 18 Pro Max uses a
   Qualcomm modem (only as confirmed).
7. N1 wireless - Wi-Fi 7, Bluetooth 6, Thread.
8. Power, storage, Secure Enclave - the supporting chips; where your keys and Face ID data live.
9. Face ID - flood illuminator and dot projector -> infrared camera -> depth map -> Neural Engine -> Secure Enclave.
10. Handoff - everything on the board serves one chip; the camera dives toward the A20 Pro for Act 3 ("Into the chip").

## Research (facts.md)
Use bash with `curl -sL -A "Mozilla/5.0"` (generic user agent; send no personal data) to read public pages: Apple's
iPhone 18 Pro tech-specs page and Newsroom release, Apple Platform Security guide (Secure Enclave, Face ID), Apple
support pages, iFixit teardown pages for the iPhone 18 Pro, reputable tech press (MacRumors, AppleInsider, Mac
Observer, TechInsights summaries, The Verge, Ars Technica). Strip HTML to text (python with `-I`, e.g. a small regex /
html.parser script) and read only the relevant parts. If a site blocks automated fetches, move on - do not work around
blocks. Download no files other than web page text.
For every fact you use: the claim, the number, the source URL, the date read, and confidence (confirmed by Apple /
confirmed by two independent sources / single source / uncertain). Prefer Apple's own words. Do NOT invent numbers,
part numbers, die sizes, transistor counts or battery capacities. Where sources disagree (for example battery
capacity), say so and leave it out of the script unless Apple states it. Face ID: use Apple's own phrasing for the dot
projector (e.g. "more than 30,000 invisible dots" only if Apple's current pages still say it). Note anything that
must carry an on-screen "illustration" tag (e.g. internal layout drawn from teardowns, die floorplans).

## Script (script.json)
- Same top-level keys as Act 1 (`id: "ios-smooth-act2"`, `title: "Why iOS feels so smooth - Act 2: Open the phone"`,
  `style: "explainer"`, `handle: null`, `output: {width 1920, height 1080, fps 60}`, `gl: "angle"`, the same `voice`
  block as Act 1 so the voice matches, `music: {"key": "E major"}`), plus `facts_checked_2026_12_01` with one short
  entry per fact group citing the sources (as Act 1 does).
- Length: about 2 min 20 s - 2 min 40 s at Act 1's measured pace of 168 words per minute => 390-450 words total.
- Scenes: 9-11, one per outline beat (merge where natural), each 8-25 s of voice. `bg: "dark"` throughout.
- `keywords`: 2-5 per scene, `"select"` on the numbers, product names and the contrast words; each keyword must appear
  EXACTLY as a whitespace-separated token in that scene's `text` (including its trailing punctuation, e.g. "C2," ).
- `visual`: one detailed paragraph per scene describing what is on screen word by word, following Ved's rules: the real
  iPhone 18 Pro 3D model for the phone (it is exterior only - the internals are a code-built 3D kit made for this act:
  battery, logic board with raised chips, camera modules, Taptic Engine, speakers, Face ID module, charging coil);
  boards, chips and dies drawn with the existing silicon kit; real photos only where a licence allows (via the photo
  layout, with credit). Hard rules for the visuals: no drawn hands, fingers or eyes; no thin glowing lines across the
  picture; no overlaid glow / bloom blobs; no overlapping labels or stamps; radio graphics one signal at a time; smooth
  camera (one eased move per phrase, clean cuts); something visibly changes on almost every spoken word; key content
  inside x 4-96 %, y 5-77 % (captions sit at 80-88 %).
- Numbers: write them as digits in `text` where Act 1 did (it reads cleaner in captions); avoid tricky pronunciations
  (Act 1's "P.A. Semi" came out rushed - prefer words the voice says cleanly; e.g. "five G" may be safer than "5G" -
  decide per case and note it).
- First sentence continues straight from Act 1's last line ("Let's open the phone."); the last scene sets up Act 3
  ("Into the chip": how the A20 Pro is designed and made, down to the transistor and the factory).

## Finish
1. Validate: `script.json` parses; every keyword is a token of its scene text; total words and per-scene words and
   estimated seconds at 168 wpm (print a table).
2. Write `facts.md` (sources table + uncertainties list) and a short `script_table.md`: scene | section | voice text |
   visual (one line) | est. seconds - this is what Ved reads.
3. Final reply: total words and estimated length, the list of facts you could NOT confirm and therefore left out, any
   decision Ved should make, and a short note on anything you are unsure about. No other files.
