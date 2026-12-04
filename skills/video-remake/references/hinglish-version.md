# Hinglish version of a finished video (Ved's process, 3 Dec 2026)

From Ved's EP05 guide ("How to make the Hinglish version"), applied to video-remake with bot-scan-reel. The English
film is approved first; the Hinglish version re-uses the SAME picture (kit `warp.tsx`), re-timed to the Hinglish voice.
No new visuals, no new shots.

## The steps

1. **Wait for the English film to be approved.** Every picture change after this has to be done twice.
2. **Write the Hinglish script: the same lines as English.**
   - Same number of lines, same order, same facts. One Hinglish line per English line (scene). The warp works line by
     line: merging or splitting a line breaks it.
   - Hindi words in **Devanagari** (एक, सवाल, ध्यान रहे), tech words and brand names in **English letters**
     (server, SSH, Docker API, UFW, brute force). Ved, 3 Dec 2026: Hinglish written in Roman letters ("dhoondh lete
     hain") is read with English sounds and the Hindi words come out wrong.
   - Numbers as **English words**: "four minutes", "eighty percent", "twenty-three seventy-five". Never digits, never
     Hindi number words.
   - Energetic, viral, pro-tech wording (Ved: "more tech and more pro, viral, energetic and interesting"): a hook, a
     question, "पहला हमला / दूसरा / तीसरा", short punchy sentences.
   - Keep it short: about 5-10 % longer than English. No new claims: every number must be in the English facts.
   - Write a **Roman twin** of every line (same words, same order, voice tags left out) for the on-screen captions.
   - Show Ved the table + the credit estimate; nothing is voiced before his OK.
3. **Voice it** (paid, after the OK): `rm/translate_version create <src> <src>-hi --lines <devanagari.txt>
   --captions <roman_twin.txt>` (model `eleven_v4`, voice "Bunty - Reel King" `FZkK3TvQ0pjyDmT8fzIW` by default, speed 1.0) ->
   `rm/tts <new> --estimate` -> `--yes`.
   - Voice tags the "Enhance" way: `[energetic]`, `[curious]`, `[serious]`, `[warning]`, `[calm]`; only tags, never
     changed words. `tts.py` strips them from the word timings and maps the Roman twin onto the voice words
     (`vo_words.json` = Roman captions, `vo_words_script.json` = the voice's own words).
   - The take is saved locally, then deleted from ElevenLabs history. eleven_v4 takes are listed with no voice id and
     no text, so `tts.py` matches them by request id; check it prints "deleted 1".
   - No Whisper check (Ved, 3 Dec 2026: skip it).
4. **Fit the length - never by speeding the voice up.** Keep speed 1.0: the "Task" take sped to ~1.23x lost its Hindi
   accent (Ved, 3 Dec 2026). Let the picture slow down to the voice; if the Hinglish runs much over 1.1x the English,
   cut words and re-voice (ask first). `translate_version tempo` stays for small fixes only (<= 1.05).
5. **Re-time the picture:** `rm/plan_timeline <new>` -> `rm/translate_version warp <new> --map warp_map.json`. Every
   scene needs 2+ word pairs: the hand map pairs English source words with the Roman twin words
   (`{"S11": {"money": "paisa"}}`); numbers now in English words match by themselves.
5b. **Fit the shots (Ved, 5 Dec 2026: no shot over 1.5 s, in Hinglish too):** `rm/fit_cuts <new> --cuts <src>/cuts.json`
   (scene-local source seconds of every hard cut = each scene's `CUTS_<id>`). The word warp follows Hindi word order, so
   a 1.4 s English shot can play 3 s; fit_cuts keeps each cut where the word warp put it, fits every shot into
   0.45-1.48 s with the scene length fixed, and plays each shot at one even speed. A cut that moves > 1 s means a bad
   word pair (a repeated Hindi word like बचा matched twice): fix `warp_map.json`, re-run `warp`, then `fit_cuts`.
   Cuts are snapped between two 60 fps frames (no half/half ghost frame from the 120->60 blend). Then `hits` +
   `compose_music <new> A|B` (own scene times) + `sound_design cues` + `compose_music <new> thin`.
6. **Re-check shot lengths after the warp.** Slowing the picture makes shots longer: run the QA gates on the Hinglish
   cut, never assume the English pass carries over.
7. **Re-time everything that has a time in it:** `rm/translate_version hits <new>` (sound hits), then
   `rm/sound_design <new> music` + `cues` (rebuild music and SFX on the new clock). Word-triggered visuals read the
   new word times through the warp.
8. **Final:** `rm/render <new> video --blend120` -> `rm/sound_design <new> mix` -> `qa_explainer` + `safe_check`.
   Watch it once with sound: words, picture and hits line up.
9. **Package:** Hinglish title, description, caption, tags, pinned comment; re-read every text against the final film
   (it must describe the picture as it is now). Hinglish-only package when Ved asks for only Hinglish.

## Mistakes we made - checklist
| # | Mistake | Rule |
|---|---|---|
| 1 | Roman-letter Hinglish mispronounced (bot-scan-reel v1) | Hindi words in Devanagari, Roman twin only for captions |
| 2 | Shots too long after slowing the picture | Re-run the gates on the Hinglish cut |
| 3 | Sound cues still on the English clock | `hits` + rebuild music/SFX after every re-voice |
| 4 | Packaging text described an old version | Re-read caption / description against the final film |
| 5 | ElevenLabs take not in history yet / v4 take with no voice id | Purge retries ~40 s and matches the request id |
| 6 | Voice tags in the caption words | `tts.py` strips every `[...]` tag, one word or many |
| 7 | Wrong / old voice, English-sounding Hindi | Hinglish = Bunty `FZkK3TvQ0pjyDmT8fzIW` (native Hindi voice), English = Mark `UgBBYS2sOqTuMpoF3BR0`; speed 1.0, never sped up |

## What never changes between English and Hinglish
The picture, the shots, the facts, the loudness (-14 LUFS), 1080x1920 60 fps, the 120 fps blended final.

## The end card (3 Dec 2026)
The Hinglish film ends on the Explivolt **KIT card**, not the English WEBSITE card. `translate_version create` drops
the English END line and adds a KIT line from the bank (Devanagari for Bunty + Roman twin, "kar dunga"); the card is
never warped, it runs on its own word cues. After the draft: `end_card.py <new> clips`; before delivery:
`end_card.py <new> check`. Spec: `references/end-card.md`.
