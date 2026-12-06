import audioScript from '../../../episodes/episode-12/audio-script.js';

export const FPS = audioScript.fps;
// Episode 12 uses ONE continuous timeline: frame 0 is the recap hook, frame 75
// is Act 1, frame 472 is the smash cut into Act 2. No sequence offset.
export const TOTAL_FRAMES = audioScript.totalFrames;
export const COLD_OPEN_FRAMES = audioScript.coldOpenFrames; // 0
export const EPISODE_FRAMES = TOTAL_FRAMES + COLD_OPEN_FRAMES;
export const DEFAULT_TAIL_BUFFER = audioScript.playback.tailBufferFrames; // 10f = 333ms
export const END_FADE_FRAMES = audioScript.playback.endFadeFrames; // 30f = 1.0s

export const COLD_OPEN = audioScript.coldOpen;
export const COLD_OPEN_SFX = COLD_OPEN.sfxCues;
export const HOOK = audioScript.overlays.hook;
export const BEATS = audioScript.beats;
export const END_CARD = { fromFrame: BEATS.endCard, toFrame: BEATS.end };
export const SFX_CUES = audioScript.sfxCues;
export const AUDIO_BEDS = audioScript.audioBeds;
export const HIGHLIGHT_WORDS = ['kapten', 'lilitan', 'padang', 'kanan'];

// Internal-pressure/flashback echoes — Episode 12 has none.
export const FLASHBACK_LINES = [];

// Lengths are measured from the real MP3s (generate_tts.py), never
// guessed. Every dialogue sequence = ceil(duration * fps) + 10 frames (333ms).
export const ALL_LINES = audioScript.lines.map((line) => ({
  ...line,
  audioFrames: Math.max(line.audioFrames ?? 0, Math.ceil((audioScript.measuredDurations?.[line.id] ?? 0) * FPS)),
  speakerLabel: audioScript.cast[line.speaker]?.label ?? line.speaker.toUpperCase(),
  isNarration: line.speaker === 'narrator' && !FLASHBACK_LINES.includes(line.id),
  tailBufferFrames: DEFAULT_TAIL_BUFFER,
}));

export const isTalking = (frame, speaker) =>
  ALL_LINES.some((line) => line.speaker === speaker && frame >= line.fromFrame && frame <= line.toFrame);

export const activeLineAt = (frame) =>
  ALL_LINES.find((line) => frame >= line.fromFrame && frame <= line.toFrame) ?? null;

// The cool flashback grade and its camera cut MUST start on the same frame as
// the IMBAS KEMBALI subtitle/audio. Ep 12 has no flashbacks.
export const FLASHBACK_WINDOWS = [];

/** Shared Episode5Subtitles line format (canonical dual-subtitle contract). */
export const SUBTITLE_LINES = ALL_LINES.map((line) => ({
  // Subtitle survives the audio tail so the last syllable never vanishes early.
  start: line.fromFrame,
  end: line.toFrame + line.tailBufferFrames,
  text: line.text,
  translation: line.en,
  speaker: line.isNarration ? null : line.speakerLabel,
  narration: line.isNarration,
}));
