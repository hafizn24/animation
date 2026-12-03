import audioScript from '../../../episodes/episode-11/audio-script.json';

export const FPS = audioScript.fps;
export const TOTAL_FRAMES = audioScript.totalFrames;
export const DEFAULT_TAIL_BUFFER = 6; // 0.2s — mandatory 4-8 frame tail on every dialogue clip

export const HOOK = audioScript.overlays.hook;
export const BEATS = audioScript.beats;
export const END_CARD = { fromFrame: BEATS.endCard, toFrame: BEATS.end };
export const SFX_CUES = audioScript.sfxCues;
export const AUDIO_BEDS = audioScript.audioBeds;

// `audioFrames` comes from measured MP3 lengths (see scripts/check_episode11.py),
// never from a hand-guessed budget. The +6f tail keeps final consonants alive.
export const ALL_LINES = audioScript.lines.map((line) => ({
  ...line,
  audioFrames: Math.max(line.audioFrames ?? 0, Math.ceil((audioScript.measuredDurations?.[line.id] ?? 0) * FPS)),
  speakerLabel: audioScript.cast[line.speaker]?.label ?? line.speaker.toUpperCase(),
  isNarration: line.speaker === 'narrator',
  tailBufferFrames: DEFAULT_TAIL_BUFFER,
}));

export const isTalking = (frame, speaker) =>
  ALL_LINES.some((line) => line.speaker === speaker && frame >= line.fromFrame && frame <= line.toFrame);

export const activeLineAt = (frame) =>
  ALL_LINES.find((line) => frame >= line.fromFrame && frame <= line.toFrame) ?? null;

/**
 * Mouth opening driven by the real syllable amplitude of the active clip, not
 * by a synthetic blink pattern. Returns 0 outside dialogue (reaction beats,
 * end card) so every face closes cleanly between lines.
 */
export const mouthOpenAt = (frame) => {
  const line = activeLineAt(frame);
  if (!line) return 0;
  const envelope = audioScript.mouthEnvelopes?.[line.id];
  if (!envelope) return 0;
  return envelope[Math.max(0, Math.min(envelope.length - 1, frame - line.fromFrame))] ?? 0;
};
