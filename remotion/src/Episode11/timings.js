import audioScript from '../../../episodes/episode-11/audio-script.json';

export const FPS = audioScript.fps;
export const TOTAL_FRAMES = audioScript.totalFrames;
export const DEFAULT_TAIL_BUFFER = 8;

export const HOOK = audioScript.overlays.hook;
export const BEATS = audioScript.beats;
export const END_CARD = { fromFrame: BEATS.endCard, toFrame: BEATS.end };

export const ALL_LINES = audioScript.lines.map((line) => ({
  ...line,
  speakerLabel: audioScript.cast[line.speaker]?.label ?? line.speaker.toUpperCase(),
  isNarration: line.speaker === 'narrator',
  tailBufferFrames: DEFAULT_TAIL_BUFFER,
}));

export const isTalking = (frame, speaker) =>
  ALL_LINES.some((line) => line.speaker === speaker && frame >= line.fromFrame && frame <= line.toFrame);
