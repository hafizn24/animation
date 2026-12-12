# Buluh FC — Division 5: The Final Stretch (Episodes 13–22)

Continuation of [`JOURNEY.md`](./JOURNEY.md), which covers Episodes 1–12. From here the league is played out to its final whistle using the fixture list in [`../data/fixtures.csv`](../data/fixtures.csv) and the projection in [`../data/expected-league-table.csv`](../data/expected-league-table.csv).

## Ground rules carried forward

- **Divisyen 5:** 12 clubs, single round-robin — every pairing played **exactly once**, 11 matchdays per club, 66 matches total. No second leg, no home-and-away return. Champion (1st place) is promoted to Divisyen 4.
- **Buluh's first five results are locked canon:** 1–1 Harimau Lembah, 1–2 Menara Gading, 2–2 Padang Lalang, 1–0 Sungai Bunyi, 2–1 Rimba Raya. Everything from Matchday 6 onward follows the projection.
- **Debt stays RM326,500** throughout. Wins, promotion and verbal promises do not pay the bill; only a stated payment, prize or sponsor receipt may change it.
- **Entering Episode 13:** captaincy vacant (Coach still holds the yellow band), Azam #7 and Rizal #10 unchanged, Karim departed, wage costs −35%, stadium seizure frozen until the season ends.
- **Format:** 9:16 vertical shorts, casual spoken Malay, ~80% narration / ~20% Owner+Coach dialogue, Malay-only dual-style subtitles, 0–2s hook, no CTAs, clean `Buluh FC / EPISOD X` end card.

## Protagonist — the young owner

Every episode from here is told through **the young owner of Buluh FC** (`characters/young-owner.js`): the navy knitted sweater, the brown messenger bag, the document he never puts down. He inherited the club and its RM326,500 debt, and he is still learning that optimism is not a payment plan. He is the one who receives the letters, makes the promises, takes the blame and finally learns to hand trust away.

- **His arc:** talk → responsibility → restraint → trust. He starts by talking big about promotion; he ends by refusing to spend money the club does not have and giving the captain's armband to Azam.
- **The Coach** (`characters/coach.js`) is his blunt mentor — the man who keeps saying *"kata-kata tak bayar bil elektrik"* and keeps the yellow band in his hand until the owner is ready to give it away.
- **A Buluh FC player** (`characters/buluh-player.js`) represents the squad on the pitch: Azam #7 and Rizal #10 are the voices he has to earn.
- **Rule:** open on the young owner's decision, not on the match. The football is the consequence of what he chooses.

## The run-in (Buluh FC)

| Matchday | Episode | Fixture | Result | Buluh after (P W D L GF GA GD Pts) |
|---|---|---|---|---|
| 6 | 13 | Buluh FC vs Bintang Timur FC | **3–0** | 6 3 2 1 10 6 +4 11 |
| 7 | 14 | Buluh FC vs Putra Pelabuhan FC | **2–1** | 7 4 2 1 12 7 +5 14 |
| 8 | 15 | Buluh FC vs Metro Selatan FC | **3–1** | 8 5 2 1 15 8 +7 17 |
| 9 | 16 | Buluh FC vs Kota Tua FC | **3–2** | 9 6 2 1 18 10 +8 20 |
| 10 | 17 | Buluh FC vs Puncak Bumi FC | **3–2** | 10 7 2 1 21 12 +9 **23 — CHAMPIONS** |
| 11 | 18 | Buluh FC vs Sri Anggerik FC | **3–2** | 11 8 2 1 24 14 +10 **26** |

Menara Gading finish on 22 points. Buluh's 23–19 lead after Matchday 10 is unassailable, so the title is sealed a round early; Matchday 11 is the victory lap.

---

## Episode 13 — *Duit Tak Tunggu* (Matchday 6)

The three points from Rimba Raya are barely celebrated before the bill arrives. The young owner opens the Peguam's letter himself: the RM326,500 is still outstanding, and the written agreement only freezes the seizure until the season ends. His first instinct is to promise payment; the Coach cuts through it — *"Menang tak bayar bil elektrik, anak muda."* He chooses not to sell anyone else. On the pitch, Buluh face Bintang Timur and win **3–0**, their most complete performance yet — Azam (#7) marshals the back line without being asked and Rizal (#10) scores. The Coach still keeps the yellow band in his hand.

**Cliffhanger:** the stadium is safe only while the season is alive — *"Tamat musim, tamat perlindungan."*

## Episode 14 — *Separuh Musim, Separuh Harapan* (Matchday 7)

The halfway table goes up in the club office. The young owner wants to tell the squad they can win the league; the Coach demands honesty about their chances instead. He chooses the harder line and tells them the truth — that the promotion place still belongs to Menara Gading. Against Putra Pelabuhan it is far from comfortable: Buluh concede first before Rizal turns it around for **2–1**. The lesson: the easy wins are over, and so is the owner's excuse to talk big.

**Cliffhanger:** Metro Selatan next — the club Rizal's foreign-striker rumour pointed at back in Episode 7.

## Episode 15 — *Balas Dendam* (Matchday 8)

The Metro Selatan rumour comes back around. The young owner takes the blame in the dressing room — he let Rizal's story run because it made the club look bigger than it was. Rather than argue, he tells the squad to answer on the pitch. Buluh win **3–1**, with Azam's Sunday league honesty setting the tone: *"Kita main je. Cerita kosong tak menang match."* The result puts Buluh level on points with Menara Gading at the top — and the owner learns that taking responsibility wins more respect than a speech.

**Cliffhanger:** first place is within reach, but Kota Tua are next and they have not lost at home.

## Episode 16 — *Bila Kaki Mula Berat* (Matchday 9)

Legs start to go. The young owner has to make the call the Coach will not: the regulars are tired, the bench is thin after the 35% wage cut, and the fringe players get their chance because he backs them. Kota Tua make it ugly — two goals conceded, a scrappy winner, **3–2**. It is not pretty, but three points are three points. A small knock to a starter raises the question of who is available for the run-in, and the owner is the one who has to answer it.

**Cliffhanger:** one game from the title, and Buluh must travel to the bottom side Puncak Bumi — the kind of fixture that eats favourites.

## Episode 17 — *Satu Lagi Peluang* (Matchday 10)

Results elsewhere go Buluh's way: Menara Gading drop points, and a win at Puncak Bumi will make the lead mathematically uncatchable. The young owner's dressing-room speech is short — no talk of trophies, just *"Satu perlawanan lagi. Jangan tergesa."* Puncak Bumi throw everything at them and score twice, but Buluh answer three times: **3–2**. At the final whistle the table confirms it — **Buluh FC are Division 5 champions**, 23 points to Menara Gading's 19 with a match still to play. Promotion to Divisyen 4.

The young owner looks at the yellow band in the Coach's hands. He does not ask for it, and the Coach does not give it out — *"Belum. Ada satu perlawanan lagi."*

**Cliffhanger:** the party can wait. One more match, and then the lawyer.

## Episode 18 — *90 Minit Terakhir* (Matchday 11)

The last league fixture at home against Sri Anggerik FC. A carnival atmosphere, a sold-out terrace, and a side with nothing to lose. Buluh concede two again and win **3–2** — untidy, human, earned. The final whistle brings the first real celebration of the season. The young owner stands at the terrace rail, but his eyes go to the empty seat where Karim used to sit; the crowd chant Karim's name and Rizal points to the sky. Azam is named man of the match by the players, not the Coach. The final table is confirmed on the big screen: **Buluh FC, champions, P11 W8 D2 L1, 26 points.**

**Cliffhanger:** the promotion is real. So is the RM326,500.

## Episode 19 — *Keputusan Rasmi* (After the final whistle)

The official confirmation: Buluh FC finish 1st and are promoted to Divisyen 4. The table is read out in full — Menara Gading 2nd on 22, Sri Anggerik and Kota Tua tied on 17, Puncak Bumi bottom on 6. The young owner gives the speech he has been rehearsing since Episode 1, but halfway through he stops and says the honest thing instead: *"Kita naik. Tapi hutang masih RM326,500."* The Coach quietly notes that nobody has paid the electricity bill. No CTA — the frame cuts from the trophy lift to a bank statement.

## Episode 20 — *Harga Sebuah Kelab* (After the season)

The Peguam returns now that the written agreement has expired. The stadium seizure is no longer frozen, but promotion changes the leverage: a Divisyen 4 club brings a bigger gate, and a sponsor who once said *"tak berbaloi"* starts asking about naming rights. The young owner wants to spend the promotion bonus on the squad that got him here; the Coach wants the debt paid first. This is his real test — he leaves the pen on the desk and the deal unsigned, because no money has actually been received and the ledger still reads **RM326,500**.

## Episode 21 — *Warisan Karim* (After the season)

The squad gathers at an empty stadium. They talk about the number eight who left for RM50,000 and asked them to take the club to Divisyen 1 — they are one division closer. The unworn armband comes back out. The young owner could take the credit, but instead he asks the players who should lead them; Rizal does not nominate Azam — the players do it themselves. The owner hands the band to Azam, and the Coach finally lets it go. **Azam (#7) is captain** — not because he asked, but because he kept orders. It is the first on-screen captain since Karim, and the owner's last act as the man who held all the decisions.

**Note:** this resolves the captaincy question left open since Episode 5. Before this point, no Buluh player wears the band.

## Episode 22 — *Jalan Ke Divisyen 4* (Season close)

The final image: the young owner walking out of the tunnel behind the team, under a `DIVISYEN 4` sign, messenger bag on his shoulder — Azam leading with the armband on his sleeve. The debt is still there, the stadium agreement is done, and the next season will cost more. The Coach's line to him: *"Naik divisyen senang. Kekal hidup susah."* The narrator closes on the bill that never sleeps — no CTA, clean `Buluh FC / EPISOD 22` card.

---

## Final Division 5 table

| Pos | Club | P | W | D | L | GF | GA | GD | Pts | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | Buluh FC | 11 | 8 | 2 | 1 | 24 | 14 | +10 | **26** | **PROMOTED — CHAMPION** |
| 2 | Menara Gading FC | 11 | 6 | 4 | 1 | 23 | 17 | +6 | 22 | |
| 3 | Sri Anggerik FC | 11 | 4 | 5 | 2 | 23 | 20 | +3 | 17 | |
| 4 | Kota Tua FC | 11 | 5 | 2 | 4 | 17 | 14 | +3 | 17 | |
| 5 | Rimba Raya FC | 11 | 4 | 4 | 3 | 18 | 15 | +3 | 16 | |
| 6 | Harimau Lembah FC | 11 | 4 | 4 | 3 | 16 | 13 | +3 | 16 | |
| 7 | Sungai Bunyi FC | 11 | 4 | 3 | 4 | 19 | 18 | +1 | 15 | |
| 8 | Bintang Timur FC | 11 | 4 | 1 | 6 | 14 | 18 | −4 | 13 | |
| 9 | Padang Lalang FC | 11 | 3 | 2 | 6 | 14 | 18 | −4 | 11 | |
| 10 | Metro Selatan FC | 11 | 3 | 2 | 6 | 15 | 22 | −7 | 11 | |
| 11 | Putra Pelabuhan FC | 11 | 3 | 2 | 6 | 14 | 21 | −7 | 11 | |
| 12 | Puncak Bumi FC | 11 | 1 | 3 | 7 | 20 | 27 | −7 | 6 | |

Verify an episode with `npm run episode -- check N`. The canonical ledger lives at
`episodes/story-compliance.json`; the per-matchday tables are generated by
`npm --prefix remotion run standings`.

## Continuity ledger at the end of Episode 22

| Item | Status |
|---|---|
| Protagonist | **Young owner** (`characters/young-owner.js`) — every episode opens on his decision; Coach is his mentor, Azam his on-pitch leader |
| Debt | **RM326,500** — unchanged; promotion and match wins do not reduce it |
| Wage costs | −35% (Karim's departure) |
| Captaincy | **Azam (#7)** — resolved in Episode 21; no band worn before then |
| Karim | Former player, departed after Episode 5; never returns to Buluh FC |
| Rizal | #10 unchanged |
| Stadium | Seizure freeze expired with the season; agreement no longer active |
| League | Division 5 complete — Buluh FC promoted to Division 4 |
| CTAs | None, throughout |
