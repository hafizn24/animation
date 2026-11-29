# Episode 8 — Character & Environment Assets

## Reuse-first asset plan

No new character model or environment is required. Episode 8 uses the established stylised 3D toon character and StadiumApp environment.

| Asset | Use | Direction |
|---|---|---|
| `AzamApp` (#7) | Buluh FC defender | Existing swept-quiff design and red/white Buluh kit; armband hidden. |
| `SoccerOutfitApp` — Rizal (#10) | Buluh FC midfielder | Existing model and red/white kit; RIZAL 10 print; armband hidden. |
| `SoccerCoachOutfitApp` | Touchline coach | Existing navy tracksuit and orange whistle. |
| `SoccerOutfitApp` — Harimau Lembah #9 / #4 | Opponents | Reuse generic football rig with locked amber/black kit palette. |
| `StadiumApp` | Match venue | Reuse current stadium; match ball is scene-level procedural dressing. |

## Match choreography

- Harimau Lembah press high; Buluh FC initially struggle to play out.
- Harimau Lembah score first (0–1).
- Azam wins the ball and assists Rizal's equaliser (1–1).
- Final whistle confirms a draw.

## Continuity locks

- Matchday 1 of 11: Buluh FC vs Harimau Lembah FC.
- Result: 1–1; each club earns one point.
- Debt remains RM326,500; no money changes hands.
- Karim remains absent; captaincy remains vacant; all player armbands hidden.
- Do not show a full league ranking based on unplayed fixtures.

## Render handoff

1. Generate natural-speed voice clips: `python scripts/generate_tts.py e8_`.
2. Measure generated clips and update `episodes/episode-8/audio-script.json` frame positions to match actual durations. Current frame slots are provisional.
3. Confirm every audio gap is at most 24 frames (0.8s), then render with `npm run render:ep8`.
4. Inspect frame 0, the hook cut, both goal beats, score HUD transitions, subtitles, final whistle and end card.