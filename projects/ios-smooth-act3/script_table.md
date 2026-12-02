# Act 3 "Into the chip" - script for approval

Pace 168 wpm. Voice and music as Act 2. Continues from Act 2's last line: "Let's go inside the A20 Pro."

| Scene | Section | Voice text | Visual (one line) | Words | Est. s |
|---|---|---|---|---|---|
| S01 | turn | The lid turns to glass. Inside, the die sits beside its memory. It's about 8 by 12 millimeters. The size of a nano-SIM card. Every frame you see is made here. | 3D package: lid turns to glass; die + memory side by side; 8.0 x 12.3 mm brackets ('TechInsights estimate'); nano-SIM card slides in at scale | 31 | 11.1 |
| S02 | basics | Up close, the die is a city. Each district has one job. The CPU: two super cores for heavy work, four efficiency cores for the rest. The GPU draws what you see. The Neural Engines run AI. Cache keeps data close. Smaller blocks drive the display and video. | DieFloorplan as a city map (tag 'illustration'): districts colour in as named - 2 super + 4 efficiency cores, GPU (+40 % card), Neural Engines, cache, display/video | 48 | 17.1 |
| S03 | mechanism | Remember the 8.3 millisecond deadline? Here it is on silicon. Your finger moves. A CPU core works out what changes. Data streams in from the memory next door. The GPU paints the frame. The display engine sends it to the screen. On time. Then again. | Same map: 8.3 ms timer drains; blocks light one at a time CPU -> memory/cache -> GPU -> display engine; frame tile to screen icon; tick | 45 | 16.1 |
| S04 | mechanism | Zoom into one GPU core. It's built from logic: tiny circuits that add, compare and choose. Zoom again. Each circuit is made of switches called transistors. Apple doesn't say how many. But it's billions. | One NanoZoom dive: GPU core -> logic cells (add / compare / choose) -> transistor field; counter '?' -> 'billions' | 34 | 12.1 |
| S05 | mechanism | Here's one: a switch. Voltage on the gate turns the current on or off. The channel is a stack of thin silicon sheets. The gate wraps all four sides of each one. That's called gate-all-around. | Transistor3D: switch on/off (channel tint fills/empties), orbit to the cut face, gate fills all four sides of each nanosheet; 'gate-all-around' | 35 | 12.5 |
| S06 | mechanism | Older FinFET transistors gripped only three sides. A tighter grip leaks less. At the same speed, TSMC says it uses 25 to 30 percent less power. Compared with its own 3 nanometer process. Less heat, so the chip stays fast. And frames stay on time. | FinFET vs GAA cross-sections side by side; leak dots; card 'N2 vs N3E, same speed: -25 to 30 % power'; thermometer down; 8.3 ms timer ticks | 45 | 16.1 |
| S07 | basics | How small? A human hair is about 80,000 nanometers wide. A red blood cell, about 7,000. A flu virus, about 100. These switches sit just tens of nanometers apart. And 2 nanometer? That's the generation's name, not a length you can measure. | Scale ladder zoom: hair 80,000 nm -> red blood cell 7,000 -> flu virus 100 -> gates 'tens of nm'; '2 nm = name of the generation' | 42 | 15.0 |
| S08 | turn | So how do you design a chip like this? Apple's silicon team plans it long before any chip exists. Engineers describe every block in code. They simulate and check it, again and again, while mistakes are cheap. Then the design goes to the factory: tape-out. | Blueprint floorplan; code panel types (illustration) and fills blocks; test grid ticks, one red bug fixed; blueprint folds into a file card titled 'TAPE-OUT' (glass label, no stamp) | 45 | 16.1 |
| S09 | mechanism | TSMC builds it, in Taiwan. It starts as a polished silicon wafer, 300 millimeters across. Patterns are printed on it, layer by layer. The finest use extreme ultraviolet light, EUV, just 13.5 nanometers in wavelength. Only ASML makes those machines. Hundreds of steps, over months. | 3D wafer kit + "TSMC - Taiwan" card: 300 mm bracket, patterns appear layer by layer ON the wafer, finest layer tagged EUV 13.5 nm; ASML cleanroom photo on "Only ASML", ASML wafer photo on "Hundreds of steps" ("Source: ASML") | 45 | 16.1 |
| S10 | mechanism | A diamond saw cuts the wafer into hundreds of dies. Each one is tested. The good ones are packaged with their memory, side by side. Then onto a logic board, inside an iPhone 18 Pro. | Wafer dicing (gaps open), dies pass/fail sweep, one die + memory build the side-by-side module, drops onto the board, real iPhone 18 Pro closes | 35 | 12.5 |
| S11 | handoff | But a fast chip alone doesn't make a phone smooth. Apple designs the chip and iOS together, for each other. One goal: the next frame, on time. So if the recipe is no secret, why can't anyone copy it? | Real phone x-ray; 'chip' + 'iOS' cards lock into 'designed together'; timer ticks; recipe tiles; an empty dark glass copy of the real phone beside it (no drawn phone) | 39 | 13.9 |

**Total: 444 words, about 159 s (2 min 39 s).**

Decisions for Ved:

1. S08: show Johny Srouji's name on screen (not voiced)? Default: no name, card reads 'Apple silicon team'.
2. S09: uses your ASML photos (cleanroom engineer, wafer ring). The ASML wafer-stage render shows EUV light as a beam - against the no-beam rule; default: not used.
3. S07: voice says 'tens of nanometers'; the on-screen bracket could add '~45 nm (IRDS roadmap for the 2 nm label)' - default: no number.
4. Length is at the top of the range (about 2 min 39 s). If it runs long after voicing, cut S02's last sentence or S06's 'Less heat...' line first.

Sources and confidence: see facts.md.
