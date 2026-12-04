# Explivolt end card: how this skill builds it (Ved, 3 Dec 2026)

Every video this skill makes ends with the Explivolt end card: the **KIT card** on the Hinglish / Instagram film, the
**WEBSITE card** on the English / YouTube film. Below the build steps comes Ved's full spec, word for word (from
`~/Downloads/CHANNEL-END-CARD.md`). Reference sheets and logo: `assets/brand/instagram-sheet.jpg`,
`assets/brand/youtube-sheet.jpg`, `assets/brand/explivolt-logo.png` (the real logo, never redrawn).

## Build steps in this pipeline

| When | Command | What it does |
|---|---|---|
| script written, before the voice | `rm/end_card <project> add` | appends scene `END`: the next line of the bank (`assets/brand/endcard_lines.json`), `props.endcard` = `site` (English) or `kit` (script `"language": "hi"`), sounds on the key words (pop on kit / website, swish on DM / link, chime on send). Logs the line in `<VB>/remakes/endcard_lines_log.json` |
| voice | `rm/tts` as usual | voices only the film, then splices the line's **saved take** after the last word at a 0.45 s pause, loudness matched to the film's last 20 s. No voice cost for the card |
| timeline | `rm/plan_timeline` | the END scene gets its word cues (`w:kit`, `w:dm`, `w:website`, `w:link` ...); hold 0.6 s after the last word, and the card runs at least ~4.9 s from its first word (the English lines are 3.6-4.2 s) |
| after the draft render | `rm/end_card <project> clips` | cuts three 2.5 s clips of THIS film (opening, middle, near the end) into `public/<id>/endcard/c0..c2/` and writes them into the END scene's props |
| final render | `rm/render video --blend120` | the engine draws the card itself (`kit/endcard.tsx`, picked by `props.endcard` in `Remake.tsx`): no scene code needed |
| before Ved sees it | `rm/end_card <project> check` | section-4 checklist (right card, line from the bank, not the previous video's line, voice and speed, 5-7 s, key-word cues, 3 clips, logo) and `out/endcard_compare.jpg`: 4 frames of this card over the reference sheet. LOOK at it |
| Hinglish version | `rm/translate_version create ...` | the English END scene is dropped (the lines file covers the film scenes only) and a KIT line is added for you: Devanagari text for Bunty, Roman twin for the captions. The card is never warped; it runs on its own word cues |

- Line rotation: `add` picks the least recently used line of the bank and never the line the previous video of that
  kind used. `rm/end_card log` lists which line every video used. Force one with `--line k3`.
- Card colours: the page is the film's `theme.dark.bg`, the beam and floor use the film's `theme.accent`, the brand
  lime is `#C8F51E` (`LIME` in `kit/endcard.tsx`).
- The film's captions keep running at the top over the card (the END line is part of the script).
- **The end lines are voiced once and reused** (Ved, 3 Dec 2026: "only 1 time narrator generation ... reuse same so no cost"):
  all 10 bank lines were voiced on 3 Dec 2026 (Bunty k1-k7 on eleven_v4, Mark s1-s3, speed 1.0) and live in
  `assets/brand/endcard_voice/<id>.mp3` + `<id>.json` (Roman word timings). Never re-voice them per video. A NEW bank
  line needs `rm/end_card voice` (estimate) then `--yes` after Ved's OK; the take is saved, then deleted from ElevenLabs.
  The voice estimate shown to Ved covers the film only.
- Upload package: the Instagram caption's FIRST line is the video's title (Ved, 5 Dec 2026 - it shows before
  "...more"); the "kit" line comes after the story, just before the hashtags (e.g. 'Aise videos ka exact workflow
  chahiye? Comment karo "kit" 👇'). The YouTube description's last line is `vedikageneration.com`.
- The "no handle / channel name" rule does not apply to the end card: the card is Ved's own channel branding.

---

# Explivolt channel end card: instructions for every video skill

**Owner rule (3 Dec 2026):** every video made on this Mac ends with the Explivolt end card. It comes in two
versions, one per platform:

- the **Hinglish / Instagram** film ends on the **KIT card**;
- the **English / YouTube** film ends on the **WEBSITE card**.

A skill that renders a video adds the right card as the film's last scene, after the takeaway line. The video is not
finished until it has one.

Reference pictures, made from the delivered battery film (27 Nov 2026), sit beside this file:

- `instagram-sheet.jpg`: the KIT card in 4 moments (reels, workflow chain, DM plane, "kit" sent);
- `youtube-sheet.jpg`: the WEBSITE card in 4 moments (reels, address bar, link pill);
- `explivolt-logo.png`: the channel logo used in the handle chip.

Look at both sheets before building. A card that does not look like them is wrong.

---

## 1. Shared rules (both cards)

| Item | Value |
|---|---|
| Canvas | 1080 x 1920 (9:16), the film's own frame rate (60 fps, or 30 if the film is 30) |
| Length | 5-6 s: the end-card voice line plus about 0.5 s of hold. Never longer than 7 s |
| Background | the film's own page colour (its darkest background) with a soft light beam from the top centre (a trapezoid, the film's accent at about 25% opacity, fading down) and a lit perspective grid floor from y 1420 to the bottom |
| Brand lime | `#C8F51E`: KIT, the chip border, the chain, the plane, the link pill |
| Text | white `#FFFFFF`, a heavy geometric sans (Inter, Figtree or the film's own UI font), weight 800-900 |
| Logo | `explivolt-logo.png` (the green "E" mark), never redrawn |
| Safe area | all text inside x 90-990 and above y 1340; nothing in the bottom grid floor |
| Captions | the film's own word-by-word caption keeps running at the top (about y 310) over the card |
| Watermark | the film's small "@Explivolt" watermark stays top left |
| Motion | **no second is still.** Everything eases in (never linear), something new lands on every key word of the line, and the light and the floor drift slowly. A card that holds still for 1.5 s is a fail |
| Sound | the film's music keeps playing under it, ducked under the voice. A pop on "kit" / "website", a soft swish on "DM" / "link", and a short chime when the comment is sent |
| Loudness | the whole film, card included, is mastered to -14 LUFS |

### The voice line

The voice follows `~/.claude/VOICE_AND_LANGUAGE_RULES.md`:

- the Hinglish line is spoken by **Bunty** `FZkK3TvQ0pjyDmT8fzIW`;
- the English line is spoken by **Mark** `UgBBYS2sOqTuMpoF3BR0`;
- both at speed 1.0, never sped up.

The end-card line is voiced in the same call as the film, or spliced after it at a real pause.

Use a **different line in every video**, with the same meaning each time; rotate through the banks below. Because both
voices are male, the Hinglish line says **"kar dunga"**. A female narrator would say "kar dungi".

---

## 2. Instagram (Hinglish film): the KIT card

**Meaning of the line:** "want to learn to make videos like this? I'll DM you the whole workflow, comment kit."
Every line must contain **"kit"**, a make word (banana / seekhna) and **"DM"**.

Line bank (male form, pick one not used in the last 10 videos):

1. Aapko bhi aise video banana seekhna hai? Pura workflow DM kar dunga. Comment karo kit.
2. Aap bhi aisi reels banana seekhna chahte ho? Poora workflow DM kar dunga. Comment karo kit.
3. Aise video khud banana seekhna hai? Pura workflow DM kar dunga. Bas comment karo kit.
4. Aapko bhi aisi videos banani seekhni hain? Workflow DM kar dunga. Comment karo kit.
5. Aisi reels banana seekhna hai? Mera pura workflow DM kar dunga. Comment mein likho kit.
6. Aisa video banana aapko bhi seekhna hai? Pura workflow DM kar dunga. Bas kit comment karo.
7. Aise videos banana seekhoge? Poora workflow DM kar dunga. Comment karo kit.

**What is on screen the whole time:**

- the handle chip at the top centre, about y 426: a dark pill with a lime border, the logo, then **@explivolt** in
  white 40 px;
- the headline **Comment "kit"** at about y 1060, about 110 px: "Comment" in white and **"kit"** with its quotes in
  lime;
- a comment box at about y 1245, about 780 x 96, a rounded dark pill with grey "Add a comment..." and a round send
  button on the right.

**The beats, keyed to the words of the line:**

1. **From frame 0:** three reel cards fan in under the chip (about y 520-980, the middle one larger and in front,
   the side ones tilted about 8 degrees).
   - Each card PLAYS a 2-3 s clip cut from this film: the first clip from the opening, the second from the middle,
     the third from near the end.
   - Each card has a thin lime progress bar along its bottom.
2. **On the make word** (banana / seekhna): the middle card pushes forward and a play glyph appears on it.
3. **On "workflow":** the cards fly into the last node of a 4-node chain: **Script -> Voice -> Animate -> Render**.
   - Each node is a dark circle with an icon and a label under it.
   - The nodes pop in one after another.
   - A lime light runs along the line between them, and each node's ring turns lime as the light passes.
4. **On "DM":** a lime paper-plane button flies from Render along a dotted arc to a DM icon with a red notification
   dot.
5. **On "comment":** the comment box lights its lime border, then **k-i-t** types into it.
6. **On "kit":** the headline's "kit" stamps (scale 1.15 -> 1, lime glow) and the send button fires.
   - The chain makes way for a white DM bubble with a lime border: the logo, then **"Get the reel setup in your DM"**
     (or another sub line from the bank below).
   - The bubble holds to the end.

Sub-line bank: "Get the reel setup in your DM" · "Get my reel workflow" · "My full workflow, straight to your DM".

**Instagram caption, first line:** "Comment kit and get the exact workflow behind this reel 🚀". The owner's
Instagram auto-reply answers "kit" with the workflow link.

---

## 3. YouTube (English film): the WEBSITE card

**Meaning of the line:** "want to make videos like this? the website link is in the description." Every line must
contain **"website"** and **"link"**.

Line bank (pick one not used in the last 10 videos):

1. Want to make videos like this? The website link is in the description.
2. Want to build videos like this one? Visit the website, the link is in the description.
3. Learn to make videos like this. The website link is in the description.

**What is on screen:**

- the channel chip at the top centre, about y 426: a dark pill with a lime border, the logo, then **Explivolt** in
  white (no "@" on YouTube);
- **Make videos like this** in white, about 64 px, at about y 1090;
- **vedikageneration.com**, from the "website" beat to the end: a white address bar about 840 x 130, centred at
  about y 760, with a lock icon and the domain in near-black 56 px, heavy.

**The beats:**

1. **From frame 0:** the same three playing reel cards as the KIT card fan in under the chip, and the middle one
   pushes forward with its play glyph on the make word.
2. **On "website":** the reels clear and the address bar rises into their place.
   - Its border lights lime and a click ripple fires on it.
   - Add a pop sound.
3. **On "link":** a lime pill **Link in description** pops in under the sub line (about y 1205, dark text), with a
   lime arrow pointing down that bobs gently.
   - Add a swish sound.
4. Everything holds, with the light and the floor still drifting, until the voice ends plus about 0.5 s.

**YouTube description:** it must contain `vedikageneration.com` in its last line.

---

## 4. Checklist before the film is delivered

- [ ] The Hinglish/Instagram film ends on the KIT card, and the English/YouTube film on the WEBSITE card. Never
  swapped, never both on one film.
- [ ] Bunty speaks the Hinglish card line with "kar dunga", and Mark speaks the English line. Speed 1.0.
- [ ] The line is new for this video, comes from the bank, and is spoken in full (it is not cut off by the render's
  end).
- [ ] "kit" / "website" and "link" land on screen within 0.2 s of being spoken.
- [ ] The three reel cards play clips of THIS film, not a still or another video.
- [ ] No moment is still for 1.5 s, and no frame is blank.
- [ ] All text is inside x 90-990 and above y 1340, and the handle and domain are spelled exactly: `@explivolt`,
  `Explivolt`, `vedikageneration.com`.
- [ ] Brand lime is `#C8F51E` and the logo is the real file.
- [ ] The whole film is mastered to -14 LUFS.
- [ ] Compare the last 6 s against `instagram-sheet.jpg` / `youtube-sheet.jpg` before sending the owner the video.

## 5. Where the original lives

These skills draw this card in code with Remotion:

- the engine: `~/Remotion/project/src/episode/endcard/`, with `KitEndCard.tsx` (both cards) and `TopicEndCard.tsx`;
- the full spec: `~/Remotion/repo/skills/remotion-video-producer/references/end-card.md`;
- the line banks: `assets/brand/cta-lines.json` (key `dmKit`) and `assets/brand/languages.json`
  (`english.siteLines`).

A Remotion skill can import `KitEndCard` / `SiteEndCard` directly. A skill on any other engine rebuilds the card from
this file and the two reference sheets.
