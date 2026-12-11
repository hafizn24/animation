// Episode 14 — scaffolded from Episode 13 v4. Generic defaults; tune SFX/BEDS after authoring.
import script from '../../../episodes/episode-14/audio-script.js';
import standingsData from '../data/standings.json';
import { GOAL_NET_FRAMES } from '../shared/TableauDirector.js';

export const FPS = script.fps;
export const EPISODE_FRAMES = script.totalFrames;
export const ENDCARD_FROM = script.endCardFrame;
export const ENDCARD_FRAMES = EPISODE_FRAMES - ENDCARD_FROM;
export const HOOK_FRAMES = script.hook.frames;
export const HOOK_TEXT = script.hook.text;
export const SCENES = script.scenes;
export const DEBT_RM = script.canon.debtRm;
export const OPPONENT = script.opponent ?? 'PENENTANG';
export const MATCHDAY = script.matchday ?? null;

export const TAIL = 10;
export const ALL_LINES = script.lines.map((line) => ({
  ...line,
  audioFrames: Math.max(line.audioFrames, Math.ceil(line.measuredDuration * FPS)),
}));

export const SUBTITLE_LINES = ALL_LINES.map((line) => ({
  start: line.fromFrame,
  end: line.toFrame + TAIL,
  text: line.text,
  narration: !line.speaker || line.speaker === 'narrator',
  speakerLabel: script.cast?.[line.speaker]?.label ?? null,
}));

/** TV-style segments: one angle per line (≈5s), cut on line boundaries.
 *  Shots cycle the scene's curated shotList; cast world positions never move.
 *  Goal lines cut just after the net into a celebration angle. `timeOffset`
 *  keeps looped clips phase-continuous across cuts. */
const cameraFor = (scene, line) => scene.lineCameras?.[line.id] ?? scene.camera ?? null;

export const SEGMENTS = [];
for (const scene of SCENES) {
  const lines = ALL_LINES.filter((l) => l.scene === scene.n);
  lines.forEach((line, idx) => {
    const cast = scene.cast.map((a) => {
      let clip = a.clip;
      if (line.speaker && line.speaker !== 'narrator') {
        if (a.kind === line.speaker) clip = 'talk';
        else if (a.kind === 'owner' || a.kind === 'coach') clip = 'listen';
      }
      return { ...a, clip, ...(a.club ? { kit: script.clubKits?.[a.club] ?? null } : {}) };
    });
    const common = { sceneN: scene.n, set: scene.set, push: scene.push, cast };
    const endFrame = idx === lines.length - 1 ? scene.toFrame : lines[idx + 1].fromFrame;

    if (scene.goal) {
      const netFrame = scene.fromFrame + scene.goal.atLocalFrame + GOAL_NET_FRAMES;
      const split = Math.min(netFrame + 2, endFrame - 1);
      SEGMENTS.push({ ...common, key: `${line.id}a`, fromFrame: line.fromFrame,
        toFrame: split, shot: scene.shotList?.[0] ?? scene.shot, camera: cameraFor(scene, line),
        goal: scene.goal, timeOffset: line.fromFrame });
      SEGMENTS.push({ ...common, key: `${line.id}b`, fromFrame: split,
        toFrame: endFrame, shot: scene.shot, camera: scene.goalSecondCamera || cameraFor(scene, line),
        goal: { ...scene.goal, frameOffset: split - scene.fromFrame }, timeOffset: split });
      return;
    }

    // Pattern interrupt: tight opening angle, then cut to the wide before 2s.
    if (scene.openingShot !== undefined && idx === 0) {
      const cut = Math.min(line.fromFrame + (scene.openingFrames ?? 45), endFrame - 1);
      SEGMENTS.push({ ...common, key: `${line.id}a`, fromFrame: line.fromFrame,
        toFrame: cut, shot: scene.openingShot, camera: scene.openingCamera || null, timeOffset: line.fromFrame });
      SEGMENTS.push({ ...common, key: `${line.id}b`, fromFrame: cut, toFrame: endFrame,
        shot: scene.shotList?.[idx] ?? scene.shot, camera: cameraFor(scene, line), timeOffset: cut });
      return;
    }

    SEGMENTS.push({ ...common, key: line.id, fromFrame: line.fromFrame,
      toFrame: endFrame,
      shot: scene.shotList?.[idx % scene.shotList.length] ?? scene.shot,
      camera: cameraFor(scene, line), timeOffset: line.fromFrame });
  });
}

export const activeLineAt = (frame) =>
  ALL_LINES.find((line) => frame >= line.fromFrame && frame < line.toFrame + TAIL) ?? null;

const lineById = (id) => ALL_LINES.find((l) => l.id === id);
const sceneByN = (n) => SCENES.find((s) => s.n === n);

/** Score becomes official when the ball hits the net in a goal scene. */
export const SCORE_EVENTS = (script.scoreEvents ?? []).map((ev) => {
  const line = lineById(ev.afterLine);
  const scene = line ? sceneByN(line.scene) : null;
  const frame = scene?.goal ? scene.fromFrame + scene.goal.atLocalFrame + GOAL_NET_FRAMES : line?.fromFrame ?? 0;
  return { ...ev, frame };
});
export const scorebugAt = (frame) =>
  [...SCORE_EVENTS].reverse().find((e) => frame >= e.frame) ?? null;

/** Show the scorebug only across the flagged match scenes. */
export const SCOREBUG_SCENES = SCENES.filter((s) => s.hud?.scorebug);
const scorebugWindow = SCOREBUG_SCENES.length ? SCOREBUG_SCENES : SCENES.filter((s) => s.set === 'stadium');
export const SCOREBUG_FROM = scorebugWindow[0]?.fromFrame ?? -1;
export const SCOREBUG_TO = scorebugWindow.at(-1)?.toFrame ?? -1;
export const showScorebugAt = (frame) =>
  SCOREBUG_FROM >= 0 && frame >= SCOREBUG_FROM && frame < SCOREBUG_TO;

export const STANDINGS_MD = MATCHDAY == null ? [] : (standingsData[String(MATCHDAY)] ?? []);
/** Halfway table (after MD6) for the opening office paper insert: top 3. */
export const HALFWAY_MD6 = (standingsData['6'] ?? []).slice(0, 3);
const standingsScene = SCENES.find((s) => s.hud?.standings);
export const STANDINGS_FROM = standingsScene ? Math.max(standingsScene.fromFrame + 30, 60) : -1;
export const STANDINGS_DUR = standingsScene ? Math.min(165, standingsScene.toFrame - STANDINGS_FROM) : 0;

export const DEBT_WINDOWS = SCENES.filter((s) => s.hud?.debt)
  .map((s) => ({ from: s.fromFrame, to: s.toFrame }));
export const debtVisibleAt = (frame) => DEBT_WINDOWS.some((w) => frame >= w.from && frame < w.to);

const goalScenes = SCENES.filter((s) => s.goal);
const lastGoal = goalScenes.at(-1);
const stadiumScenes = SCENES.filter((s) => s.set === 'stadium');
const lastStadium = stadiumScenes.at(-1);

export const SFX_CUES = [
  { frame: 0, file: 'paper', volume: 0.6 },
  ...goalScenes.flatMap((s) => [
    { frame: s.fromFrame + s.goal.atLocalFrame, file: 'kick', volume: 0.6 },
    { frame: s.fromFrame + s.goal.atLocalFrame + GOAL_NET_FRAMES, file: 'net', volume: 0.5 },
  ]),
  ...(lastGoal ? [{ frame: lastGoal.fromFrame + lastGoal.goal.atLocalFrame + GOAL_NET_FRAMES, file: 'crowd-big', volume: 0.7 }] : []),
  ...(lastStadium ? [{ frame: lastStadium.toFrame - 15, file: 'whistle', volume: 0.6 }] : []),
];

export const CUT_FLASHES = [
  ...SCENES.slice(1).map((s) => ({ at: s.fromFrame, peak: 0.08 })),
  ...SCENES.filter((s) => s.goal).map((s) => ({ at: s.fromFrame + s.goal.atLocalFrame + GOAL_NET_FRAMES, peak: 0.14 })),
];

const runs = SCENES.reduce((acc, scene) => {
  const last = acc.at(-1);
  if (last && last.set === scene.set && last.to === scene.fromFrame) last.to = scene.toFrame;
  else acc.push({ set: scene.set, from: scene.fromFrame, to: scene.toFrame });
  return acc;
}, []);
const BED_FILE = { office: 'office', dressing: 'locker-room', stadium: 'match' };
export const BEDS = Object.fromEntries(runs.map((run, i) => [
  `${run.set}${i}`,
  // Let the final scene's bed run under the end card so the outro isn't dead air.
  { from: run.from, to: i === runs.length - 1 ? EPISODE_FRAMES : run.to,
    file: BED_FILE[run.set], volume: run.set === 'stadium' ? 0.42 : 0.3 },
]));
const lastStadiumRun = [...runs].reverse().find((run) => run.set === 'stadium');
if (lastGoal && lastStadiumRun) {
  BEDS.triumph = { from: lastGoal.fromFrame, to: lastStadiumRun.to, file: 'triumph', volume: 0.4 };
}
// Swell under the last beat and the end card — the dressing-room bed alone reads as silence.
BEDS.outro = { from: ALL_LINES.at(-1).toFrame, to: EPISODE_FRAMES, file: 'triumph', volume: 0.3 };
