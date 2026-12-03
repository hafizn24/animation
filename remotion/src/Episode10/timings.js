import script from '../../../episodes/episode-10/audio-script.json';

export const FPS = script.fps;
/** Default spoken-tail headroom on a TTS Sequence; individual lines may
 *  override with `tailBufferFrames` in the audio script (e10_11 / e10_14). */
export const DEFAULT_TAIL_BUFFER = 12;
export const TOTAL_FRAMES = script.totalFrames;
export const SCENES = script.scenes;
export const ALL_LINES = SCENES.flatMap((scene) => (scene.lines || []).map((line) => ({
  ...line,
  speaker: line.label,
  start: line.fromFrame,
  end: line.toFrame,
  translation: line.en,
  narration: line.type === 'narration' || line.type === 'narrator',
})));
export const HOOK = script.overlays.hook;
export const BEATS = script.beats;
export const SCORES = [
  script.overlays.scoreFirst,
  script.overlays.scoreEqual,
  script.overlays.scorePadangLead,
  script.overlays.scoreFinal,
];
export const FULL_TIME = script.overlays.fullTime;
export const END_CARD = script.overlays.endCard;
export const CAST = script.cast;
export const isTalking = (frame) => ALL_LINES.some((line) => frame >= line.fromFrame && frame <= line.toFrame);
