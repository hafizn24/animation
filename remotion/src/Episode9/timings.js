import script from '../../../episodes/episode-9/audio-script.json';

export const FPS = script.fps;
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
  script.overlays.scoreFinal,
];
export const OUTRO = script.overlays.outroCard;
export const isTalking = (frame) => ALL_LINES.some((line) => frame >= line.fromFrame && frame <= line.toFrame);
