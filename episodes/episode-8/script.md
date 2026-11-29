# Episode 8 — *Perlawanan Pertama* (Script)

> Governed by [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md). Matchday 1 begins here; this is the first official Division 5 fixture, not a friendly.

- **Runtime:** 43.7s (1,311 frames @ 30fps), 1080x1920 vertical (9:16).
- **Language:** casual spoken Malaysian Malay with English translation beneath every subtitle.
- **Cast:** Narrator, Jurulatih, Rizal (#10), Azam (#7), Harimau Lembah #9 / #4.
- **Result:** Buluh FC 1–1 Harimau Lembah FC. Harimau score first; Rizal equalises from Azam's pass. Both clubs earn one point.
- **Continuity:** Matchday 1 of 11; debt RM326,500; Karim absent; captaincy vacant; no armbands. No prize money or debt change.

**Machine-readable source of truth:** [`audio-script.json`](./audio-script.json). Every frame below is the measured length of the generated `e8_*` clip — gaps are 10–24 frames (0.33–0.80s), zero overlap.

**Audio-locked timeline**

| Line | Speaker | Frames | Seconds |
|---|---|---|---|
| e8_01 | NARRATOR | 0–82 | 0.00–2.73 |
| e8_02 | JURULATIH | 98–198 | 3.27–6.60 |
| e8_03 | NARRATOR | 220–351 | 7.33–11.70 |
| e8_04 | RIZAL | 367–454 | 12.23–15.13 |
| e8_05 | AZAM | 476–524 | 15.87–17.47 |
| e8_06 | NARRATOR | 540–639 | 18.00–21.30 |
| e8_07 | JURULATIH | 661–776 | 22.03–25.87 |
| e8_08 | AZAM | 792–863 | 26.40–28.77 |
| e8_09 | NARRATOR | 888–1015 | 29.60–33.83 |
| e8_10 | RIZAL | 1031–1116 | 34.37–37.20 |
| e8_11 | NARRATOR | 1132–1228 | 37.73–40.93 |

**Beats:** kickoff 0 · scene cuts 45 / 220 / 476 / 661 / 888 · **Harimau goal 600** · **Rizal equaliser 866** · **final whistle 1018** · end card 1239–1311.

**Stage:** one continuous `StadiumApp` pitch staged in Buluh's defending third (goal mouth at `z = -50`). Cameras sit **behind** the action for attack/impact shots (goal visible) and **in front** of the action for dialogue/celebration shots (goal out of frame).

---

## Scene 1 — First Whistle (00:00–00:07.3) | StadiumApp

- **Frame 0 is already moving:** camera behind Azam and Rizal, mid-press, `cinematicPushIn(0 → 1.5s)`; whistle transient + `HookTitleE5` **"LIGA DAH BERMULA."** for frames 0–45. Hard cut at frame 45 (`cutFlashEnvelope`, peak 0.18).
- **Shot 2 (1.5–3.2s):** `establishingWide` high drift over the press — the whole Buluh third in one read.
- **Shot 3 (3.2–7.33s):** cut to the touchline, `slowPullBack` on the coach so his front reads and the pull-back opens the shape he is shouting about.
- **Actor state:** Azam + Rizal `walkCycle` (gated, frames 0–220) over `idleBreathing`; background runners `weightShift` + `microGlance` with distinct seeds so nobody moves in lockstep; coach `idleBreathing` + `handGesture(right)` locked to e8_02 + `headNod` on "Tutup ruang".

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Wisel pertama... terus terasa beza liga sebenar." | "The first whistle... and the real league feels different." | Hook push-in `cinematicPushIn`; whistle SFX frame 0; players mid-stride. |
| JURULATIH | "Jangan kejar bola semua sekali! Tutup ruang, paksa diorang ke tepi!" | "Don't all chase the ball! Close the space and force them wide!" | `handGesture(right, 3.27→6.60s, lift 0.9)` + `headNod(repeats 2)`; camera `slowPullBack`. |

## Scene 2 — High Press (00:07.3–00:15.9) | StadiumApp

- **Shot 4 (7.33–12.2s):** `highAnglePressure` — Buluh look small under the press. Whoosh on the cut at 220.
- **Shot 5 (12.2–15.87s):** hard cut (`cutFlashEnvelope` peak 0.09) to a `reactionCloseUp` **in front of Rizal** so his shout reads; goal out of frame behind camera.
- **Actor state:** Harimau #9/#4 `walkCycle` (gated 220–476) with different `start` phases; Rizal `handGesture(left)` on e8_04; Azam `microGlance` + `idleFidget` (seed 7) so he is alive but not stealing focus.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Harimau Lembah tekan tinggi. Buluh FC susah nak keluar dari kawasan sendiri." | "Harimau Lembah press high. Buluh FC struggle to get out of their own half." | `highAnglePressure` push-down; opponents stride, Buluh hold a low `weightShift`. |
| RIZAL | "Azam! Belakang kau! Jangan bagi dia pusing!" | "Azam! Behind you! Don't let him turn!" | `handGesture(left, 12.23→15.13s)` + `headTurn` toward Azam; camera `reactionCloseUp`. |

## Scene 3 — First Blow (00:15.9–00:22.0) | StadiumApp

- **Shot 6 (15.87–18.0s):** cut to a `lowAngleHero` **in front of Azam** for his defensive call.
- **Shot 7 (18.0–22.03s):** cut to the goal mouth — `slowPullBack` from the six-yard line so the ball, the net and the goal frame all read as the ball crosses the line. **Goal at frame 600:** `net.wav` + `impactZoom` + `dampedShake` + score HUD reveals 0–1 via `revealProgress`.
- **Actor state:** Azam `handGesture(right)` on e8_05, then `surpriseFlinch(20.0s)` as the ball goes in; Rizal `dejectedHeadHang`; Harimau #9 `celebrationJump` on the goal; Buluh runner `disappointedSlump(hold)`.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| AZAM | "Aku nampak! Kau cover tengah!" | "I see him! You cover the middle!" | `handGesture(right, 15.87→17.47s)` + `leanIn`; camera `lowAngleHero`. |
| NARRATOR | "Satu hantaran terlepas. Harimau Lembah curi gol dulu." | "One pass gets through. Harimau Lembah steal the first goal." | Goal cut `slowPullBack`; on600: `surpriseFlinch` / `dejectedHeadHang`, `impactZoom` + `dampedShake`, net SFX, HUD 0–1. |

## Scene 4 — The Response (00:22.0–00:29.6) | StadiumApp

- **Shot 8 (22.03–26.4s):** `reactionCloseUp` three-quarter on the coach — new angle, never a repeat of Scene 1's touchline shot.
- **Shot 9 (26.4–29.6s):** `cinematicPushIn` straight down the pitch behind the move: Azam's pass, Rizal's finish, the goal beyond. **Equaliser at frame 866:** `kick.wav` 864 → `net.wav` 871 → score HUD snaps 1–1 at 872 (`snapProgress`) + `dampedShake`.
- **Actor state:** coach `handGesture(left)` on e8_07 + `headNod`; Azam `handGesture(left)` + `leanIn` on e8_08; Rizal gated `walkCycle` into the strike then `celebrationJump(28.9s)` + `victoryPump`; Harimau defenders `surpriseFlinch`.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| JURULATIH | "Tenang! Kita ikut plan. Main bola, jangan panik!" | "Stay calm! Stick to the plan. Play football, don't panic!" | `handGesture(left, 22.03→25.87s)` + `headNod(repeats 2)`; camera `reactionCloseUp`. |
| AZAM | "Rizal, overlap! Aku hantar sekarang!" | "Rizal, make the run! I'm sending it now!" | `handGesture(left, 26.40→28.77s)` + `leanIn`; camera `cinematicPushIn`; on 866 `celebrationJump` (Rizal) + `victoryPump` (Azam). |

## Scene 5 — One Point, More Work (00:29.6–00:41.3) | StadiumApp

- **Shot 10 (29.6–34.37s):** `orbitArc` from **in front** of the squad — faces read, goal out of frame, a slow arc so the closing scene is never a static angle.
- **Shot 11 (34.37–37.73s):** `reactionCloseUp` on Rizal for the post-match line.
- **Shot 12 (37.73–41.3s):** `cameraShot` pull-back to a wide for the closing narration, then hard cut to the black card.
- **Final whistle SFX at 1018**, straight after e8_09 — the equaliser was the last action of the match.
- **Actor state:** squad `weightShift` + `nodAlong` + `idleFidget` (distinct seeds), tired but composed; Rizal `shoulderShrug` + `headNod` on e8_10; a `crowdWave` runs across the background runners.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Satu gerakan kemas, satu jaringan balas. Debut liga berakhir satu sama." | "One clean move, one equaliser. Their league debut ends level." | `orbitArc` across the celebrating pair; `celebrationJump` tail then settle to `idleBreathing`. |
| RIZAL | "Satu mata dulu. Minggu depan, kita baiki lagi." | "One point for now. Next week, we'll do better." | `shoulderShrug(34.4s)` + `headNod(35.6s)`; camera `reactionCloseUp`. |
| NARRATOR | "Musim baru saja bermula. Sepuluh perlawanan lagi menanti." | "The season has only just begun. Ten more matches await." | Pull-back `cameraShot` to a wide; whistle tail; hard cut at 1239 to `Buluh FC / EPISOD 8` (72 frames). |

**Ending:** no CTA of any kind — final narration, hard cut, black `Buluh FC / EPISOD 8` card, hold 72 frames, end.

## Matchday 1 continuity update

- Buluh FC 1–1 Harimau Lembah FC.
- Both clubs: P1, W0, D1, L0, GF1, GA1, GD0, Pts1.
- Other Matchday 1 fixtures remain unrecorded until shown or confirmed.
- Buluh FC debt remains RM326,500. No financial transaction occurs.
