import audioScript from '../../../episodes/episode-12/audio-script.js';

export const FPS = audioScript.fps;
// Episode 12 uses ONE continuous timeline. All frames are global.
export const TOTAL_FRAMES = audioScript.totalFrames;
export const COLD_OPEN_FRAMES = audioScript.coldOpenFrames; // 0
export const HOOK_FRAMES = audioScript.hookFrames; // 72
export const EPISODE_FRAMES = TOTAL_FRAMES + COLD_OPEN_FRAMES;
export const DEFAULT_TAIL_BUFFER = audioScript.playback.tailBufferFrames; // 10f
export const END_FADE_FRAMES = audioScript.playback.endFadeFrames; // 30f

export const BEATS = audioScript.beats;
/** Full-time standings card: 5.5s in, 0.4s exit, unmounted before e12_14. */
export const FULL_TIME_HUD_FRAMES = 165;
export const SEASON_RECAP = audioScript.seasonRecap;
export const SCOREBUG = audioScript.scorebug;
export const FULL_TIME = audioScript.fullTime;
export const AUDIO_BEDS = audioScript.audioBeds;
export const SFX_CUES = audioScript.sfxCues;
export const ACTION_WINDOWS = audioScript.actionWindows;
export const HIGHLIGHT_WORDS = ['kapten', 'lilitan', 'padang', 'kanan', 'kaptensi'];

// Lengths are measured from the real MP3s (generate_tts.py), never guessed.
// Every dialogue sequence = ceil(duration * fps) + 10 frames (333ms).
export const ALL_LINES = audioScript.lines.map((line) => ({
  ...line,
  audioFrames: Math.max(
    line.audioFrames ?? 0,
    Math.ceil((audioScript.measuredDurations?.[line.id] ?? 0) * FPS),
  ),
  speakerLabel: audioScript.cast[line.speaker]?.label ?? line.speaker.toUpperCase(),
  isNarration: audioScript.cast[line.speaker]?.narration === true,
  tailBufferFrames: DEFAULT_TAIL_BUFFER,
}));

export const isTalking = (frame, speaker) =>
  ALL_LINES.some((line) => line.speaker === speaker && frame >= line.fromFrame && frame <= line.toFrame);

export const activeLineAt = (frame) =>
  ALL_LINES.find((line) => frame >= line.fromFrame && frame <= line.toFrame) ?? null;

export const lineWindow = (id) => {
  const line = ALL_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Episode 12: unknown line ${id}`);
  return line;
};

/** Shared Episode5Subtitles line format (canonical dual-subtitle contract). */
export const SUBTITLE_LINES = ALL_LINES.map((line) => ({
  start: line.fromFrame,
  end: line.toFrame + line.tailBufferFrames,
  text: line.text,
  translation: line.en,
  speaker: line.isNarration ? null : line.speakerLabel,
  narration: line.isNarration,
}));

/** Active scorebug state at a frame (null during the half-time whip). */
export const scorebugAt = (frame) =>
  SCOREBUG.events.find((event) => frame >= event.fromFrame && frame < event.toFrame) ?? null;
