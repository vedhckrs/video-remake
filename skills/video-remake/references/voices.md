# Voice + language rules for every video skill (Ved, 3 Dec 2026)

Any skill on this Mac that makes a voice-over (video-remake, 3d-blend-visual, how-it-works-reels, pixel-zoom-reel,
cartoon-short-engine, ved-skill-yt, medpeak-health, organ-talk-shorts, alphamed-youtube-daily, ...) follows this file.
If a skill's own file names another voice, **this file wins** for Ved's own channels.

## 1. Two versions of every video

| Version | Platform | Audience | Voice |
|---|---|---|---|
| **English** | **YouTube** (Shorts / long) | Global (US, UK, EU pay the most per view) | **Mark - Natural Conversations** |
| **Hinglish** | **Instagram** Reels | India | **Bunty - Punchy, Crisp and Reel King** |

English is made first and approved; the Hinglish version re-uses the same picture, re-timed to the Hinglish voice.
Tell Ved which file goes where (English mp4 -> YouTube, Hinglish mp4 -> Instagram).

## 2. The voices (ElevenLabs, both in the account's "My Voices")

| | English (YouTube) | Hinglish (Instagram) |
|---|---|---|
| Name | Mark - Natural Conversations | Bunty - Punchy, Crisp and Reel King |
| voice_id | `UgBBYS2sOqTuMpoF3BR0` | `FZkK3TvQ0pjyDmT8fzIW` |
| Why | #1 most-added English male voice in the ElevenLabs library: young American, natural | #1 Hindi male voice (most used and most added): native Hindi, made for Reels |
| Model | `eleven_multilingual_v2` (or the skill's English default) | `eleven_v4` with voice tags |
| Settings | stability 0.4, similarity 0.8, style 0.3, **speed 1.0** | stability 0.45, similarity 0.8, style 0.3, **speed 1.0** |

- **No other voice** - not "Task" `l7xeWgfGox5BLolkctWd` (retired 3 Dec 2026: a designed voice whose Hindi sounded
  English), not Liam, Viraj, Adam or a voice matched to a reference video. Never switch voices on your own.
- **Speed 1.0, never sped up afterwards.** A take played at ~1.23x lost its Hindi accent. If the voice is too long for
  the picture, let the picture follow the voice, or cut words and re-voice (ask Ved first).
- If ElevenLabs answers `404 voice_not_found`, the voice is not in the key's account library: tell Ved, don't swap.

## 3. Hinglish script rules (Bunty)

- **Same lines as the English script**: same number, same order, same facts, no new claims.
- **Hindi words in Devanagari** (सवाल, पहला हमला, ध्यान रहे); **tech words and brand names in English letters**
  (server, SSH, Docker API, brute force). Roman-letter Hinglish ("dhoondh lete hain") is read with English sounds.
- **Numbers as English words**: "four minutes", "eighty percent", "twenty-three seventy-five". No digits, no Hindi
  number words.
- Energetic, viral, pro-tech: a hook, a question, "पहला / दूसरा / तीसरा", short punchy sentences.
- Voice tags the "Enhance" way only: `[energetic]`, `[curious]`, `[serious]`, `[warning]`, `[calm]`; never change words.
- **On-screen captions stay Roman Hinglish**: write a word-for-word Roman twin of every line (tags left out) and map it
  onto the voice's word timings.
- Instagram package: Hinglish caption first line = the hook, exactly 5 hashtags, post in Indian evening hours
  (about 7-10 pm IST), AI label ON (AI voice).

## 4. Paid voice work: always the same steps

1. Show Ved the script table and the ElevenLabs credit estimate. **Nothing is voiced before his OK.**
2. Generate (`/with-timestamps`), **save the take locally first** (keep earlier takes as `vo_take<N>.mp3`).
3. **Delete the take from ElevenLabs history** right after. It appears a few seconds late: retry for ~40 s.
   `eleven_v4` takes are listed with no voice id and no text, so match them by the response's `request-id` header.
   Check that the delete is confirmed (GET of the item answers 400/404).
4. Strip voice tags from the word timings before captions.
5. No Whisper check (Ved: "skip this").
6. The API key is read from `~/.config/elevenlabs/api_key` at use. **Never print, echo or log it.**

## 5. Final render and package (both versions)

1080x1920 (Shorts) or the long-video size, rendered at 120 fps and blended in pairs to 60 fps, H.264 CRF 16 slow,
BT.709, audio -14 LUFS, AAC 320k. One zip per version, verified; YouTube guide for English, Instagram guide for Hinglish.

## 6. The end-card line (every video)
Every film ends on the Explivolt end card (`references/end-card.md`): Mark speaks an English line from the WEBSITE bank,
Bunty a Hinglish "kar dunga" line from the KIT bank (Devanagari text, Roman captions), speed 1.0. The 10 lines were
voiced ONCE (3 Dec 2026) and are reused from the skill (`assets/brand/endcard_voice/`): never re-voice them per video.
A new line every video, rotated by `end_card.py`; tts.py splices the saved take after the film.
