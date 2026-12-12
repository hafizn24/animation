# Buluh FC — Production Rules (ALL EPISODES)

These rules are mandatory for every episode. They exist so the series keeps the same storytelling structure, pacing, subtitle design and cinematic quality as Episode 1. `PRODUCTION_RULES.md` is the single source of truth; the agent runbook (`AGENTS.md`) and the story docs (`files/`) link back to it.

> **Format update (Episodes 13–22, Ep13 v4):** the series style is locked; the episode shape is not.
> **Locked:** owner-perspective Malay narration V.O. (third person about the young owner), ~80% narration / ~20% dialogue by runtime seconds (checker band 70–90%), Malay-only subtitles (narration gold-italic, dialogue white + speaker label), held tableaux with TV-style angle cuts at line boundaries (~5s), only goal beats animate (kick → ball → net → celebrate, second angle just after the net), opponents static idle/dejected in distinct club kits, 60–75s runtime, no CTA, clean `Buluh FC / EPISOD N` end card.
> **Per episode:** the scene order and set mix. Ep13 used office → dressing → match → dressing; Ep14 merged the intro into the conceded-goal scene; Ep15 opens in the tunnel, keeps the press off-screen and ends on the terrace. Do not copy the previous episode's scene list.
> **Voices:** narrator `voice_1`, owner `voice_4`, coach `voice_2`. Guest voices are capped by `format.maxGuestLines` (currently one line, Azam `voice_3`) so a new speaker stays a deliberate exception. §§0–1, 3 (casual Malay), 5 (no CTAs), 6–8 still apply in their updated form. Manuscript per episode lives at `episodes/episode-X/manuscript.md`; Remotion project at `remotion/`. Machine-readable format + canon live in `episodes/story-compliance.json`; `remotion/scripts/check-episode.mjs` is the gate. The new-episode runbook is in `AGENTS.md`.

---

## 0. 0–2s Pattern-Interrupt Hook Standard (MANDATORY)

Episode 2 held 42% completion but only 28.8% Stayed-to-Watch because it opened on slow exposition. Every episode from Episode 3 onward MUST interrupt the pattern in the first two seconds:

- **Frame 0 is already bright and moving.** Start at full brightness with an active camera push / subject in motion. Never fade in from black, never hold a static wide establishing shot.
- **No backstory, no numbers, no "Previously on…".** Open in media res on the clearest action or conflict beat. Context comes after the hook.
- **First cut or major angle shift by 1.5–2.0s (frames 45–60).** The opening shot must not sit unchanged past frame 60.
- **Frame-0 audio transient.** Trim leading silence from the first TTS clip (`_01`) so voice/action lands at exactly t = 0.0s, and fire a sharp SFX transient on frame 0.
- **Bold hook overlay for the first 1.5s (frames 0–45).** A 3–5 word `HookTitle` spring-pop message must appear inside `SafeArea`, clear of the YouTube Shorts dead zones (bottom 25% / right 15%) and clear of subtitles and the scoreboard HUD.
- Analytics guardrail: the hook must be visible and legible on a phone before the viewer can decide to scroll. Keep the runtime in the 40–45s sweet spot unless the episode's approved story plan justifies a different runtime.

---

## 1. Script-First Workflow (MANDATORY)

No scene may be built before its script exists.

For every episode, create both of these before touching any Three.js / Remotion code:

- `episodes/episode-X/manuscript.md` — human-readable scene breakdown, timings, visuals, SFX/BGM notes and subtitle text. (`script.md` is the pre-Ep13 name; the Ep13+ pipeline uses `manuscript.md`.)
- `episodes/episode-X/audio-script.json` — machine-readable source of truth for TTS generation and timed subtitles (lines, speakers, start/end frames).

The `audio-script.json` drives the generated `audio-script.js`, and the shared timing builder / legacy timings module reads it — never hand-copy frames into a composition. When in doubt, the JSON wins.

---

## 2. Multi-Voice Structure (SUPERSEDED FOR EP13+)

> The Ep13+ banner replaces this with ~80% narration / ~20% Owner+Coach dialogue. Keep the old rule only as a pre-Ep13 archive note.

Every episode MUST alternate between NARRATOR lines (scene-setting, internal monologue, emotional beats) and CHARACTER DIALOGUE from named characters. A narrator-only episode is rejected. Aim for at least 2 named characters per episode and at least one exchange between them.

---

## 3. Casual Malay Tone (CRITICAL)

All dialogue and narration MUST be natural, casual spoken Malaysian Malay (Bahasa Melayu santai).

- DO use: `tak berbaloi`, `boleh la`, `macam mana`, `ambik la`, `je`, `dah`, `kat`, `akak`, `bro`, `memang`, `sikit`, `tengok`.
- DO NOT use stiff/formal register: `ia`, `beliau`, `apakah`, `walaubagaimanapun`, `mengambil`, `menuju`, `sesungguhnya`, `tertanya-tanya`.
- Drop written connectors — `namun`, `oleh itu`, `manakala`, `seterusnya`, `justeru`. Say the next beat instead.
- Football code-switching is natural: `match`, `gol`, `skor`, `wisel`, `padang`, `skuad`. Keep it.
- Register follows the speaker: the owner is blunt, the coach answers in short proverbs, the narrator is warm, players are the plainest. A player does not talk like the narrator.
- Keep sentences short and punchy. One idea per line; if it needs a comma to breathe, it is probably two lines.

---

## 4. Dual-Style Malay Subtitles (EP13+; PRE-EP13 MALAY/ENGLISH PAIRING RETIRED)

Render subtitles with `remotion/src/shared/Subtitles.jsx`. Two distinct styles, never mixed:

| Type | Style |
|---|---|
| **Narration** | Italic, warm gold (`#d8b26a`), serif (Georgia), at the bottom of frame. No speaker label. |
| **Character dialogue** | Clean white sans-serif (Arial/Helvetica), with an uppercase gold speaker label above the text (e.g. `PEMILIK`, `JURULATIH`). |

Both sit inside a subtle dark rounded plate so they stay readable on phone screens. Narration is timed per line, not a permanent overlay. Ep13+ subtitles are Malay-only; speaker labels come from `audio-script.json` → `cast[].label`.

---

## 5. NO Engagement-Bait CTAs (STRICT)

Never include like / comment / subscribe / "komen episod seterusnya" prompts.

Every episode ends on a dramatic final line, then a hard cut to a clean black title card:

```
Buluh FC
────────────── (thin gold divider)
EPISOD X
```

No CTA. No credits crawl. Hold the card briefly, then end.

---

## 6. Audio-Driven Pacing (MANDATORY)

- Scene and shot durations are locked to the audio script timings. Frames = seconds x FPS (30).
- Maximum 0.5–0.8s buffer between audio lines.
- ZERO 5–9 second silent gaps. If a beat feels long, cut it or fill it with narration — never leave dead air.
- Generate TTS with `npm run episode -- tts N` (from the repo root). Voice mapping lives in `audio-script.json` → `cast`; each character gets its own voice.
- SFX and BGM are pre-generated WAVs under `remotion/public/audio/sfx/` and `remotion/public/audio/bgm/`; the shared timing builder schedules them.

---

## 7. Camera & Animation Standards

> **Ep13+ camera rule:** held tableaux, one TV angle per line (~5s) cycling the set's `shots[]`, same blocking; only goal beats animate. The "never repeat an angle" rule below is superseded for Ep13+.

- Never repeat the same static camera angle more than twice in a scene. Use smooth eased push-ins, pans, cutaways and over-the-shoulder shots.
- Characters are faceless: exaggerate body language — head shakes on Y axis, nods, shoulder slumps, hand gestures, subtle idle breathing.
- No stiff A-poses. No prop clipping. Give distinct characters distinct hair, outfit colours and proportions.
- Keep environments distinct. Never reuse the Buluh FC office as a bakery or sponsor office. No outdoor signposts indoors.
- Use `<SafeArea />` and `<CutFlash />` in every scene sequence.

---

## 8. Definition of Done

Before an episode is called finished:

- [ ] `episodes/episode-X/manuscript.md` and `audio-script.json` exist and match the composition.
- [ ] The episode checker passes: `npm run episode -- check N`.
- [ ] No narrator-only stretches beyond the approved 80/20 format; guest dialogue stays under `format.maxGuestLines`.
- [ ] All copy is casual Malay; no formal register, no CTA.
- [ ] Malay narration/dialogue subtitles render with distinct styles.
- [ ] Final line hard-cuts to the black `Buluh FC / EPISOD X` title card.
- [ ] No silent gap over 0.8s; no clipping; held tableaux hold blocking.
- [ ] `npm --prefix remotion run studio` opens the composition; stills and the render succeed.
- [ ] Story docs match the current canon and roadmap.

---

## 9. Series Canon (single source of truth)

Current state lives in `episodes/story-compliance.json`: `canon` holds global
constants, `episodes[]` holds each episode's matchday, result, table snapshot,
`debtRm`, story facts and `continuityOpen`. `data/fixtures.csv` is truth for results and
generated `remotion/src/data/standings.json` is truth for tables. This section
keeps only the rules that do not change per episode:

- **Debt:** RM326,500 at Episode 13. Three sponsors (Kek Maju, Apex Corp, Nexus Sports)
  clear it across Ep15–22: 310,000 / 290,000 / 250,000 / 190,000 / 120,000 / 40,000 /
  15,000 / 0. Each ledger record carries its own `debtRm`; that is the per-episode truth
  (the closing balance). Wins and verbal promises do not reduce it. Only a confirmed
  payment, prize or sponsorship receipt may change it — add a row to
  `data/debt-calculation.csv` with the exact amount and set the new `debtRm` from that
  episode onward. The debt ticker shows the closing balance, so it only appears in scenes
  at or after that episode's receipt.
- **Karim:** RM50,000 transfer already applied before the RM331,500 post-Episode-5 balance. He departed in Episode 5 (#8) and never appears again.
- **Wages:** reduced 35% after Karim's transfer.
- **Roster:** Azam #7, Rizal #10. Captaincy stays vacant until Episode 21, then Azam; no Buluh player wears the armband before then, and the coach holds it.
- **League:** 12 Division 5 clubs, single round-robin, 11 matchdays, 66 matches. Champion is promoted. Buluh's MD1–5 results are locked canon; MD6–11 follows the projection in `data/fixtures.csv`. Never hand-copy a table; use the generated standings.
- **Legal:** stadium seizure is frozen until the season ends under the Episode 13 written agreement; protection ends with the season.
- **No CTAs.**
- **Docs:** `files/SOURCE_OF_TRUTH.md` and the ledger are current; the pre-reset roadmap is
  archived in commit `c2dfc89` (`git show c2dfc89:remotion/story/episode-6-to-22-roadmap.md`).
