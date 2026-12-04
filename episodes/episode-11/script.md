# Episode 11 — Nombor Tujuh

**HOOK:** Frames 0–100 are a fast, visual-only bilingual recap: last-match flash → Division 5 standings → stadium-at-risk stamp, driven by percussive hits and a frame-98 whoosh smash-cut. At global frame 100 the locker room opens mid-confrontation: Coach leans in toward Azam (#7) and asks, *"Minggu lepas nasib je ke, Azam?"* (`NASIB JE KE?` title pop). New viewers get context in 3.33s without a slow "previously" voiceover.

**Target Duration:** 41.33 seconds (1,240 frames @ 30fps, 1080×1920) = 100-frame cold open + the locked 1,140-frame episode. All frames in the choreography table below are **episode-local**; add 100 for global placement.
**Location:** Buluh FC Locker Room (`environments/locker-room.js`) — Single-location bottle episode.
**Cast:**
- `COACH` (`coach`, `voice_2`) — Jurulatih, navy hoodie
- `AZAM` (`azam`, `voice_5`) — Azam (#7, Defender, RM5 salary), red/white kit
- `RIZAL` (`rizal`, `voice_3`) — Rizal (#10, enters at 00:31.7)
- `NARRATOR` (`narrator11`, `voice_1`) — Voiceover/internal pressure (no physical character, as in Episodes 8–10). The two pressure lines are labelled `IMBAS KEMBALI` with a cool desaturated grade and a faint echo.

**Canon & Continuity:**
- Follows Episode 10 (`2–2` vs Padang Lalang FC; Buluh P3 W0 D2 L1 Pts2).
- Matchday 4 of 11 vs **Sungai Bunyi FC**.
- Debt: **RM326,500** (unchanged). Captaincy: **Vacant** (no armband).
- **Zero CTAs.** Ends on hard cut to `Buluh FC / EPISOD 11`.

---

## Cold-open recap — global frames 0–100 (3.33s, no VO)

Script-first source: `audio-script.json → coldOpen`. Fashioned as broadcast HUD cards, never a slow "Previously on" narration, so the scroll-stop hook stays bright and moving from frame 0.

| Beat | Global frames | Visual | Bilingual caption | Sound |
|---|---|---|---|---|
| 1 — Last-match fallout | 0–34 (1.13s) | Snap-in red/gold HUD flash: **BULUH FC 2–2 PADANG LALANG FC** (Matchday 3), Azam's grounded block + outlet pass that started the equaliser | `IMBASAN EPISOD LEPAS` / `LAST MATCH`; `AZAM #7: SEKATAN & HANTARAN` / `AZAM #7: BLOCK & OUTLET PASS` | Frame-0 locker thud, sharp percussive hit |
| 2 — Standings snapshot | 34–68 (1.13s) | Broadcast card, relevant rows around Buluh FC: `# / KELAB / P / W-D-L / GD / PTS`. Buluh FC highlighted in club red/gold. Gold line above rank 1 = promotion target; red warning on Buluh's row = stadium risk. Header `MINGGU KE-4 / MATCHDAY 4 OF 11` | `CARTA LIGA DIVISYEN 5` / `DIVISION 5 STANDINGS`; `SASARAN: NAIK DIVISYEN 4` / `TARGET: PROMOTION`; `RISIKO STADIUM` / `STADIUM AT RISK` | Marker tap ×2 |
| 3 — The stakes | 68–100 (1.07s) | Crisis stamp, hard whoosh smash-cut into the locker-room two-shot | `STADIUM MAKIN DEKAT` / `STADIUM SEIZURE CLOSER`; `−3 MATA` (big stamp) + `BAHAYA TARIK STADIUM` / `STADIUM AT RISK` | Impact hit at 68, whoosh at 98 |

**Canon guardrails:** every club name, P/W/D/L, GD and points value on the standings card is copied verbatim from `remotion/story/division-5-fixtures.md` → *Standings (after Matchday 3)* — Menara Gading 1-1-0-0, +1, 3pts; **Buluh 3-0-2-1, −1, 2pts**; Padang Lalang 1-0-1-0, 0, 1pt; Harimau Lembah 1-0-1-0, 0, 1pt. No invented scores, opponents or results. Division 5 has **no relegation** — the only target line is 1st place → Divisyen 4, and the danger marker is the conditional stadium-seizure agreement, not a relegation zone. The `−3 MATA` stamp is a stated risk, not a recorded result. No CTA. **Deliberate rule tradeoff:** this 3.33s recap overrides PRODUCTION_RULES §0's "no Previously / no numbers in the first 2s" default (explicit new-viewer onboarding request); it stays VO-free, bright at frame 0 and changes shot every ~1.1s so the scroll-stop hook is preserved.

The 100-frame offset is applied by wrapping the existing locker-room composition in one `<Sequence from={100}>`: all dialogue, SFX, camera keys, flashback grades, lower-thirds and the end card shift together and stay in sync. No line is dropped — Coach's `e11_01` still opens at global frame 100, Azam's `e11_02` at 154.

## Staging & facing convention (series-standard)

Local **+Z is forward** for every character rig: the face and whistle sit on +Z; the `AZAM 7` back plaque sits on −Z. With forward = +Z, `rotation.y = +θ` faces +X and `−θ` faces −X.

- Coach at `[-0.65, 0, 0]`, `rotation.y: Math.PI * 0.35` — faces Azam + camera.
- Azam at `[0.65, 0, 0]`, `rotation.y: -Math.PI * 0.35` — faces Coach + camera.
- All rigs use the series-standard `scale: 0.7`. Framing comes from camera distance (3.7–5.3 m), exactly like Episodes 9/10.
- Azam and Rizal wear clean striped fronts; both name/number prints are on their **backs** only. Azam's hair cap is nudged 0.006 up so no skin-tone bald patch pokes through.
- Canonical yaw is re-asserted every frame for Coach, Azam and Rizal, so the hoodie drawstrings stay front-facing in every solo shot.
- Rizal stands in open floor space at `[1.6, 0, 0.15]`, clear of the tactical board, benches and lockers; two teammates sit deeper in the room and enter with him.
- Faceless design is preserved: no mouths, no eyebrows, no rogue face meshes. Acting uses only the shared presets (`athleticIdle`, `talkingUrgent`, `headNod`, `headShake`, `leanIn`, `shoulderShrug`, `handGesture`, `dejectedHeadHang`, `microGlance`).
- No blind OTS: all cameras live on the +Z side, FOV 38–45, near 0.1, with a per-frame 1.1-unit head-distance guard. Every shot has a small dolly or pan.

## Camera / audio choreography (mirrors `audio-script.json`)

| Frames | Time | Shot | Line | Visual / action | Sound |
|---|---|---|---|---|---|
| 0–54 | 0–1.8s | **A** — establishing locker-room two-shot | e11_01 Coach | Medium-wide from `z:5.3 → 5.05`; tactical board + water bottles behind, `NASIB JE KE?` pop | Frame-0 locker thud, room tone |
| 54–124 | 1.8–4.1s | **C** — clean Azam single | e11_02 Azam | Clean single, shoulders relaxed, RM5 shrug | Cloth rustle |
| 124–207 | 4.1–6.8s | **B** — clean Coach single | e11_03 Coach | Stern, head shake; "aim" spoken as **eym**, subtitle reads "aim" | Tension enters at e11_06 |
| 207–270 | 6.8–9.0s | **C** — Azam single | e11_04 Azam | Defensive head tilt + small hand gesture | Cloth rustle |
| 270–329 | 9.0–11.0s | **D** — tactical board insert | e11_05 Coach | Coach gestures toward the board's right flank | Marker taps ×2 |
| 329–394 | 11.0–13.1s | Slow push-in on Azam | e11_06 Narrator + 0.5s silence | Internal-pressure voiceover: Azam looks down tensely; no female character is staged | Tension bed, BGM duck |
| 394–694 | 13.1–23.1s | B / C alternation + Azam push | e11_07…e11_11 | Clean singles only; no foreground heads | Cloth foley, ducked tension |
| 694–761 | 23.1–25.4s | **E1** — cubic-ease Coach push-in | e11_12 | "Kita kalah lagi. Tiga mata lagi hilang." | Tension swell |
| 761–818 | 25.4–27.3s | **E2** — Azam reaction | e11_13 | "Dan stadium ni makin dekat kena tarik." | Tension swell |
| 818–879 | 27.3–29.3s | **D** — dramatic Azam three-quarter | e11_14 Azam | Determined head nod; back #7 plaque visible only on a three-quarter angle | — |
| 879–950 | 29.3–31.7s | C — Azam single | e11_15 Azam | Chest-level hand gesture, locked in | Cloth rustle |
| 950–1049 | 31.7–35.0s | **F** — dedicated Rizal shot | e11_16 Rizal | Rizal turns toward Azam with a supportive gesture, clear of the board | Bench shift |
| 1049–1140 | 35.0–38.0s | Black card | — | Hard cut, `Buluh FC / EPISOD 11`, no CTA | Percussive hit, audio fades |

## Audio & UI notes

- TTS: `e11_03`/`e11_04` are synthesised with **"eym"** for correct Malay pronunciation of *"aim"*; subtitles keep the real spelling. All e11 clips use a 0.22s synthesis tail.
- Playback uses measured durations from `audio-script.json` (`measuredDurations`) plus a **6-frame tail** on every dialogue sequence and **8 frames** on `e11_08` ("bola tu"). Subtitles sit in the lower third (`bottomPx={260}`, `compact`) with gold keyword accents; narration echoes carry an `IMBAS KEMBALI` label, cool grade and a faint delayed repeat.
- Beds: room tone `locker-room.wav` at 0.035 (Episode 10 level); tension `tension-pulse.wav` at 0.12 (ducked under dialogue), swelling on the stadium line, cut at the title card.
- Subtitles use the shared `Episode5Subtitles` dual-subtitle component; hook uses `HookTitleE5`; end card matches Episodes 8–10.
- Run `python scripts/check_episode11.py` from `remotion/` to verify, `--refresh` to re-measure after regenerating audio.
