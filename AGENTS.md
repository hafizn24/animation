# AGENTS.md — Buluh FC repository

## Current state is an intentional reset
- The working tree was deliberately wiped on 2026-12-08. Only `.env`, `AGENTS.md`, `JOURNEY.md` and `data/` remain; 409 tracked deletions are **uncommitted**. Check `git status` before assuming anything is permanent.
- No `package.json`, build, test, lint, typecheck, codegen or CI config exists in the working tree. Do not invent npm commands or expect the old Remotion app to run.
- `JOURNEY.md` is the surviving story canon for Episodes 1–12. Keep continuity fixed: debt RM326,500, captaincy vacant, Azam #7, Rizal #10, Karim departed, stadium seizure frozen to season end, no CTAs.

## Secrets
- `.env` holds a live API key and is **not gitignored** — the old `.gitignore` was deleted and `.git/info/exclude` only ignores `/.freebuff/`. `git status` shows `?? .env`. Never commit it or echo its value; re-add an ignore rule before any broad `git add`.

## The old project is recoverable from git
- `HEAD` is `c2dfc89` (pre-reset). Inspect with `git show HEAD:<path>`; restore with `git checkout HEAD -- <path>`. Prefer this to rewriting from memory.
- Highest-value archived sources: `remotion/src/data/standings.ts` (12-club table after Matchday 3), `remotion/story/episode-6-to-22-roadmap.md` (results and debt ledger), `episodes/episode-*/audio-script.json` (locked timings), `PRODUCTION_RULES.md`.

## Data files (`data/`)
- `league-table.csv` — real 12-club standings after Matchday 4 from Episode 12's recap. `debt-calculation.csv` — RM450,000 → RM326,500; the RM68,500 reduction before the Karim sale has no documented source event, do not invent one.
- `fixtures.csv` + `expected-league-table.csv` — hypothetical single round-robin in which Buluh FC win the league: 66 matches, 11 rounds of 6, every pairing exactly once. Only Buluh's five real results are locked; everything else is projection. Verify with `python data/check.py`.
- The archived standings conflict: after Matchday 3 Sungai Bunyi FC are W2 D1 L0, but Episode 12's after-Matchday-4 recap has W1 D1 L2 — impossible after one match. Do not try to reconcile the two tables; build projections from Buluh's locked results instead.
