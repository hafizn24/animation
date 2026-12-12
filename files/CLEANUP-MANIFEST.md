# Files folder — inventory and cleanup manifest

Checked: 12 December 2026. Read in full before judging.

## 1. Inventory

The `files/` folder held exactly three files.

| File | Purpose | Last modified | Depends on / depended on by |
|---|---|---|---|
| `JOURNEY.md` | Story Ep1–12, character table, money thread | 2026-12-08 01:00 | `CONTINUATION.md` links to it; `AGENTS.md`; `DIVISION5-IMPROVEMENT-PLAN.md`; `PRODUCTION_RULES.md` §9 |
| `CONTINUATION.md` | Story Ep13–22, run-in table, final table, continuity ledger | 2026-12-12 11:56 | `AGENTS.md` (3 refs); `PRODUCTION_RULES.md`; `remotion/scripts/new-episode.mjs` template; `DIVISION5-IMPROVEMENT-PLAN.md`; `JOURNEY.md` |
| `DIVISION5-IMPROVEMENT-PLAN.md` | Direction, debt plan, code direction, episode runbook | 2026-12-12 17:50 | `AGENTS.md` (direction line) |

## 2. Findings

| File | Verdict | Reason |
|---|---|---|
| `JOURNEY.md` | **Merge → archive** | Unique content: the Ep1–12 beat list and the money milestones. Moved into `SOURCE_OF_TRUTH.md` §5 and §7. No code reads it. |
| `CONTINUATION.md` | **Merge → archive** | Unique content: the Ep13–22 beats, final Buluh line, continuity ledger. Moved into `SOURCE_OF_TRUTH.md` §6, §9. It also carries one wrong fact (§Episode 15 "level on points with Menara Gading") that contradicts the ledger and generated standings. |
| `DIVISION5-IMPROVEMENT-PLAN.md` | **Merge → archive** | Duplicates `AGENTS.md` §runbook and `PRODUCTION_RULES.md` §8 for production steps. Unique content: locked decisions (now §2), debt direction (§7), 3+ reuse rule (§3), insert list and stills gate (now the improvement plan). Its "State: Ep15–Ep22 remain" line is stale — all eight are built and rendered. |

No scratch files, no duplicate drafts, no generated assets inside `files/`.

## 3. Conflicts found while merging

1. **Ep15 league position.** `CONTINUATION.md` says Buluh are level with Menara Gading;
   the ledger (`story-compliance.json` Ep15) and generated standings say 1st on 17,
   one clear of Sri Anggerik. `episodes/episode-15/manuscript.md` already flags this.
   Ruling: ledger wins (`SOURCE_OF_TRUTH.md` §10.1).
2. **Venue.** Ep16 and Ep17 prose say Buluh travel; `data/fixtures.csv` lists Buluh first
   in both rows. Nothing in the CSV defines home/away. Ruling: venue is not canon; the
   away trips stand (§10.2).
3. **"Promotion bonus".** Ep19 and Ep20 mention a bonus that no data file records. This is
   an income claim with no receipt. Ruling: no bonus exists until a debt row does (§10.3).
4. **Debt cleared?** No. Every ledger record Ep15–22 and all eight `audio-script.json`
   carry `debtRm: 326500`, and `data/debt-calculation.csv` row 5 covers Ep13–22 with the
   same balance. The checkers pass 8/8 on the debt checks. The debt clears in Ep23+.

## 4. Moves performed

All three files moved to `files/_archive/` (no permanent deletion):

```
files/JOURNEY.md                     → files/_archive/JOURNEY.md
files/CONTINUATION.md                → files/_archive/CONTINUATION.md
files/DIVISION5-IMPROVEMENT-PLAN.md  → files/_archive/DIVISION5-IMPROVEMENT-PLAN.md
```

New files:

```
files/SOURCE_OF_TRUTH.md             story, characters, canon, episode status, open debts
files/EPISODE-AUDIT.md               inventory of evidence, audit table 15–22, rubric scores
files/EPISODE-IMPROVEMENT-PLAN.md    per-episode plan, character and scene briefs, debt schedule
files/_archive/README.md             frozen notice
```

## 5. Reference updates required by the merge

| File | Change |
|---|---|
| `AGENTS.md` | Story source and direction now point to `files/SOURCE_OF_TRUTH.md`; the "no Ep23 story" note moves with it. |
| `PRODUCTION_RULES.md` §9 | Docs note now points to `files/SOURCE_OF_TRUTH.md`. |
| `remotion/scripts/new-episode.mjs` | Scaffold instruction text points to `SOURCE_OF_TRUTH.md` instead of `CONTINUATION.md`. |

Nothing else reads `files/`: the checker, standings script, retime, TTS and compositions
read only `episodes/`, `data/`, `characters/`, `scenes/` and `animations/`.

## 6. Things that must not be lost (all copied into the new source)

- Ep1–12 beats and the money milestones.
- The rule that Ep15 is 1st on 17, not level with Menara.
- Ep16 and Ep17 away trips.
- Debt rules and the warning that the RM68,500 reduction has no documented source.
- The 3+ reuse rule for rigs and sets.
- The insert plan (Ep17 results strip, Ep18 final table, Ep19 bank statement, Ep20 deal card).
- The stills gate and the "never fork rigs or sets" rule.
