# PRODUCTION_RULES.md — Buluh FC (season-agnostic)

Craft rules that stay true across seasons. Numbers (runtime, speakers, sets, limits) live
in `season.config.json`; story canon lives in `files/SOURCE_OF_TRUTH.md`.

## Visual
- Faceless block characters; body language carries emotion. Hair = top cap + back piece;
  blank face front. Metre scale, never `group.scale`.
- Palette: gold `#d8b26a`, near-black, warm white. Keep one palette across a season.
- Cinematic relight: every set gets a warm key (front-left), cool rim (behind) and
  low bounce fill from `TableauDirector`; renderer uses ACES filmic tone mapping.
  Every camera is tightened for 9:16 (closer + narrower fov).
- Fast-cut vertical story format (reference style): a new camera angle every ~2–2.5 s,
  never longer than `format.cutCadenceSeconds` (2.5 s). Long lines split into equal beats
  that cycle the scene's `shotList`; give every scene at least `format.minShotList` (3)
  distinct angles. Cut on line and beat boundaries. In dialogue/story sets only
  goal/key-action beats animate; match/training sets animate continuously per
  `ANIMATION_RULES.md`.
- Add movement inside a beat: slow `push` (negative pulls back) and optional lateral
  `drift` in metres. In dialogue/story sets (`office`, `boardroom`, `dressing`,
  `bus`, `mamak`, `press_room`) cast marks never move between beats; in match/
  training sets (`stadium`, `away_stadium`, `training_ground`) cast moves
  continuously via `path`/`moveTo`/`matchSim` per `ANIMATION_RULES.md`.
- Reference rhythm: hook in the first 2 s, idea → reveal → reaction → consequence.
  Use close/reaction angles as cutaways, not only wides.
- Full-frame reveal cards: 2–3 per episode (offer, letter, statement, table, news), each
  ≤ `format.revealSeconds` (3 s), built with the shared `RevealCard`. Center the paper
  with the gold/crimson accent bar, keep it above the subtitle bar and below the status
  strip. Amounts come from the script/ledger, never typed in the component.
- Top status strip: compact, 2–4 cells (EPISOD | MATCHDAY | KEDUDUKAN | LIGA). Shown
  only on scenes flagged `hud.scorebug` or `hud.standings` (match/league beats), with a
  6-frame fade; story scenes stay clean. Driven by `timings.STATUS_CELLS`; override with
  `script.statusStrip.cells`. No money cell while `features.money` is off.
- Goal beats: two angles minimum (`goalShot` → net → `goalSecondCamera`); optional third
  short cut after the celebration. Never reuse the same goal angle in consecutive goals.
  A goal scene may begin with a 2–3 pass live build-up (`ball.keys` or `matchSim`)
  flowing directly into the finish, inside `format.cutCadenceSeconds` (2.5 s) /
  `goalMaxCutSeconds` (4.2 s) cut limits.
- Pace into the payoff: enter each match passage mid-action (never with a keeper
  distribution unless that is the story), tighten the cut cadence on the line that
  leads into a goal (`lineCadence`), then let the goal, celebration and reaction breathe.
- Keep one scene per goal, conceded included. Add a non-goal stadium scene only when it
  carries a beat.
- Shots are framed for landscape by default; fix vertical framing in episode camera
  specs or `shotPresets.js`, never in `scenes/`. Remember three.js `fov` is vertical:
  a 9:16 preset needs a closer or wider setup than the landscape one, and a close-up
  camera must sit on the side the subject faces (check `marks[].rotationY`).
- Cast may carry `lineClips: { lineId: clip }` to override a speaker/listener pose on
  one line (e.g. a `point` beat); otherwise speakers talk and listening kinds listen.
- New rig or set only at 3+ episodes of reuse. A guest voice is cheaper than a guest body.
- Other insert cards are 2D, fixed to the frame, top-right by convention. Keep them clear
  of the ticker area and the subtitle bar.

## Audio
- Malay V.O. narration + short dialogue. Narration/dialogue split and guest caps come
  from `season.config.json` format.
- Script register: casual spoken Malay for *every* line and the hook — contractions
  (`tak`, `dah`, `nak`, `macam`, `diorang`) and natural particles (`lah`, `kan`, `pun`),
  short sentences, but grammar still correct (clear affixes, natural particle placement).
  Formal baku is out: `tidak dapat` → `tak boleh`, `telah` → `dah`, `oleh itu` → `sebab tu`,
  `beliau` → `dia`, `adalah` dropped. Proper nouns, team names, and figures stay exact.
  Draft lines may be plain; `ilmu-mini-v3.3` rewrites them into this register
  (`npm run episode -- casual N`, stamps `casualizedWith` in the script; `--force` redoes).
  It is a chat model, not TTS — the speech endpoint rejects it.
- `text` is the line as heard and captioned, so author it in the casual register itself.
  `ttsText` is pronunciation-only (numbers, `RM600` → "enam ratus ringgit"), never a
  second formal version of the line.
- Beds: office, dressing (locker-room), stadium (match/night). A scene may set
  `bed: 'night'` when the same set changes mood.
- Cuts get a soft `whoosh` (every cut; scene cuts louder than angle cuts; set by
  `format.cutWhoosh: "all"`; angle cuts sit quieter at 0.18), beds and SFX sit
  hotter in the mix; derived in `episodeTimings.js`. Do not add per-episode
  cut SFX by hand.
- TTS per speaker voice from `season.config.json`, spoken by `ilmu-tts-v2.1`
  (`TTS_MODEL` env overrides). Re-run only the lines you changed.
- Loudness only after render (`normalize_audio.py`): target −14 LUFS, true peak ≤ −1.5
  dBTP, one pass only.

## Text and subtitles
- Malay-only chunk captions: 1–3 words at a time (`format.captions`), huge bold
  UPPERCASE white sans with a thick black outline, key word (last word and
  money/numbers) in bright yellow, no plate, centred low in the frame, pop-in per
  chunk, synced to the audio span. Dialogue adds an uppercase yellow speaker label
  above the caption (outlined, no chip). Subtitles match the spoken line, timed to
  the audio.
- No call-to-action language in any line.
- Hook: 3–5 words, frames 0–45, one line, readable on frame 0. Huge bold UPPERCASE
  white outlined text with the key word in yellow and a yellow underline bar, no plate.
  Scene location cards use the same big outlined title style.
- End card: clean black, club name + `EPISOD N`, no CTA.

## Continuity
- Each episode carries `story` (facts that happened) and `continuityOpen` (threads the
  next episode must answer) in `episodes/story-compliance.json`.
- Check the previous episode's `continuityOpen` before writing a new script.
- Never fork the shared engine per episode. Add a flag to `episodeTimings.js` instead.
