# Beats - PS5 / GTA 6 Short (ps5-gta6 English, ps5-gta6-hi Hinglish)

Every scene plays under BOTH voices with different timing. `dur` = scene length in DESIGN frames (@30).
Word list = `word@frame` (design frames from the scene start; cleaned words). Key every animation with
`cue(beats, ['<english>', '<hinglish>'], n)` from `worlds/cue.ts`, and fill each scene to its own `dur`.
Output frame (@60) of a design frame in the ENGLISH render = scene `from` + 2 x design frame.

## S01 (hook) - EN output frames 0-393 (dur 196); HI output frames 0-388 (dur 194)
- EN voice: [curious] GTA 6 came out in 2026. Your PS5? 2020. [impressed] So how is a six-year-old console running it?
- HI voice: [curious] GTA 6 aaya twenty twenty-six mein. Aapka PS5? Twenty twenty. [impressed] Toh six saal purana console ise chala kaise raha hai?
- EN words: gta@3 6@16 came@26 2026@38 ps5@78 2020@102 how@134 sixyearold@147 console@162 running@176
- HI words: gta@5 6@16 aaya@23 twenty@32 twentysix@38 mein@49 aapka@64 ps5@70 twenty@96 twenty@101 toh@118 six@126 saal@132 purana@139 console@147 ise@158 chala@162 kaise@169 raha@176 hai@180
- Visual note: HOOK, a big change every 0.5 s: GTA 6 logo slams in with a '2026' stamp -> a PS5 slams in beside it with a '2020' stamp -> a '6 YEARS' gap arrow stretches between them -> the PS5 shakes under the GTA 6 logo -> big '?'.

## S02 (problem) - EN output frames 393-801 (dur 204); HI output frames 388-756 (dur 184)
- EN voice: The game is over 200 gigabytes... and your PS5 can only hold 16 gigabytes in memory at once. [mischievously] So let's open the box.
- HI voice: Game two hundred gigabytes se bhi bada hai... aur PS5 ki memory ek time pe sirf sixteen GB hold karti hai. [mischievously] Toh chalo, box kholte hain.
- EN words: game@3 200@22 gigabytes@26 ps5@60 only@80 hold@86 16@94 gigabytes@104 memory@120 once@131 open@174 box@186
- HI words: game@1 two@6 hundred@10 gigabytes@18 se@28 bhi@30 bada@32 hai@42 aur@50 ps5@52 ki@64 memory@71 ek@78 time@84 pe@87 sirf@92 sixteen@102 gb@110 hold@118 karti@122 hai@128 toh@142 chalo@144 box@160 kholte@164 hain@174
- Visual note: A giant '200 GB' game block crashes down next to a tiny '16 GB' memory chip; it tries to squeeze in and cracks; big '?' over the PS5.

## S03 (teardown) - EN output frames 801-1200 (dur 200); HI output frames 756-1164 (dur 204)
- EN voice: Plastic off... a huge fan. A heavy heatsink. And underneath, one small chip doing almost all the work.
- HI voice: Plastic hatao... ek huge fan. Ek heavy heatsink. Aur neeche, ek chhoti si chip, jo almost saara kaam karti hai.
- EN words: plastic@0 off@13 huge@40 fan@52 heavy@76 heatsink@84 underneath@109 one@130 small@138 chip@146 doing@154 almost@167 all@174 work@185
- HI words: plastic@0 hatao@12 ek@32 huge@40 fan@58 ek@70 heavy@74 heatsink@82 aur@102 neeche@107 ek@124 chhoti@127 si@136 chip@142 jo@151 almost@156 saara@170 kaam@178 karti@182 hai@190
- Visual note: Fast teardown, one hit per word: panels fly off -> huge fan spins up -> heavy heatsink lifts -> spotlight on one small chip (real AMD mark).

## S04 (chip) - EN output frames 1200-1434 (dur 117); HI output frames 1164-1388 (dur 112)
- EN voice: [whispers] That chip is actually two brains. One thinks... one draws.
- HI voice: [whispers] Ye chip actually do brains hai. Ek sochta hai... ek draw karta hai.
- EN words: chip@6 actually@17 two@32 brains@36 one@60 thinks@65 one@86 draws@92
- HI words: ye@0 chip@6 actually@14 brains@32 hai@45 ek@52 sochta@58 hai@72 ek@80 draw@85 karta@91 hai@104
- Visual note: The chip splits into two glowing halves: 'THINKS' (CPU) and 'DRAWS' (GPU). Small spec label: 8 cores | 36 compute units.

## S05 (cpu) - EN output frames 1434-1807 (dur 186); HI output frames 1388-1777 (dur 194)
- EN voice: [excited] The thinking brain is the CPU. You hit the gas, and it's tracking every car, every person on the street, every cop coming after you.
- HI voice: [excited] Sochne wala brain hai CPU. Aap gas dabate ho, aur ye har car, road pe har insaan, aur peeche aate har cop ko track karta hai.
- EN words: thinking@4 brain@16 cpu@29 hit@54 gas@64 tracking@77 every@88 car@96 every@110 person@118 street@128 every@142 cop@152 coming@158 after@165
- HI words: sochne@0 wala@10 brain@16 hai@24 cpu@31 aap@50 gas@56 dabate@60 ho@69 aur@79 ye@82 har@86 car@92 road@104 pe@110 har@114 insaan@117 aur@133 peeche@136 aate@144 har@154 cop@160 ko@165 track@170 karta@174 hai@180
- Visual note: Night street from above: on 'gas' a car launches; every car, every pedestrian dot and a chasing police car get tracked with thin lines back to the CPU half. Small label: 8 Zen 2 cores, 3.5 GHz.

## S06 (gpu) - EN output frames 1807-2026 (dur 110); HI output frames 1777-1985 (dur 104)
- EN voice: The drawing brain is the GPU. [serious] And it has the hardest job in the box.
- HI voice: Draw karne wala brain hai GPU. [serious] Aur sabse tough job isi ki hai.
- EN words: drawing@6 brain@14 gpu@30 hardest@73 job@84 box@92
- HI words: draw@0 karne@5 wala@11 brain@16 hai@26 gpu@30 aur@50 sabse@56 tough@66 job@74 isi@80 ki@86 hai@90
- Visual note: Camera swings to the GPU half; it heats up gold; 'HARDEST JOB' stamp. Small label: ~10 trillion calculations / s.

## S07 (frame) - EN output frames 2026-2385 (dur 180); HI output frames 1985-2380 (dur 198)
- EN voice: It paints the whole picture you see from scratch, 30 times every second. Every street light. Every reflection in the rain.
- HI voice: Jo poori picture aap dekh rahe ho, ye use scratch se paint karta hai, thirty times every second. Har street light. Baarish mein har reflection.
- EN words: paints@6 whole@17 picture@26 see@36 scratch@52 30@65 times@72 every@84 second@100 every@114 street@119 light@126 every@138 reflection@150 rain@168
- HI words: jo@0 poori@3 picture@12 aap@18 dekh@22 rahe@26 ho@32 ye@40 use@44 scratch@51 se@60 paint@66 karta@69 hai@76 thirty@86 times@95 every@106 second@114 har@132 street@138 light@149 baarish@156 mein@165 har@172 reflection@176
- Visual note: A blank frame paints itself from scratch: sky, street lights pop on one by one, rain, reflections - a '30 / second' counter ticks frames by.

## S08 (blink) - EN output frames 2385-2598 (dur 106); HI output frames 2380-2609 (dur 114)
- EN voice: That's one picture every 33 milliseconds. [impressed] Faster than you can blink.
- HI voice: Matlab ek picture... thirty-three milliseconds mein. [impressed] Aapke blink se bhi fast.
- EN words: one@6 picture@12 every@22 33@32 milliseconds@58 faster@72 blink@89
- HI words: matlab@-0 ek@11 picture@16 thirtythree@32 milliseconds@50 mein@61 aapke@74 blink@84 se@90 bhi@94 fast@98
- Visual note: A '33 ms' timer races a cartoon eye blink; the frame finishes first.

## S09 (turn) - EN output frames 2598-2797 (dur 100); HI output frames 2609-2810 (dur 100)
- EN voice: [mischievously] But here's the real magic. Remember that 200-gigabyte problem?
- HI voice: [mischievously] Lekin asli magic ab hai. Wo two hundred gigabytes wali problem yaad hai?
- EN words: here's@6 real@22 magic@26 remember@46 200gigabyte@60 problem@80
- HI words: lekin@0 asli@10 magic@18 ab@29 hai@32 wo@48 two@52 hundred@56 gigabytes@62 wali@72 problem@77 yaad@84 hai@93
- Visual note: Callback: the 200 GB block slams back over the 16 GB chip; 'THE REAL MAGIC' stamp.

## S10 (local) - EN output frames 2797-2979 (dur 91); HI output frames 2810-3056 (dur 123)
- EN voice: Your PS5 never loads the whole city. Only what's around you.
- HI voice: PS5 poori city kabhi load hi nahi karta. Sirf utna... jitna aapke aas-paas hai.
- EN words: ps5@4 never@22 loads@29 whole@40 city@49 only@58 around@70
- HI words: ps5@-0 poori@16 city@24 kabhi@32 load@40 hi@44 nahi@46 karta@50 sirf@64 utna@72 jitna@86 aapke@90 aaspaas@100 hai@111
- Visual note: Top-down city map: only a glowing circle around the player car is lit; everything else is dark.

## S11 (ssd) - EN output frames 2979-3347 (dur 184); HI output frames 3056-3442 (dur 193)
- EN voice: As you drive, its super-fast SSD is quietly pulling in the next streets before you get there. Gigabytes, every second.
- HI voice: Jab aap drive karte ho, iska super-fast SSD chupchaap aage ki streets pehle se load kar leta hai. Every second, gigabytes.
- EN words: drive@12 superfast@30 ssd@46 quietly@63 pulling@76 next@90 streets@96 before@106 get@116 gigabytes@135 every@155 second@172
- HI words: jab@-0 aap@2 drive@9 karte@14 ho@20 iska@33 superfast@38 ssd@55 chupchaap@68 aage@84 ki@90 streets@94 pehle@104 se@110 load@114 kar@118 leta@123 hai@131 every@138 second@145 gigabytes@162
- Visual note: The car drives; the SSD (flash chips glow) streams the next street tiles in ahead of it, tiles behind fade out; small label: 5.5 GB/s raw, ~9 GB/s with hardware decompression.

## S12 (seamless) - EN output frames 3347-3474 (dur 64); HI output frames 3442-3597 (dur 78)
- EN voice: [laughs softly] That's why you just keep driving. No waiting.
- HI voice: [laughs softly] Isliye aap bas drive karte rehte ho. No waiting.
- EN words: why@6 keep@19 driving@23 no@40 waiting@52
- HI words: isliye@7 aap@12 bas@18 drive@25 karte@31 rehte@36 ho@42 no@54 waiting@58
- Visual note: The car keeps driving, a 'LOADING...' bar tries to appear and gets crushed away.

## S13 (heat) - EN output frames 3474-3760 (dur 143); HI output frames 3597-3950 (dur 176)
- EN voice: All of this gets hot. So Sony put liquid metal on that chip... and a giant fan to keep it cool.
- HI voice: Itna kaam, toh heat bhi bahut. Isliye Sony ne chip pe liquid metal lagaya... aur ek giant fan, jo sab cool rakhta hai.
- EN words: all@-0 gets@11 hot@19 sony@41 put@46 liquid@54 metal@62 chip@74 giant@94 fan@106 keep@113 cool@126
- HI words: itna@-0 kaam@7 toh@20 heat@28 bhi@31 bahut@34 isliye@50 sony@59 ne@66 chip@72 pe@79 liquid@86 metal@92 lagaya@98 aur@110 ek@113 giant@120 fan@128 jo@140 sab@146 cool@153 rakhta@157 hai@168
- Visual note: Heat map turns the chip red; silver liquid metal flows over it; the giant fan pulls heat out of the back.

## S14 (maxed) - EN output frames 3760-3943 (dur 92); HI output frames 3950-4142 (dur 96)
- EN voice: [curious] So is your PS5 maxed out? [sighs] Pretty much.
- HI voice: [curious] Toh kya aapka PS5 maxed out hai? [sighs] Almost.
- EN words: ps5@14 maxed@30 pretty@67 much@72
- HI words: toh@-0 kya@3 aapka@6 ps5@14 maxed@30 hai@46 almost@70
- Visual note: A performance gauge climbs into the red and pins at the limit.

## S15 (proof) - EN output frames 3943-4391 (dur 224); HI output frames 4142-4578 (dur 218)
- EN voice: Digital Foundry found GTA 6 runs at 30 frames, even on the PS5 Pro. The Pro looks sharper... but a 60 FPS mode? Not there.
- HI voice: Digital Foundry ke according, GTA 6 thirty frames pe chalta hai, PS5 Pro pe bhi. Pro zyada sharp dikhta hai... lekin sixty FPS mode? Nahi hai.
- EN words: digital@-0 foundry@9 found@18 gta@26 6@38 runs@46 30@56 frames@68 even@76 ps5@88 pro@110 pro@122 looks@129 sharper@134 60@166 fps@174 mode@184 not@199
- HI words: digital@-0 foundry@10 ke@17 according@26 gta@36 6@50 thirty@54 frames@64 pe@68 chalta@70 hai@82 ps5@88 pro@100 pe@104 bhi@107 pro@122 zyada@126 sharp@137 dikhta@141 hai@152 lekin@158 sixty@168 fps@174 mode@184 nahi@198 hai@203
- Visual note: PS5 and PS5 Pro side by side, both stamped '30 FPS'; the Pro frame sharpens with a slider; a '60 FPS' toggle is greyed and locked. Footnote: Source: Digital Foundry.

## S16 (payoff) - EN output frames 4391-4587 (dur 98); HI output frames 4578-4791 (dur 106)
- EN voice: [impressed] A six-year-old console... running the most awaited game of the decade.
- HI voice: [impressed] Six saal purana console... aur decade ka sabse awaited game chala raha hai.
- EN words: sixyearold@4 console@19 running@36 most@46 awaited@54 game@66 decade@77
- HI words: six@0 saal@8 purana@14 console@30 aur@42 decade@44 ka@56 sabse@59 awaited@70 game@81 chala@85 raha@91 hai@100
- Visual note: Payoff: the 2020 PS5 on a pedestal, the GTA 6 logo behind it glowing; '6 YEARS OLD' stamp.

## S17 (cta) - EN output frames 4587-4926 (dur 170); HI output frames 4791-5125 (dur 167)
- EN voice: [playful] So what would you pick, better graphics or 60 FPS? Comment 30 or 60.
- HI voice: [playful] Aap kya choose karoge, better graphics ya sixty FPS? Comment karo: thirty ya sixty.
- EN words: what@6 pick@17 better@32 graphics@41 60@58 fps@65 comment@94 30@100 60@115
- HI words: aap@-0 kya@5 choose@10 karoge@13 better@30 graphics@34 ya@50 sixty@54 fps@61 comment@82 karo@86 thirty@98 ya@113 sixty@118
- Visual note: CTA: two giant buttons '30' vs '60' face off, a comment bubble types; no channel name.
