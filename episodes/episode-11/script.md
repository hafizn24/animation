# Episode 11 — Nombor Tujuh

**HOOK:** Frame 0 opens mid-confrontation in the locker room: Coach leans in toward Azam (#7) and asks, *"Minggu lepas nasib je ke, Azam?"* (`NASIB JE KE?` title pop) over a locker-door thud SFX transient.

**Target Duration:** 38 seconds (1,140 frames @ 30fps, 1080×1920) — locked to `audio-script.json`.
**Location:** Buluh FC Locker Room (`environments/locker-room.js`) — Single-location bottle episode.
**Cast:**
- `COACH` (`coach`, `voice_2`) — Jurulatih, navy hoodie
- `AZAM` (`azam`, `voice_5`) — Azam (#7, Defender, RM5 salary), red/white kit
- `RIZAL` (`rizal`, `voice_3`) — Rizal (#10, enters at 00:31.7)
- `NARRATOR` (`narrator11`, `voice_1`) — Narrator

**Canon & Continuity:**
- Follows Episode 10 (`2–2` vs Padang Lalang FC; Buluh P3 W0 D2 L1 Pts2).
- Matchday 4 of 11 vs **Sungai Bunyi FC**.
- Debt: **RM326,500** (unchanged). Captaincy: **Vacant** (no armband).
- **Zero CTAs.** Ends on hard cut to `Buluh FC / EPISOD 11`.

---

## Staging & facing convention

Local **+Z is forward** for every character rig: face, front jersey print and whistle sit on +Z; the `AZAM 7` name panel sits on −Z. With forward = +Z, `rotation.y = +θ` faces +X and `−θ` faces −X.

- Coach at `[-0.5, 0, 0]`, `rotation.y: Math.PI * 0.35` — faces Azam + camera.
- Azam at `[0.5, 0, 0]`, `rotation.y: -Math.PI * 0.35` — faces Coach + camera.
- Separation tuned from the ±0.65 example to ±0.5 at scale 0.42: 9:16 at FOV 45 has only ~24° horizontal FOV, so ±0.65 cropped both heads out of the establishing shot. The V-angle itself is unchanged.
- Both stay in three-quarter profile; the #7 back print is only ever a deliberate detail, never the default speaking angle.
- Rizal at `[-0.1, 0, -1.5]` with two teammates further back in depth.
- No blind OTS: all cameras live on the +Z side, ≥1.65 units from any head, FOV 38–45, near 0.1. A per-frame guard hides any rig whose head centre breaches 1.1 units.

## Camera / audio choreography (mirrors `audio-script.json`)

| Frames | Time | Shot | Line | Visual / action | Sound |
|---|---|---|---|---|---|
| 0–54 | 0–1.8s | **A** — establishing locker-room two-shot | e11_01 Coach | Medium-wide from `z:3.2 → 2.95, y:1.45`; tactical board + water bottles behind, `NASIB JE KE?` pop | Frame-0 locker thud, room tone 0.08 |
| 54–124 | 1.8–4.1s | **C** — clean Azam single | e11_02 Azam | Past-the-line-of-sight close-up, shoulders relaxed, RM5 shrug | Cloth rustle |
| 124–207 | 4.1–6.8s | **B** — clean Coach single | e11_03 Coach | Stern, head shake; "aim" spoken as **eym**, subtitle reads "aim" | Tension enters at e11_06 |
| 207–270 | 6.8–9.0s | **C** — Azam single | e11_04 Azam | Defensive brow, chest tap | Cloth rustle |
| 270–329 | 9.0–11.0s | **D** — tactical board insert | e11_05 Coach | Coach points at the highlighted right flank on the board | Marker taps ×2 |
| 329–394 | 11.0–13.1s | Two-shot → reaction push-in | e11_06 Narrator + 0.5s silence | Tension bed, then clean Azam push-in on the silent beat | BGM duck to 0.01 |
| 394–694 | 13.1–23.1s | B / C alternation | e11_07…e11_11 | Clean singles only; no foreground heads; impact shake at 394 | Cloth foley, ducked tension |
| 694–818 | 23.1–27.3s | **E** — cubic-ease climax push-in on Coach | e11_12 + e11_13 | Slow dramatic push, "stadium" keyword highlight | Tension swell |
| 818–879 | 27.3–29.3s | **D** — dramatic Azam three-quarter | e11_14 Azam | Determined brow, face + front #7 print both readable | — |
| 879–950 | 29.3–31.7s | C — Azam chest tap | e11_15 Azam | Fist/chest tap, locked in | Cloth rustle |
| 950–1049 | 31.7–35.0s | **F** — low-angle hero medium two-shot | e11_16 Rizal | Azam facing Coach/camera, Rizal + teammates subtly in depth behind — no back-of-head blocker | Bench shift |
| 1049–1140 | 35.0–38.0s | Black card | — | Hard cut, `Buluh FC / EPISOD 11`, no CTA | Percussive hit, audio fades |

## Audio notes

- TTS: `e11_03`/`e11_04` are synthesised with **"eym"** for correct Malay pronunciation of *"aim"*; subtitles keep the real spelling. All e11 clips use a 0.22s synthesis tail.
- Playback uses measured durations from `audio-script.json` (`measuredDurations`) plus a mandatory **6-frame (0.2s)** tail on every dialogue sequence. No overlap is used on the 00:16 hand-off — the clips decay naturally.
- Beds: room tone `locker-room.wav` at 0.08; tension `tension-pulse.wav` at 0.14 (ducked under dialogue), swelling on the stadium line, cut at the title card.
- Mouth/viseme animation is driven by per-frame RMS (`mouthEnvelopes`) measured from the real clips.
- Run `python scripts/check_episode11.py` from `remotion/` to verify, `--refresh` to re-measure after regenerating audio.
