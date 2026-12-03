# Brief - Act 4 research and script draft ("Why iOS feels so smooth", Act 4: "Why nobody copies it")

You are the researcher and scriptwriter for Act 4, the LAST act of a 4-act, 16:9 long-form YouTube explainer (English)
about why iOS feels so smooth. Your work folder is `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act4`. You
produce `facts.md`, `script.json` and `script_table.md` there. The owner (Ved, a senior graphic designer) approves the
script before any voice is generated, so write a draft he can approve with few changes.

## Read first (read-only)
- Acts 1-3, approved: `D:\VideoBlueprint\remakes\engine\projects\ios-smooth-act1\script.json`, `...act2\script.json`,
  `...act3\script.json`. Copy their STYLE exactly: voice (second person, present tense, calm, confident, short
  sentences of 4-14 words, plain words first and jargon only after the picture), the `scenes[]` shape (`id`,
  `section`, `bg`, `text`, `keywords`, `visual`), and the top-level keys of Act 3 (`style`, `output`, `handle`, `voice`,
  `music`, `gl`). Do NOT copy `sound`, `hits` or anything sound-related (sound is designed later; you still set `section`).
- Act 3 ends: "But a fast chip alone doesn't make a phone smooth. Apple designs the chip and iOS together, for each
  other. One goal: the next frame, on time. So if the recipe is no secret, why can't anyone copy it?" The picture ends
  on the real iPhone scrolling beside a second, dark, empty iPhone. Act 4's first line answers from there.
- DO NOT REPEAT: Act 1 told the 8.3 ms / 120 Hz deadline, the render server (animations run outside the app), the chip
  history (P.A. Semi 2008 $278M, A4, A7, A11, M1, C1, N1) and "125 million dollars a day on research". Act 2 told the
  A20 Pro core counts, memory beside the processor, the vapor chamber, C2, N1, Secure Enclave, Face ID. Act 3 told the
  die floorplan, transistors, gate-all-around, TSMC N2 -25-30 % power, design/tape-out, the wafer, EUV/ASML, dicing.
  Act 4 may REFER back in a few words ("remember the render server?") but must add new information.
- Skill style rules: `C:\Users\VED\Documents\Local\Reverse\video-remake\skills\video-remake\references\styles\keyframes-explainer.md`
  ("The formula", "World mode", "Landscape 16:9 long-form") and `...\references\ved-preferences.md`.

## Act 4 outline (approved by Ved; merge or split scenes if the voice reads better, keep the order)
1. The parts are for sale - other phones also have fast chips and high-refresh (120 Hz or faster) screens (only claims
   you can source; name devices/brands only with a source).
2. One company, the whole stack - Apple designs the chip, the operating system and the developer tools.
3. The other model - Android: Google writes the system; many companies build phones; chips come from several
   companies (e.g. Qualcomm Snapdragon, MediaTek, Samsung Exynos, Google Tensor). Fair and neutral: a different model,
   not "worse". Each maker adapts the system to its own hardware. No "laggy" claims.
4. Tuned for a few chips - each iOS release targets a small set of Apple chips (use a sourced fact, e.g. which iPhones
   a current iOS version supports, if found on Apple's pages).
5. Tools that speak the chip - Swift (language), Metal (direct access to the GPU), Core ML (runs models on the Neural
   Engine / CPU / GPU). Years introduced only if sourced (Apple Developer / Newsroom).
6. Apps get the smoothness for free - apps built with Apple's frameworks (e.g. SwiftUI / Core Animation) hand their
   animations to the system's render server (Act 1 callback, a few words). Only claims Apple's documentation supports.
7. The same chips everywhere - the same Apple silicon family runs iPhone, iPad and Mac (sourced; e.g. Apple's
   "Apple silicon" pages); one toolchain for all.
8. Time and scale - the head start (years, without repeating Act 1's dates), Apple's patents in this area ONLY with a
   reliable count or a reliable general statement, and first access to TSMC's newest node ONLY if two reputable sources
   report it (say "reportedly" if press-only). If unconfirmed, leave it out. Do not repeat the R&D money.
9. The answer - one line: chip, system and tools made by one company, for each other; that's why the next frame is on
   time. Callback to the 8.3 ms deadline in a few words.
10. Ending - closes the WHOLE film: back to the scroll from Act 1, every frame on time; last line lands the title idea
   ("That's why iOS feels so smooth" or a better line). No channel name, no "subscribe".

## Research (facts.md)
Use the WebFetch tool (or bash `curl -sL -A "Mozilla/5.0"`; send no personal data) to read public pages: Apple
Newsroom, Apple Developer (Swift, Metal, Core ML, SwiftUI, Core Animation docs), Apple's iOS compatibility / tech specs
pages, Android / Google developer pages (source.android.com, developer.android.com), Qualcomm / MediaTek / Samsung /
Google Pixel pages, TSMC, and reputable press (Reuters, Bloomberg summaries, The Verge, Ars Technica, AnandTech archive,
Tom's Hardware, MacRumors, AppleInsider, IEEE Spectrum). Wikipedia only to find primary sources. If a site blocks
automated fetches, move on - do not work around blocks. Download no files other than page text.
For every fact: claim, number, source URL, date read, confidence (confirmed by Apple / two independent sources / single
source / uncertain). Prefer primary sources. Do NOT invent numbers, dates, patent counts or market shares. Where
sources disagree, say so and leave it out unless a primary source states it. Note anything needing an 'illustration' tag.

## Script (script.json)
- Same top-level keys as Act 3 (`id: "ios-smooth-act4"`, `title: "Why iOS feels so smooth - Act 4: Why nobody copies
  it"`, `style: "explainer"`, `handle: null`, `output: {width 1920, height 1080, fps 60}`, `gl: "angle"`, the SAME
  `voice` and `music` blocks as Act 3), plus `facts_checked_2026_12_02` with one short entry per fact group.
- Length: about 2 min 40 s - 2 min 55 s at 168 words per minute => 440-490 words total.
- Scenes: 9-11, one per outline beat (merge where natural), each 8-25 s of voice. `bg: "dark"` throughout. `section`
  per scene from: turn, promise, basics, mechanism, history, handoff (the last scene: handoff).
- `keywords`: 2-5 per scene, on the numbers, product names and contrast words; each keyword must appear EXACTLY as a
  whitespace-separated token in that scene's `text` (including trailing punctuation).
- `visual`: one detailed paragraph per scene, word by word, following Ved's rules and these decisions:
  - Kits: the real iPhone 18 Pro 3D model (`PhoneShot`) for any iPhone - the dark second phone is a real PhoneShot
    with the screen off; the code-built MacBook (`MacShot`) for a Mac; the 3D internals kit; the 2D silicon kit
    (`DieFloorplan` with Act 3's colours: CPU blue, GPU green, Neural Engine amber, cache violet); and a NEW 3D
    "glass layer stack" kit (being built: stacked glass slabs labelled chip / iOS / frameworks / apps that can light,
    separate, misalign slightly to show a fit gap, carry small logos). No iPad model exists - an iPad may only appear if
    the visual can use a flat code-drawn tablet silhouette tagged clearly, or leave it as text.
  - Logos (Ved approved): real logos from Simple Icons, small and clean - Apple, Swift, Android, Google, Qualcomm,
    Samsung, MediaTek if present. Metal and Core ML have no official logo: text cards. TSMC plain text.
  - Rivals named plainly and fairly; no benchmark or "laggy" claims.
  - Ending: the film title card only, no channel name or handle.
  - Hard rules: no drawn hands, fingers, eyes or faces; no thin glowing lines across the picture (signals travel as
    blocks lighting in turn); no light beams or glow / bloom blobs; no overlapping labels; no rubber stamps; one signal
    at a time; smooth camera (one eased move per phrase, clean cuts); something visibly changes on almost every spoken
    word; key content inside x 4-96 %, y 5-77 % (captions sit at 80-88 %).
- Numbers as digits in `text` where Acts 1-3 did; note tricky pronunciations (e.g. "Core ML", "SwiftUI", "Exynos").
- First sentence answers Act 3's last question; the last scene ends the film.

## Finish
1. Validate: `script.json` parses; every keyword is a token of its scene text; print total words, per-scene words and
   estimated seconds at 168 wpm.
2. Write `facts.md` (sources table + uncertainties) and a short `script_table.md`: scene | section | voice text |
   visual (one line) | est. seconds - this is what Ved reads.
3. Rules: write ONLY those three files in the Act 4 project folder. No git, nothing paid, never read or print API keys.
4. Final reply: total words and length, facts you could NOT confirm and left out, decisions for Ved, and doubts.
