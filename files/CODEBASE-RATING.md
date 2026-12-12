# Codebase and file management rating

Date: 12 December 2026. Rated as found, before this session's doc cleanup.
Scale: 1–10.

## Scores

| Area | Score | Reason |
|---|---:|---|
| Organization | 8 | Clear split: root viewer, `characters/`, `scenes/`, `animations/`, `episodes/`, `data/`, `remotion/src/shared`. Scene, rig and animation contracts are written down and enforced. |
| Naming | 9 | Consistent casing and number formats (`episode-15`, `Episode15Composition`, `e15_01.mp3`). No ambiguous names. |
| Duplication | 6 | The shared engine is genuinely shared, but 108 inline camera placements collapse to 15 unique setups, eight dressing-room blocks are identical, and six composition wrappers are identical TODO scaffolds. Three story docs overlap. |
| Documentation | 8 | `AGENTS.md` is unusually good: contracts, gotchas, definition of done. `PRODUCTION_RULES.md` carries a clear supersede banner. The direction doc was stale ("Ep15–22 remain" when all eight were rendered). |
| Source-of-truth clarity | 6 → 9 | Was: three overlapping story files plus the ledger, fixtures and CSV, with one known wrong fact in prose. Now: one `SOURCE_OF_TRUTH.md`, explicit rulings, archive folder. |
| Reproducibility | 8 | Pinned `three@0.180.0` from the root only, lockfiles committed, one CLI, checker at 100%. No lint or typecheck by design. Renders are `out/`-only and gitignored. |
| **Overall** | **7.5** | Strong engineering for a no-build project. The lost points are copy-paste and the gate's blind spots. |

## Strengths

- One director, one composition, one timing builder. Ep15+ are thin wrappers, not forks.
- The checker is real: results, tables, debt history, captaincy, Karim, CTAs, goal geometry.
- Data is generated, not hand-copied. Standings come from fixtures and assert the final table.
- The 3-rig / 3-set / 18-clip contract keeps the two products (viewer and Remotion) in sync.
- Audio and visual gotchas are written down where the next session will hit them.

## Top three fixes, in priority order

1. **Kill the copy-paste camera library.** 108 placements, 15 unique setups. Add
   `remotion/src/shared/shotPresets.js` and reference presets by name. This is the single
   largest cause of "every episode looks the same".
2. **Make the checker catch sameness and stale prose.** It passes an episode with one goal
   angle, a repeated closing line, a repeated opening, an empty `INSERTS` array and prose
   that contradicts the fixture venue. Add four rules: goal scenes need two distinct
   angles; the closing line must not match the previous episode; the opening subject must
   differ; `INSERTS` may not be empty for Ep17+.
3. **Delete or fill every scaffold.** Six `EpisodeN` wrappers still say
   `TODO: add episode-specific inserts` with `INSERTS = []`. Fill them with the planned
   cards, or remove the comment so a scaffold cannot ship as "done".

## Risks that remain

- No lint and no typecheck. A typo in a camera key fails silently (NaN aspect was already a
  bug once).
- `three` must resolve once from the root. A second copy breaks rendering with no clear
  error.
- `.env` holds a live TTS key. Never echo or commit it.
- The stills gate is manual. Nothing stops a render with a bad frame from being delivered.
