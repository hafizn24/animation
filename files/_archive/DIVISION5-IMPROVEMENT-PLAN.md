# Buluh FC — Division 5 Improvement Plan

Date: 12 December 2026
State: Ep13 and Ep14 are done. Ep15 to Ep22 remain.

## 1. Purpose

This file is the direction for the project. It covers five goals:

1. Improve the code base structure.
2. Improve cinematic quality and keep episodes compliant.
3. Clean unused and stale code and files.
4. Improve the Division 5 storyline.
5. Keep one clear source of truth for the Division 5 journey.

Other files hold the detail. This file holds the decisions.

## 2. Locked decisions

- Ep13–22 finish Division 5. Buluh win the league and go up to Division 4.
- Ep23 and later open a new Division 4 season. The debt story finishes there.
- Debt stays RM326,500 until Ep22. See §6.
- Captaincy stays vacant until Ep21. Then the players name Azam (#7) captain.
- Karim departed after Ep5. He never appears on screen again.
- Azam is number 7. Rizal is number 10.
- No episode has a call to action.
- Never invent a score, an opponent, or a table position.

## 3. Source of truth

| Question | Source |
|---|---|
| Story Ep1–12 | `files/JOURNEY.md` |
| Story Ep13–22 | `files/CONTINUATION.md` |
| Canon and format rules | `episodes/story-compliance.json` |
| Results | `data/fixtures.csv` |
| League tables | Generated `remotion/src/data/standings.json`. Never edit by hand. |
| Debt history | `data/debt-calculation.csv` |
| Production rules | `PRODUCTION_RULES.md`, Ep13+ banner first |
| Project rules for agents | `AGENTS.md` |

Rule: one fact lives in one place. This plan points to the source. It does not copy it.

### Read order for a new session

Each episode is made in a new session. The session has no memory. It must read files in this order:

1. `AGENTS.md` — the first file. It holds the project rules and the episode runbook.
2. This plan, §2 and §3 — locked decisions and sources.
3. `files/CONTINUATION.md`, the section for the episode number.
4. The last record in `episodes/story-compliance.json`, field `continuityOpen` — open threads from the previous episode.
5. `data/fixtures.csv` — the next fixture and result.
6. Generated `remotion/src/data/standings.json` — the table after that match.
7. `data/debt-calculation.csv` — debt history and rules.

Open work: `AGENTS.md` does not link to this plan yet (checked 12 Dec 2026). Add one line in `AGENTS.md`: "Direction: `files/DIVISION5-IMPROVEMENT-PLAN.md`. Read §2 and §3 first." Do it before Ep15, so a new session finds this file.

## 4. Current state

- Ep13: 15 lines, 8 scenes, 72.43 seconds. Narration 79.8%, dialogue 20.2%.
- Ep14: 13 lines, 7 scenes, 65.33 seconds. Narration 75.3%, dialogue 24.7%.
- `npm run check` passes: 18 clips, ground contact, wrap/clamp, blend, apply/reset.
- Ep13 checker passes 78/78. Ep14 checker passes 78/78.
- Stills and MP4 files in `remotion/out/` were not viewed yet. Check them before you trust the visual result.

Products:

- `index.html` — Three.js viewer. Serve the root folder over HTTP. Do not use `file://`.
- `remotion/` — Episodes 13–22. Size 1080x1920 at 30 fps.
- Shared folders: `characters/` (3 rigs), `scenes/` (3 sets), `animations/` (18 clips).

## 5. Projection: Ep15 to Ep22

Source: `files/CONTINUATION.md`, `data/fixtures.csv`, generated standings.

| Episode | Matchday | Opponent | Result | Table after | Points |
|---|---|---|---|---|---|
| Ep15 | MD8 | Metro Selatan | Win 3–1 | 1st | 17 |
| Ep16 | MD9 | Kota Tua | Win 3–2 | 1st | 20 |
| Ep17 | MD10 | Puncak Bumi | Win 3–2 | 1st, champions sealed | 23 |
| Ep18 | MD11 | Sri Anggerik | Win 3–2 | 1st, W8 D2 L1 | 26 |
| Ep19 | Post-season | — | Promotion confirmed | — | — |
| Ep20 | Post-season | — | Lawyer returns. Pen unsigned. Debt unchanged. | — | — |
| Ep21 | Post-season | — | Players name Azam captain. | — | — |
| Ep22 | Post-season | — | Division 4 close. Debt still there. | — | — |

After Ep14, four league matches remain (MD8–11).

Story risks to fix in the scripts:

- Four wins in a row with near-identical scores. Vary the match beat: late winner, comeback, scrappy win. Keep the score from the table above.
- Ep19–22 have no match. Use insert cards, the empty stadium, and tunnel blocking. Keep energy without a game.
- The debt number does not move until Ep23+. Raise pressure around it. See §6.

## 6. Debt direction

### 6.1 How the debt reached RM326,500

Source: `data/debt-calculation.csv`.

| Step | Event | Change | Balance |
|---|---|---:|---:|
| Start | Default notice, 30-day ultimatum (Ep1) | — | RM450,000 |
| 1 | Reduction to pre-transfer balance (Ep1–5) | −RM68,500 | RM381,500 |
| 2 | Karim (#8) transfer fee (Ep5) | −RM50,000 | RM331,500 |
| 3 | Kek Maju contribution (by Ep6) | −RM5,000 | RM326,500 |
| 4 | Wins with no income (Ep6–12) | RM0 | RM326,500 |

Step 1 has no documented source. Do not invent one.

### 6.2 Debt rules

- Wins, promotion, and promises do not reduce the debt.
- Only cash that the club has received on screen reduces the debt.
- State the exact amount each time money arrives.
- Add each receipt to `data/debt-calculation.csv` in the same change as the episode.
- The debt clears only when confirmed receipts cover the full balance.

### 6.3 Steps to finish the debt

1. **Before Ep15:** make debt per-episode in code.
   - Each ledger record and audio script carries its own `debtRm`.
   - The checker compares each script to its ledger record. If the balance changed
     from the previous episode, a `data/debt-calculation.csv` row covering that
     episode must carry the same balance; the CSV's running balance is also checked.
   - Ep13 and Ep14 stay at RM326,500. Both checkers must stay green.
2. **Before Ep19:** write the Division 4 bridge canon.
   - New opponents and fixtures.
   - Higher costs: travel, kits, fees.
   - Income rules: gate money, sponsor money, prize money. Record each rule and amount method in `data/debt-calculation.csv` first.
3. **Ep15–22:** keep pressure high with no cash received.
   - Freeze countdown to season end.
   - Lawyer letter, bank statement, unsigned pen.
   - Thin bench and unpaid bills show the cost in football terms.
4. **Ep20:** sponsor interest only. The owner leaves the pen unsigned. No money received. Debt stays RM326,500.
5. **Ep23+:** confirmed receipts reduce the debt step by step.
   - Show each receipt on screen.
   - Clear the debt only at the end of the Division 4 arc. Do not rush it.

## 7. Code base structure direction

### Keep

- 3 rigs only: `YoungOwnerApp`, `CoachApp`, `BuluhPlayerApp`. Each keeps `group`, `parts`, `setPose(name)`, `update(t)`, `mount(scene, {position, rotationY, scale})`, `dispose()`.
- 3 sets only: office, dressing room, stadium. Each keeps `group/mount/dispose`, `ambience`, `shots[]`, `marks[]`.
- `animations/basic-movement.js` as the single animation truth. Keep `plant()`/`flatFoot()` ground contact in new clips.
- `remotion/src/shared/TableauDirector.js` as the only scene engine.
- 1 unit = 1 metre. No `group.scale` on rigs.
- Faceless block characters. Hair = top cap + back piece. No face on the front.
- Office and dressing walls stay single-sided inward planes.
- Stadium nets stay `LineSegments` grids. Never `wireframe` meshes.
- Signs stay rectangular. No round crest or clock.

### Change

1. **Generic episode composition.** Ep13 and Ep14 compositions are near copies (84 and 91 lines). Make one shared composition that takes episode data as input. Stop copy-paste per episode.
2. **Parameterised scripts.** Replace per-episode `tts:epN` / `retime:epN` / `still:epN` / `render:epN` copies with one script that takes the episode number.
3. **No episode forks.** Never fork rigs or sets for one episode. New sets need a clear decision first and the full `group/mount/dispose` contract.

### Verify

- `npm run check` after any rig or animation change.
- Episode checker after every episode script change. See §10.

### Ep15–22 assets: reuse, do not build new rigs or sets

- Reuse all 3 rigs and all 3 sets. Opponents use `BuluhPlayerApp` with per-club kits.
- Rule of thumb: build a rig or set only when it serves 3+ episodes. The reporter (2 uses: Ep15, Ep19), the team bus (2: Ep16–17), lawyer/sponsor bodies (1 each: Ep20) and a `sit` clip (1: bus only) are deferred on that rule. Azam's voice is the exception — he is in the arc through Ep21.
- Lawyer (Ep20) and sponsor (Ep20): voice only, or paper only. No body on screen. No new rig.
- Crowd and the Karim chant (Ep18): sound only.
- Props to add inside existing sets: captain's armband on Azam's sleeve (Ep22, reuse the bench armband shape), trophy at pitch side (Ep19, reuse the office trophy shape), rectangular `DIVISYEN 4` sign over the tunnel mouth (Ep22).
- Insert cards to build per episode, HTML only: Ep17 league-wide results strip, Ep18 final table card, Ep19 bank statement card, Ep20 unsigned deal card.
- Ep18 staging: do not lift the owner onto the rail. Put the owner at the rail, cut to Karim's empty seat, Rizal points up. Same feeling, less risk.

## 8. Cinematic direction

### Series style (locked)

- About 80% narration, about 20% dialogue, counted by seconds. The checker band is 70–90% narration.
- Malay third-person voice-over about the owner. Narrator `voice_1`.
- Core dialogue from Owner (`voice_4`) and Coach (`voice_2`), at deep-story beats. Guest voices are capped by `format.maxGuestLines` (Ep15: one Azam line).
- Length 60–75 seconds.
- Held tableaux: one TV angle per line, about 5 seconds. Cut on line boundaries. Slow push.
- Only goal beats animate: kick, ball flight, net, celebrate. Cut to a second angle just after the net; a reaction cut to the owner is allowed when the beat is the point.
- Subtitles in Malay only. Narration: gold italic. Dialogue: white with speaker label.
- Hook: 3–5 words, frames 0–45, one line. Model: Ep14 `BARU SEPARUH MUSIM`.
- No CTA. Clean `Buluh FC / EPISOD N` end card.

### Episode shape (per episode)

- Choose the set order and scene list from the story, not from the previous episode. Ep13: office → dressing → match → dressing. Ep14: dressing → conceded goal (intro merged) → match → dressing. Ep15: tunnel → dressing → four goal/full-time stadium scenes → terrace press → terrace night.
- Keep one scene per goal beat, conceded goals included. Add non-goal stadium scenes only when they carry a story beat: a reaction, the press, the debt.
- The office is not mandatory. If the problem can start in the tunnel or the dressing room, start there.
- Do not add a new set or rig for one episode. Reuse the three sets and three rigs; build new assets only at 3+ episodes of reuse.

### Overlay system

Hook title, episode insert (letter, table, newspaper), scorebug, debt ticker, top-5 standings, subtitles, cut flash, clean `Buluh FC / EPISOD N` end card. No call to action.

### Camera and goal rules

- Fix vertical framing (1080x1920) in the episode camera specs. Never edit `scenes/` for one episode.
- Every goal enters the +x net, conceded goals included. `ballTo` sits inside the net: x > 34. Net back at 34.75–35.75.
- Aim `goalSecondCamera` at the scorer, not the net.
- Keep goalkeeper and defenders out of the `ballFrom` to `ballTo` lane.
- Buluh scorers: omit `club` in cast. Any `club` value counts as an away goal in the checker.
- Opponents reuse `BuluhPlayerApp` with a per-club `kit` from `clubKits`.

### Sound rules

- Frame-0 `paper`, winner-only `crowd-big`, and the outro bed now live in `shared/episodeTimings.js`. Do not re-add them per episode.
- Measure short voice lines. If one stem is about 6 dB low, normalise that stem. Do not raise `MASTER_GAIN`.
- Final MP4: about −14 LUFS, true peak at or below −1.5 dBTP.
- `blackdetect` must flag only the end card.

### Stills gate

Make stills before you render video:

```
npm run episode -- still N --frame=N
```

The CLI adds `--gl=angle`, which is required on this Windows machine. Check: frame 0, opening cut, every net, standings, final line, end card.

## 9. Clean-up list

Checked 12 Dec 2026: episode component imports, `shared/` listing, `data/` listing. The
shared import sweep is complete (all 12 files are used), and the Phase 0 clean-up below is
done.

- **Deleted** `data/league-table.csv` (stale MD4 snapshot).
- **Fixed** the old-format header in `files/CONTINUATION.md`.
- **Marked/trimmed** superseded sections in `PRODUCTION_RULES.md` below the Ep13+ banner.
- **Keep per-episode:** `LetterCard.jsx` (Ep13) and `HalfwayTableCard.jsx` (Ep14). Both are in use. Do not carry the Ep13 lawyer letter into a new episode by accident.
- **Sweep then delete:** list every file in `remotion/src/shared/` with zero imports. Delete only those files.
- **Keep as contracts:** `index.html`, the 3 rigs, the 3 sets, `animations/basic-movement.js`. Do not clean these without a contract decision.
- **Restore** checker timestamp churn in `compliance-report.json` files when a run changes nothing else.

## 10. How to make an episode

1. **Scaffold:** `npm run new:episode -- N --title "..."`. Use `--dry-run` to preview first.
2. **Author** `episodes/episode-N/manuscript.md` and `audio-script.json`. Set lines, voices, scenes with `shotList` (at least 2 for multi-line scenes), HUD flags (`debt`, `scorebug`, `standings`), goal specs, `scoreEvents` (0–0 first, one per goal), `clubKits`.
3. **TTS:** `npm run episode -- tts N`. Existing MP3s are skipped. After you edit lines, delete only those `eN_NN.mp3` files and rerun. Do not use `--force`.
4. **Retime:** `npm run episode -- retime N`. This locks the generated `audio-script.js`. Never edit generated files by hand. Any `audio-script.json` edit needs a retime rerun.
5. **Ledger:** fill `story` and `continuityOpen` in `episodes/story-compliance.json`. Keep that file LF-only. Then run `npm run episode -- check N`. Target: 100%.
6. **Adapt** `remotion/src/EpisodeN/`: add episode-specific inserts and fix vertical camera framing. Segments, HUD windows, SFX and beds come from `shared/episodeTimings.js`.
7. **Stills** with `npm run episode -- still N --frame=N` (adds `--gl=angle`). Use the gate in §8.
8. **Render:** `npm run episode -- render N`. Output in `remotion/out/`. It stays gitignored. The CLI always runs checker → render → loudnorm. Preview with `npm --prefix remotion run studio`.

Ledger record shape: `episode, title, matchday, opponent, result{home,away}, tableAfter{pos,p,pts}, leagueMatchesLeft, debtRm, audioScript, story[], continuityOpen[]`. Post-season: matchday, opponent, result, tableAfter are `null`; `leagueMatchesLeft` is 0. The checker then skips match and goal checks. It still enforces canon, format, and art.

Done means: checker at 100%, stills checked, final MP4 at −14 LUFS and true peak at or below −1.5 dBTP, `blackdetect` clean except the end card, ledger filled for the next episode.

## 11. Work plan

| When | Work |
|---|---|
| **Done (Phase 0)** | Generic `EpisodeComposition` + `episodeTimings` builder, `npm run episode --` CLI, thin scaffold, per-episode/CSV-backed debt, delete `data/league-table.csv`, shared import sweep, docs/runbook sync. |
| **Now, before Ep15** | Write Episode 15 content (MD8 vs Metro Selatan): TTS, retime, ledger, checker, stills, render. |
| **Ep15–18** | Vary match beats inside fixed scores. Debt pressure beats with no cash (§6.3 step 3). Commit check: `npm run check` plus episode checkers. Fix doc drift in §9. |
| **Before Ep19** | Division 4 bridge canon (§6.3 step 2). Plan inserts and tunnel blocking for Ep19–22. |
| **Ep19–22** | Promotion, unsigned pen, Azam captain (Ep21), Division 4 close (Ep22). Debt stays RM326,500. |
| **Ep23+** | New Division 4 season. Confirmed receipts reduce the debt (§6.3 step 5). |

## 12. Open items

- Division 4 canon is not written yet: fixtures, costs, income rules. Due before Ep19.
- Dead-code sweep: `data/league-table.csv` deleted; all 12 `remotion/src/shared/` files are imported. Re-run the sweep if the shared engine changes.
- Stills: Ep13 frame 0/letter/standings and Ep14 frame 0/table/standings verified pixel-identical or correct after the Phase 0 refactor. MP4s were not re-rendered; run the §8 gate for each new episode.
- `three` resolves once from the root `package.json` (0.180.0). Do not add a second copy under `remotion/node_modules`. It breaks rendering.
- `.env` holds a live API key. Never echo it. Never commit `.env` or `node_modules/`.
- Git: commit on `main`. Commit generated artifacts (TTS MP3s, `audio-script.js`, `standings.json`, lockfiles). Never commit `out/`.
