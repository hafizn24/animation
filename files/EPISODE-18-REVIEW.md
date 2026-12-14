# Episode 18 — "90 Minit Terakhir" review

Reviewed from `remotion/out/episode-18.mp4` (2247 f, 74.89 s, 1080×1920@30) against
`files/SOURCE_OF_TRUTH.md` §6–§9, `episodes/story-compliance.json` (Ep18), `data/fixtures.csv`
and the generated MD11 table. Stills were extracted every 1–3 s and read frame by frame.

The file reviewed **was stale**: it predates the sponsor-debt rework. Section 4 lists the
canon errors it carried; all of them are now fixed and re-rendered (see §8).

## 1. Overall verdict

A correct, competent episode that is visually the same episode as 16 and 17: ten scenes, one
angle per line, five goals shot with one camera move, and a final shot with no actor in it.
The season finale's two strongest assets — the final table and the empty seat — never appear
as pictures in this cut. Craft is clean; the direction is not yet doing the story's work.

| Category | Score |
|---|---:|
| 1. Cinematic camera | 5/10 |
| 2. Storytelling (new viewer) | 6/10 |
| 3. Casual Malay | 7/10 |
| 4. Story bible consistency | 5/10 |
| 5. Difference from previous episodes | 4/10 |
| 6. Goal and key-moment variety | 3/10 |

## 2. Top 5 priority fixes

1. **Wrong money on screen.** 63.4–70.9 s ticker reads RM326,500; the ledger's Ep18 closing
   balance is RM190,000. The owner's line at 60.3 s ("Hutang tu tetap dengan kita") is also
   the superseded text. Fixed by re-render.
2. **Five goals, one picture.** 27.1, 36.7, 46.2 s are frame-for-frame the same shot with a
   different shirt number; 31.7 and 41.2 s are the same conceded-goal shot. Fixed: five
   different base angles + five different celebration angles.
3. **The empty seat is never shown.** 55.4–59.8 s is the owner's back; there is no seat in
   frame, and D12 ("real empty-seat shot") stays unpaid. Fixed: a real prop plus a two-shot.
4. **The last 7 s have nobody in frame.** 63.4–70.9 s is an empty pitch and an unlit stand.
   The closer says "teres penuh" over a ~48 % terrace.
5. **Camera point-of-view errors.** 14.0 s and 55.4 s shoot the actor from behind at the exact
   moment he speaks; 60.3 s uses a fov-36 close-up that crops the blank face. Fixed with the
   `dressing.*`/terrace presets.

## 3. Camera (5/10)

| Time | What happens | Why it weakens the film | Fix |
|---|---|---|---|
| 0.0–1.2 s | "Cut" from tech-area wide to owner three-quarter | Both are medium wides from the same side and height, so the promised pattern interrupt is invisible | Open on a single (done: `stadium.ownerClose`) |
| 27.1–31.7 s | Rizal's opener: shot 4, then celebration | Ball, net and celebration in one locked wide; the goal reads as a pose | Low behind the scorer, then a side celebration (done) |
| 31.7–36.7 s | Conceded equaliser, same shot 4 | Away goal has the keeper already dejected before the ball is in | High wide that shows Buluh's back four (done) |
| 36.7–41.2 s | Azam's goal, shot 4 again | Visually a copy of 27.1 s | Reverse from behind the net (done) |
| 46.2–50.1 s | The winner, shot 4 again | The biggest goal of the arc has the weakest picture | From outside the net, then a low hero angle (done) |
| 14.0–16.4 s | Coach line shot from behind | Speaker's back to the lens for 2.3 s | `dressing.coachThreeQuarter` (done) |
| 55.4–59.8 s | Owner "stands at the empty seat" | No seat visible; a rail crosses the frame; face never shown | Two-shot with the seat as a prop (done) |
| 60.3–62.8 s | Owner's promise, fov 36 | Crops forehead-to-chest of a faceless rig; reads as a mistake, not a close-up | Wider medium close (done) |
| 63.4–70.9 s | Closing lines over an empty pitch | Seven seconds with no actor, no face, no debt image | Keep the pitch, add the stand in frame or the owner's silhouette |
| 51.1–56.3 s | Top-5 table card | Works: gold highlight, correct numbers, clear of the scorebug | Keep |

Lighting and palette are on-style (gold/near-black, floodlit green). Ambience is consistent;
the terrace at night is the weakest lit set — 63–70 s is underexposed relative to the rest.

## 4. Storytelling (6/10)

- **0–5 s.** A new viewer learns "last game, already champions" and sees two blocky men at a
  dugout. Owner vs coach is not separable: no name plate, same silhouette, same kit colour
  family. The narration never says who the protagonist is.
- **46.2 s.** "#11 tutup musim... Rizal tunjuk ke langit" names a player who did not score.
  New viewers read it as Rizal scoring. Fixed: "tangan semua ke langit".
- **55.4 s.** "Kerusi kosong hujung teres" is the emotional payload and has no image.
- **Jeopardy is late.** The champions line at 0.4 s removes match stakes; the real stake
  (money) arrives at 63.4 s. A new viewer has no reason to care about 3-2 until minute one.
- **Ending.** "Malam ni biarlah teres penuh dulu" over an empty pitch and a half-full stand
  contradicts the picture. It sets up the Division 4 cost — good hook for Ep19 — but the
  image undercuts it.

New-viewer summary: *A young club owner watches his already-crowned team win a meaningless
last match 3-2 after twice throwing away a lead; after the whistle he stands by an empty seat
and promises to pay the club's debt back; sponsors cut the debt to RM190,000, and next season
will cost more.* That matches the bible beat for Ep18. Gaps: the bet on next season's cost is
stated, not shown; #11 is never identified.

## 5. Casual Malay (7/10)

Register is right — "kat", "dah", "tak", "ni", short sentences. Notes:

| Time | Line | Problem | Natural alternative |
|---|---|---|---|
| 31.7 s | "meraikan kat padang Buluh, sombong cara tetamu" | "sombong cara tetamu" is stiff, reads as translated | "sombong macam tetamu" |
| 36.7 s | "gol yang padang ni hafal bunyi dia" | Poetic but abstract; "bunyi dia" is a written phrase | "gol yang padang ni dah hafal" |
| 46.2 s | "Rizal tunjuk ke langit" | Names the wrong player | "tangan semua ke langit" (done) |
| 60.3 s | "Hutang tu tetap dengan kita" | Stale line from before the rework | "Kali ni kita bayar balik" (in script) |
| 14.0 s | "Cukup kata. Wisel jaga selebihnya." | Strong; keep | — |

Subtitles: gold italic for narration, white + label for dialogue, timed to speech, max three
lines, clear of the scorebug. On-screen text clean — no spelling errors. Repeated pattern
from Ep16/17: every episode ends on a narration couplet naming the debt.

## 6. Story bible consistency (5/10)

| Time | Video shows | Bible says | Severity |
|---|---|---|---|
| 63.4 s | Ticker "RM326,500" | Ep18 closes at RM190,000 (§7) | **Critical** |
| 60.3 s | "Hutang tu tetap dengan kita" | Ep18 beat: instalment paid, owner promises to repay | **Critical** (stale script) |
| 0.0–1.5 s | Debt ticker visible on the hook | Ticker only in scenes at/after the receipt | Minor |
| 46.2–50.1 s | #11 scores, unnamed | D8: name + close-up pays off in Ep18 | Minor (open) |
| 50.1 s | Table card: 1. Buluh 26 pts | Correct MD11 table | — |
| 0–74 s | No captain's band on any arm | Band withheld until Ep21 | — |

## 7. Difference from previous episodes (4/10)

| Time | Repeats | Which episode | Fresh alternative |
|---|---|---|---|
| 11.9–27.1 s | Byte-identical dressing-room camera block | 15, 16, 17 | Presets per beat (done) |
| 27.1–50.1 s | Goal scenes as one locked wide, `shotList: [4]` | all of 15–17 | Per-goal angle rotation (done) |
| 55.4–62.8 s | "TERES UTARA" close, narration + one owner line | 15, 16, 17 | The seat as the subject (done) |
| 63.4–70.9 s | Wide empty stadium + debt number | 15, 16, 17 | End on the seat, not the pitch |
| 50.1 s | "Wisel akhir berbunyi..." | 17 | Ep17 already closed the title; Ep18 should open on the trophy-day crowd, not the whistle |

Originality: **4/10.** The episode has one unique asset (the empty seat) and one unique
payoff (the final table), and this cut used neither as an image. Everything around them is
the Ep16/17 template.

## 8. Goal and key-moment variety (3/10)

| Time | Scorer | Method | Camera sequence |
|---|---|---|---|
| 27.1 s | Rizal #10 | Tap-in from x≈28 | Wide `shot 4` → same wide, celebrate |
| 31.7 s | Sri Anggerik #9 | Tap-in | Wide → same wide, celebrate |
| 36.7 s | Azam #7 | Tap-in | Wide → same wide, celebrate |
| 41.2 s | Sri Anggerik #9 | Tap-in | Wide → same wide, celebrate |
| 46.2 s | #11 | Tap-in | Wide → same wide, celebrate |

All five: same ball lane (+x net), same 40-frame flight, same kick SFX, same net SFX, same
"everyone celebrates" cut. 5 goals, 1 picture. Nothing marks the winner as the winner, and no
method fits a specific player's skill from the bible (Rizal = finisher, Azam = captain-to-be).
Suggested methods: Rizal first-time finish from a low cross; Azam's goal a long-range strike;
#11's winner a rebound after a save. At minimum, break the "tap-in" repetition.

## 9. Improvement proposals (ranked)

1. **Two-angle goal beats with a different base angle per goal.** Fit: no canon change.
   Camera: `goalLow`, `goalHigh`, `goalReverse`, `goalSidelineLow`, `goalBehindNet`.
   Helps a new viewer tell the five goals apart. *Implemented.*
2. **The real empty seat.** One faded plastic seat bolted at the terrace rail; the owner
   stands beside it; a two-shot then a reverse. Fit: D12 payoff, no new set. *Implemented.*
3. **Solo-run or long-range winner for #11.** Give the decisive goal a distinct build-up
   (ball carries 10 m instead of 3 m). Risk: needs a dribble clip — flag for approval.
4. **A hand-painted "DIV 4" tarp over an old sponsor board** after the whistle, first frame
   of the promotion. Prop on the existing stadium, no new set. Not implemented — needs the
   Ep19 hook to be re-staged around it.
5. **Name #11.** Canon decision; would close D8 and let the winner's close-up carry a name.

## 10. Revision checklist (next pass)

- [x] Debt ticker, money card and `canon.debtRm` all show RM190,000 in the closing scene only.
- [x] Five goals read as five different pictures.
- [x] Empty-seat shot exists and is clear of poles, subtitles and the board line.
- [x] No line names a player who did not score.
- [x] `npm run episode -- check 18` = 98/98.
- [ ] Closing 7 s still has no actor in frame (proposal 4 would cover it).
- [ ] #11 still unnamed.
- [ ] Terrace at night is underlit against the floodlit pitch.
