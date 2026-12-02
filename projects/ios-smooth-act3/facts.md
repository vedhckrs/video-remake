# Facts - ios-smooth-act3 ("Into the chip")

All pages read on **2 Dec 2026** with curl (generic user agent) and stripped to text. Confidence scale:
**Apple** = confirmed by Apple / **2 src** = two independent sources / **1 src** = single source / **uncertain**.
Blocked for automated reads (not worked around): tsmc.com and pr.tsmc.com (403 / browser check), anandtech.com
(browser check), ncbi.nlm.nih.gov Bookshelf, britannica.com.

## Sources

| # | Source | URL |
|---|---|---|
| A1 | Apple Newsroom - "Apple debuts iPhone 18 Pro and iPhone 18 Pro Max" (9 Sep 2026) | https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/ |
| A2 | Apple - iPhone 18 Pro tech specs | https://www.apple.com/iphone-18-pro/specs/ |
| A3 | Apple Newsroom - "Johny Srouji named Apple's Chief Hardware Officer" (20 Apr 2026) | https://www.apple.com/newsroom/2026/04/johny-srouji-named-apples-chief-hardware-officer/ |
| A4 | Apple Leadership - Johny Srouji | https://www.apple.com/leadership/johny-srouji/ |
| A5 | Apple Newsroom - iPhone 13 Pro launch (Sep 2021; A15 display engine, video encoders) | https://www.apple.com/newsroom/2021/09/apple-unveils-iphone-13-pro-and-iphone-13-pro-max-more-pro-than-ever-before/ |
| T1 | TechInsights - Apple A20 Pro TSMC 2nm processor analysis (free summary) | https://www.techinsights.com/blog/apple-a20-pro-tsmc-2nm-processor-analysis |
| H1 | Tom's Hardware - "TSMC begins quietly volume production of 2nm-class chips" (A. Shilov, 29 Dec 2025) | https://www.tomshardware.com/tech-industry/semiconductors/tsmc-begins-quietly-volume-production-of-2nm-class-chips-first-gaa-transistor-for-tsmc-claims-up-to-15-percent-improvement-at-iso-power |
| S1 | ASML - EUV lithography systems | https://www.asml.com/en/products/euv-lithography-systems |
| S2 | ASML - Light & lasers | https://www.asml.com/en/technology/lithography-principles/light-and-lasers |
| S3 | ASML - How microchips are made | https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made |
| S4 | ASML story - "6 crucial steps in semiconductor manufacturing" (updated 4 Oct 2023) | https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps |
| E1 | IEEE Spectrum - "A Better Way to Measure Progress in Semiconductors" (2020) | https://spectrum.ieee.org/a-better-way-to-measure-progress-in-semiconductors |
| N1 | US National Nanotechnology Initiative - "Just how small is nano?" | https://www.nano.gov/about-nanotechnology/just-how-small-is-nano |
| P1 | Bouvier & Palese, "The biology of influenza viruses", Vaccine 2008 (PMC) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3074182/ |
| Y1 | Synopsys - "What is functional verification?" (May 2025) | https://www.synopsys.com/glossary/what-is-functional-verification.html |
| W1 | Wikipedia - Apple A20 (pointer to A1/A2; states count not published) | https://en.wikipedia.org/wiki/Apple_A20 |
| W2 | Wikipedia - 2 nm process (IRDS 2021 table) | https://en.wikipedia.org/wiki/2_nm_process |
| W3 | Wikipedia - TSMC Arizona | https://en.wikipedia.org/wiki/TSMC_Arizona |
| W4 | Wikipedia - Integrated circuit design / Tape-out | https://en.wikipedia.org/wiki/Integrated_circuit_design , https://en.wikipedia.org/wiki/Tape-out |
| W5 | Wikipedia - Red blood cell / SIM card | https://en.wikipedia.org/wiki/Red_blood_cell , https://en.wikipedia.org/wiki/SIM_card |

## Facts used in the script

| Scene | Claim as voiced / shown | Number | Source | Confidence |
|---|---|---|---|---|
| S01 | Die sits side by side with its memory (not stacked) | - | A1, T1 | Apple |
| S01 | Die about 8 by 12 mm (on screen 8.0 x 12.3 mm, ~98 mm2, **"TechInsights estimate"**) | 8.0 x 12.3 mm, 98.2 mm2 | T1 | 1 src (estimate) |
| S01 | Same size as a nano-SIM card | nano-SIM 12.3 x 8.8 mm (ETSI TS 102 221 V11) | W5 | 1 src for a standard size; comparison is ours |
| S02 | CPU = 2 super cores + 4 efficiency cores | 2 + 4 | A2 (T1 agrees: 2 performance + 4 efficiency) | Apple |
| S02 | GPU up to 40 % faster than A19 Pro (on screen only) | 40 % | A1 | Apple |
| S02 | Cache blocks on the die | - | T1 (L2 per performance core, shared banks for efficiency cores) | 1 src |
| S02 | Display engine and video blocks (A-series) | - | A5 (named for A15; not restated for A20 Pro) | Apple (for the A-series) |
| S02 | Floorplan positions | - | none public | **illustration tag** |
| S03 | 8.3 ms deadline (callback to Act 1) | 8.3 ms | Act 1 | Act 1 |
| S03 | 50 % more memory bandwidth than A19 Pro (on screen only) | 50 % | A1 (T1: 96-bit LPDDR5X, preliminary - not used) | Apple |
| S03 | Order CPU -> memory -> GPU -> display engine | - | standard pipeline, Act 1 S04 | general |
| S04 | Apple does not publish the transistor count; voiced "billions" | - | A1/A2 (no count), W1; S4 "one chip can contain billions" | Apple (absence) + 2 src |
| S05 | N2 = TSMC's first gate-all-around nanosheet node; gate surrounds stacked sheets on all four sides | - | T1, H1 | 2 src |
| S06 | FinFET gate covers three sides | - | E1 (tri-gate), H1 contrast | 2 src (textbook) |
| S06 | GAA = better control, less leakage | - | T1, H1 | 2 src |
| S06 | N2 vs N3E: 25-30 % less power at the same speed (also 10-15 % faster at same power, 1.15x density - not voiced) | 25-30 % | H1 quoting TSMC; TSMC page blocked | 1 src (press quoting TSMC) |
| S07 | Human hair about 80,000 nm wide | 80,000-100,000 nm | N1 | 1 src (government) |
| S07 | Red blood cell about 7,000 nm | 6.2-8.2 um | W5 | 1 src (textbook value) |
| S07 | Flu virus about 100 nm | "on the order of 100 nm" | P1 (W: 80-120 nm) | 2 src |
| S07 | "2 nm" is a generation name, not a measured length | - | E1, W2 | 2 src |
| S07 | Switches sit tens of nanometers apart | IRDS 2021: ~45 nm gate pitch for the "2 nm" label; TSMC N3: 45 nm | W2 (IRDS), E1 (5 nm gen: 48 nm) | 2 src for "tens"; N2's real pitch **not public** |
| S08 | Design flow: architecture -> code (hardware description language) -> simulation/verification -> tape-out = design sent to the fab | - | W4, Y1 | 2 src (general) |
| S08 | Apple's own silicon team | Srouji leads hardware incl. Apple silicon; joined 2008 to lead A4 | A3, A4 | Apple |
| S09 | TSMC makes N2 in Taiwan (volume production since Q4 2025, Fab 22 near Kaohsiung; Fab 20 Hsinchu next) | - | H1; W3 (Arizona 2 nm only from 2029) | 2 src (indirect for A20 Pro itself) |
| S09 | 300 mm wafer is the most common size | 300 mm | S4 (and Act 1 pack sec. 9) | 2 src |
| S09 | EUV light, 13.5 nm wavelength; unique to ASML; used for the most critical layers | 13.5 nm | S1, S2, S3 | 1 src (primary, ASML) |
| S09 | Hundreds of steps, over months | "hundreds of steps" (S3) / "thousands of steps ... more than three months" (S4) | S3, S4 | 1 src (ASML, two pages) |
| S10 | Wafer cut into dies with a diamond saw | - | S4 | 1 src (primary) |
| S10 | Hundreds of dies per wafer | our arithmetic: 300 mm wafer = 70,686 mm2 / 98 mm2 = at most ~720 | calc from T1 | estimate - voiced as "hundreds" only |
| S10 | Each die tested before packaging | - | W (Wafer testing), S4 ("testing") | 2 src (general) |
| S10 | Package = wafer-level multi-chip module, die and memory side by side | - | T1, A1 | Apple + 1 src |
| S11 | Apple designs chip features to work with iOS (display engine + GPU "custom designed to operate with iOS 15") | - | A5; A3 (hardware team works closely with software engineering) | Apple |

## Not confirmed - left out of the script

- **A20 Pro transistor count**: Apple has not published it; no two independent sources. Voiced as "billions" only.
- **A real A20 Pro floorplan** (where blocks sit): only TechInsights' paywalled report and an unverified pre-launch leak. Map is an illustration.
- **TSMC N2 physical dimensions** (gate pitch, metal pitch, sheet thickness): not in any free source. The IRDS 45 nm figure is a roadmap projection for the "2 nm" label, not TSMC's N2 - voiced as "tens of nanometers".
- **"Architects plan it years ahead"**: no Apple or reliable source found for Apple's lead time (interviews with Srouji could not be reached). Voiced as "long before any chip exists".
- **Apple design centres** (Israel - Herzliya/Haifa, Munich, US sites): could not reach a primary source (Apple's 2021 Munich release URL returned 404). Left out.
- **TSMC Arizona making A20 Pro / N2**: TSMC Arizona targets 2 nm for 2029 (W3), so not mentioned.
- **Which TSMC fab makes A20 Pro**: not stated by Apple or TSMC; only "Taiwan" is voiced.
- **Days / weeks per wafer for N2**: ASML gives "more than three months" (design to production) and "up to four months" on two pages - voiced only as "over months".
- **EUV tin-plasma detail** (laser hits tin drops 50,000 times a second, S2): confirmed by ASML but cut for length and because it invites a glow/beam visual.
- **CPU "up to 20 percent faster"** (Wikipedia citing Apple) and the 96-bit LPDDR5X interface (T1, preliminary): not needed.
- **TSMC's N2 numbers directly from TSMC**: tsmc.com blocked automated reads; the figures come from Tom's Hardware's table of TSMC data. Wikipedia's 2 nm page quotes different, older N2 targets (20-30 % power, >20 % density, backside power) - the Tom's Hardware figures match TSMC's 2023-2025 statements and were used.

## On-screen tags required

- S01: "about 98 mm2 - TechInsights estimate".
- S02, S03 (same map), S08 (blueprint): "illustration - not Apple's real floorplan".
- S04, S05, S06: "illustration" (transistor field, stretched-proportion 3D device, cross-sections).
- S06: footnote "N2 vs N3E, same speed. Source: TSMC, via Tom's Hardware".
- S07: small source line (NNI; Bouvier & Palese 2008; IRDS via IEEE Spectrum); "2 nm = name of the generation".
- S08: placeholder code is invented - "illustration".
- S09: ASML photos (photos.md) unaltered with "Source: ASML"; "13.5 nm - ASML".

## Pronunciation notes

- "A20 Pro" as in Acts 1-2. "8.3" (eight point three), "13.5" (thirteen point five) - check both in the take.
- "FinFET" (fin-fet), "TSMC", "ASML", "EUV" spelled out - the voice handled "TSMC"/"Qualcomm"-style names in Act 2; listen for "FinFET".
- "nano-SIM" (nano sim). "tape-out" (tape out). "gate-all-around" should read as three words.
- Johny Srouji is NOT voiced (name risk); on screen only if Ved wants it.
