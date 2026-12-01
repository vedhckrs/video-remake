# Facts - ios-smooth-act2 ("Open the phone")

All pages read on **1 Dec 2026** with curl (generic user agent) and stripped to text. Confidence scale:
**Apple** = confirmed by Apple / **2 src** = two independent sources / **1 src** = single source / **uncertain**.

## Sources

| # | Source | URL |
|---|---|---|
| A1 | Apple - iPhone 18 Pro tech specs | https://www.apple.com/iphone-18-pro/specs/ |
| A2 | Apple Newsroom - "Apple debuts iPhone 18 Pro and iPhone 18 Pro Max" (Sep 2026) | https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/ |
| A3 | Apple Support - About Face ID advanced technology (published 18 Sep 2026) | https://support.apple.com/en-us/102381 |
| A4 | Apple Platform Security - Face ID and Touch ID security | https://support.apple.com/guide/security/face-id-and-touch-id-security-sec067eb0c9e/web |
| A5 | Apple Platform Security - The Secure Enclave | https://support.apple.com/guide/security/secure-enclave-sec59b0b31ff/web |
| F1 | iFixit - "Inside the tiny unfixable eye: iPhone 18 Pro and Pro Max teardown" (20 Sep 2026) | https://www.ifixit.com/News/119329/inside-the-tiny-unfixable-eye-iphone-18-pro-and-pro-max-teardown |
| T1 | TechInsights - Apple iPhone 18 Pro Max teardown (A3473) | https://www.techinsights.com/blog/apple-iphone-18-pro-max-teardown |
| M1 | MacRumors - iPhone 18 Pro roundup | https://www.macrumors.com/roundup/iphone-18-pro/ |
| R1 | Act 1 reference pack, sections 2-4 (iFixit / TechInsights photos, reference only) | ../ios-smooth-act1/reference_pack.md |

## Facts used in the script

| Scene | Claim (as voiced) | Number | Source | Confidence |
|---|---|---|---|---|
| S02 | Wireless charging coil is built into the back glass panel | - | F1 ("wireless charging coil embedded in the panel itself"); A1 lists MagSafe / Qi2 up to 25W (not voiced) | 1 src (teardown) |
| S02 | Battery is the biggest part inside | - | F1 photos / R1 layout | 1 src (teardown, visual) |
| S02 | Cameras at the top, display at the front | - | F1, R1 | 1 src |
| S03 | Taptic Engine (makes the taps you feel) | - | A1 ("Taptic Engine", recycled tungsten), R1 photo | Apple (name) |
| S03 | Speakers play in stereo | - | A1 "Built-in stereo speaker" | Apple |
| S03 | Three 48 megapixel rear cameras | 3 x 48MP | A1 (48MP Fusion Main, 48MP Fusion Ultra Wide, 48MP Fusion Telephoto) | Apple |
| S03 | Face ID module | - | A1 "Face ID enabled by TrueDepth technology" | Apple |
| S04 | Logic board is a two-layer "sandwich" | 2 | F1 ("board sandwich", "separating the board layers"); R1 two board numbers 820-04304 / 820-04305; T1 names a separate "RF board" | 1 src explicit (iFixit), consistent with T1 |
| S04 | This year the main chip moved to the outside of the sandwich, against the cooling | - | F1 ("The A20 Pro has moved to the outside of the board sandwich"; "sits right up against the new and improved vapor chamber") | 1 src (teardown) + A2 says the chip attaches directly to the vapor chamber |
| S05 | A20 Pro: 6-core CPU | 6 (2 super + 4 efficiency) | A1, A2, M1 | Apple |
| S05 | 7-core GPU | 7 | A1, A2 | Apple |
| S05 | Two 16-core Neural Engines, 32 cores | 2 x 16 = 32 | A2 "Dual 16-core Neural Engine ... includes 32 total cores" | Apple |
| S05 | "just for AI" | - | A2 "accelerates on-device AI models and computational photography" | Apple (paraphrase) |
| S05 | Memory beside the processor, not on top | - | A2 "places the silicon die side by side with the memory"; F1 "Last year's A19 Pro sat inside, with RAM stacked above it" | Apple + 1 src |
| S05 | Chip presses straight onto a vapor chamber with 3x the area of last year's | 3x | A2 "attach directly to a next-generation vapor chamber ... three times more surface area than the previous generation on iPhone 17 Pro" | Apple |
| S05 | Stays fast for longer | (up to 40 % sustained - not voiced) | A2 "up to a 40 percent gain ... highest sustained performance yet" | Apple |
| S06 | C2 = Apple's own 5G modem | - | A2 "C2, Apple's next-generation cellular modem system"; A1 "Apple C2 cellular modem" (iPhone 18 Pro) | Apple |
| S06 | Faster uploads than C1X, 15 % less energy | 15 % | A2 "meaningfully faster uploads when compared to C1X while consuming 15 percent less energy" | Apple |
| S06 | Exception: US iPhone 18 Pro Max uses a Qualcomm modem | - | F1 (all 18 Pro / Pro Max carry C2 "except for the US model 18 Pro Max"); T1 (A3473: Qualcomm Snapdragon X80, SDX80M + SDR875); M1 ("iPhone 18 Pro Max models sold in the United States have a Qualcomm Snapdragon X80 modem"); A1 US specs list the C2 under iPhone 18 Pro only | 2 src (+ Apple by omission) |
| S07 | N1 = Apple's own wireless chip: Wi-Fi 7, Bluetooth 6, Thread | 7 / 6 | A1, A2 ("an Apple-designed wireless networking chip that enables Wi-Fi 7, Bluetooth 6, and Thread") | Apple |
| S08 | Power chips turn the battery into the voltages each part needs | - | T1 (PMICs "manage the multiple power domains required by the processor, memory, and supporting circuitry") | 1 src (Pro Max) - general, no part numbers voiced |
| S08 | Storage chip now inside the sandwich | - | F1 ("NAND storage now sits inside the logic board sandwich") | 1 src (teardown) |
| S08 | Secure Enclave is a vault inside the A20 Pro | - | A5 "a dedicated secure subsystem integrated into Apple systems on chip (SoC) ... isolated from the main processor" | Apple |
| S08 | It guards your most private keys | - | A5 (keys rooted in entropy in its Secure Storage Component; Data Protection); A3 Face ID data "protected with a key available only to the Secure Enclave" | Apple |
| S09 | Dot projector projects thousands of invisible dots | "thousands" | A3 "projecting and analyzing thousands of invisible dots"; A4 "projects and reads thousands of infrared dots" | Apple |
| S09 | Infrared camera now hidden under the screen | - | F1 ("The infrared camera has moved beneath the screen"); M1 ("moving the infrared camera under the display") | 2 src |
| S09 | Depth map (+ 2D infrared image) | - | A3, A4 | Apple |
| S09 | Inside the Secure Enclave, part of the Neural Engine turns it into math and checks the match | - | A3 "A portion of your device's neural engine - protected within the Secure Enclave - transforms the depth map and infrared image into a mathematical representation and compares..."; A4 same for the "Secure Neural Engine" | Apple |
| S09 | Face data never leaves the phone | - | A3 "Face ID data doesn't leave your device ... never backed up to iCloud" | Apple |
| S10 | Next frame "on time" callback | 8.3 ms (Act 1) | Act 1 facts | Apple (Act 1) |

## Checked but NOT used (and why)

- **"More than 30,000 dots"** - Apple's current pages (A3, A4) say only "thousands of invisible dots". The 30,000 figure is not on Apple's current pages -> script says "thousands".
- **"32-core Neural Engine"** as a product name - Apple's name is "Dual 16-core Neural Engine"; "32 total cores" is Apple's count. Script says "two 16-core Neural Engines: 32 cores".
- **Flood illuminator** - none of the current Apple pages (A3, A4), iFixit or MacRumors names a flood illuminator for the iPhone 18 Pro (iFixit: dot projector + selfie camera in the island, IR camera under the display). Where it sits, or how Apple now lights the face for the 2D infrared image, is **uncertain** -> left out of voice and picture.
- **Battery capacity** - Apple publishes no mAh/Wh. iFixit's label on the eSIM 18 Pro: 16.76 Wh (4288 mAh); Pro Max 21.751 Wh (5567 mAh); physical-SIM models smaller; Act 1's pack also records an iFixit spec of 4,056 mAh (probably physical-SIM, uncertain). Sources differ -> not used.
- **RAM size, die size (~98 mm2), transistor count, CPU/GPU floorplan** - not from Apple; die size is a TechInsights estimate; no verified die shot or floorplan exists -> not used; chip internals are drawn as abstract tiles with an illustration tag.
- **Memory type LPDDR5X** - TechInsights only (and in Act 1's pack); fine as a small on-screen label, not voiced.
- **PMIC / NAND / modem part numbers** (STM1A3IP, CP3201A0R4, SDMVIK102, SDX80M, 339M00479) - teardown labels, mostly Pro Max; not voiced, not printed except "Qualcomm" as a word.
- **C2 package marking / size** - not found in any free source -> drawn generic.
- **Upload speed numbers for C2** - Apple says only "meaningfully faster" -> no number.
- **C2 mmWave in the US** - Apple-confirmed but left out to keep S06 short.
- **Secure Exclave** (A3: supplemental image data for Face ID on iPhone 18 Pro is processed in a separate "Secure Exclave") - Apple-confirmed but a second vault would confuse the picture; left out. Ved may want it as an on-screen footnote in S09.
- **Face ID odds "less than 1 in 1,000,000"** (A3) - Apple-confirmed; left out for length. Easy add to S09 if wanted (+11 words).
- **Secure Storage Component** - Apple-confirmed separate part that holds the entropy for keys (A5); its location on the 18 Pro board is unknown -> not drawn as a located chip.

## Uncertainties to keep in mind

1. Board "sandwich": explicitly stated only by iFixit (with photos); no Apple statement. The script says it as fact; the picture carries an illustration tag.
2. "The battery is the biggest part inside" is a teardown observation (iFixit photos), not an Apple statement.
3. Power-chip role comes from TechInsights' Pro Max teardown; assumed the same for the Pro (generic wording only).
4. iFixit's own 18 Pro teardown is what places the coil in the back glass; Apple only lists MagSafe / Qi2.
5. A20 Pro lid colour: gold-toned in iFixit's photo, silver in TechInsights' (Act 1 pack) - lighting or unit difference.

## On-screen "illustration" tags needed

- S01, S02: internal layout and exploded layer order (after iFixit teardown photos; layers simplified).
- S04: board sandwich, contact ring, chip-outside cross-section.
- S05: CPU / GPU / Neural Engine tiles ("not the real die layout"); package cross-section.
- S06: C2 and Qualcomm packages drawn generic.
- S08: positions of power chips, storage, and the Secure Enclave block inside the die ("positions not to scale").
- S09: dot pattern ("real dot pattern differs"), depth map colouring, the "math" grid.
- S10: dive into a stylised die.

## Pronunciation notes (for the voice pass)

- "5G", "C2", "C1X", "N1", "A20 Pro", "Wi-Fi 7", "3D" are kept as written: they read cleanly in captions and these
  tokens are common for the voice model. Watch "C1X" ("C-one-X") and "5G" in the first take; fallback spellings are
  "C one X" and "five G" in the voice text only.
- "48 megapixel" written in words (not "48MP") so it is not read as "M-P".
- "6-core / 7-core / 16-core" keep the hyphen like Act 1's "64-bit".
- S06 says "in the United States" (not "US", which the voice may read as "us"; no "U.S." dots - Act 1's "P.A. Semi" came out rushed).
