# PRODUCTION_RULES.md — Buluh FC (season-agnostic)

Craft rules that stay true across seasons. Numbers (runtime, speakers, sets, limits) live
in `season.config.json`; story canon lives in `files/SOURCE_OF_TRUTH.md`.

## Visual
- Faceless block characters; body language carries emotion. Hair = top cap + back piece;
  blank face front. Metre scale, never `group.scale`.
- Palette: gold `#d8b26a`, near-black, warm white. Keep one palette across a season.
- Held tableaux, one camera angle per line (~5 s) cycling the scene's `shotList`. Cut on
  line boundaries. Only goal/key-action beats animate.
- Goal beats: two angles minimum (`goalShot` → net → `goalSecondCamera`); optional third
  short cut after the celebration. Never reuse the same goal angle in consecutive goals.
- Keep one scene per goal, conceded included. Add a non-goal stadium scene only when it
  carries a beat.
- Shots are framed for landscape by default; fix vertical framing in episode camera
  specs or `shotPresets.js`, never in `scenes/`.
- New rig or set only at 3+ episodes of reuse. A guest voice is cheaper than a guest body.
- Insert cards are 2D, fixed to the frame, top-right by convention. Keep them clear of
  the ticker area and the subtitle bar.

## Audio
- Malay V.O. narration + short dialogue. Narration/dialogue split and guest caps come
  from `season.config.json` format.
- Beds: office, dressing (locker-room), stadium (match/night). A scene may set
  `bed: 'night'` when the same set changes mood.
- TTS per speaker voice from `season.config.json`. Re-run only the lines you changed.
- Loudness only after render (`normalize_audio.py`): target −14 LUFS, true peak ≤ −1.5
  dBTP, one pass only.

## Text and subtitles
- Malay-only subtitles: narration gold-italic, dialogue white + speaker label.
- Subtitles match the spoken line, timed to the audio.
- No call-to-action language in any line.
- Hook: 3–5 words, frames 0–45, one line.
- End card: clean black, club name + `EPISOD N`, no CTA.

## Continuity
- Each episode carries `story` (facts that happened) and `continuityOpen` (threads the
  next episode must answer) in `episodes/story-compliance.json`.
- Check the previous episode's `continuityOpen` before writing a new script.
- Never fork the shared engine per episode. Add a flag to `episodeTimings.js` instead.
