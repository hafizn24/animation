# Episode 9 — *Bukan Nasib Semata* (Script — v2 QA pass)

> Governed by [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md) and the cleaned [`GROWTH_RULES.md`](../../GROWTH_RULES.md). Matchday 2 of 11: Buluh FC vs Menara Gading FC. Strict no-CTAs.

**YouTube Shorts title:** `Buluh FC Ep. 9: Bukan Nasib Semata #malaysia #animation #shorts`

**Upload notes**
- **Playlist:** *Buluh FC*, ordered from Ep 1.
- **Related video:** `Ep 1` for new viewers (99.6% of the feed). Update to `Ep 10` once Ep 10 is published.

**HOOK:** `0.0s–3.0s — frame 0 is already mid-action: the ball is threading between Azam and Rizal, and Menara Gading #4 steps into the lane and strips it cleanly at frame 14 (0.47s) with a whistle + ball-thud transient. Urgent narrator reaction in the first second; no banner, no title card, no slow exposition. One-line context at 3.2s lets a brand-new viewer understand the stakes.`

- **Runtime:** 37.7s (1,131 frames @ 30fps), 1080x1920 vertical (9:16). No dead end card — the composition hard-cuts straight out for seamless Shorts looping.
- **Language:** casual spoken Malaysian Malay (*bahasa pasar* / mamak-padang banter) with an accurate English line under every subtitle. Dual subtitles on every single line.
- **Structure:** NARRATOR + JURULATIH / RIZAL / AZAM / GADING, alternating; no narrator-only stretch.
- **Voice map:** NARRATOR `voice_5`, JURULATIH `voice_2`, RIZAL `voice_3`, AZAM `voice_5`, GADING `voice_4`. No TTS regeneration was needed — all 12 measured clips are unchanged.
- **Result:** Buluh FC 1–2 Menara Gading FC. Gading score from two corners; Rizal equalises from a quick free-kick move; Gading win it late from a second corner. Buluh: P2 W0 D1 L1 GF2 GA3 GD−1 Pts1. Debt unchanged at **RM326,500**.
- **Continuity:** Matchday 2 of 11; Harimau Lembah 1–1 from Ep 8 referenced in one line only; Karim absent; captaincy vacant; **no Buluh player wears an armband**; Azam #7, Rizal #10.

**Machine-readable source of truth:** [`audio-script.json`](./audio-script.json). All frames below are the measured lengths of the generated `e9_*` clips — natural-speed, tail-preserving, inter-line gaps 6 frames (0.20s).

| Line | Speaker | Frames | Seconds |
|---|---|---|---|
| e9_01 | NARRATOR | 0–113 | 0.00–3.77 |
| e9_02 | JURULATIH | 119–202 | 3.97–6.73 |
| e9_03 | NARRATOR | 208–309 | 6.93–10.30 |
| e9_04 | GADING | 315–404 | 10.50–13.47 |
| e9_05 | JURULATIH | 410–501 | 13.67–16.70 |
| e9_06 | RIZAL | 507–619 | 16.90–20.63 |
| e9_07 | AZAM | 625–688 | 20.83–22.93 |
| e9_08 | JURULATIH | 694–776 | 23.13–25.87 |
| e9_09 | NARRATOR | 782–867 | 26.07–28.90 |
| e9_10 | AZAM | 873–951 | 29.10–31.70 |
| e9_11 | JURULATIH | 957–1032 | 31.90–34.40 |
| e9_12 | NARRATOR | 1038–1115 | 34.60–37.17 |

**Beats:** intercept 14 · camera cuts 45 / 119 / 208 / 315 / **410 (pitch → dressing room)** / 507 / 625 / 694 / **782 (dressing room → pitch)** / 806 / 826 / **873 (pitch → dressing room)** / 957 / 1038 · Gading corner goal 792 (0–1) · Rizal equaliser 818 (1–1) · Gading winner 850 (1–2) · final whistle 1040 · end of composition 1131.

---

## Scene 1 — *Dah Dibaca* (00:00–00:06.9) | StadiumApp

- **Frame 0:** tight, mid-intercept at full brightness — the ball threads toward Rizal and Gading #4 steps into the lane; whistle + kick transient on frame 0, clean strip at frame 14. **No HookTitle banner** (user QA override of the usual 1.5s overlay).
- Cuts: 45 (smooth pan across the break), 119 (touchline coach, `reactionCloseUp`). All dialogue cameras are steady, locked-off or gently eased — zero high-frequency shake.
- New-viewer context: the narrator explains the Azam→Rizal plan in one breath.

| Speaker | Malay | English |
|---|---|---|
| NARRATOR | "Azam hantar, Rizal lari. Menara Gading dah baca." | "Azam passes, Rizal runs. Menara Gading have read it." |
| JURULATIH | "Weh! Jangan hantar! Diorang tunggu kat tengah!" | "Hey! Stop passing! They're waiting in the middle!" |

## Scene 2 — *Buku Nota* (00:06.9–00:13.7) | StadiumApp

- High-pressure wide on Buluh, then a 3/4-front low-angle on the Gading captain for his smug line — **his face/front reads, never the back of his head**. The 3D pitch scoreboard text is hidden (garbled at frame 0); the match score lives only in the clean 2D HUD.

| Speaker | Malay | English |
|---|---|---|
| NARRATOR | "Satu mata minggu lepas. Hari ni, buku nota keluar." | "One point last week. Today, out comes the notebook." |
| GADING | "Nombor tujuh? Kami tunggu dari wisel." | "Number seven? We've waited since the whistle." |

## Scene 3 — *Latihan Gila* (00:13.7–00:26.1) | **LockerRoomApp (dressing room)**

- Hard cut at 410 into the authentic Buluh dressing room: wooden benches, lockers, towels and the tactics whiteboard. Coach stands in front of the board; Rizal and Azam face him. Tactical-board blocking makes *"Latihan! Cuba lain..."* read as a halftime instruction — the audio is unchanged.
- Shot-reverse-shot, all steady and 3/4-front: Shot A coach at the board (410–507), Shot B Rizal (507–625), Shot C Azam medium (625–694), Shot D low-angle coach punch-in (694–782).

| Speaker | Malay | English |
|---|---|---|
| JURULATIH | "Latihan! Cuba lain. Jangan guna plan lama!" | "Training! Try something else. No more old plans!" |
| RIZAL | "Coach, kiri, kanan, tengah — semua ada orang dia." | "Coach, left, right, middle — they've got someone everywhere." |
| AZAM | "Boleh tak kita tendang je? Habis kita." | "Can we just kick it? Settle it." |
| JURULATIH | "Itu masalah kau! Fikir panjang, kalah!" | "That's your problem! Overthink it, you lose!" |

## Scene 4 — *Dua Corner* (00:26.1–00:29.1) | StadiumApp (pitch montage)

- Hard cut at 782 back to the pitch. Three rapid goal beats synced to the HUD: Gading corner 792 → **0–1**, Rizal's quick free kick 818 → **1–1**, second Gading corner 850 → **1–2** — the 1–2 flip lands BEFORE the cut back inside at 873. Micro-shake allowed only on the two corner net impacts: ≤0.04 world units, ≤5 frames each.

| Speaker | Malay | English |
|---|---|---|
| NARRATOR | "Kita satu, diorang dua. Dua corner, dua gol." | "We get one, they get two. Two corners, two goals." |

## Scene 5 — *Siapa Baca Siapa?* (00:29.1–00:37.7) | **LockerRoomApp (dressing room)**

- Cut back inside at 873 with dimmer, warmer post-match contrast. Azam's accountability in a pulled-back 3/4-front medium shot (zero mesh clipping), coach's warning, then the coach slaps a **"PADANG LALANG FC"** card onto the tactics board at 1038 as the narrator asks the final question.
- HUD: `FULL TIME · BULUH FC 1 — 2 MENARA GADING FC` for 1.5s from 873. Both HUD and subtitles sit inside the Shorts safe zones: top HUD `top: 280px`, subtitles `bottom: 400px`, side margins ≥90px.
- **No black title card.** The final dramatic frame holds ~0.5s then the composition hard-cuts to end — YouTube Shorts loops straight back into the frame-0 intercept. **Zero CTAs.**

| Speaker | Malay | English |
|---|---|---|
| AZAM | "Salah aku. Aku bagi diorang baca." | "My fault. I let them read it." |
| JURULATIH | "Padang Lalang pula. Diorang tak kenal takut." | "Padang Lalang next. They don't know fear." |
| NARRATOR | "Bukan nasib semata. Esok, siapa baca siapa?" | "Not just luck. Tomorrow — who reads whom?" |

## Matchday 2 continuity update

- **Buluh FC 1–2 Menara Gading FC**; Buluh P2 W0 D1 L1 GF2 GA3 GD−1 Pts1; Gading P1 W1 GF2 GA1 GD+1 Pts3.
- Debt **RM326,500** unchanged; wage costs −35%; stadium seizure frozen to season end; captaincy vacant; Karim never appears.
- **Cliffhanger for Ep 10:** *"Bukan nasib semata. Esok, siapa baca siapa?"* — first defeat, and a Padang Lalang side that plays with nothing to lose. Ep 10 (*Musuh Mula Kenal*, Matchday 3 vs Padang Lalang FC) pays it off immediately.

## Camera standard (QA pass)

- All dialogue beats: steady, locked-off or gentle eased dolly/pan; **no handheld noise, oscillation or transition shake**.
- Only micro impact shake at the two corner net hits (frames 792, 850), amplitude ≤0.04 units, 5 frames.
- Every speaker framed 3/4 front, head and upper torso visible; feet grounded at y=0; no clipping. Dressing-room rigs scaled to room proportions (0.7).
