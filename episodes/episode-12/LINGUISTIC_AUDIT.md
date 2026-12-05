# Episode 12 — Casual Malaysian Malay Audit

Final spoken copy is in [`audio-script.json`](./audio-script.json) and mirrored in `generate_tts.py`'s `e12_*` MANIFEST entries. Subtitles use each line's `text`; the `ttsText` on `e12_05` replaces the em dash with full stops for clean synthesis.

| ID | Speaker | BM (final) | EN |
|---|---|---|---|
| e12_01 | Coach | Lepas Karim blah, armband ni kosong. Siapa berani pegang? | Since Karim left, this armband is vacant. Who dares to take it? |
| e12_02 | Rizal | Team kita goyang lepas Karim takde, Coach. Kita kena ada ketua sekarang! | Our team's been shaky since Karim left, Coach. We need a leader now! |
| e12_03 | Coach | Aku tak pilih kat bilik persalinan. Tunjuk kat aku atas padang! | I'm not choosing in the locker room. Show me on the pitch! |
| e12_04 | Azam | Rizal, tutup ruang tengah! Kanan biar aku kunci! | Rizal, close down the middle! Leave the right flank to me! |
| e12_05 | Azam | Kanan kawasan aku, Coach. Tak payah armband pun—aku buktikan atas padang! | The right flank is mine, Coach. I don't even need the armband—I'll prove it on the pitch! |

## Removed machine-translation artefacts

The prototype contained `"pemain kapten"`, `"Kepala pasukan parut masa kepala Karim pergi"`, `"Saja jaga bahagian kanan"` and `"arban"`. All are gone. `armband` is the natural Malaysian loanword; `kapten` is used only in the title `SIAPA KETUA?` hook and the banner `KAPTENSI TERBUKA`, never as a literal "pemain kapten".

## Checklist

- [x] No formal register (`ia`, `beliau`, `apakah`, `mengambil`, `menuju`, …) — whole-word check in `check_episode12.py`.
- [x] No Indonesian bleed (`bisa`, `nggak`, `gimana`, `kalian`, `pelatih`, `kiper`, `gawang`, …).
- [x] Short, punchy, TTS-friendly lines with real 0.30s synthesis tails.
- [x] Distinct voices for Coach / Rizal / Azam; a genuine Azam↔Rizal exchange on the pitch.
- [x] No engagement-bait CTA.
