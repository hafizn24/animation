# Episode 12 — Casual Padang Malay Audit (v3)

Source of truth: [`audio-script.json`](./audio-script.json); spoken takes live in `generate_tts.py`'s `e12_*` MANIFEST entries. Subtitles use each line's `text`; `e12_06` uses a full stop in `ttsText` while the subtitle keeps its ellipsis.

| ID | Speaker | BM (final) | EN |
|---|---|---|---|
| e12_01 | Coach | Karim dah takde. Siapa berani jadi kapten malam ni? | Karim's gone. Who's stepping up as captain tonight? |
| e12_02 | Rizal | Bagi Azam lah, Coach. Match lepas dia paling hidup kat belakang! | Give it to Azam, Coach. He kept our backline alive last match! |
| e12_03 | Azam | Eh, tak payah lah weh. Aku jaga kanan je, bukan jenis bagi arahan. | Nah, forget it man. I just guard the right, I'm not the type to bark orders. |
| e12_04 | Coach | Okay, lilitan ni tinggal sini dulu. Aku tengok siapa paling vokal atas padang! | Fine, this band stays here for now. Let's see who's loudest on the pitch! |
| e12_05 | Azam | Rizal, jaga tengah! Tepi ni aku punya! | Rizal, cover the middle! The wing is mine! |
| e12_06 | Azam | Kan aku dah cakap, Coach... kanan ni selamat punya! | Told you, Coach... this right flank is safe! |

## Why this is authentic Padang banter

- `lah`, `weh`, `je`, `dah`, `takde`, `aku`, `kat`, `macam`/`paling hidup` — everyday Malaysian speech, short one-idea lines.
- Azam's refusal (`"bukan jenis bagi arahan"`) then his instinctive on-pitch shout (`"Rizal, jaga tengah!"`) is the setup-and-payoff joke; the final `"Kan aku dah cakap..."` is a casual breather, not a captaincy speech.
- **No English `"armband"` in any Malay TTS line.** `kapten` and `lilitan ni` are used instead, so the synthesiser pronounces cleanly (fixes the v2 clipped consonant at 00:05).
- The V2 machine-translation artefacts (`pemain kapten`, `Kepala pasukan parut`, `Saja jaga bahagian kanan`, `arban`) remain absent.

## Checklist

- [x] Whole-word checks for formal register and Indonesian bleed pass in `check_episode12.py`.
- [x] Six clips, three distinct voices (voice_2 / voice_3 / voice_5).
- [x] 0.30s synthesis tail + 10-frame (333ms) playback tail on every line.
- [x] Zero engagement-bait CTA.
