# Improvement plan — Episodes 15 to 22

Planning only. No episode content, character, scene or asset was created.
Briefs here are instructions for the creation phase.

Read `files/SOURCE_OF_TRUTH.md` first. Scores below are on the 9/10 rubric in
`files/EPISODE-AUDIT.md`.

---

## 0. Order of work

| Phase | Work | Why first |
|---|---|---|
| A | Shared engine: camera presets, two-angle goal beats, insert components | Every episode needs it; a per-episode fork is rejected |
| B | Re-author Ep15 → Ep18 (match arc) | Ep18 depends on the Ep16/17 fixes |
| C | Re-author Ep19 → Ep22 (post-season) | Needs the Ep18 ending and the sponsor name |
| D | Division 4 bridge canon (fixtures, costs, income rules) | Due before Ep23, not before Ep22 |

Estimate: A ≈ 1 day, B ≈ 2 days, C ≈ 2 days, stills and renders ≈ 0.5 day per episode.

---

## 1. Global fixes (apply to all eight)

**G1. Kill the repeated coda.**
"Tapi hutang RM326,500 tu masih sama." closes 7 of 8 episodes, and "TERES UTARA, MALAM"
appears 7 times. Rotate four closers, one per episode, none repeated:

| Device | Used in |
|---|---|
| Bill on the desk, camera pushes in | Ep15 |
| Rizal's thigh in the tunnel | Ep16 |
| Band still in the coach's hand | Ep17 |
| Empty seat, full terrace, no debt line | Ep18 |
| Bank statement | Ep19 |
| Unsigned pen | Ep20 |
| Band on Azam's arm | Ep21 |
| Owner's back in the tunnel mouth | Ep22 |

**G2. Two angles per goal.**
All 19 goal scenes use `shotList: [4]`. Change `shared/episodeTimings.js` so a goal scene
takes `goalShot` (first angle) and `goalSecondCamera` (already exists), and give each match
three base angles rotating by goal: low behind the scorer, high wide, reverse behind the
net. Same blocking, new pictures.

**G3. One camera library.**
108 placements, 15 unique. Add `remotion/src/shared/shotPresets.js` with named presets per
set (`dressing.wide`, `dressing.bench`, `office.desk`, `stadium.touchline`,
`stadium.terrace`, `stadium.goalLow`). Episodes reference a preset name plus an optional
override. Dressing rooms stop being byte-identical. New preset names must be added for the
new blocking in §3.

**G4. Build the missing inserts.**
Six of eight compositions are TODO scaffolds. Build: Ep17 results strip, Ep18 final table,
Ep19 bank statement, Ep20 unsigned deal, Ep21 armband close-up, Ep22 `DIVISYEN 4` sign
plate. Ep15 and Ep19 already have working cards — reuse their component pattern.

**G5. Vary the opening subject.**
Seven episodes open on the owner and coach at the touchline or in the office. From Ep16, one
episode in three opens on an object (letter, boot, band, gate lock) or on the crowd.

**G6. Vary blocking.**
Owner and coach stand 1.8 m apart facing each other in every dialogue scene. Add four
blockings: walk-and-talk, coach at the whiteboard, owner with his back to camera, owner
seated on the bench. No new rigs needed.

**G7. Runtime and share discipline.**
Target 70–74 s and 74–78% narration. Ep18 is at 74.70 s (cap 75) and Ep15 at 70.5%
narration (floor 70). Trim Ep18 by ~3 s and move one owner line to narration in Ep15.

**G8. Metadata.**
`audio-script.json` status is `authored-v2` for Ep15 and `authored-v1` for the rest. Use
`authored-v3` after the rework so the revision is visible.

---

## 2. Per-episode plan

### Ep15 — Balas Dendam (67.03 s, now 7.5 → 9.0)

Keep: the newspaper insert, the press Q&A, the Azam line, the owner reaction cut on the
third goal.
Change:
1. Name #11 in the goal line and give him a 1 s close-up after the third goal (D8).
2. Move Azam's line from the dressing room to the tunnel mouth, so the dressing room is not
   a second talk scene.
3. Replace goals 2 and 3 with the two-angle beat (G2).
4. Replace the closing terrace night with the bill on the desk; the debt line drops.
5. Narration share: convert the owner's "Salah aku…" to narration? No — keep it, it is the
   episode's spine. Instead trim the long Metro equaliser line to remove 4 words.
Debt: D8 paid. D1 stays open.

### Ep16 — Bila Kaki Mula Berat (70.23 s, now 5.4 → 9.0)

Diagnosis: five goals, one angle, no insert, same dressing block as every episode.
New shape: **bench → dressing → five goal beats → bench reaction → tunnel (Rizal's thigh)**.
1. Open on the bench: ice packs, a substitute warming up, the owner watching from the rail.
   This is the first episode that does not open on a two-shot.
2. Insert: a starting-XI card with the rested starter crossed out and #11 in. It shows the
   wage-cut bench without a line.
3. Goals: use three base angles. The 3–2 winner gets the only slow push.
4. Add a bench reaction scene after the winner (allowed: it carries the fatigue beat).
5. #11 gets a close-up on the winner (D8).
6. Close on Rizal holding his thigh in the tunnel. That pays D5 forward and replaces the
   terrace coda.
Debt: D8, D11 partial, D5 opens.

### Ep17 — Satu Lagi Peluang (72.67 s, now 5.5 → 9.0)

Diagnosis: the title is sealed and the episode does not show it. No results strip.
New shape: **results strip → dressing → five goal beats → whistle → band close-up**.
1. Open on the league results strip: Menara Gading dropped points (insert, built). This is
   the hook and it replaces the touchline explanation.
2. Dressing room: the band on the bench, the coach's glance at Azam, no speech. Cut one
   owner line.
3. Goals: five beats, two angles.
4. After the whistle, the standings card (already automatic) then the band close-up: the
   coach's hand closes on it. No terrace scene.
Debt: D6 stays open one more episode; D1 open.

### Ep18 — 90 Minit Terakhir (74.70 s, now 5.1 → 9.0)

Diagnosis: the finale has no finale image, and it overloads the runtime.
New shape: **crowd wide → dressing → five goal beats → final table card → empty seat**.
1. Open on a full terrace wide, flags, no dialogue for 3 s. Only episode allowed a crowd
   open.
2. Cut ~3 s: merge the two dressing lines, drop one narrator line.
3. Goals: two angles; the winner gets the second angle on the bench, not the scorer.
4. Insert: final table card after the whistle (generated from `standings.json`).
5. Empty seat: a real shot of stadium mark 5, 2 s, no name; chant sound only (D12).
6. Give Rizal the single guest line — "Untuk dia." — and keep Azam silent. This is the one
   episode where the guest slot goes to Rizal.
7. Close on the full terrace. No debt line; the debt line belongs to Ep19.
Debt: D12 paid, D6 still open, D2 now active.

### Ep19 — Keputusan Rasmi (71.30 s, now 5.5 → 9.0)

Diagnosis: the official letter is told, not shown; the bank statement is missing; the speech
reference is wrong.
New shape: **office letter insert → trophy wide → dressing → touchline night → statement**.
1. Open on the league letter on the desk, official stamp, table line. The owner reads it.
2. Retarget the speech to the Ep5 promise: "Dia janji bawa kelab ni naik." (D9).
3. Keep the standings card on the trophy line, but add the bank statement card as the last
   image: balance RM326,500, date after the final whistle (D2).
4. Cut the second terrace scene. The statement is the closer.
5. The lawyer's call is narration only; the guest cap stays at one.
Debt: D9 paid, D2 shown, D1 open.

### Ep20 — Harga Sebuah Kelab (67.83 s, now 5.0 → 9.0)

Diagnosis: the debt climax has no antagonist and no paper. This is the weakest episode.
New shape: **office, deal card → dressing (bonus or debt) → gate lock → pen close-up**.
1. Name the sponsor: Nexus Sports, from Ep2 (D10). Same rejection line quoted back.
2. Insert: the unsigned naming-rights deal card. Amount left blank — **no invented figure**.
3. Remove the promotion bonus as spendable money. One narration line: "Bonus tu belum
   masuk." (D4). The owner's argument becomes "spend it when it lands", not "spend it".
4. Add a gate-lock shot: the seizure freeze has expired, so a notice board and chain on the
   stadium gate. This is the consequence the episode lacks (D2).
5. Keep Azam's question as the guest line. The Peguam stays paper and narration.
6. Close on the pen, not the terrace.
Debt: D4 ruled, D2 shown, D3 open, D10 paid.

### Ep21 — Warisan Karim (72.67 s, now 5.6 → 9.0)

Diagnosis: the handover — the payoff of a 16-episode thread — is narration, not an image.
New shape: **office (band in case) → one location for the vote → band close-up → terrace**.
1. Pick one vote location. Use the dressing room; drop the touchline circle. The empty
   stadium is still the mood via the dressing-room bed.
2. The players say the name; Rizal stays silent (he does not nominate Azam).
3. Show the handover: owner → coach → Azam. Three shots, no dialogue over the last one.
4. Last image: the band on Azam's arm, close-up. One terrace scene only.
5. Karim is remembered through the empty seat and the number, never named.
Debt: D6 paid, D7 open.

### Ep22 — Jalan Ke Divisyen 4 (72.80 s, now 4.9 → 9.0)

Diagnosis: it claims a tunnel it does not have, and it fires a whistle in a walk-out.
New shape: **office → tunnel mouth → walk-out → dressing → tunnel from behind**.
1. Remove `whistle: true` and all `celebrate` clips from scene 3. Use `walk`/`idle`.
2. Scene 2 must be the real tunnel (brief in §3). Until it exists, use the stadium's
   covered walkway angle, never the touchline two-shot with pitch and stands behind.
3. Add the rectangular `DIVISYEN 4` plate over the tunnel mouth.
4. Keep Azam's one line. The coach keeps "Naik senang. Kekal hidup tu susah."
5. Close on the owner's back in the tunnel mouth, bag on shoulder, pitch light ahead. No
   terrace.
6. The debt line stays (this is the series close): "Hutang tu masih di muka surat pertama."
Debt: D1 open by design.

---

## 3. Character briefs

Briefs only. No rig, voice or asset is created in this phase.

| Brief | Role | Why the story needs it | First appearance | Asset cost / approval |
|---|---|---|---|---|
| **#11 — named squad player** (name to be approved; do not use a name before approval) | Wide/bench player, the thin bench's proof | Scores the decisive goal in Ep15, 16 and 18 and is never named. The audience has no one to follow in the squad beyond Azam and Rizal. | Ep15 (retrofit name in the goal line) | Zero new assets: `buluh-player.js`, number 11. Needs two close-ups. |
| **Rizal #10 — speaking beat** | Finisher, the last link to Karim | Central in four episodes and never speaks. His silence makes Azam the only player with a voice. | Ep18, single guest line "Untuk dia." | New voice id `voice_5`; one line; guest cap stays 1 because Azam is silent that episode. Needs voice approval. |
| **Peguam — body** | Antagonist, debt collector | Ep20 is the debt climax and the man who can seize the stadium is only a voice. A face makes the threat real. | Ep20 | New rig. Must serve Ep20 + Ep23 + Ep24 (3+ rule). Approval required. Fallback: paper and narration only (recommended until the Division 4 arc is written). |
| **Sponsor — Nexus Sports, named** | Money that is offered and refused | Ep2 rejection is the setup; Ep20 pays it off but never names it. A name makes the callback land. | Ep20 (referenced from Ep2) | No body, no rig. Paper only. Zero cost. |
| **Reporter** | Press pressure | Ep15 and Ep19 use him. | Ep15 | 2 uses → keep off-screen. No rig. |

Rule from `SOURCE_OF_TRUTH.md` §3: any rig must serve 3+ episodes. The #11 and Rizal briefs
need no new rig and can start now. The Peguam rig waits for the Division 4 arc.

---

## 4. Scene and location briefs

| Brief | What it is | Replaces | Episode | Reuse / decision |
|---|---|---|---|---|
| **Tunnel mouth** | Narrow interior corridor in the existing stadium: single-sided inward panels, one fluorescent strip, a bright pitch opening, marks for owner/coach/Azam/queue. | The fake "MULUT TEROWONG" that uses Ep15's touchline cameras. | Ep22 | 3+ uses (Ep22, 23, 24) → approval required. Contract `group/mount/dispose` + `ambience` + `shots[]` + `marks[]`. |
| **Away dressing room** | Palette and prop variant of `dressing-room.js`: opponent colours on the pegs, no Buluh crest, narrower bench. | Not a new set. A variant on the existing one. | Ep16, Ep17 | 2 uses now, more in Division 4. Do it as a `palette` option, not a fork. |
| **Bench / dugout staging** | Named marks on the existing stadium: bench row, warm-up area, rail. | The generic touchline two-shot. | Ep16, Ep18 | Uses stadium shot 5 and marks. No new set. |
| **Gate and notice board** | Existing stadium exterior: chain, notice, date stamp. | Narration that says the freeze ended. | Ep20 | Prop on the existing stadium. No new set. |
| **League office** | Not needed. The club office covers it. | — | — | Rejected: would duplicate the office. |
| **Team bus interior** | Not needed yet. | — | — | Deferred: 2 uses only. |

New sets to approve: **tunnel mouth only**. Everything else is a prop, a palette or a mark
on an existing set.

---

## 5. Debt payoff schedule

| Debt | Setup | Payoff | Episode |
|---|---|---|---|
| D2 | Seizure freeze ends with the season (Ep6, Ep13) | Gate lock + expired notice | Ep20 |
| D3 | Sponsor naming rights, unsigned (Ep20) | First confirmed receipt, new debt row | Ep23 |
| D4 | "Promotion bonus" (Ep19, Ep20) | Rule: no bonus, nothing received | Ep20 |
| D5 | Rizal's thigh knock (Ep16) | He scores twice | Ep17 (already paid) |
| D6 | Vacant captaincy (Ep5) | Players name Azam; band shown on his arm | Ep21 |
| D7 | Karim's Division 1 wish (Ep5) | Acknowledged, carried to the Division 4 arc | Ep21, Ep23+ |
| D8 | #11 unnamed (Ep15, 16, 18) | Name + close-up | Ep15, Ep18 |
| D9 | Ep19 "speech since Episode 1" | Retarget to the Ep5 promise | Ep19 |
| D10 | Nexus Sports rejection (Ep2) | Sponsor named in the enquiry | Ep20 |
| D11 | Thin bench and wage cut (Ep4) | XI card, then priced in Ep20 | Ep16, Ep20 |
| D12 | Empty seat and Karim chant (Ep18) | Real empty-seat shot, chant sound only | Ep18 |
| D1 | RM326,500 (Ep1) | First confirmed receipt | Ep23+ |

---

## 6. Scores after the plan

| Ep | Story | Visual | Characters | Pacing | Polish | Target |
|---:|---:|---:|---:|---:|---:|---:|
| 15 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 16 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 17 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 18 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 19 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 20 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 21 | 9 | 9 | 9 | 9 | 9 | **9.0** |
| 22 | 9 | 9 | 9 | 9 | 9 | **9.0** |

These are targets, not results. Nothing has been re-rendered.

## 7. Gates for each reworked episode

1. `npm run episode -- check N` = 100%.
2. Stills at frame 0, opening cut, every net, the insert, the last line, the end card.
3. Kit check: scorer and opponent read as different teams.
4. Render, then **one** loudnorm pass. Measure ≈ −14 LUFS, true peak ≤ −1.5 dBTP.
5. `blackdetect`: only the end card.
6. Cross-episode check: this episode's closer and its opening subject differ from its
   neighbours. That check does not exist yet — add it to the plan's Phase A as a small
   script, or do it by eye at the stills gate.
