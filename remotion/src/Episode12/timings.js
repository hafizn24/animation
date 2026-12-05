import audioScript from '../../../episodes/episode-12/audio-script.js';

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
export const HIGHLIGHT_WORDS = ['nano kapten', 'defender', 'kanan', 'arbana'];

// Internal-pressure/flashback echoes — currently none for Ep 12, but kept for consistency
export const FLASHBACK_LINES = [];

// Lengths are measured from the real MP3s (scripts/check_episode12.py), never
// guessed. Every dialogue sequence = ceil(duration * fps) + 6 frames.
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
  // No J-cut on flashbacks: the subtitle, audio, camera cut and grade now agree.
  start: line.fromFrame,
  end: line.toFrame,
  text: line.text,
  translation: line.en,
  speaker: line.isNarration ? null : line.speakerLabel,
  narration: line.isNarration,
}));
