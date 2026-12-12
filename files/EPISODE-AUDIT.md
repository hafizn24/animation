# Episode audit — Episodes 15 to 22

Date: 12 December 2026. Planning only; no episode content was changed.
Rubric: Story, Visual variety, Characters, Pacing/audio, Polish. Each scored 1–10.

> Note, same date: the debt rows below describe the state **before** the sponsor
> clearance arc. That arc is now canon: three sponsors clear the debt across Ep15–22
> (see `files/SOURCE_OF_TRUTH.md` §7). The measurement text stays as the audit record.

## 1. What was measured

| Measurement | Result | Evidence |
|---|---|---|
| Debt in every ledger record 15–22 | RM326,500, unchanged | `episodes/story-compliance.json` |
| Debt in all eight audio scripts | `debtRm: 326500` | `episodes/episode-15..22/audio-script.json` |
| Debt history row covering 13–22 | row 5, balance 326500, change 0 | `data/debt-calculation.csv` |
| Checker result | 8 of 8 pass, all debt and canon checks ok | `episodes/episode-*/compliance-report.json` |
| Camera setups used across the eight episodes | **108 placements, 15 unique.** All 15 reused in 4+ episodes | audio-script `lineCameras` |
| Goal scenes | **19 of 19 use `shotList: [4]`** — one angle for every goal in the arc | audio-script `scenes[].shotList` |
| Dressing-room camera block | Byte-identical in all 8 episodes | audio-script `lineCameras` |
| Most repeated line | "Tapi hutang RM326,500 tu masih sama." — **7 of 8 episodes** | audio-script `lines` |
| "TERES UTARA, MALAM" closing scene | 7 of 8 episodes | audio-script scene headings |
| Terrace scenes | 16 across 8 episodes (2 per episode) | audio-script scene headings |
| Episode inserts | Ep15 clipping card and Ep19 standings card only. **6 of 8 compositions are TODO scaffolds with `INSERTS = []`** | `remotion/src/Episode16..22/*.jsx` |
| Runtime spread | 67.03 s to 74.70 s; Ep18 only 0.3 s under the cap | compliance reports |
| Narration share | 70.5% (Ep15, at the floor) to 77.8% (Ep21) | compliance reports |

## 2. Audit table

| Ep | Storyline status | Unpaid story debts | Template sameness | Score now |
|---:|---|---|---|---:|
| 15 | Correct and the strongest. Rumour pays off, owner takes blame, press answer. | D8 (#11 unnamed); D1 | Touchline → dressing → **4 goal scenes, one angle** → whistle → terrace ×2. Only episode with a press Q&A and an insert, so it hides the template. | **7.5** |
| 16 | Correct result. Away trip stands (fixture venue ruling, §10.2). | D8; D11 (bench shown, not priced); D5 opens | Same 10-scene skeleton as 15 with no press, no insert. Five goals, one angle each. Same dressing cameras. | **5.4** |
| 17 | Correct and historic (title sealed). Weakest staging of the biggest beat. | D12; D1 | Same skeleton as 16. No results strip, so "results elsewhere went our way" is told, not shown. Terrace coda. | **5.5** |
| 18 | Correct. Final table and promotion land. | D12 (seat/chant is narration only); D6 closes in 21 | Same skeleton. Season finale has no final-table card, no trophy, no crowd wide. 74.70 s, near the cap. | **5.1** |
| 19 | Correct. Honest speech lands. | **D9** (refers to an Ep1 speech that does not exist); D2 | Office → stadium → dressing → touchline → terrace ×2. Standings card used instead of the planned bank statement. | **5.5** |
| 20 | Correct outcome, weakest episode. The antagonist is absent. | **D4** (promotion bonus with no source); D2; D3; D10 (sponsor unnamed) | Office → dressing → touchline → terrace ×2. `INSERTS = []`, so the unsigned pen is narration only. | **5.0** |
| 21 | Correct. Captaincy paid off. But the handover is never shown. | D7 (open by design); D6 paid | Office → touchline → dressing → stadium → terrace ×2. No band close-up, no final shot of the band on Azam's arm. | **5.6** |
| 22 | Correct close. But scene 3 reuses the full-time celebration camera **and fires a whistle** in a non-match walk-out. | D1 (open by design) | Office → "tunnel" (actually touchline) → celebration → dressing → terrace ×2. The tunnel is not a tunnel. `celebrate` clips on a walk-out. | **4.9** |

## 3. Where the sameness comes from

1. **The camera library was copy-pasted.** 108 placements collapse to 15 setups. Every
   dressing-room scene in Ep15–22 uses the same five cameras; Ep22's tunnel scene uses
   Ep15's touchline cameras exactly (`0.4, 1.7, 19.6 → 4.2, 1.3, 24.35`, fov 48).
2. **Goals got one angle.** 19 goal scenes, one `shotList` value. The animated beat is good
   but visually identical every time.
3. **Every episode ends the same way.** Two terrace scenes, then the same debt sentence.
   Ep19 skips the line but still closes on the terrace.
4. **The office/touchline/dressing room triangle is the whole world.** Ep19–22 use 6, 5, 6,
   6 scenes from 3 sets. Only 3 venues exist, and the camera never finds a new part of them.
5. **Six of eight compositions are scaffolds.** The planned inserts were never built, so the
   only visual texture is the 3D tableau.

## 4. Story continuity errors to fix

| # | Error | Cite | Fix owner |
|---:|---|---|---|
| 1 | Ep19 refers to a speech rehearsed "since Episode 1". Ep1 has no speech; the real promise is Ep5 (Division 1). | `episodes/episode-19/manuscript.md` scene 1; `files/_archive/JOURNEY.md` Ep1/Ep5 | Ep19 rework |
| 2 | Ep20 treats a promotion bonus as spendable money. No data file records it. | `episodes/episode-20/manuscript.md` scenes 1–3; `data/debt-calculation.csv` | Ep20 rework |
| 3 | Ep16 and Ep17 say Buluh travel; `fixtures.csv` puts Buluh first in both rows. | `episodes/episode-16/manuscript.md`; `data/fixtures.csv` MD9–10 | Ruled: venue not encoded (§10.2) |
| 4 | Old `CONTINUATION.md` says Ep15 leaves Buluh level with Menara Gading; the ledger says 1st, one clear of Sri Anggerik. | archived `CONTINUATION.md`; ledger Ep15 | Fixed in source |
| 5 | Ep22 fires a full-time whistle and uses celebrate clips in a walk-out scene. | `episodes/episode-22/audio-script.json` scene 3 | Ep22 rework |
| 6 | #11 scores the winner in Ep15, 16 and 18 with no name, no line and no close-up. | three manuscripts | Ep15/18 rework |
| 7 | The Ep2 sponsors (Nexus Sports, Apex Corp) are never named again, but Ep20 hinges on "the sponsor who said tak berbaloi". | archived `JOURNEY.md` Ep2; Ep20 scene 1 | Ep20 rework |

## 5. Rubric detail — current scores

| Ep | Story | Visual | Characters | Pacing/audio | Polish | Average |
|---:|---:|---:|---:|---:|---:|---:|
| 15 | 8.0 | 7.0 | 6.5 | 8.0 | 8.0 | **7.5** |
| 16 | 6.0 | 4.0 | 5.0 | 6.0 | 6.0 | **5.4** |
| 17 | 6.5 | 4.0 | 5.0 | 6.5 | 5.5 | **5.5** |
| 18 | 6.0 | 3.5 | 5.0 | 6.0 | 5.0 | **5.1** |
| 19 | 5.5 | 5.0 | 5.5 | 6.5 | 5.0 | **5.5** |
| 20 | 6.0 | 4.0 | 4.5 | 6.0 | 4.5 | **5.0** |
| 21 | 6.5 | 4.5 | 5.5 | 6.5 | 5.0 | **5.6** |
| 22 | 6.0 | 4.0 | 4.5 | 6.0 | 4.0 | **4.9** |

Series average: **5.6 / 10**. Compliance is 100%, so the gap is craft, not canon.

## 6. What a 9 looks like here

- Story 9: every promise has a named payoff episode; no invented money; the Ep5 and Ep6
  setups are cashed on screen.
- Visual 9: each episode has at least one image the series has not used before; goals use
  two distinct angles; the camera library grows past 15 setups.
- Characters 9: the four recurring people have distinct blocking and at least one speaking
  beat each across the arc; #11 has an identity; the owner's arc is visible in behaviour.
- Pacing 9: 70–74 s, narration 74–78%, no two consecutive episodes with the same rhythm,
  sound and picture cut together on every goal.
- Polish 9: no TODO wrappers, no copied camera block, no verbatim coda, no whistle in a
  non-match scene.
