# Episode 9 — *Taktik Kena Baca!* (Script — v3 colloquial / visual QA pass)

> Governed by [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md) and [`GROWTH_RULES.md`](../../GROWTH_RULES.md). Matchday 2 of 11: Buluh FC vs Menara Gading FC. Strict **no CTAs**.

**YouTube Shorts title:** `Buluh FC Ep. 9: Taktik Kena Baca! #malaysia #animation #shorts`

**Upload notes**
- **Playlist:** *Buluh FC*, ordered from Ep 1.
- **Related video:** `Ep 1` for new viewers (99.6% of the feed). Update to `Ep 10` once Ep 10 is published.

**HOOK (0.0s–3.0s):** Live mid-pass on the pitch. Frame 0 is already in motion: Azam (#7, 3/4 view) strikes a crisp ground pass toward Rizal (#10); Menara Gading #4 darts across the lane and strips the moving ball cleanly by frame 12 (0.4s) with a whistle + ball-thud transient. Azam shouts *"Rizal, ambil! — Weh, dia potong lagi?!"* inside 0.13s and the coach answers from the touchline at 3.27s. No narrator scene-setting at 0.0s, no banner, no title card, no static back of a head.

- **Runtime:** 41.5s (1,245 frames @ 30fps), 1080x1920 vertical (9:16). No dead end card — hard cut straight out for seamless Shorts looping.
- **Language:** authentic casual Malaysian *bahasa padang / bilik persalinan* — `je lah`, `kitorang`, `diorang`, `kat situ`, `makan diri`, `kena ratah`, `hati kering`, `bocor`. Zero literal English translations, zero stiff textbook idioms, zero CTAs. Every line carries an accurate English subtitle.
- **Structure:** AZAM → JURULATIH → NARRATOR → GADING → JURULATIH → RIZAL → AZAM → JURULATIH → NARRATOR → AZAM → JURULATIH → NARRATOR. Multi-voice, no narrator-only stretch.
- **Voice map (unchanged IDs):** NARRATOR `voice_5`, JURULATIH `voice_2`, RIZAL `voice_3`, AZAM `voice_5`, GADING `voice_4`.
- **Audio:** all 12 `e9_*` clips regenerated from this script. Synthesis-time speed 1.12–1.18x (no atempo), 120ms real tail pad, leading silence trimmed. Total speech 40.16s + eleven 0.13s gaps.
- **Result:** Buluh FC 1–2 Menara Gading FC. Gading score from two corners; Rizal equalises from a quick free-kick move; Gading win it late from a second corner. Buluh: P2 W0 D1 L1 GF2 GA3 GD−1 Pts1. Debt unchanged at **RM326,500**.
- **Continuity:** Matchday 2 of 11; Harimau Lembah 1–1 from Ep 8 referenced in one line only; Karim absent; captaincy vacant; **no Buluh player wears an armband**; Azam #7, Rizal #10.

**Machine-readable source of truth:** [`audio-script.json`](./audio-script.json). Frames below are the measured clip lengths with 4-frame (0.13s) inter-line gaps.

| Line | Beat / Speaker | Frames | Seconds |
|---|---|---|---|
| e9_01 | 1 · AZAM | 0–94 | 0.00–3.13 |
| e9_02 | 2 · JURULATIH | 98–170 | 3.27–5.67 |
| e9_03 | 3 · NARRATOR | 174–300 | 5.80–10.00 |
| e9_04 | 4 · GADING | 304–405 | 10.13–13.50 |
| e9_05 | 5 · JURULATIH | 409–511 | 13.63–17.03 |
| e9_06 | 6 · RIZAL | 515–632 | 17.17–21.07 |
| e9_07 | 7 · AZAM | 636–717 | 21.20–23.90 |
| e9_08 | 8 · JURULATIH | 721–818 | 24.03–27.27 |
| e9_09 | 9 · NARRATOR | 822–937 | 27.40–31.23 |
| e9_10 | 10 · AZAM | 941–1034 | 31.37–34.47 |
| e9_11 | 11A · JURULATIH | 1038–1135 | 34.60–37.83 |
| e9_12 | 11B · NARRATOR | 1139–1244 | 37.97–41.47 |

**Beats:** intercept 12 · camera cuts 45 / 98 / 174 / 304 / **409 (pitch → dressing room)** / 515 / 636 / 721 / **822 (dressing room → pitch)** / **941 (pitch → dressing room)** / 1038 (Padang Lalang card) / 1139 · Gading corner goal 834 (0–1) · Rizal equaliser 872 (1–1) · Gading winner 910 (1–2) · full-time HUD 941–986 · end of composition 1245.

---

## Beat-by-beat script and dual subtitles

| # | Scene | Speaker | Malay | English |
|---|---|---|---|---|
| 1 | Pitch — live intercept | **AZAM** (urgent, mid-play) | "Rizal, ambil! — Weh, dia potong lagi?!" | "Rizal, take it! — Wait, he cut it off again?!" |
| 2 | Pitch — touchline | **JURULATIH** | "Jangan hantar tengah! Diorang dah tunggu kat situ!" | "Stop passing mid! They're already waiting there!" |
| 3 | Pitch — wide/medium context | **NARRATOR** | "Minggu lepas curi satu mata. Hari ni? Semua taktik kita diorang dah hafal." | "Stole one point last week. Today? They've memorized every play we have." |
| 4 | Pitch — 3/4 front on MG #4 | **GADING** | "Nombor tujuh? Dari awal game kitorang dah kunci kau lah." | "Number seven? We've had you locked down since kickoff." |
| 5 | Dressing room — halftime, board | **JURULATIH** | "Tukar pelan! Jangan main cara lama — diorang dah baca habis!" | "Switch the plan! Drop the old routine — they've read us completely!" |
| 6 | Dressing room — Rizal frustrated | **RIZAL** | "Coach, kiri kanan tengah semua dia tutup! Nak pass kat siapa?" | "Coach, left, right, middle — they've shut it all down! Who do we pass to?" |
| 7 | Dressing room — Azam desperate | **AZAM** | "Kita lambung jauh je lah Coach! Main pendek memang makan diri!" | "Let's just hoof it long, Coach! Playing short is killing us!" |
| 8 | Dressing room — coach snaps | **JURULATIH** | "Jangan gelabah! Kau teragak-agak sesaat je, memang kena ratah!" | "Don't panic! Hesitate for one second out there and they'll eat you alive!" |
| 9 | Pitch — second-half set-piece montage | **NARRATOR** | "Buluh FC dapat sebiji... tapi dua sepakan penjuru, dua gol kita bocor." | "Buluh FC grab one back... but two corners, and we concede twice." |
| 10 | Dressing room — full time, accountability | **AZAM** | "Salah aku, Coach. Hantaran aku senang sangat diorang nak agak." | "My fault, Coach. My passes were way too predictable." |
| 11A | Dressing room — next opponent | **JURULATIH** | "Minggu depan lawan Padang Lalang. Budak-budak tu jenis hati kering." | "Next week is Padang Lalang. Those boys play fearless, reckless football." |
| 11B | Dressing room — cliffhanger | **NARRATOR** | "Taktik dah bocor, moral tengah koyak. Macam mana nak hidup minggu depan?" | "Tactics exposed, morale shaken. How do they survive next week?" |

---

## Scene 1 — *Live Intercept* (00:00–00:05.8) | StadiumApp

- **Frame 0:** bright, mid-motion, Azam (#7) in 3/4 view striking the ground pass toward Rizal (#10); MG #4 enters the lane and strips the ball at frame 12. Whistle + kick transient on frame 0. No back-of-head opening, no HookTitle banner (QA override of the usual overlay).
- Cuts: 45 (smooth pan across the break), 98 (touchline coach). All dialogue cameras steady, locked-off or gently eased — zero high-frequency shake.
- The 3D pitch scoreboard text stays hidden (garbled at frame 0); the match score lives only in the clean 2D HUD.

## Scene 2 — *Dah Hafal* (00:05.8–00:13.6) | StadiumApp

- One line of context for new viewers, then a 3/4-front low-angle on the Gading captain for his smug line — his face/front reads, never the back of his head.

## Scene 3 — *Tukar Pelan* (00:13.6–00:27.4) | **LockerRoomApp (halftime dressing room)**

- Hard cut at 409 into the Buluh dressing room: wooden benches, lockers, towels and the tactics whiteboard. Coach stands at the board; Rizal and Azam face him. The whiteboard shows **only the clean tactical diagram — no opponent nameplate** while Buluh are still playing Menara Gading.
- Shot-reverse-shot, all steady and 3/4-front: Shot A coach at the board (409–515), Shot B Rizal (515–636), Shot C Azam medium (636–721), Shot D low-angle coach punch-in (721–822).
- Rizal's arms rest naturally at ~15–25° from his torso with small bent talking gestures aimed left/right on *"kiri kanan tengah"* — never a horizontal 90° T-pose.

## Scene 4 — *Dua Corner* (00:27.4–00:31.4) | StadiumApp (pitch montage)

- Hard cut at 822 back to the pitch. Three rapid goal beats synced to the HUD: Gading corner 834 → **0–1**, Rizal's quick free kick 872 → **1–1**, second Gading corner 910 → **1–2** — the 1–2 flip lands BEFORE the cut back inside at 941. Micro-shake allowed only on the two corner net impacts: ≤0.04 world units, ≤5 frames each.
- The goal net renders clean: no black diagonal stanchion cuts across the keeper. The rear tension poles sit outside the net mouth.

## Scene 5 — *Hati Kering* (00:31.4–00:41.5) | **LockerRoomApp (full-time dressing room)**

- Cut back inside at 941 with dimmer, warmer post-match contrast. Azam's accountability in a pulled-back 3/4-front medium shot. At frame 1038 the coach announces Padang Lalang and slaps a **"PADANG LALANG FC"** card onto the tactics board — the FIRST time that nameplate appears. The card sits clearly in front of the board's frame with the full string legible and clean padding.
- HUD: `FULL TIME · BULUH FC 1 — 2 MENARA GADING FC` for 1.5s from 941. Both HUD and subtitles sit inside the Shorts safe zones: top HUD `top: 280px`, subtitles `bottom: 400px`, side margins ≥90px.
- **No black title card.** The final dramatic frame holds ~0.5s then hard-cuts to end — Shorts loops straight back into the frame-0 intercept. **Zero CTAs.**

## Matchday 2 continuity update

- **Buluh FC 1–2 Menara Gading FC**; Buluh P2 W0 D1 L1 GF2 GA3 GD−1 Pts1; Gading P1 W1 GF2 GA1 GD+1 Pts3.
- Debt **RM326,500** unchanged; wage costs −35%; stadium seizure frozen to season end; captaincy vacant; Karim never appears.
- **Cliffhanger for Ep 10:** *"Taktik dah bocor, moral tengah koyak. Macam mana nak hidup minggu depan?"* — tactics exposed, morale shaken, and Padang Lalang FC's fearless, reckless football waiting in Matchday 3. Ep 10 (*Musuh Mula Kenal*) pays it off immediately.

## Camera / QA standard

- All dialogue beats: steady, locked-off or gentle eased dolly/pan; **no handheld noise, oscillation or transition shake**.
- Only micro impact shake at the two corner net hits (frames 834, 910), amplitude ≤0.04 units, 5 frames.
- Every speaker framed 3/4 front, head and upper torso visible; feet grounded at y=0; no clipping. Dressing-room rigs scaled to room proportions (0.7).
