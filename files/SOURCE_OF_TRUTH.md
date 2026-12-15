# SOURCE_OF_TRUTH.md — Season 2 (Divisyen 4)

This file is the authority on characters, world rules, relationships, timeline and tone
for Season 2. Data files in `data/` hold the machine-readable version. If a script
contradicts this file, this file wins.

## 1. Premise
- **Logline:** Buluh FC are promoted to Divisyen 4 as the smallest club in a league of
  bigger, richer sides. Nexus Sports now owns the stadium name and expects results.
  A teenager from the academy, Aiman #11, earns RM10 a week and has one season to prove
  the club belongs.
- **Season question:** Can a club that sold its name and its best player rebuild on
  schoolboys and promises?
- **Tone:** hopeful, funny, honest. No money ticker. Pressure comes from people, not numbers.
- **Target:** promotion to Divisyen 3 (top two go up). Achieved on the final day.
- **Format:** 90-second episodes (80–95 s window), Malay V.O., same visual style.

## 2. World and rules
- **League:** Divisyen 4. 12 clubs, single round-robin, 11 matchdays. Top 2 promoted.
- **Position:** Season 2 starts directly after Season 1 (Buluh champions of Divisyen 5).
- **Home ground:** Nexus Arena (named after Nexus Sports bought the naming rights in S1 Ep20).
- **Money:** no debt, no ticker, no payroll thread. Aiman's RM10-a-week wage is mentioned
  once as a story detail, then dropped.
- **Absent:** Karim (never shown or named), the peguam (not returning).
- **Never in a line:** "Karim" (forbidden term in `season.config.json`).
- **Final table:** `data/expected-league-table.csv`. Never invent a score, opponent or
  position; everything comes from `data/fixtures.csv`.
- **Club colours:** Buluh keep red/white (`#de1326`). Opponent kits must read distinct.

## 3. Characters

### Returning (Season 1)
| Name | Role | Rig | Voice | Notes |
|---|---|---|---|---|
| Owner | Young club owner, protagonist | `owner` | `voice_4`, PEMILIK | Honest with press. Wants to build properly. |
| Coach | Head coach | `coach` | `voice_2`, JURULATIH | Blunt. "Kata-kata tak bayar..." style. |
| Azam #7 | Defender, club captain | `buluh-player` #7 | `voice_3`, AZAM | Captain since S1 Ep20. Calm leader. |
| Rizal #10 | Finisher | `buluh-player` #10 | — | Target of Mazlan. Has not answered the offer. |

### New cast
| Name | Role | Rig | Voice | Notes |
|---|---|---|---|---|
| Aiman #11 | Youth striker, 18 | `buluh-player` #11 | TBD | Humble and hungry. Academy. RM10/week. First league goal MD2. Hat-trick MD9. Final-day winner MD11. |
| Zulkifli "Zul" #1 | Goalkeeper, 27 | `buluh-player` #1 | TBD | Loud, experienced, commands the defence. |
| Iqbal #14 | Youth midfielder, 18 | `buluh-player` #14 | TBD | Aiman's best friend from the academy. Assist in MD7. |
| Daniel Tan | Nexus Sports representative | `exec` (`characters/exec.js`) | TBD | Wants results for the naming-rights money. Warns at halfway. |
| Rahmat #9 | Kota Baja FC striker | `buluh-player` #9 + Kota Baja kit | TBD | League top scorer. Plays MD1. Top-scorer race with Aiman. |
| Farid | Journalist | `exec` (`characters/exec.js`) | TBD | Press room. Asks hard questions. |
| Mazlan | Rizal's agent | `peguam` (`characters/peguam.js`) | TBD | Offers Rizal a Div 2 move in Ep9 and Ep20. |

### Squad data
`data/players.csv`: Azam #7, Rizal #10, Aiman #11, Zul #1, Iqbal #14, Rahmat #9 (Kota Baja).
`data/characters.csv`: non-squad speaking roles (owner, coach, Daniel, Farid, Mazlan).

## 4. Clubs (Divisyen 4)
From `data/teams.csv`: Kota Baja FC (champions), Buluh FC (2nd, promoted), Menara Gading FC,
Lembah Utara FC, Bintang Timur FC, Sri Mutiara FC, Nusa Jaya FC, Sungai Mas FC, Gemilang FC,
Padang Emas FC, Tanjung Permai FC, Puncak Perak FC.

## 5. Timeline (20 episodes)
Full beats: `data/episode-plan.csv`.

| Ep | Type | Title | Result | Beat |
|---|---|---|---|---|
| 1 | Story | Nama Yang Dijual | — | Boardroom. Nexus Arena named. Daniel sets the target. |
| 2 | Story | Naik Dari Akademi | — | Training ground. Aiman and Iqbal promoted. RM10/week. |
| 3 | MD1 | Selamat Datang Divisyen Empat | Away vs Kota Baja 1–3 L | Rahmat shows the gap. |
| 4 | Story | Sepuluh Ringgit Seminggu | — | Mamak. Wage jokes. Mazlan watches Rizal. |
| 5 | MD2 | Gol Pertama | Home vs Puncak Perak 2–1 W | Aiman's first league goal. |
| 6 | MD3 | Menara Gading | Home vs Menara Gading 0–1 L | Old rival shows the standard. |
| 7 | Story | Soalan Yang Tak Selesa | — | Press room. Farid and the owner. |
| 8 | MD4 | Balas Dendam | Away vs Gemilang 2–0 W | First away win. Zul clean sheet. |
| 9 | Story | Ejen | — | Training ground. Mazlan offers Rizal a Div 2 move. "Belum." |
| 10 | MD5 | Bas Ke Nusa Jaya | Away vs Nusa Jaya 3–1 W | Bus team talk. Aiman + Iqbal link up. |
| 11 | Story | Separuh Jalan | — | Boardroom. 3rd place, 9 pts after 5. Daniel warns. |
| 12 | MD6 | Satu Gol Cukup | Home vs Tanjung Permai 1–0 W | Early Aiman goal, clean sheet. |
| 13 | MD7 | Adik Kecil | Home vs Bintang Timur 2–1 W | Iqbal off the bench, Aiman assists winner. |
| 14 | MD8 | Lembah Utara | Away vs Lembah Utara 2–2 D | Two points dropped. |
| 15 | Story | Pemburu Gol | — | Mamak. Rahmat leads the scoring chart. Aiman wants it. |
| 16 | MD9 | Malam Aiman | Home vs Sri Mutiara 4–1 W | Aiman hat-trick. Buluh go 2nd. |
| 17 | MD10 | Sungai Mas | Away vs Sungai Mas 0–1 L | Setback. Second place not safe. |
| 18 | Story | Hari Terakhir | — | Press room. Level on points with Menara Gading. Win and go up. |
| 19 | MD11 | Padang Emas | Home vs Padang Emas 3–2 W | Aiman late winner. Promoted 2nd. |
| 20 | Story | Campur Tangan | — | Boardroom/Nexus Arena. Promotion. Mazlan returns with Div 2 offer for Rizal. |

### Table path (Buluh)
MD1 10th (0 pts) → MD2 7th (3) → MD3 10th (3) → MD4 5th (6) → MD5 3rd (9) → MD6 4th (12)
→ MD7 4th (15) → MD8 4th (16) → MD9 2nd (19) → MD10 2nd (19) → MD11 2nd (22).
Final top 4: Kota Baja 29, Buluh 22, Lembah Utara 20, Menara Gading 19.

## 6. Sets (all built)
| Set key | File | Where used |
|---|---|---|
| `office` | `scenes/young-owner-office.js` | club office |
| `dressing` | `scenes/dressing-room.js` | home dressing room |
| `stadium` | `scenes/local-small-stadium.js` | Buluh home (Nexus Arena) |
| `boardroom` | `scenes/boardroom.js` | Ep1, Ep11, Ep20 |
| `training_ground` | `scenes/training-ground.js` | Ep2, Ep9 |
| `bus` | `scenes/team-bus.js` | Ep10, Ep14, Ep17 |
| `mamak` | `scenes/mamak.js` | Ep4, Ep15, Ep18 |
| `press_room` | `scenes/press-room.js` | Ep7, Ep18 |
| `away_stadium` | `scenes/away-stadium.js` | Ep3, Ep8, Ep14, Ep17 |

## 7. Open threads for Season 3
- Mazlan's Division 2 offer for Rizal — Rizal has not answered.
- Daniel Tan and Nexus Sports: what do they want in Division 3?
- Aiman #11: can he stay at the club now that bigger clubs can see him?
- Iqbal #14: still young, still learning.
