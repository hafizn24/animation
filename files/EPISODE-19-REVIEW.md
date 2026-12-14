# Episode 19 — "Keputusan Rasmi" review

Reviewed from `remotion/out/episode-19.mp4` (2188 f, 72.9 s, 1080×1920@30) against
`files/SOURCE_OF_TRUTH.md` §6–§10, the Ep19 ledger record, `data/debt-calculation.csv` and
the generated MD11 table. Stills were extracted every 1–2 s and read frame by frame; the
audio was checked from the locked `audio-script.js` timings.

**The file reviewed was stale.** It predated the sponsor-debt rework: it showed
**RM326,500** on the ticker and the superseded owner line "Kita naik. Tapi hutang RM326,500
tu masih sama." while the script and ledger already close Ep19 at **RM120,000**. Everything
in §2 is now implemented and the episode is re-rendered from the current script; §8 records
what changed and how it was checked.

## 1. Overall verdict and scores

A clean, well-lit episode whose story is carried almost entirely by a voice. Two of its
three best assets — the official letter and the bank statement — never appear as pictures,
and the third (the coach's blunt line) is shot in a room we have already used six times.
The bigger problem is money: the cut told the audience a balance that canon had already
written off.

| Category | Reviewed cut | After rework (my reading of stills) |
|---|---:|---:|
| 1. Cinematic camera | 5/10 | 7/10 |
| 2. Storytelling (new viewer) | 5/10 | 7/10 |
| 3. Casual Malay | 7/10 | 8/10 |
| 4. Story bible consistency | 4/10 | 9/10 |
| 5. Difference from previous episodes | 4/10 | 7/10 |
| 6. Goal and key-moment variety | 3/10 | 7/10 |

## 2. Top 5 priority fixes (all implemented)

1. **Wrong money on screen.** 0.0–61.8 s ticker reads RM326,500; Ep19 closes at RM120,000
   (§7, `data/debt-calculation.csv`). 46.0 s subtitle also carries the old line. Fixed by
   re-render, plus a rule fix: the ticker is now removed from Ep19 entirely so the number
   cannot drift from the paper that carries it.
2. **The official letter is never shown.** 0.0–15.9 s is a desk and a wall. Fixed: a
   `LeagueLetterCard` insert (decision, 1. Buluh FC · 26 mata, "Naik ke Divisyen Empat",
   stamp "SAH") holds the opening two lines.
3. **The bank statement is missing.** The episode is named after an official decision and
   the money beat arrives by voice only. Fixed: a `BankStatementCard` closes the episode —
   RM190,000 − RM70,000 = **RM120,000**, figures passed from `debtRm` and the Ep18 ledger.
4. **D9: the speech refers to a promise that does not exist.** 9.9 s "Dia selalu hafal
   ucapan untuk hari ni" points at an Ep1 speech; canon ruling 6 says cash the Ep5 promise.
   Fixed: "Dulu dia janji bawa Buluh naik. Pagi ni janji tu balik."
5. **"Padang kosong" over a full terrace**, and the closing lines over an empty stadium.
   Fixed: the line no longer claims an empty ground ("Teres belum senyap"), and the closer
   moved indoors to the desk and the statement.

## 3. Camera (5/10)

| Time | What happens | Why it weakens the film | Fix |
|---|---|---|---|
| 1.3–4.3 s | Opening cut lands on the desk, no actor in frame | The protagonist is absent for the first 4 s of a character story | Letter card + owner in shot (done) |
| 9.9–12.7 s | Owner's promise line held on a medium behind the desk | The episode's thesis line gets no closer framing | Dedicated 36° medium-close (done) |
| 19.8–25.2 s | "Trofi diangkat semua arah" over players with no trophy | Narration describes an object that is not in the set | Line rewritten to what the set shows (done) |
| 21.3–24.0 s | Standings card covers ~40 % of a 6.5 s locked wide | The one image of the promotion is half paper | Card trimmed to 150 f, cast restaged closer (done) |
| 25.8–30.0 s | Dressing-room medium so tight the bag strap crosses the chin | Reads as a mistake, not a close-up | `dressing.ownerThreeQuarter` (done) |
| 40.4–41.7 s | Wide two-shot with a full terrace behind; line says "padang kosong" | Picture contradicts narration | Line rewritten; the two-shot stays (done) |
| 45.1 s | Money line uses the same side of the same two-shot as the line before it | Three consecutive lines, two pictures | Reverse angle from the pitch side (done) |
| 52.3–59.1 s | Press scene: one angle (`shotList: [1]`) for both lines | 6.8 s on one static frame; the "press" has no press in it | Two angles; the reporter stays off-screen by canon (done) |
| 58.7–61.1 s | Owner answer on fov 36 | Crops forehead-to-chest of a faceless rig | fov 40 medium (done) |
| 61.8–69.6 s | Closing two lines over the terrace and an empty pitch; no actor in the last 4 s | The last thing a viewer sees is an empty stadium | Office + statement card (done) |
| 68.7–70.5 s | Black gap before the end card | Reads as a dropout | Gone in the new cut (blackdetect = end card only) |

Kept: the gold/near-black palette, the floodlit pitch, the dressing-room ambience, and the
slow push on held tableaux — all on style.

## 4. Storytelling (5/10, new viewer)

- **0–5 s.** A desk, a ticker and a hook. Nobody is identified: not the club, not the man.
- **4.8 s.** Three numbers and three club names arrive before the viewer knows what the
  table is for. The card that would explain them appears 16 s later.
- **9.9 s.** "Ucapan untuk hari ni" references a speech the series never set up (bible D9).
- **25.8 s.** Four people in a dressing room; two are only distinguishable by shirt number.
  Azam is named by narration at 31.8 s, after he has been on screen twice.
- **Jeopardy arrives at 40 s.** Until the instalment, the episode is a celebration with a
  warning attached; a new viewer has no reason to be tense.
- **61.8–69.6 s.** The lawyer is introduced in the last 8 s by voice only. It is a hook for
  Ep20, not a resolution of Ep19.
- **Ending.** The old cut ended on an empty pitch. It said the right thing (no match left to
  hide behind) but showed nothing.

New-viewer summary of the reviewed cut: *A young club owner's team has been confirmed
champions of the fifth division and goes up. His coach reminds him the trophy does not pay
the bills; the squad stays as it is. At night a sponsor's instalment cuts the debt to
RM120,000. He answers the press honestly, and the league office closes — the club's lawyer
will call tomorrow.* That matches the Ep19 bible beat for beat. The gaps are visual: the
letter, the table and the statement were told, not shown.

## 5. Casual Malay (7/10)

Register is right for the series: "dah", "tu", "ni", "tak", short clauses.

| Time | Line | Problem | Natural alternative |
|---|---|---|---|
| 9.9 s | "Dia selalu hafal ucapan untuk hari ni. Pagi ni ayat tu rasa milik orang lain." | "ayat tu rasa milik orang lain" is written prose, and the speech has no setup | "Dulu dia janji bawa Buluh naik. Pagi ni janji tu balik." (done) |
| 15.9 s | "benda yang dia tahu betul-betul dari hati" | "dari hati" is a translation of "from the heart" | "Kali ni dia cakap ayat sendiri." (done) |
| 19.8 s | "trofi diangkat semua arah" | Abstract, and describes a trophy that is not in frame | "Di padang semua tangan naik." (done) |
| 59.4 s | "Itu jawapannya." | Slightly formal for an owner in a press scrum | "Itu je jawapan aku." (left as is: it is his one formal line, and it lands) |
| 17.0 s | "Trofi tak bayar bil elektrik." | Strong; keep | — |
| 48.5 s | "Naik senang. Bayar tu cerita lain." | Strong; keep | — |

Subtitles: correct Malay, gold italic narration vs white + label dialogue, timed to speech,
clear of the inserts. No spelling errors. Stale pattern from Ep16–18: the debt number was
spoken by the narrator in the second-to-last scene and then again by the ticker.

## 6. Story bible consistency (4/10)

| Time | Video shows | Bible says | Severity |
|---|---|---|---|
| 0.0–61.8 s | Ticker "RM326,500" | Ep19 closes at RM120,000 (§7, CSV row 13) | **Critical** (stale render) |
| 46.0 s | "Tapi hutang RM326,500 tu masih sama" | Ep19 beat: second instalment received, balance RM120,000 | **Critical** (stale script) |
| 9.9–15.9 s | A speech rehearsed "for today" | No Ep1 speech exists; the promise is Ep5 (D9, canon ruling 6) | **Critical** (unearned reference) |
| 0.0–46.0 s | Ticker on scenes flagged `hud.debt: false` | Ticker only on scenes at/after the receipt | Minor (art rule) |
| 40.4 s | Ticker before the instalment lands at 45.1 s | Ticker shows the **closing** balance, so it starts at the receipt | Minor |
| 21.3 s | Standings card, Buluh 1st, 26 pts | Correct MD11 table | — |
| 0–72 s | No captain's band on any arm | Band withheld until Ep21 | — |
| 0–72 s | No CTA | No CTA allowed | — |

## 7. Difference from previous episodes (4/10)

| Time | Repeats | Which episode | Fresh alternative |
|---|---|---|---|
| 1.3–15.9 s | Office, owner behind the desk, coach at the front of it | 13, 15, 17, 18 | Letter card as the opening image (done) |
| 25.8–37.3 s | Dressing room as the second talk scene, byte-identical camera block | 15, 16, 17, 18 | Presets per beat (done) |
| 40.4–52.3 s | Two men walking the touchline at night to say the debt number | 15, 16, 17, 18 | Kept as the money scene, but the number now lives on paper (done) |
| 52.3–59.1 s | "TERES UTARA" press close with one owner line | 15, 18 | Two angles; owner holds the printed question sheet (partial) |
| 61.8–69.6 s | Night terrace/stadium coda under a debt line | 15, 16, 17, 18 | Statement card as the closer (done) |
| 0.0 s | Hook = "champions" news, same shape as Ep17/18 | 17, 18 | Hook kept: it is the episode's fact; the picture under it is new (letter) |

Originality: **4/10 as reviewed.** Apart from the standings card, the reviewed cut used the
Ep16–18 template without one new visual idea. The rework gives it two owned images (letter,
statement) and removes the standard night-terrace coda, which is the series' biggest
repeat offender.

## 8. Goal and key-moment variety (3/10)

No goals (post-season). Key moments:

| Time | Moment | Method | Camera | Verdict |
|---|---|---|---|---|
| 19.8–25.2 s | Promotion celebration | Held wide, four `celebrate` clips | One locked `shot 2` wide + standings card | No trophy, no new angle |
| 40.4–52.3 s | Second instalment | Narrated over a two-shot | Two near-identical angles | The money had no object |
| 52.3–59.1 s | Press answer | One line, one angle | fov 34–36 crop | Reads as a portrait, not a press |

The campaign's other paper beats (Ep15 bill, Ep13 letter, Ep14 table) all got a card; Ep19
got none, so its "official decision" had the weakest key-moment picture of the four.

## 9. What was implemented and how it was checked

Script (`episodes/episode-19/audio-script.json`, manuscript updated):
- Letter card over lines 1–2; statement card over the closing scene; standings card kept.
- New scene 6: `PEJABAT KLAB, MALAM — PENYATA BANK` (office, `bed: 'night'`), replacing the
  second terrace scene. Last image of the episode is paper.
- Ticker removed from every scene (the statement carries RM120,000).
- D9 retargeted to the Ep5 promise; "padang kosong" corrected; press angle + fov corrected;
  coach moved to face the lens; three owner/coach shot sizes rebuilt.
- New components: `remotion/src/Episode19/components/LeagueLetterCard.jsx`,
  `BankStatementCard.jsx`. Both take their figures from `canon.debtRm` and the ledger.

Checks run:
- TTS for the six changed lines, `retime` → 2059 f (68.6 s), `npm run episode -- check 19`
  = **34/34 PASS** (debt RM120,000 = ledger = CSV row).
- Stills at 0, 60, 340, 415, 480, 640, 760, 970, 1200, 1600, 1700, 1800, 2020 (read).
- Render + one loudnorm pass. Measured **−15.0 LUFS, true peak −3.8 dBTP** (one-pass
  loudnorm cannot reach −14 LUFS here without breaking the TP ceiling; other episodes
  landed −14.4/−14.6). `blackdetect`: one run, **65.97–68.60 s**, end card only.

## 10. Revision checklist (next pass)

- [x] Ticker, statement card and `canon.debtRm` all show RM120,000; the ticker is gone.
- [x] The letter and the statement exist as pictures, clear of subtitles and each other.
- [x] No line references the Ep1 speech; the Ep5 promise is cashed.
- [x] `npm run episode -- check 19` = 34/34.
- [x] Loudness and true peak measured; `blackdetect` clean except the end card.
- [ ] The press scene still has no reporter on screen (canon: off-screen voice only). A
      shoulder or a microphone in the foreground would fix it without a new rig.
- [ ] The promotion has no trophy prop; the line was rewritten instead. A trophy on the
      technical-area table would pay it.
- [ ] Top-right insert and the debt ticker must never share a scene (no ticker in Ep19 now).
