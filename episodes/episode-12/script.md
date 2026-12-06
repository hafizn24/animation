# Episode 12 — *SIAPA KETUA?* (v3 — subtext cut)

**HOOK:** Frame 0 is already bright and moving: the **unchanged V2 full-screen DIVISYEN 5 · MATCHDAY 5 standings/scoreline card** snaps in on a percussion hit with `SIAPA KETUA?` in large gold type. No VO, no silent hold. At frame 75 it smash-cuts to Coach holding the yellow band — dialogue starts immediately.

**Target duration:** 37.67 seconds (1,130 frames @ 30fps, 1080×1920). The six shorter Padang-banter lines justify the shorter runtime inside `GROWTH_RULES.md`'s 35–45s target. One continuous timeline; all frames below are global.

**Two-act structure:** Act 1 (locker room, 75–611) → smash cut + whistle (611–619) → Act 2 (floodlit right flank, 619–990, four-shot cause-and-effect chain) → **unchanged `Buluh FC / EPISOD 12` end card** (990–1130).

**Cast:** `JURULATIH` Coach (`voice_2`), `RIZAL` #10 (`voice_3`), `AZAM` #7 (`voice_5`) — three distinct voices. Two seated teammates, Rimba Raya #11 (`RIMBA 11` away kit) and Buluh cover #6 are silent.

**Story logic (setup → payoff):** Rizal nominates Azam → Azam waves it off because he says he is "not the vocal leader type" → on the pitch he *instinctively* barks defensive orders, wins the tackle, boots the outlet pass, then drops a casual breather line. Coach's approving nod at the yellow band answers `SIAPA KETUA?` through **visual subtext** — no cheesy captaincy declaration. The word `"armband"` never appears in a Malay TTS line (`kapten` / `lilitan ni` instead).

**Canon & continuity (unchanged):** Divisyen **5** (never 8), Matchday **5** of 11 vs **Rimba Raya FC**, next **MD6 vs Bintang Timur FC**. Last recorded result: MD3 **Buluh FC 2–2 Padang Lalang FC**; MD4 has no recorded result, so no scoreline is invented. Debt RM326,500; captaincy vacant — **no Buluh player wears the band**; Karim never appears; zero CTAs; dual Malay + English subtitles.

---

## Beat sheet

| # | Frames | Time | Beat | Visual / camera | Sound |
|---|---|---|---|---|---|
| 1 | 0–75 | 0–2.5s | HUD hook (V2, untouched) | Full-screen centered standings card, bold hierarchy, Buluh row highlighted, high-contrast pill | Frame-0 hit, marker taps, whoosh |
| 2 | 75–176 | 2.5–5.87s | **L1 Coach** | Medium 3/4, holds the yellow band up; teammates on the bench | e12_01; tension bed ducked |
| 2a | 176–183 | 5.87–6.1s | Active beat | Band held in frame, teammate shift | Cloth rustle |
| 3 | 183–317 | 6.1–10.57s | **L2 Rizal** | Medium two-shot: Rizal gestures toward Azam #7 (both in frame) | e12_02; bench shift |
| 3a | 317–324 | 10.57–10.8s | Active beat | Azam's small head shake begins | Marker tap |
| 4 | 324–453 | 10.8–15.1s | **L3 Azam** | Close-up on Azam shaking his head / waving it off | e12_03 |
| 4a | 453–460 | 15.1–15.33s | Active beat | Coach's eyes sharpen | Marker tap |
| 5 | 460–611 | 15.33–20.37s | **L4 Coach** | Tight shot, lowers the yellow band, eyes sharp | e12_04; tension swell |
| 6 | 611–619 | 20.37–20.63s | SMASH CUT | Flash + floodlit pitch reveal | Sharp whistle + whoosh |
| 7 | 619–664 | 20.63–22.13s | **Shot A — Threat** | Low 3/4 front-tracking camera retreating ahead of Rimba #11; ball leading his feet | Dribble footsteps, crowd/turf bed |
| 8 | 664–760 | 22.13–25.33s | **Shot B — Vocal command (L5)** | Azam foreground/midground sprinting diagonally, arm up pointing centrally; Rizal visibly shifting centrally. `lookAt` locked on Azam's chest/head | e12_05; urgent BGM drop |
| 9 | 760–844 | 25.33–28.13s | **Shot C — Interception + outlet** | Front-3/4 low hero angle looking back at the play; ≥0.85-unit separation; boot-to-ball block; within 13f the crisp low-driven pass upfield | Slide + block at 760; **firm kick at 774**; impact shake |
| 10 | 851–954 | 28.37–31.8s | **Shot D — Breather (L6)** | Azam jogging back near the touchline, 3/4 to camera/Coach, ≥1.5 units from any opponent, chest rising | e12_06 |
| 11 | 954–990 | 31.8–33.0s | Coach reaction | Tight **front-3/4** cut: Coach looks down at the band, then up with a subtle approving nod | Soft impact hit |
| 12 | 990–1130 | 33.0–37.67s | End card (V2, untouched) | Black `Buluh FC / ─── / EPISOD 12`, no CTA | 1.0s audio fade from 1100 |

## Camera lock (speaker-bound, +10-frame tail)

- **L1 Coach** 75–186: medium 3/4, band raised, hoodie front visible.
- **L2 Rizal** 183–327: medium two-shot with Azam; camera never on Coach's back.
- **L3 Azam** 324–463: close single locked through the line + tail.
- **L4 Coach** 460–621: tight front 3/4, band lowered.
- **Shot A** 619–664: retreating low 3/4 tracking of Rimba #11 and the ball.
- **Shot B** 664–770: camera locked on Azam's upper chest/head front 3/4 — no empty turf, no Coach.
- **Shot C** 760–844: downfield/touchline-side low front-3/4; both chests/numbers read; impact shake on the block and the kick.
- **Shot D** 851–964: locked front-3/4 medium close-up on Azam, clean separation.
- **954–990**: one deliberate cut to Coach's glance + nod, *after* Azam finishes.

## Audio & subtitle notes

- TTS from `python scripts/generate_tts.py e12_` with voice_2 / voice_3 / voice_5; `e12_06` subtitle keeps its ellipsis, `ttsText` uses a full stop.
- Generator adds a 0.30s synthesis tail; **every `<Sequence>` adds 10 frames (333ms) of post-speech playback padding** and a 50ms edge fade — no clipped final consonant.
- Act 1: `locker-room.wav` + `tension-pulse.wav`, ducked to 0.42. Act 2: `match.wav` + whistle, footsteps, `slide.wav`, `block.wav`, `kick.wav`, ducked under vocals.
- Verify with `python scripts/check_episode12.py` (6 clips, 10-frame tails, SFX/beds, no unscored gap, whole-word Malay checks).

## QA checkpoints (v3)

- Act 1 L3 midpoint — Azam framed in the locker room refusing the captaincy.
- Act 2 L5 midpoint — Azam clearly on screen shouting to Rizal.
- Tackle impact + 0.5s — zero body clipping (≥0.85 units), front-3/4 angle, fast upfield outlet pass by the kick frame.
- Act 2 L6 midpoint + Coach reaction — clean Azam close-up, Coach glancing at the yellow band and nodding.
- Recap, banner and end card must remain pixel-identical to V2.
