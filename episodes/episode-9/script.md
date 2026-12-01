# Episode 9 — *Bukan Nasib Semata* (Script)

> Governed by [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md) and the cleaned [`GROWTH_RULES.md`](../../GROWTH_RULES.md). Matchday 2 of 11: Buluh FC vs Menara Gading FC. Strict no-CTAs.

**YouTube Shorts title:** `Buluh FC Ep. 9: Bukan Nasib Semata #malaysia #animation #shorts`

**Upload notes**
- **Playlist:** *Buluh FC*, ordered from Ep 1.
- **Related video:** `Ep 1` for new viewers (99.6% of the feed). Update to `Ep 10` once Ep 10 is published.

**HOOK:** `0.0s–3.0s — frame 0 is already mid-action at full brightness: Azam plays the same pass to Rizal that beat Harimau Lembah last week, and the ivory/navy Menara Gading captain steps into the lane, strips the ball and drives away. Sharp kick + whoosh transient on frame 0, HookTitle "DIORANG BACA PLAN KITA!" spring-pops for frames 0–45, first hard cut at frame 45. A one-line `Previously` context beat lands in the narration at 3.2s so a brand-new viewer instantly gets the stakes.`

- **Runtime:** 40.0s (1,200 frames @ 30fps), 1080x1920 vertical (9:16). Hard ceiling 50s — never exceeded.
- **Language:** casual spoken Malaysian Malay (*bahasa pasar* / mamak-padang banter) with an accurate, punchy English line under every subtitle. Dual subtitles on every single line.
- **Structure:** alternating NARRATOR + JURULATIH / RIZAL / AZAM / GADING. Four named characters, multiple exchanges; no narrator-only stretch.
- **Voice map:** NARRATOR `voice_5`, JURULATIH `voice_2`, RIZAL `voice_3` (1.06), AZAM `voice_5` (1.06), GADING `voice_4` (0.98/pitch 0.94).
- **Result:** Buluh FC 1–2 Menara Gading FC. Gading score from two corners; Rizal equalises from a quick free-kick move; Gading win it late from a second corner. Buluh: P2 W0 D1 L1 GF2 GA3 GD−1 Pts1. Debt unchanged at **RM326,500**.
- **Continuity:** Matchday 2 of 11; Harimau Lembah 1–1 from Ep 8 referenced in one line only; Karim absent; captaincy vacant; **no Buluh player wears an armband**; Azam #7, Rizal #10. No CTA.

**Machine-readable source of truth:** [`audio-script.json`](./audio-script.json). Every frame below is the measured length of the generated `e9_*` clip — natural-speed, tail-preserving normalization, leading silence trimmed, 300ms real tail retained, inter-line gaps 6 frames (0.20s).

**Audio-locked timeline (measured with ffmpeg)**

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

**Beats:** hook interception 20 · scene cuts 45 / 208 / 410 / 782 / 957 · Gading corner goal 792 (0–1) · Rizal equaliser 840 (1–1) · Gading winner 928 (1–2) · final whistle 1040 · end card 1128–1200.

**Stage:** one continuous `StadiumApp` pitch staged in the Buluh attacking third (goal at `z = +50.6`). Cameras sit **behind** the action for strikes (goal visible) and **in front** for dialogue (goal out of frame). Menara Gading wear the locked ivory/navy kit; Buluh keep the red/white stripe kit. Every character's feet stay on `y = 0` except the keeper dive and the two celebration hops (both land back at 0).

---

## Scene 1 — *Dah Dibaca* (00:00–00:06.9) | StadiumApp

- **Frame 0 is already moving:** camera on the west edge of the box, Azam mid-stride playing the pass, Rizal already sprinting the overlap, Gading #4 stepping into the lane. `cinematicPushIn(0 → 1.5s)`; whistle + kick + whoosh transient at frame 0; `HookTitleE5` **"DIORANG BACA PLAN KITA!"** for frames 0–45, pill `EP. 9 • BUKAN NASIB SEMATA`. First hard cut at 45 (`cutFlashEnvelope` peak 0.18).
- **Shot 2 (1.5–3.2s):** `whipPan` down the interception — Gading #4 carries the ball out, Rizal stops dead, Azam turns in disbelief. Ball is visibly stripped at frame 20.
- **Shot 3 (3.2–6.93s):** hard cut to the touchline, `reactionCloseUp` on the coach. His arms go up; the whole move was read.
- **Actor state:** Azam + Rizal `walkCycle` gated 0–208; Gading #4 `talkingUrgent` + `celebrationJump(0.9s)` on the interception; coach `coachTouchlineTalk` on e9_02. Background runners `weightShift` + `microGlance` with distinct seeds.
- **New-viewer context:** the narrator line carries the entire backstory in one breath — Azam passes, Rizal runs, and the opponent has worked it out.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Azam hantar, Rizal lari. Menara Gading dah baca." | "Azam passes, Rizal runs. Menara Gading have read it." | Hook push-in `cinematicPushIn`; frame-0 kick/whoosh; players mid-stride. |
| JURULATIH | "Weh! Jangan hantar! Diorang tunggu kat tengah!" | "Hey! Stop passing! They're waiting in the middle!" | `coachTouchlineTalk` + `headShake` on e9_02; `reactionCloseUp`. |

## Scene 2 — *Buku Nota* (00:06.9–00:13.7) | StadiumApp

- **Shot 4 (6.93–10.5s):** `highAnglePressure` — Buluh look small; Gading pass the ball around patiently in their own half.
- **Shot 5 (10.5–13.67s):** hard cut to a `lowAngleHero` on the Gading captain — a cool, measured opponent, not a cartoon villain. He taps the ball and points at Azam's #7.
- **Actor state:** Gading #4 `talkingUrgent` on e9_04, `shoulderShrug`; Azam `dejectedHeadHang`; Rizal `headShake`.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Satu mata minggu lepas. Hari ni, buku nota keluar." | "One point last week. Today, out comes the notebook." | `highAnglePressure` push-down; Gading keep the ball calmly. |
| GADING | "Nombor tujuh? Kami tunggu dari wisel." | "Number seven? We've waited since the whistle." | `lowAngleHero`; `talkingUrgent(side:'left')` + `headNod`. |

## Scene 3 — *Latihan Gila* (00:13.7–00:26.1) | StadiumApp

- **Shot 6 (13.67–16.9s):** hard cut to the same pitch, 15 minutes later — an impromptu training drill. `establishingWide` drift, then a `cutTo` at frame 507.
- **Shot 7 (16.9–20.83s):** `overTheShoulder` on Rizal — he throws his hands up; every direction is covered.
- **Shot 8 (20.83–23.13s):** `reactionCloseUp` on Azam — deadpan "just kick it" punchline. Quick-cut comedic interruption, no dead air.
- **Shot 9 (23.13–26.07s):** `whipPan` to the coach, `lowAngleHero` on "Fikir panjang, kalah!" — the comedy turns into a hard truth.
- **Actor state:** coach `doubleHandGesture` + `headShake`; Rizal `doubleHandGesture` + `headShake`; Azam `shoulderShrug` + `facepalm`; Gading players gone from this beat (training drill only, Buluh squad extras with distinct seeds).

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| JURULATIH | "Latihan! Cuba lain. Jangan guna plan lama!" | "Training! Try something else. No more old plans!" | `doubleHandGesture` + `lowAngleHero`. |
| RIZAL | "Coach, kiri, kanan, tengah — semua ada orang dia." | "Coach, left, right, middle — they've got someone everywhere." | `doubleHandGesture` + `headShake`; `overTheShoulder`. |
| AZAM | "Boleh tak kita tendang je? Habis kita." | "Can we just kick it? Settle it." | `shoulderShrug` + `facepalm`; `reactionCloseUp`. |
| JURULATIH | "Itu masalah kau! Fikir panjang, kalah!" | "That's your problem! Overthink it, you lose!" | `headShake` + `leanIn`; `whipPan` → `lowAngleHero`. |

## Scene 4 — *Dua Corner* (00:26.1–00:31.9) | StadiumApp

- **Shot 10 (26.07–29.1s):** back to the match, `cinematicPushIn` behind the Gading corner. **Goal 792:** `kick.wav` → `net.wav`, HUD snaps 0–1, `dampedShake` + `impactZoom`. Whip-pan to the quick free-kick move — **Rizal equaliser 840**, HUD 1–1, `celebrationJump` + `victoryPump`.
- **Shot 11 (29.1–31.9s):** `reactionCloseUp` on Azam — he knows the second corner is coming. Hard cut at 957.
- **Actor state:** Gading #4 `celebrationJump` on 792, `dejectedHeadHang` on 840; Rizal `celebrationJump`; Azam `surpriseFlinch` on 792, `disappointedSlump` on the winner; `crowdWave` on the background runners.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| NARRATOR | "Kita satu, diorang dua. Dua corner, dua gol." | "We get one, they get two. Two corners, two goals." | Two goal cuts + HUD snaps 0–1 → 1–1 → 1–2; SFX under narration tail. |
| AZAM | "Salah aku. Aku bagi diorang baca." | "My fault. I let them read it." | `facepalm` + `dejectedHeadHang`; `reactionCloseUp`. |

## Scene 5 — *Siapa Baca Siapa?* (00:31.9–00:37.6) | StadiumApp

- **Shot 12 (31.9–34.6s):** `orbitArc` in front of the drained squad — faces read, the 1–2 scoreboard visible behind them.
- **Shot 13 (34.6–37.6s):** `slowPullBack` to a wide; final whistle SFX at 1040; coach turns to the camera with the ball still in hand. The question lands, then a hard cut at 1128.
- **Actor state:** squad `weightShift` + `nodAlong` + `idleFidget` with distinct seeds; coach `talkingUrgent` on e9_11 + `headShake`; narrator tail over the pull-back.

| Speaker | Malay | English | Animation / preset |
|---|---|---|---|
| JURULATIH | "Padang Lalang pula. Diorang tak kenal takut." | "Padang Lalang next. They don't know fear." | `orbitArc`; `talkingUrgent` + `headShake`. |
| NARRATOR | "Bukan nasib semata. Esok, siapa baca siapa?" | "Not just luck. Tomorrow — who reads whom?" | `slowPullBack` wide; whistle tail; hard cut at 1128 to `Buluh FC / EPISOD 9`. |

**Ending:** no CTA of any kind — sharp unresolved question, whistle, hard cut to a clean black `Buluh FC / EPISOD 9` card, hold 72 frames, end. No "subscribe", no "comment", no "next episode — stay tuned" prompt.

## Matchday 2 continuity update

- Buluh FC 1–2 Menara Gading FC. Gading: two corner goals. Buluh: Rizal equaliser.
- Buluh FC: P2, W0, D1, L1, GF2, GA3, GD−1, Pts1. Menara Gading: P1, W1, D0, L0, GF2, GA1, GD+1, Pts3.
- Other Matchday 2 fixtures remain unrecorded until shown or confirmed.
- Debt stays **RM326,500**; no financial transaction. Wage costs stay −35%. Stadium seizure still frozen until season end. Captaincy still vacant. Karim never appears.
- **Cliffhanger logged for Ep 10:** "Bukan nasib semata. Esok, siapa baca siapa?" — the first loss, and the looming Padang Lalang rivalry (a club that plays with nothing to lose). Ep 10 (*Musuh Mula Kenal*, Matchday 3 vs Padang Lalang FC) pays this off immediately.

## Camera & animation standards (reminder)

- Frame 0 = full brightness + motion; first cut by frame 45; HookTitle for the first 1.5s.
- Something changes on screen every 2–3 seconds — 15 scripted camera cuts across 40s, never a static shot past 3s.
- Faceless rigs: head shakes, nods, facepalms, shoulder shrugs, sprint cycles, idle breathing. Feet on `y = 0` in every dialogue shot.
- All overlays (`HookTitle`, scoreboard HUD, bilingual `Subtitles`) stay inside `SafeArea`, clear of the top 15% header, right 15% buttons and bottom 22% caption zone.
- All durations locked to the measured audio timings above.
