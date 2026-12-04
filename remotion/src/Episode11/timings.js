import audioScript from '../../../episodes/episode-11/audio-script.json';

export const FPS = audioScript.fps;
// Line/beats/SFX frames stay episode-local. The composition prepends the
// cold open in one Sequence, so nothing inside the episode needs re-timing.
export const TOTAL_FRAMES = audioScript.totalFrames;
export const COLD_OPEN_FRAMES = audioScript.coldOpenFrames;
export const EPISODE_FRAMES = TOTAL_FRAMES + COLD_OPEN_FRAMES;
export const DEFAULT_TAIL_BUFFER = 6; // 0.2s tail on every measured clip

export const COLD_OPEN = audioScript.coldOpen;
export const COLD_OPEN_SFX = COLD_OPEN.sfxCues;
export const HOOK = audioScript.overlays.hook;
export const BEATS = audioScript.beats;
export const END_CARD = { fromFrame: BEATS.endCard, toFrame: BEATS.end };
export const SFX_CUES = audioScript.sfxCues;
export const AUDIO_BEDS = audioScript.audioBeds;
export const HIGHLIGHT_WORDS = ['lima ringgit', 'aim', 'kanan', 'stadium', 'nombor tujuh', 'bocor', 'hilang'];

// Internal-pressure/flashback echoes — labelled so viewers never mistake them
// for Azam speaking in a different voice.
export const FLASHBACK_LINES = ['e11_06', 'e11_10'];

// Lengths are measured from the real MP3s (scripts/check_episode11.py), never
// guessed. Every dialogue sequence = ceil(duration * fps) + 6 frames.
export const ALL_LINES = audioScript.lines.map((line) => ({
  ...line,
  audioFrames: Math.max(line.audioFrames ?? 0, Math.ceil((audioScript.measuredDurations?.[line.id] ?? 0) * FPS)),
  speakerLabel: audioScript.cast[line.speaker]?.label ?? line.speaker.toUpperCase(),
  isNarration: line.speaker === 'narrator' && !FLASHBACK_LINES.includes(line.id),
  tailBufferFrames: line.id === 'e11_08' ? 8 : DEFAULT_TAIL_BUFFER,
}));

export const isTalking = (frame, speaker) =>
  ALL_LINES.some((line) => line.speaker === speaker && frame >= line.fromFrame && frame <= line.toFrame);

export const activeLineAt = (frame) =>
  ALL_LINES.find((line) => frame >= line.fromFrame && frame <= line.toFrame) ?? null;

// The cool flashback grade and its camera cut MUST start on the same frame as
// the IMBAS KEMBALI subtitle/audio. `toFrame` is the following line's start so
// the grade also covers the silent reaction beat (as in the original edit).
export const FLASHBACK_WINDOWS = ALL_LINES
  .map((line, index) => ({
    id: line.id,
    fromFrame: line.fromFrame,
    toFrame: ALL_LINES[index + 1]?.fromFrame ?? line.toFrame,
  }))
  .filter((entry) => FLASHBACK_LINES.includes(entry.id));

/** Shared Episode5Subtitles line format (canonical dual-subtitle contract). */
export const SUBTITLE_LINES = ALL_LINES.map((line) => ({
  // No J-cut on flashbacks: an early IMBAS KEMBALI tag over the bright Coach
  // shot was the sync bug. Subtitle, audio, camera cut and grade now agree.
  start: line.fromFrame,
  end: line.toFrame,
  text: line.text,
  translation: line.en,
  speaker: FLASHBACK_LINES.includes(line.id) ? 'IMBAS KEMBALI' : (line.isNarration ? null : line.speakerLabel),
  narration: line.isNarration,
}));
