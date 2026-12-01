# research-script - API agent report

spent $1.86 (act ledger: D:\VideoBlueprint\remakes\api_ledger\ios-smooth-act2.json)

I've written the Act 2 script draft, `facts.md` and the review table. It comes to **429 words, about 2 min 33 s** at 168 words per minute, which is inside the 390–450 word target.

**Files** (in `projects/ios-smooth-act2/`):
- **`script.json`** – 10 scenes, all `bg: "dark"`, with the same top-level keys as Act 1, the same `voice` block, `music: {"key": "E major"}` and `facts_checked_2026_12_01`. There is no `sound` block and no `hits`. It replaced a placeholder template that was already in the folder.
- **`facts.md`** – the sources, a fact table (scene, claim, number, source, confidence; all read 1 Dec 2026), facts I left out and why, uncertainties, which scenes need an "illustration" tag, and pronunciation notes.
- **`script_table.md`** – scene | section | voice text | one-line visual | words | seconds. This is the one for Ved to read.

**Checks:** `script.json` parses and every keyword is a token of its scene's text. Sentences are 2–14 words, and the first line follows straight on from Act 1. Scene lengths at 168 wpm:

| Scene | Words | Est. s |
|---|---|---|
| S01 arrival | 27 | 9.6 |
| S02 layers | 46 | 16.4 |
| S03 modules | 42 | 15.0 |
| S04 board | 40 | 14.3 |
| S05 A20 Pro | 60 | 21.4 |
| S06 C2 | 35 | 12.5 |
| S07 N1 | 23 | 8.2 |
| S08 support chips | 49 | 17.5 |
| S09 Face ID | 66 | 23.6 |
| S10 handoff | 41 | 14.6 |

S07 is close to the 8-second minimum.

**Facts I could not confirm, so they are left out:**
- **"More than 30,000 dots":** Apple's current pages say only "thousands of invisible dots", so the script uses that.
- **Flood illuminator:** no current Apple page or teardown mentions it for the iPhone 18 Pro, so it's not in the Face ID chain.
- **Battery capacity:** Apple gives no figure. iFixit's battery labels show 4,288 mAh (eSIM Pro) and 5,567 mAh (Pro Max), while another iFixit figure says 4,056 mAh.
- **Not from Apple, so not used:** RAM size, die size, transistor count, chip floorplan, C2 upload speed and all part numbers.

**Changes to the approved outline that Ved should know about:**
- **The Secure Enclave is not a separate chip on the board.** Apple says it is built into the A20 Pro itself. Scene 8 says "a vault inside the A20 Pro itself".
- **"32-core Neural Engine" isn't Apple's name.** Apple calls it a "Dual 16-core Neural Engine" with 32 cores in total, so the script says "two 16-core Neural Engines: 32 cores".
- **Qualcomm in the US Pro Max** is confirmed by iFixit, TechInsights and MacRumors, and Apple's US specs list the C2 for the iPhone 18 Pro only.

**Decisions for Ved:**
1. **Pronunciation:** "5G", "C1X", "Wi-Fi 7" and "3D" are written as digits for clean captions. If the voice stumbles, use "five G" and "C one X" in the voice text. Scene 6 says "in the United States" rather than "US", so the voice won't read it as the word "us".
2. **Optional additions** (both confirmed by Apple):
   - "Less than 1 in a million" odds for Face ID: about 11 more words in S09.
   - Apple's separate "Secure Exclave" for the iPhone 18 Pro's extra Face ID image data: could be an on-screen footnote.
3. **Licences:** the Qualcomm name appears as plain text. Using its logo needs a licence check.

**What I'm less sure about:**
- **Single-source claims:** the stacked board ("sandwich"), the storage chip inside it and the charging coil built into the back glass come only from iFixit's teardown. The power-chip line comes only from TechInsights, and only for the Pro Max. Each scene showing them carries an illustration tag.
- **Unsourced wording:** "the biggest part inside" (battery) and "nothing in here is wasted" are my own descriptive lines, not statements from a source.
- **Visuals are untested:** the visual paragraphs follow Ved's rules on paper, including a featureless head form with no eyes in S09. Nothing has been rendered yet.

I used a temporary scratch folder for the downloaded page text; it is gone now. The work folder has only the three deliverables plus the files that were already there.
