# Episode 12 — *SIAPA KETUA?* (Extended Full-Match Cut)

**HOOK:** Frame 0 is already bright and moving: the full-screen `DIVISYEN 5 · MATCHDAY 5` ledger card snaps in on a percussion hit with `SIAPA KETUA?` in large gold type, **and the narrator is already talking** (`e12_07`, t = 0.0s). No fade-in, no silent hold.

**Target duration:** 125–155s (3,750–4,650 frames @ 30fps), strictly under 180s (5,400 frames). This is the approved Episode 12 runtime override in `PRODUCTION_RULES.md` §0 / `GROWTH_RULES.md`; every other rule still applies.

**Five-part structure:**

| Part | Beat | Content |
|---|---|---|
| 1 | Opening ledger + locker room | MD1–MD4 results, `P:4` Divisyen 5 table, four-line yellow-band clash |
| 2 | Match starting / kickoff | Floodlit full pitch, two teams + referee, Rizal's line, whistle, centre-circle kickoff |
| 3 | Multi-phase match | 18' conceded → 39' Azam block + Rizal equaliser → HT → 78' Azam overlap winner → 90+2' clearance |
| 4 | Full time | Triple whistle, `BUL 2–1 RIM`, updated `P:5` table, Rizal/Azam breather exchange |
| 5 | Captaincy conclusion | Coach keeps the band, closing debt narrator line, black `Buluh FC / EPISOD 12` end card |

**Cast:** Narrator (`narrator12` → `voice_1`), `JURULATIH` Coach (`voice_2`), `RIZAL` #10 (`voice_3`), `AZAM` #7 (`voice_5`). Rimba Raya #11, both keepers and the referee are silent. Karim (#8) never appears.

**Canon:** Divisyen **5** (never 8), Matchday **5** of 11 vs **Rimba Raya FC**; next MD6 vs Bintang Timur FC. Full time **Buluh FC 2–1 Rimba Raya FC**. Buluh rise from `P4 / 5 pts` to `P5 / 8 pts`. Debt stays **RM326,500** (a win does not pay the bill). Captaincy stays **VACANT** — **no Buluh FC player ever wears the yellow band**; Coach keeps it in his hand. Dual Malay + English subtitles, zero CTAs.

**Linguistic hygiene:** casual Padang Malay only. No `ia`, `beliau`, `apakah`, `menuju`; no `bisa`, `banget`, `kalian`, `gawang`, `kiper`, `pelatih`; the word `armband` never appears in a Malay TTS line (`kapten` / `lilitan ni` instead). Every clip gets 10 frames (333ms) of post-speech padding on top of the TTS generator's tail pad.

---

## Beat sheet (global frames; locked to measured TTS durations)

| # | Beat | Visual / camera | Sound |
|---|---|---|---|
| 1 | **Hook + ledger** `e12_07` @0 | Full-screen SeasonRecapHUD: MD1–MD4 results, `P:4` table, Buluh highlighted, crimson risk pill | Frame-0 hit, marker taps, narrator at t=0 |
| 2 | **Smash cut → locker room** | Medium 3/4 on Coach holding the yellow band; teammates on the bench | Smash whoosh + whistle, room tone + tension pulse |
| 3 | **L1 Coach** `e12_01` | Medium 3/4, band raised | Coach |
| 4 | **L2 Rizal** `e12_02` | Two-shot; Rizal gestures at Azam #7 | Rizal |
| 5 | **L3 Azam** `e12_03` | Close-up, head shake + wave-off | Azam |
| 6 | **L4 Coach** `e12_04` | Tight front 3/4, band lowered | Coach, tension swell |
| 7 | **Kickoff reveal** | Smash cut + flash to floodlit full pitch; 11 v 11 formation, referee at centre circle, LiveMatchScorebug slides in `BUL 0 - 0 RIM · 00:00 · 1H` | Whistle, crowd bed |
| 8 | **Rizal pre-kickoff** `e12_08` | Front 3/4 on Rizal and Azam on the right side; keeper and referee visible | Rizal |
| 9 | **Kickoff** | Referee whistle, centre tap, short pass back, first press | Kick, footsteps |
| 10 | **18' — 0–1** `e12_09` | Two Buluh defenders hesitate, no one calls it; Rimba #11 darts through and slots past the diving keeper into the net | Narrator, net shake, crowd gasp |
| 11 | **Scorebug flip** | `BUL 0 - 1 RIM · 18' · 1H`; Coach shakes his head on the touchline | Marker tap |
| 12 | **39' — Azam's command** `e12_05` | Locked front 3/4 on Azam shouting "Rizal, jaga tengah!" over the shoulder to Rizal | Azam |
| 13 | **Clean block + outlet** | >=0.85 separation angled sliding block, 14f crisp low pass upfield | Slide, block, kick, impact shake |
| 14 | **Rizal equaliser** `e12_10` | Rizal receives in stride, drives to the arc, curls a low finish past the Rimba keeper; ball hits the net | Narrator, kick, net, crowd roar, `GOL!` |
| 15 | **Scorebug flip** | `BUL 1 - 1 RIM · 39' · 1H`; Azam/Rizal fist bump | Marker tap |
| 16 | **HT whip** | `SEPARUH MASA KEDUA (2H)` whip transition, 46:00 | Whoosh, whistle |
| 17 | **78' — high line** `e12_11` | Azam commands the line, intercepts on the right channel | Azam, block |
| 18 | **One-two + overlap + winner** `e12_12` | Azam/Rizal one-two, Azam overlaps down the right byline and whips a low cutback; Rizal/#9 smashes it in; keeper dives, net shakes | Narrator, kicks, net, crowd roar, `GOL!` |
| 19 | **Scorebug flip** | `BUL 2 - 1 RIM · 78' · 2H` | Marker tap |
| 20 | **90+2' final stand** | Rimba's last desperate attack; Azam organises the line and boots a towering clearance | Crowd, block, big kick |
| 21 | **Full time** `e12_13` | Referee: three sharp whistle blasts; exhausted players hands-on-knees/celebrate; FullTimeStandingsHUD `BULUH FC 2–1 RIMBA RAYA` + `5 pts → 8 pts` + `NEXT MD6` | Triple whistle, crowd, narrator (`Tiga mata masuk poket!`) |
| 22 | **Post-match exchange** `e12_14` | Rizal grins at Azam, catching his breath near the touchline | Rizal |
| 23 | **Azam breather** `e12_06` | Clean front 3/4 on Azam, >=1.5 units from any opponent | Azam |
| 24 | **Coach + band** `e12_15` | Tight front 3/4: Coach looks down at the yellow band, approves with a nod, tucks it away | Coach, soft impact |
| 25 | **Closing narrator** `e12_16` | Coach and players walk off; debt reminder lands | Narrator |
| 26 | **End card** | Black `Buluh FC / ─── / EPISOD 12`, zero CTAs | 1.0s audio fade |

## Camera lock

- Every dialogue camera stays **camera-side / downfield** of the speaker (`z > speaker.z` when the speaker faces `+Z`) so faces and chest numbers read; never a back-of-hoodie shot.
- Locker room: four speaker-bound angles with 10f tails; two-shot for Rizal/Azam.
- Match: continuous tracking / downfield 3/4 angles. No static angle repeated more than twice.
- Minimum separation **0.85** world units at every tackle/duel; **>=1.5** units on dialogue close-ups.

## Audio & subtitle notes

- TTS: `python scripts/generate_tts.py e12_` with `narrator12`, `coach`, `rizal`, `azam`.
- Beds: `locker-room.wav` + `tension-pulse.wav` (Part 1), `match.wav` (Parts 2–5), ducked to 0.42 under dialogue, 1.0s end fade.
- SFX: whistle (kickoff, HT, triple FT), footsteps, slide/block, kicks, net impacts, crowd beds, `GOL!` stingers.
- Verify with `python scripts/check_episode12.py` (16 clips, tails, SFX coverage, standings math, runtime <= 5,400 frames).

## QA checkpoints

1. Hook frame 0: `SIAPA KETUA?` + MD1–MD4 ledger + `P:4` table.
2. Locker room: four-line band clash, Azam refusing.
3. Kickoff: centre circle, referee, `BUL 0 - 0 RIM · 00:00 · 1H`.
4. 18': Rimba #11 goal, `BUL 0 - 1 RIM (18')`.
5. 39': Azam callout, clean block, Rizal finish, `BUL 1 - 1 RIM (39')`.
6. 78': overlap + cutback winner, `BUL 2 - 1 RIM (78')`.
7. FT: triple whistle, `P:5` card, `8 Pts`, `NEXT MD6`.
8. Coach's band conclusion + black `Buluh FC / EPISOD 12` end card.
