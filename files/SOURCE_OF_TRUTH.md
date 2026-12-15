# Buluh FC — Source of Truth

Last updated: 14 December 2026. Owner of the story: this file.
It replaces `files/JOURNEY.md`, `files/CONTINUATION.md` and `files/DIVISION5-IMPROVEMENT-PLAN.md`.
Those three are frozen in `files/_archive/`. Do not edit them.

**One fact lives in one place.** This file holds story, characters and episode status.
Numbers stay in their data files (§10). Production steps stay in `AGENTS.md`.

---

## 1. Read order for a new session

1. `AGENTS.md` — project rules and the episode runbook.
2. This file, §2 (locked rules) and §8 (the episode you are making).
3. `episodes/story-compliance.json` — last `continuityOpen` and the ledger record.
4. `data/fixtures.csv` — the next fixture and result.
5. Generated `remotion/src/data/standings.json` — the table after that match.
6. `data/debt-calculation.csv` — debt history.
7. `files/EPISODE-IMPROVEMENT-PLAN.md` — the work plan for Ep15–22.

---

## 2. Locked decisions

- Ep13–22 finish Division 5. Buluh win the league and go up to Division 4.
- **Three sponsors clear the debt across Ep15–22.** Kek Maju, Apex Corp and Nexus Sports
  pay confirmed cash receipts every episode: RM326,500 → 310,000 → 290,000 → 250,000 →
  190,000 → 120,000 → 40,000 → 15,000 → 0. Ep20 is the naming-rights deal with Nexus
  Sports. Ep22 ends at RM0.
- Captaincy is awarded in Ep20. The players name Azam (#7) captain, the coach hands the band
  over. Azam carries it from Ep20 onwards. Ep21/22 are superseded by Ep20 (ledger entries mark
  `supersededBy: 20`).
- Karim left after Ep5 and never appears on screen again. His name may appear in a title
  and in the ledger, never in a spoken line.
- Azam is #7. Rizal is #10. Wages are −35% since Karim left.
- Stadium seizure freeze ends with the Division 5 season (end of Ep18).
- No episode has a call to action.
- Never invent a score, an opponent, a table position or an income amount.

## 3. Format (locked)

- 9:16 vertical, 1080×1920, 30 fps, 60–75 s. Internal target: 70–74 s.
- ~80% narration / ~20% dialogue by seconds. Checker band 70–90%. Internal target 74–78%.
- Malay only subtitles. Narration gold italic, dialogue white with a speaker label.
- Hook 3–5 words, frames 0–45. One TV angle per line (~5 s). Slow push.
- Only goal beats animate: kick → ball → net → celebrate, second angle just after the net.
- One scene per goal, conceded goals included.
- Clean `Buluh FC / EPISOD N` end card. No credits. No CTA.
- Voices: narrator `voice_1`, owner `voice_4`, coach `voice_2`, one guest line allowed
  (`format.maxGuestLines: 1`), Azam `voice_3`.
- 3 rigs, 3 sets, 18 clips. Never fork an asset for one episode. Build a new rig or set
  only at 3+ episodes of reuse, with explicit approval and the full contract.

## 4. Characters

| Character | Role | Arc in Ep13–22 | Voice / body |
|---|---|---|---|
| **Young owner** | Protagonist, inherited club and debt | talk → responsibility → restraint → trust | `voice_4` / `young-owner.js` |
| **Coach** | Blunt mentor, keeps the band | holds the band until Ep21, then lets go | `voice_2` / `coach.js` |
| **Azam #7** | Defender, signed Ep5 for RM5 | earns the captaincy by keeping orders | `voice_3`, 1 line per episode / `buluh-player.js` |
| **Rizal #10** | Finisher, emotional link to Karim | scores in Ep15, 16, 17, 18; never speaks on screen | no voice yet / `buluh-player.js` |
| **#11** | Bench/wide player, unnamed in all scripts | scores the decisive goal in Ep15, 16 and 18 | no voice / `buluh-player.js` |
| **Karim #8** | Sold in Ep5 for RM50,000 | absent; his wish (Division 1) is the series' long promise | never shown |
| **Peguam** | Lawyer / debt collector | returns in Ep20 when the freeze ends | narration reports him; no body (guest cap) |
| **Sponsor** | Ep2 rejection, Ep20 enquiry | "tak berbaloi" in Ep2, naming-rights enquiry in Ep20, unsigned | paper and voice only |
| **Reporter** | Press, Ep15 and Ep19 | the owner first avoids, then answers | off-screen voice only |

### Open character gaps (briefs are in the improvement plan)

1. **#11 has no name and no face.** He scores the winner in three episodes. The audience
   cannot attach to him. Brief: name him, keep the same rig, give him one close-up.
2. **Rizal never speaks.** He is the second most important player. Brief: give him the
   single guest line in Ep18, where his link to Karim matters.
3. **The Peguam has no body.** Ep20 is the debt climax with no antagonist on screen.
   Brief: body from Ep20 for Ep20 + 23 + 24 (3 uses). Needs approval.
4. **The returning sponsor is anonymous.** Name him Nexus Sports (Ep2) so the payoff is
   visible. No body.

## 5. Story spine — Episodes 1–12

| Ep | Title | Beat |
|---:|---|---|
| 1 | Hari 30: RM450,000 Tertunggak | Default notice. 30 days or the stadium is seized. |
| 2 | Hari 27: Divisyen 5 | Nexus Sports and Apex Corp say no. Kek Maju gives RM5,000. |
| 3 | Perlawanan Persahabatan | Friendly 3–0 vs Hulubalang United. The town starts to believe. |
| 4 | RM50,000 Untuk Karim | Division 4 club bids for Karim. Wages cut 35%. |
| 5 | Pengorbanan & Nombor 7 Baru | Karim sold. RM331,500. Azam #7 arrives for RM5. Band left on the desk. |
| 6 | Peluang Terakhir | Written reprieve: no seizure until season end. Debt RM326,500. 12 clubs, 11 matchdays. Sponsors clear it from Ep15. |
| 7 | 12 Pasukan, Satu Impian | Pre-season. Rizal starts the Metro Selatan foreign-striker rumour. |
| 8 | Perlawanan Pertama (MD1) | 1–1 Harimau Lembah. Rizal scores from Azam's pass. |
| 9 | Taktik Kena Baca! (MD2) | 1–2 Menara Gading. The Azam→Rizal pass is read. |
| 10 | Musuh Mula Kenal (MD3) | 2–2 Padang Lalang. Azam's block starts the equaliser. |
| 11 | Nombor Tujuh (MD4) | 1–0 Sungai Bunyi. First league win. |
| 12 | Siapa Ketua? (MD5) | 2–1 Rimba Raya. Azam leads without the band. Coach keeps it. |

## 6. Story spine — Episodes 13–22

| Ep | MD | Fixture | Result | After | Beat |
|---:|---:|---|---|---|---|
| 13 | 6 | Bintang Timur | 3–0 | 3rd, 11 pts | Lawyer's letter. Owner refuses to sell anyone. |
| 14 | 7 | Putra Pelabuhan | 2–1 | 3rd, 14 pts | Halfway truth. Rizal turns the match around. |
| 15 | 8 | Metro Selatan | 3–1 | **1st, 17 pts** | Rumour paid off. Owner takes the blame, answers the press. Kek Maju pays (RM310,000). |
| 16 | 9 | Kota Tua | 3–2 | 1st, 20 pts | Heavy legs, thin bench, #11 wins it. Rizal's thigh knock. Apex Corp pays (RM290,000). |
| 17 | 10 | Puncak Bumi | 3–2 | 1st, 23 pts | Champions sealed a round early. Band withheld. Nexus Sports pays (RM250,000). |
| 18 | 11 | Sri Anggerik | 3–2 | 1st, 26 pts | Final whistle, empty seat, promotion. Three-sponsor instalment (RM190,000). |
| 19 | — | — | — | — | Official promotion. Owner tells the truth. Second instalment (RM120,000). |
| 20 | — | — | — | — | Lawyer returns. Naming rights signed with Nexus Sports (RM40,000). Captaincy awarded to Azam. |
| 21 | — | — | — | — | Superseded by Ep20 (captaincy already paid, debt already cleared). |
| 22 | — | — | — | — | Superseded by Ep20 (captaincy already paid, debt already cleared). |

Final league line: **Buluh FC P11 W8 D2 L1, 24–14, +10, 26 pts, champions, promoted.**
The full table is `data/expected-league-table.csv`; the per-matchday tables are generated
into `remotion/src/data/standings.json`. Never hand-copy either.

## 7. Money thread

| Step | Event | Balance |
|---|---|---:|
| Ep1 | Default notice | RM450,000 |
| Ep1–5 | Undocumented reduction (do not invent a source) | RM381,500 |
| Ep5 | Karim transfer | RM331,500 |
| By Ep6 | Kek Maju | **RM326,500** |
| Ep13–14 | No confirmed income | RM326,500 |
| Ep15 | Kek Maju, first sponsor instalment | RM310,000 |
| Ep16 | Apex Corp deposit | RM290,000 |
| Ep17 | Nexus Sports pays at the title win | RM250,000 |
| Ep18 | Trophy-day instalment from all three | RM190,000 |
| Ep19 | Second post-season instalment | RM120,000 |
| Ep20 | Nexus Sports naming rights signed (RM40,000) + Jasper by players (RM15,000) — debt clears to RM0 | RM0 (closing balance) |

Rules: wins, promotion and promises do not pay the bill. Only cash received on screen
reduces it. Every change needs a row in `data/debt-calculation.csv` in the same change as
the episode. Three sponsors (Kek Maju, Apex Corp, Nexus Sports) clear the debt across
Ep15–20; Ep20 is the finale that closes the debt (RM120k → 40k → 15k → 0) and awards the
captaincy. Ep21/22 existed in the plan but are superseded by Ep20; their ledger entries
mark `supersededBy: 20`. The debt ticker shows an episode's closing balance, so it only
appears in scenes at or after that episode's receipt.

## 8. Episode status, Ep15–22

All eight are authored, TTS'd, retimed, checker-passed and rendered. "Quality" below is the
9/10 rubric score from `files/EPISODE-AUDIT.md`, not the compliance gate.

| Ep | Title | Runtime | Compliance | Quality now | Goal of plan |
|---:|---|---:|---|---:|---:|
| 15 | Balas Dendam | 70.60 s | 100% | 7.5 | 9.0 |
| 16 | Bila Kaki Mula Berat | 70.80 s | 100% | 5.4 | 9.0 |
| 17 | Satu Lagi Peluang | 74.20 s | 100% | 5.5 | 9.0 |
| 18 | 90 Minit Terakhir | 74.20 s | 100% | 5.1 | 9.0 |
| 19 | Keputusan Rasmi | 72.90 s | 100% | 5.5 | 9.0 |
| 20 | Harga Sebuah Kelab | 71.00 s | 100% | 5.0 | 9.0 |
| 21 | Warisan Karim | 71.70 s | 100% | 5.6 | 9.0 |
| 22 | Jalan Ke Divisyen 4 | 71.00 s | 100% | 4.9 | 9.0 |

## 9. Open debts — every setup that still waits for a payoff

"Debt" here means an unpaid story promise, not the RM326,500.

| # | Promise, and where it is made | Payoff episode | Status |
|---:|---|---|---|
| D1 | The RM326,500 itself (Ep1, Ep13) | Ep15–22 sponsor receipts | Paid — RM0 in Ep22 |
| D2 | Seizure freeze ends with the season (Ep6, Ep13) | Ep20 shows the consequence | Open — Ep20 only mentions it |
| D3 | Sponsor naming rights, unsigned (Ep20) | Ep20 — signed and paid | Paid |
| D4 | "Promotion bonus" (Ep19, Ep20) | Ep20 — no bonus is spent | Paid |
| D5 | Rizal's thigh knock (Ep16) | Ep17 — he scores twice | Paid |
| D6 | Vacant captaincy (Ep5) | Ep20 — Azam named | Paid |
| D6b | Ep21 "Warisan Karim" storyline | Superseded by Ep20 — captaincy already awarded | Superseded |
| D7 | Karim's Division 1 wish (Ep5) | Ep21 acknowledged, open to Ep23+ | Open by design |
| D8 | #11 unnamed (Ep15, 16, 18) | Ep15 name, Ep18 close-up | Open |
| D9 | Ep19 "speech since Episode 1" | Ep19 — retarget to the Ep5 promise | **Unearned reference** |
| D10 | Nexus Sports / Apex rejection (Ep2) | Ep15–20 — both sponsors pay; Nexus signs | Paid |
| D11 | Thin bench and wage cut (Ep4, Ep16) | Ep16 shows it, Ep20 prices it | Partial |
| D12 | Empty terrace seat / Karim chant (Ep18) | Ep18 visual + Ep21 memory | Partial |

## 10. Canon rulings (conflicts that were open)

1. **Ledger beats prose.** Ep15 is 1st on 17 points, one clear of Sri Anggerik. The old
   line "level on points with Menara Gading" is void. Source: `story-compliance.json` Ep15.
2. **`data/fixtures.csv` does not encode venue.** Column order is not home/away. The away
   trips in Ep16 (Kota Tua) and Ep17 (Puncak Bumi) stand. Add a `venue` column only if the
   standings work needs it, and keep the generator ignoring it.
3. **No promotion bonus exists.** Nothing was received in 13–22. Ep20 must say this out
   loud. Adding a bonus would break `data/debt-calculation.csv`.
4. **Guest voices stay capped at one line.** This is why the Peguam has no dialogue. If
   the cap rises, it rises for the whole series, not for one episode.
5. **Karim never appears.** His name is allowed in a title and in the ledger, never in a
   spoken line, subtitle or body.
6. **Ep19 must cash the Ep5 promise** ("take Buluh to Division 1"), not a speech from
   Ep1, which does not exist.
7. **One closing coda only.** The verbatim debt line plus "TERES UTARA, MALAM" closes 7 of
   8 episodes. From Ep15 rework, at most one episode (Ep18) ends that way.
8. **The debt is not cleared in this arc.** Any plan that clears it before Division 4 is
   wrong.

## 11. Data files and gates

| Question | Source |
|---|---|
| Canon, format, per-episode ledger | `episodes/story-compliance.json` |
| Results | `data/fixtures.csv` |
| Tables | generated `remotion/src/data/standings.json` |
| Debt history | `data/debt-calculation.csv` |
| Gate | `npm run episode -- check N` |
| Rig/anim invariant | `npm run check` |
| Production steps | `AGENTS.md` |
| Production rules | `PRODUCTION_RULES.md` (Ep13+ banner wins) |
| Work plan and briefs | `files/EPISODE-IMPROVEMENT-PLAN.md` |
| Audit evidence | `files/EPISODE-AUDIT.md` |
| Codebase and file-management rating | `files/CODEBASE-RATING.md` |
| Cleanup record and archive rules | `files/CLEANUP-MANIFEST.md` |

## 12. Rules for the creation phase

- Briefs first, assets later. Nothing in this plan is a final asset.
- Fix the shared engine before re-authoring an episode: camera presets, goal angles, insert
  cards. A per-episode fork of `TableauDirector` or a set is rejected.
- Re-author in order 15 → 22. Ep18 depends on the Ep16 and Ep17 fixes.
- Every rework passes the checker, stills at frame 0 / opening cut / every net / standings
  or insert / last line / end card, then render and one loudnorm pass.
- Do not commit `out/`. Do not touch `.env`.
