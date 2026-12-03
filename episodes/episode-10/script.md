# Episode 10 — *Musuh Mula Kenal* (COMPLETE / RENDERED)

> **Status: COMPLETE / RENDERED.** TTS generated and measured, `audio-script.json` locked at 1,250 frames / 41.67s, composition built, stills QA'd, and `remotion/out/episode-10.mp4` rendered and verified (1080×1920, 30fps, H.264/AAC). No CTAs.
>
> Governed by [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md), [`GROWTH_RULES.md`](../../GROWTH_RULES.md), and the [Episode 6–22 roadmap](../../remotion/story/episode-6-to-22-roadmap.md).

**HOOK:** 0:00–0:02 — a red/green Padang Lalang player slides in to win a loose ball just ahead of Azam (#7), low tracking camera, already bright and moving. `DIORANG TAK GENTAR` spring-pops in the upper safe zone. First camera cut at frame 45 (1.5s) to a tight 3/4-front Azam reaction. No recap, no establishing shot, no CTA.

**Working title:** *Musuh Mula Kenal*  
**Match:** Matchday 3 of 11 — Buluh FC vs Padang Lalang FC  
**Proposed result for this draft:** **Buluh FC 2–2 Padang Lalang FC**  
**Target:** 40–45 seconds, 30fps, 1080×1920 (9:16).  
**Language:** Casual Malaysian Malay with English subtitles for every spoken line.  
**Ending:** In-story dramatic beat, then the standard black `Buluh FC / EPISOD 10` title card. No CTA.

## Continuity audit

- Episode 9 ends with the coach naming Padang Lalang and the question: *“Esok, siapa baca siapa?”* Episode 10 pays this off immediately.
- Padang Lalang FC are a promoted Divisyen 6 grassroots club, wearing the locked red/green kit. Their style is fearless and relentless, not arrogant.
- Do not invent or lock a named Padang Lalang captain in this episode. The speaking opponent is credited as **PEMAIN PADANG** until a character identity is approved.
- Buluh enter Matchday 3 with P2, W0, D1, L1, GF2, GA3, GD−1, Pts1.
- Proposed 2–2 result takes Buluh to P3, W0, D2, L1, GF4, GA5, GD−1, Pts2.
- Debt remains **RM326,500**. No new payment, prize or sponsor income is introduced.
- Karim remains departed; captaincy remains vacant; no Buluh player wears an armband. Azam is #7; Rizal is #10.
- **Voice map (Episode 10, resolved):** NARRATOR `voice_1` (episode-only `narrator10` generator key), JURULATIH `voice_2`, RIZAL `voice_3`, AZAM `voice_5` (canonical), PEMAIN PADANG `voice_4`. The collision between the draft's two `voice_5` speakers is gone; Episodes 1–9 keep their original narrator voice.
- **Scene 4 → 5 transition:** `e10_13` (full-time whistle, `FULL TIME  BULUH FC 2 - 2 PADANG LALANG FC`) stays on the pitch and resolves at frame 1078; the LockerRoomApp cut lands on `e10_14` at frame 1082. The HUD never overlaps Coach's dressing-room dialogue, and the room tone ducks under his line before fading to the black end card.

## Hook (0:00–0:02)

Frame 0 is already bright and moving: a Padang Lalang player slides in to win a loose ball just ahead of Azam. Sharp boot/grass impact and whistle transient at frame 0. HookTitle: **“DIORANG TAK GENTAR”** (3 words), spring-pop for frames 0–45. Cut to a tight Azam reaction before 2 seconds. No establishing shot or recap.

## Story shape

1. **The challenge:** Padang Lalang press relentlessly from the first touch. Their identity is effort and belief, not expensive tactics.
2. **A different kind of opponent:** A Padang player explains they do not have much, but they will chase every ball. Keep the delivery sincere, not villainous.
3. **Buluh struggle to settle:** Coach tells the team not to match the opponent's frantic tempo. Rizal feels the pressure.
4. **Open match:** Padang score first; Buluh equalise. Padang take the lead again after the break / next attacking phase.
5. **Azam's contribution:** Azam makes a clear defensive block/interception, then starts the move that leads to Buluh's late equaliser. This is a contribution, not an instant transformation into a star.
6. **Respect, not friendship yet:** The match ends 2–2. Both sides have earned something. Coach recognises that Padang are a serious opponent.

## Provisional dialogue

| # | Speaker | Malay | English |
|---|---|---|---|
| 1 | NARRATOR | “Baru mula, Padang Lalang dah rempuh. Diorang tak tunggu kita.” | “Straight from the start, Padang Lalang come charging. They don't wait for us.” |
| 2 | AZAM | “Weh, laju gila budak ni!” | “Whoa, these guys are seriously quick!” |
| 3 | PEMAIN PADANG | “Kami tak pandai simpan bola lama. Kami kejar sampai dapat.” | “We're not good at keeping the ball. We'll chase until we win it.” |
| 4 | NARRATOR | “Bukan main cantik. Tapi setiap bola, diorang lawan.” | “It isn't pretty football. But they fight for every ball.” |
| 5 | JURULATIH | “Jangan ikut rentak diorang! Buka ruang, jangan panik!” | “Don't play at their pace! Find space, don't panic!” |
| 6 | RIZAL | “Coach, diorang tekan sampai keeper pun tak sempat tarik nafas!” | “Coach, they're pressing so hard even the keeper can't breathe!” |
| 7 | NARRATOR | “Padang curi gol dulu. Buluh balas, satu sama.” | “Padang strike first. Buluh hit back to level it.” |
| 8 | PEMAIN PADANG | “Satu gol tak cukup. Kita jalan lagi!” | “One goal isn't enough. Keep going!” |
| 9 | AZAM | “Aku cover sini! Rizal, gerak!” | “I've got this side! Rizal, move!” |
| 10 | NARRATOR | “Padang mendahului lagi. Azam tahan serangan, Buluh terus mara.” | “Padang take the lead again. Azam stops the attack, and Buluh push on.” |
| 11 | JURULATIH | “Sekarang! Hantar awal, jangan tunggu!” | “Now! Play it early, don't wait!” |
| 12 | RIZAL | “Dapat! Kali ni kita tak bagi bola tu lepas!” | “Got it! This time we're not letting that ball get away!” |
| 13 | NARRATOR | “Dua-dua tak mengalah. Wisel tamat — dua sama.” | “Neither side gives in. The whistle goes — two apiece.” |
| 14 | JURULATIH | “Diorang bukan lawan biasa. Lepas ni, kita kena bersedia.” | “They're no ordinary opponents. We need to be ready next time.” |

## Line-to-scene map (matches `audio-script.json` exactly)

| Scene id | Environment | Lines |
|---|---|---|
| `scene-1-tak-bagi-ruang` | StadiumApp | `e10_01` NARRATOR, `e10_02` AZAM, `e10_03` PEMAIN PADANG |
| `scene-2-cara-padang` | StadiumApp | `e10_04` NARRATOR, `e10_05` JURULATIH, `e10_06` RIZAL |
| `scene-3-dua-sama` | StadiumApp | `e10_07` NARRATOR, `e10_08` PEMAIN PADANG, `e10_09` AZAM |
| `scene-4-satu-lagi-larian` | StadiumApp | `e10_10` NARRATOR, `e10_11` JURULATIH, `e10_12` RIZAL, `e10_13` NARRATOR (full-time) |
| `scene-5-bukan-lawan-biasa` | LockerRoomApp | `e10_14` JURULATIH |

## Scene / visual plan

### Scene 1 — *Tak Bagi Ruang* | StadiumApp
- Frame 0 tackle/ball-winning action, low tracking camera; HookTitle in safe area.
- Azam reacts, then Padang player drives forward. Opponent's red/green kit must read clearly.
- Keep dialogue shots steady and 3/4-front; no repeated static angle.

### Scene 2 — *Cara Padang* | StadiumApp
- Buluh players are forced into rushed touches; the camera follows the relentless red/green press.
- Coach calls from the touchline not to match the frantic tempo (`e10_05`); Rizal feels the pressure and says even the keeper can't breathe (`e10_06`).
- Never repeat a static angle back-to-back: press tracking → touchline 3/4 → pressured pitch/keeper shot.

### Scene 3 — *Dua Sama* | StadiumApp
- Padang's `0–1` opener and Buluh's `1–1` equaliser are clear, readable beats inside `e10_07`, synced to the measured in-clause pause (0–1 at frame 546, 1–1 at frame 572).
- A determined PEMAIN PADANG rallies (`e10_08`), then Azam (#7) communicates defensively and points cover for Rizal (`e10_09`).

### Scene 4 — *Satu Lagi Larian* | StadiumApp
- Padang take the lead again. Azam blocks/intercepts the next attack with a grounded, believable defensive action.
- Azam's first touch after the block starts the counter. Coach calls for the early pass; Rizal finishes the move for `2–2` (frame 912).
- `e10_13` plays on the pitch over the full-time whistle: `FULL TIME / BULUH FC 2 - 2 PADANG LALANG FC` at frame 1040, cleared by 1078 before the cut inside.

### Scene 5 — *Bukan Lawan Biasa* | LockerRoomApp
- Post-match dressing-room reaction. No celebration as if Buluh won; the draw is a hard-earned point.
- Steady 3/4-front shot of Coach delivering `e10_14` — he acknowledges Padang's identity and signals that the team must prepare properly. Room tone is ducked under the line.
- End on the coach's final line, then a clean black title card: `Buluh FC / EPISOD 10` (frames 1186–1250). Zero CTAs.

## Production checklist — complete

- [x] Confirm the 2–2 result and exact goal sequence (`0–1`, `1–1`, `1–2`, `2–2`).
- [x] Finalise dialogue and English translations (14 casual Malay lines, dual subtitles).
- [x] Generate TTS clips with the project's voice map — distinct narrator / Azam voices.
- [x] Measure every clip with ffmpeg; trim leading silence, preserve the real consonant tail.
- [x] Replace provisional frame timings in `audio-script.json` with measured timings (locked).
- [x] Build the five Remotion scene directors and master composition after locking audio.
- [x] Register Episode 10 in `remotion/src/Root.jsx` (1080×1920, 30fps, 1,250 frames).
- [x] Render and inspect hook, every cut, four score HUD flips, FULL TIME card, subtitles, locker room and title card.
- [x] Run `node test.mjs`, `check_episode8_fixes.py`, `check_episode9.py`, `check_episode10.py`; verify the final MP4 streams, duration and loudness.

**Delivery:** `remotion/out/episode-10.mp4` — 1,250 frames @ 30fps (41.69s container), 1080×1920 9:16, H.264 High / AAC stereo, integrated loudness −17.8 LUFS, true peak 0.1 dBFS. Debt stays **RM326,500**; captaincy vacant; no armband; no CTA.
