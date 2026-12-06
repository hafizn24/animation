# Buluh FC — Series Storyline

> **All episodes follow [`PRODUCTION_RULES.md`](../../PRODUCTION_RULES.md):** script-first, multi-voice casual Malay, dual subtitles, no CTAs, audio-driven pacing.
>
> **Season roadmap:** [Episode 6–22 Roadmap](./episode-6-to-22-roadmap.md) is the planning source for the next season arc. Per-episode scripts and audio JSON remain the production source of truth.

## Logline

A struggling Malaysian Divisyen 5 football club is fighting to stay alive under a crushing debt. After selling its captain to survive, Buluh FC enters a new 12-team league season with a conditional reprieve from stadium seizure. Promotion is the sporting dream; keeping the club alive is the real battle.

---

## Core Stakes & Rules

- **The Debt:** The historical post-Episode-5 balance was RM331,500 after Karim's RM50,000 transfer. The user-confirmed **RM5,000 Kek Maju contribution** is deducted once from that balance. **Current debt entering Episode 6: RM326,500.**
- **The Division:** Buluh FC competes in **Divisyen 5**. The new season uses a **12-club single round-robin**: 11 matchdays per club, 66 league matches total. The champion (1st place) earns promotion to Divisyen 4.
- **The Legal Extension:** The lawyer grants a conditional extension. Stadium seizure is frozen until the end of the Division 5 season under a written agreement. This replaces the old immediate 30-day countdown as the active season pressure. The exact written conditions must be established in Episode 6 and remain consistent.
- **Sporting Goal:** Win Division 5 and earn promotion to Division 4. Karim's longer-term wish remains to take Buluh FC to Division 1.
- **Financial Rule:** Promotion or a match win does not automatically reduce debt. Only confirmed payments, prize money, sponsorship receipts or expenses change the ledger.

### Canon Snapshot — entering Episode 6

| Item | Status |
|---|---|
| **Club debt** | **RM326,500** |
| **Kek Maju contribution** | **RM5,000**, deducted once from the RM331,500 post-Episode-5 balance |
| **Karim transfer** | RM50,000 from a Kelab Divisyen 4 club; fully applied to debt before the RM331,500 post-Episode-5 balance |
| **Wage costs** | Reduced by 35% after Karim's departure |
| **Karim (#8)** | Departed after Episode 5; former captain / centre midfielder; armband left on Boss's desk |
| **Azam (#7)** | Defender; fan character @akudingin-d1f; salary RM5; joined in Episode 5 |
| **Captaincy** | Vacant; no successor named on screen |
| **League** | 12 clubs, single round-robin, 11 matchdays per club, 66 matches total |
| **Promotion** | Division 5 champion (1st place) promoted to Division 4 |
| **Stadium** | Seizure frozen until the end of the season under a conditional written extension |

---

## Main Characters

| Character | Role | Goal / Motivation | Key Trait |
|---|---|---|---|
| **Owner** | Club Owner | Save Buluh FC without losing his dignity | Optimistic, desperate, talks big |
| **Coach** | Head Coach | Protect the players & get paid | Pragmatic, blunt (*"kata-kata tak bayar bil elektrik"*) |
| **Chairman** | Club / League Authority | Enforce the rules & protect finances | Cold, by-the-book |
| **Peguam** | Lawyer / Debt Collector | Collect the outstanding debt or enforce the written agreement | Sharp, intimidating, clock-watching |
| **Penaaja** | Sponsor Executive (Nexus Sports) | Buy naming rights only on a winning, high-draw club | Slick, impatient, check-watching |
| **Karim** (`characters/character-karim.js`) | **Former** captain, Center Midfielder (#8) — departed in Ep. 5 | Keep Buluh FC's attacking engine — and the squad — intact | Loyal, quiet, carries the team; friendly-match MVP and the squad's highest earner |
| **Azam** (`characters/character-azam.js`) | Defender (#7) — signed in Ep. 5 | Prove the new #7 belongs | Fan-inspired (@akudingin-d1f), beaming, confident, works for **RM5** |

### Karim — Canonical Profile (Episodes 4–5; departed after Ep. 5)

- **Age:** 28. **Position:** Center Midfielder. **Shirt number:** #8. **Role:** Club Captain until the end of Episode 4.
- **Status:** Friendly-match MVP (vs Hulubalang United, Ep. 3) and Buluh FC's primary attacking orchestrator.
- **Contract:** Highest earner in the squad. Sold for RM50,000 to a Kelab Divisyen 4 club in Ep. 5; the fee went entirely to debt. His departure takes the captain's armband with it.
- **Look:** Buluh FC Match Jersey with `KARIM` and `8` printed on the back and front, captain's armband on the left sleeve, boots in hand at the doorway reveal. Faceless like the rest of the cast; body language carries the emotion.
- **Voice:** grounded, lower-pitched male (`karim` → `voice_4`, pitch 0.90, speed 0.95).

### Azam — Canonical Profile (from Episode 5)

- **Position:** Defender. **Shirt number:** #7. **Salary:** **RM5**.
- **Origin:** Fan-inspired character based on viewer **@akudingin-d1f**; the number 7 is his own idea (*"Baru lawan gerun"*).
- **Entrance:** *"Assalamualaikum. Saya Azam. Defender baru."* The in-world fan card is an easter egg, never a CTA.
- **Look:** Faceless, swept quiff silhouette, chest-out stance; `AZAM` and `7` printed on the Match Jersey. Rig: `characters/character-azam.js`.
- **Voice:** bright, energetic young male (`azam` → `voice_5`, speed 1.06, pitch 1.06).

---

## Episode Tracker

Episodes 1–5 are the established backstory and remain described in their original episode entries. Episodes 6–22 are planned in [`episode-6-to-22-roadmap.md`](./episode-6-to-22-roadmap.md).

### Episode 1 — *Hari 30: RM450,000 Tertunggak* (Published)
- **Status:** Released
- **Countdown:** 30 days left at the start of the original crisis.
- **Key Events:** Owner receives the RM450,000 notice; Coach confronts Owner after a 0–3 loss; Peguam delivers the original 30-day ultimatum.
- **Cliffhanger:** How will Buluh FC survive with zero budget?

### Episode 2 — *Hari 27: Divisyen 5* (In production)
- **Status:** Scripted for Remotion (`remotion/src/Episode2/`); 1,260 frames / 42s @ 30fps.
- **Key Events:** Sponsors reject Buluh FC; Kek Maju bakery owner hands over an envelope; Coach proposes a charity match.
- **Continuity:** The user's confirmed Kek Maju contribution is RM5,000 in total and is reflected in the Episode 6 opening debt. Do not deduct it a second time.

### Episode 3 — *Perlawanan Persahabatan: Buluh FC vs Hulubalang United (3–0)* (In production)
- **Status:** Scripted for Remotion (`remotion/src/Episode3/`); 1,260 frames / 42s @ 30fps.
- **Key Events:** Buluh FC defeat Hulubalang United 3–0 in a friendly. Kek Maju appears on the sideline ad-board and the bakery owner supports the team.

### Episode 4 — *RM50,000 Untuk Karim* (In production)
- **Status:** Scripted for Remotion (`remotion/src/Episode4/`); 1,530 frames / 51s @ 30fps.
- **Key Events:** A Division 4 club offers RM50,000 for Karim. Boss and Coach debate survival versus loyalty. Wage costs are reduced by 35%.

### Episode 5 — *Pengorbanan & Nombor 7 Baru* (In production)
- **Status:** Scripted for Remotion (`remotion/src/Episode5/`); 1,359 frames / 45.3s @ 30fps.
- **Key Events:** Karim accepts the transfer; RM50,000 is applied to debt, reducing it from RM381,500 to RM331,500. Karim leaves his armband behind and asks Boss to take Buluh FC to Division 1. Azam (#7), a defender, joins on RM5 salary.
- **Roster after Episode 5:** Karim departed; Azam joined; captaincy vacant.

### Episode 6 — *Peluang Terakhir* (Published)
- **Status:** Released — `remotion/src/Episode6/`; 982 frames / 32.7s @ 30fps, 1080x1920.
- **Key Events:** The lawyer delivers a conditional written agreement: stadium seizure is frozen until the end of the Division 5 season. Debt confirmed at **RM326,500** (Kek Maju's RM5,000 already deducted). Wage costs stay -35%.
- **League reveal:** Division 5 format established on screen — 12 clubs, 11 matches each, champion promoted to Division 4. Matchday 1 fixture revealed: **Buluh FC vs Harimau Lembah FC**.
- **Cliffhanger:** Their first opponent is no pushover.

### Episode 7 — *12 Pasukan, Satu Impian* (Published)
- **Status:** Released — `remotion/src/Episode7/`; 1,257 frames / 41.9s @ 30fps, 1080x1920.
- **Context:** Final pre-season training and pre-Matchday preparation (Matchday 1 kicks off in Episode 8).
- **Key Events:** Jurulatih drills the squad with the 12-club stakes; the conditional agreement keeps the stadium frozen until the season ends. Rizal (#10) spreads the Metro Selatan foreign-striker rumour; Azam (#7) answers — the league will be decided on the pitch. Boss confirms tickets are sold and demands the squad prove it.
- **Continuity:** Debt unchanged at **RM326,500**; stadium seizure still frozen; captaincy still vacant (unworn armband shown on Boss's desk and the locker bench); Karim never appears; no Buluh FC player wears an armband.
- **Cliffhanger:** The full 12-club Division 5 board — *"Siapa jatuh dulu?"*

### Episode 8 — *Perlawanan Pertama* (Published)
- **Status:** Released — `remotion/src/Episode8/`; 1,317 frames / 43.9s @ 30fps, 1080x1920.
- **Key Events:** Matchday 1 of 11. Harimau Lembah score first; Rizal equalises from Azam's pass. **Buluh FC 1–1 Harimau Lembah FC.**
- **Cliffhanger:** Their first league point, and ten matches still to play — the Azam→Rizal pass is about to be read.

### Episode 9 — *Taktik Kena Baca!* (Produced)
- **Status:** Scripted and produced — `remotion/src/Episode9/`; 1,245 frames / 41.5s @ 30fps, 1080x1920. Halftime debrief and post-match accountability staged inside the Buluh dressing room (`LockerRoomApp`); match montage stays on the pitch. No end card — the final dressing-room frame hard-cuts to end for seamless Shorts looping.
- **Context:** Matchday 2 of 11. Pays off Ep 8 immediately: the Azam→Rizal pass that earned the equaliser has been studied by Menara Gading FC and is intercepted live at frame 0. Frame 0 is Azam (#7) striking the pass in 3/4 view, with Gading #4 darting into the lane by frame 12 — no static back-of-head opening.
- **Key Events:** The coach warns *"Jangan hantar tengah!"* before Gading's #4 smugly claims he has locked down the number seven all game. At halftime the coach orders a tactical switch; Rizal complains every lane is covered and Azam wants to hoof it long, but the coach snaps that hesitation gets eaten. Gading score from a corner, Rizal equalises from a quick free-kick move, then Gading win it late from a second corner. Azam takes the blame; the coach reveals Padang Lalang as next week's opponent.
- **Result / table:** **Buluh FC 1–2 Menara Gading FC.** Buluh: P2, W0, D1, L1, GF2, GA3, GD−1, Pts1. Menara Gading: P1, W1, D0, L0, GF2, GA1, GD+1, Pts3.
- **Continuity:** Debt unchanged at **RM326,500**; wage costs stay −35%; stadium seizure still frozen until season end; captaincy still vacant; no Buluh player wears an armband; Karim never appears; Azam #7 and Rizal #10 unchanged. The `PADANG LALANG FC` board card appears only in Beat 11 — during halftime the whiteboard shows just the tactical diagram for the current opponent. Strict **no CTAs** — the closing line is an in-story stake, not an engagement prompt.
- **Cliffhanger (exact — Ep 10 must pay this off immediately):** Jurulatih — *"Minggu depan lawan Padang Lalang. Budak-budak tu jenis hati kering."* Narrator — *"Taktik dah bocor, moral tengah koyak. Macam mana nak hidup minggu depan?"* Tactics exposed and morale shaken heading into fearless, reckless Padang Lalang FC in Matchday 3.

#### Episode 9 — Metrics tracking (placeholder)
| Track 6h / 7d | Stayed-to-watch % (vs Ep 3: **51.4%**) | Views | Shares | Net Subscribers |
|---|---|---|---|---|
| 6 hours | — | — | — | — |
| 7 days | — | — | — | — |

### Episode 10 — *Musuh Mula Kenal* (Published)
- **Status:** Produced — `remotion/src/Episode10/`; 1,250 frames / 41.67s @ 30fps, 1080×1920. `episodes/episode-10/audio-script.json` locked; final MP4 verified.
- **Context:** Matchday 3 of 11. Pays off Episode 9's cliffhanger immediately: the opening frame is a red/green Padang Lalang player sliding in ahead of Azam (#7), with the `DIORANG TAK GENTAR` hook. They are a promoted Divisyen 6 grassroots side — fearless and sincere, not arrogant villains. The speaking opponent is credited only as **PEMAIN PADANG** (no invented name, no captain armband).
- **Key Events:** Padang's relentless press forces rushed Buluh touches and a keeper under pressure; Coach tells the side not to copy their frantic tempo. Padang score first, Buluh equalise (`0–1`, `1–1`), Padang go ahead again (`1–2`), then Azam makes a grounded defensive block and starts the counter. Rizal (#10) finishes for `2–2`. The whistle goes, both sides accept a hard-earned point, and Coach acknowledges they are no ordinary opponents.
- **Result / table:** **Buluh FC 2–2 Padang Lalang FC.** Buluh: P3, W0, D2, L1, GF4, GA5, GD−1, Pts2. Padang Lalang: P1, W0, D1, L0, GF2, GA2, GD0, Pts1.
- **Azam's step-up:** His first genuinely defensive contribution — a believable block plus the first pass of the equaliser, not an instant transformation into a star. Payoff for Episode 11 (*Nombor Tujuh*), where his role and the defensive chemistry are tested further.
- **Continuity:** Debt unchanged at **RM326,500**; no sponsor, prize or payment income; wage costs still −35%; stadium seizure still frozen until season end; captaincy still vacant; no Buluh player wears an armband; Karim never appears; Azam #7 and Rizal #10 unchanged. Dual Malay + English subtitles throughout, distinct narrator/Azam voices, strict **no CTAs**, and a clean black `Buluh FC / EPISOD 10` end card.
- **Cliffhanger / handoff to Episode 11 (Matchday 4):** The 2–2 feels like a lesson rather than a win — *"Diorang bukan lawan biasa. Lepas ni, kita kena bersedia."* Next up: the pressure falls squarely on the number seven, Azam, to turn that defensive contribution into trust.

### Episode 11 — *Nombor Tujuh* (Produced)
- **Status:** Produced — `remotion/src/Episode11/`; 1,240 frames / 41.33s @ 30fps, 1080×1920.
- **Context:** Matchday 4 of 11 vs Sungai Bunyi FC. Pre-match dressing-room pressure test for Azam (#7).
- **Result / table:** **Buluh FC 1–0 Sungai Bunyi FC.** Buluh: P4, W1, D2, L1, GF5, GA5, GD0, Pts5. The result was locked into the ledger by Episode 12's Matchday 5 build.
- **Continuity:** Debt **RM326,500**; captaincy vacant; no armband; Azam #7, Rizal #10 unchanged.
- **Cliffhanger:** Azam's defensive trust is tested for real on Matchday 5.

### Episode 12 — *Siapa Ketua?* (Produced — extended full match)
- **Status:** Produced — `remotion/src/Episode12/`; 15 lines, 5 parts, ~135s @ 30fps, 1080×1920. Rendered to `remotion/out/episode-12.mp4`.
- **Context:** Matchday 5 of 11 vs **Rimba Raya FC**. Divisyen 5, next Matchday 6 vs **Bintang Timur FC**. The opening HUD shows the complete Matchday 1–4 ledger and a mathematically consistent `P: 4` table for all 12 clubs.
- **Key Events (five parts):** Coach holds up the vacant yellow band; Rizal nominates Azam; Azam waves it off saying he is not the vocal-leader type; Coach keeps the band and orders them to show it on the pitch. The full match is then played: Rimba Raya lead 1–0 at 18', Azam barks orders, blocks cleanly and starts the 39' Rizal equaliser, then commands the high line and delivers the low cutback for the 78' winner. Referee whistles full time at **Buluh FC 2–1 Rimba Raya FC**; the updated card shows Buluh climbing from 5 to **8 points (P5)**. Coach looks at the band and keeps it — *"ketua sebenar hidup atas padang"* — while the closing narrator reminds the audience the debt never sleeps.
- **Canon:** Debt unchanged at **RM326,500** — the win does not reduce it; captaincy **still vacant** — no Buluh player wears the band at any point; Karim never appears; no CTA; clean `Buluh FC / EPISOD 12` end card.
- **Cliffhanger / handoff to Episode 13:** Three points and a louder No. 7, but the RM326,500 bill is still waiting (*Duit Tak Tunggu*).

### Episodes 10–22 — The Division 5 Season
See the [Episode 6–22 Season Roadmap](./episode-6-to-22-roadmap.md) and the locked [Division 5 fixtures](./division-5-fixtures.md) for the episode-by-episode plan, league format, financial continuity rules and development order.
