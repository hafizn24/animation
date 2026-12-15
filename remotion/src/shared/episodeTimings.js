// Shared timing builder for every episode (derives all timings from the locked script).
//
// Everything here is derived from the locked audio-script.js: segments, score
// events, scorebug/standings/debt windows, SFX cues and BGM beds. Keep this
// module the single place where those rules live so a scaffold cannot drift.
import standingsData from '../data/standings.json' with { type: 'json' };
import seasonConfig from '../../../season.config.json' with { type: 'json' };
import { GOAL_NET_FRAMES } from './TableauDirector.js';
import { resolveCamera, resolveShot } from './shotPresets.js';

export const TAIL = 10;
const LISTENING_KINDS = seasonConfig.format.listeningKinds ?? ['owner', 'coach'];

/** TV-style segments: one angle per line (~5s), cut on line boundaries.
 *  Shots cycle the scene's curated shotList; cast world positions never move.
 *  Goal lines cut just after the net into a celebration angle. `timeOffset`
 *  keeps looped clips phase-continuous across cuts. */
const buildSegments = (script, ALL_LINES) => {
  const cameraFor = (scene, line) => resolveCamera(scene.set, scene.lineCameras?.[line.id])
    ?? resolveCamera(scene.set, scene.camera)
    ?? null;
  // A cast entry can carry a voice id (`azam`) distinct from its rig kind (`player`).
  const actorId = (a) => a.id ?? a.kind;
  const segments = [];

  for (const scene of script.scenes ?? []) {
    const lines = ALL_LINES.filter((l) => l.scene === scene.n);
    lines.forEach((line, idx) => {
      const cast = (scene.cast ?? []).map((a) => {
        let clip = a.clip;
        if (line.speaker && line.speaker !== 'narrator') {
          if (actorId(a) === line.speaker) clip = 'talk';
          else if (LISTENING_KINDS.includes(a.kind)) clip = 'listen';
        }
        return { ...a, clip, ...(a.club ? { kit: script.clubKits?.[a.club] ?? null } : {}) };
      });
      const common = { sceneN: scene.n, set: scene.set, setOptions: scene.setOptions,
        push: scene.push, cast };
      const endFrame = idx === lines.length - 1 ? scene.toFrame : lines[idx + 1].fromFrame;

      if (scene.goal) {
        const netFrame = scene.fromFrame + scene.goal.atLocalFrame + GOAL_NET_FRAMES;
        const split = Math.min(netFrame + 2, endFrame - 1);
        // Goal beats always run two angles: `goalShot` (first look) then
        // `goalSecondCamera` after the net. An optional short third cut
        // (`goalCloseCamera`) trims the celebration for a close-up.
        const angle = resolveShot(scene.set, scene.goalShot, scene.shotList?.[0] ?? scene.shot);
        segments.push({ ...common, key: `${line.id}a`, fromFrame: line.fromFrame,
          toFrame: split, shot: angle.shot, camera: angle.camera ?? cameraFor(scene, line),
          goal: scene.goal, timeOffset: line.fromFrame });
        const closeCamera = resolveCamera(scene.set, scene.goalCloseCamera);
        const closeFrames = closeCamera
          ? Math.min(scene.goalCloseFrames ?? 30, Math.max(0, endFrame - split - 20)) : 0;
        const celebrationTo = endFrame - closeFrames;
        segments.push({ ...common, key: `${line.id}b`, fromFrame: split,
          toFrame: celebrationTo, shot: scene.shot,
          camera: resolveCamera(scene.set, scene.goalSecondCamera) || cameraFor(scene, line),
          goal: { ...scene.goal, frameOffset: split - scene.fromFrame }, timeOffset: split });
        if (closeFrames > 0) {
          segments.push({ ...common, key: `${line.id}c`, fromFrame: celebrationTo,
            toFrame: endFrame, shot: scene.shot, camera: closeCamera, timeOffset: celebrationTo });
        }
        return;
      }

      // Pattern interrupt: tight opening angle, then cut to the wide before 2s.
      if (scene.openingShot !== undefined && idx === 0) {
        const cut = Math.min(line.fromFrame + (scene.openingFrames ?? 45), endFrame - 1);
        segments.push({ ...common, key: `${line.id}a`, fromFrame: line.fromFrame,
          toFrame: cut, shot: scene.openingShot,
          camera: resolveCamera(scene.set, scene.openingCamera), timeOffset: line.fromFrame });
        segments.push({ ...common, key: `${line.id}b`, fromFrame: cut, toFrame: endFrame,
          shot: scene.shotList?.[idx] ?? scene.shot, camera: cameraFor(scene, line), timeOffset: cut });
        return;
      }

      segments.push({ ...common, key: line.id, fromFrame: line.fromFrame,
        toFrame: endFrame,
        shot: scene.shotList?.[idx % scene.shotList.length] ?? scene.shot,
        camera: cameraFor(scene, line), timeOffset: line.fromFrame });
    });
  }
  return segments;
};

export const buildEpisodeTimings = (script) => {
  const FPS = script.fps ?? 30;
  const EPISODE_FRAMES = script.totalFrames ?? 72;
  const ENDCARD_FRAMES = 72;
  const ENDCARD_FROM = script.endCardFrame ?? Math.max(0, EPISODE_FRAMES - ENDCARD_FRAMES);
  const SCENES = script.scenes ?? [];
  const OPPONENT = script.opponent ?? 'PENENTANG';
  const MATCHDAY = script.matchday ?? null;
  // Venue is in the story bible, not the fixture CSV: an away script flips
  // the scorebug to home-first (the score events stay Buluh-perspective).
  const AWAY = script.venue === 'away';
  const CLUB = seasonConfig.club.toUpperCase();
  const SCOREBUG_HOME = AWAY ? OPPONENT.toUpperCase() : CLUB;
  const SCOREBUG_AWAY = AWAY ? CLUB : OPPONENT.toUpperCase();

  const ALL_LINES = (script.lines ?? []).map((line) => ({
    ...line,
    audioFrames: Math.max(line.audioFrames ?? 0, Math.ceil((line.measuredDuration ?? 0) * FPS)),
  }));
  const lineById = (id) => ALL_LINES.find((l) => l.id === id);
  const sceneByN = (n) => SCENES.find((s) => s.n === n);

  const SUBTITLE_LINES = ALL_LINES.map((line) => ({
    start: line.fromFrame,
    end: line.toFrame + TAIL,
    text: line.text,
    narration: !line.speaker || line.speaker === 'narrator',
    speakerLabel: script.cast?.[line.speaker]?.label ?? null,
  }));

  const SEGMENTS = buildSegments(script, ALL_LINES);

  /** Score becomes official when the ball hits the net in a goal scene.
   *  Narration usually names the goal as the ball leaves the boot, so a script
   *  can opt into `scoreAt: 'kick'` to change the bug on the kick instead. */
  const SCORE_AT = script.scoreAt === 'kick' ? 'kick' : 'net';
  const SCORE_EVENTS = (script.scoreEvents ?? []).map((ev) => {
    const line = lineById(ev.afterLine);
    const scene = line ? sceneByN(line.scene) : null;
    const frame = scene?.goal
      ? scene.fromFrame + scene.goal.atLocalFrame
        + (SCORE_AT === 'kick' ? 0 : GOAL_NET_FRAMES)
      : line?.fromFrame ?? 0;
    return { ...ev, frame };
  });
  const scorebugAt = (frame) => {
    const ev = [...SCORE_EVENTS].reverse().find((e) => frame >= e.frame) ?? null;
    return ev && AWAY ? { ...ev, home: ev.away, away: ev.home } : ev;
  };

  /** Show the scorebug only across the flagged match scenes. */
  const scorebugFlagged = SCENES.filter((s) => s.hud?.scorebug);
  const scorebugWindow = scorebugFlagged.length
    ? scorebugFlagged : SCENES.filter((s) => s.set === 'stadium');
  const SCOREBUG_FROM = scorebugWindow[0]?.fromFrame ?? -1;
  const SCOREBUG_TO = scorebugWindow.at(-1)?.toFrame ?? -1;
  const showScorebugAt = (frame) =>
    SCOREBUG_FROM >= 0 && frame >= SCOREBUG_FROM && frame < SCOREBUG_TO;

  const STANDINGS_MD = MATCHDAY == null ? [] : (standingsData[String(MATCHDAY)] ?? []);
  const standingsScene = SCENES.find((s) => s.hud?.standings);
  const STANDINGS_FROM = standingsScene ? Math.max(standingsScene.fromFrame + 30, 60) : -1;
  const STANDINGS_DUR = standingsScene ? Math.min(165, standingsScene.toFrame - STANDINGS_FROM) : 0;

  // A script can end the ticker early (`hud.debtUntilLine`) so a closing
  // reflective beat does not carry the number to the end card.
  // `debt: 0` is a real window (the finale counts down to zero) — truthiness
  // would silently drop it. `false` still means "no ticker in this scene".
  // `hud.debtAfter: [{ line, rm }]` splits one scene into countdown steps so
  // the ticker moves on the line that reports the money, not at the cut.
  const DEBT_WINDOWS = SCENES
    .filter((s) => s.hud?.debt !== false && s.hud?.debt != null)
    .flatMap((s) => {
      const end = s.hud.debtUntilLine ? (lineById(s.hud.debtUntilLine)?.toFrame ?? s.toFrame) : s.toFrame;
      const start = typeof s.hud.debt === 'number' ? s.hud.debt : null;
      const steps = (s.hud.debtAfter ?? [])
        .map((step) => ({ from: lineById(step.line)?.toFrame ?? end, rm: step.rm }))
        .filter((step) => step.from > s.fromFrame && step.from < end)
        .sort((a, b) => a.from - b.from);
      const windows = [];
      let from = s.fromFrame;
      let rm = start;
      for (const step of steps) {
        windows.push({ from, to: step.from, rm });
        from = step.from;
        rm = step.rm;
      }
      windows.push({ from, to: end, rm });
      return windows;
    });
  const debtVisibleAt = (frame) => DEBT_WINDOWS.some((w) => frame >= w.from && frame < w.to);
  const debtValueAt = (frame) => {
    const win = DEBT_WINDOWS.find((w) => frame >= w.from && frame < w.to);
    return win?.rm ?? script.canon?.debtRm ?? null;
  };

  const goalScenes = SCENES.filter((s) => s.goal);
  const lastGoal = goalScenes.at(-1);
  const lastGoalNet = lastGoal
    ? lastGoal.fromFrame + lastGoal.goal.atLocalFrame + GOAL_NET_FRAMES : null;
  // The big crowd swell belongs to a winning goal only. A last-minute equaliser
  // or a last goal that is merely a consolation must not sound like a win.
  const finalScore = (script.scoreEvents ?? []).at(-1);
  const lastGoalIsBuluhs = lastGoal && !lastGoal.cast?.[lastGoal.goal.scorer]?.club;
  const winningGoal = Boolean(lastGoalIsBuluhs) && Boolean(finalScore)
    && finalScore.home > finalScore.away;
  const lastStadium = SCENES.filter((s) => s.set === 'stadium').at(-1);
  // The whistle belongs to the full-time scene, not the last stadium scene: an
  // episode can keep playing post-match beats on the same set.
  const whistleScene = SCENES.find((s) => s.whistle) ?? lastStadium;

  const SFX_CUES = [
    { frame: 0, file: 'paper', volume: 0.6 },
    ...goalScenes.flatMap((s) => [
      { frame: s.fromFrame + s.goal.atLocalFrame, file: 'kick', volume: 0.9 },
      { frame: s.fromFrame + s.goal.atLocalFrame + GOAL_NET_FRAMES, file: 'net', volume: 0.5 },
    ]),
    ...(winningGoal ? [{ frame: lastGoalNet, file: 'crowd-big', volume: 0.7 }] : []),
    ...(whistleScene ? [{ frame: whistleScene.toFrame - 15, file: 'whistle', volume: 0.7 }] : []),
  ];

  const CUT_FLASHES = [
    ...SCENES.slice(1).map((s) => ({ at: s.fromFrame, peak: 0.08 })),
    ...goalScenes.map((s) => ({
      at: s.fromFrame + s.goal.atLocalFrame + GOAL_NET_FRAMES, peak: 0.14,
    })),
  ];

  // A scene can override its bed (`bed: 'night'`) when it stays on the same set
  // but changes mood — the terrace debt coda must not ride the match crowd.
  const runs = SCENES.reduce((acc, scene) => {
    const bed = scene.bed ?? scene.set;
    const last = acc.at(-1);
    if (last && last.bed === bed && last.to === scene.fromFrame) last.to = scene.toFrame;
    else acc.push({ bed, from: scene.fromFrame, to: scene.toFrame });
    return acc;
  }, []);
  const BED_FILE = { office: 'office', dressing: 'locker-room', stadium: 'match', night: 'tense' };
  const BEDS = Object.fromEntries(runs.map((run, i) => [
    `${run.bed}${i}`,
    { from: run.from, to: i === runs.length - 1 ? EPISODE_FRAMES : run.to,
      file: BED_FILE[run.bed] ?? 'office',
      volume: run.bed === 'stadium' ? 0.42 : run.bed === 'night' ? 0.26 : 0.3 },
  ]));
  const lastStadiumRun = [...runs].reverse().find((run) => run.bed === 'stadium');
  if (lastGoal && lastStadiumRun) {
    BEDS.triumph = { from: lastGoal.fromFrame, to: lastStadiumRun.to, file: 'triumph', volume: 0.4 };
  }
  // Swell under the last beat and the end card — the dressing-room bed alone reads as silence.
  // An explicit closing bed (`bed: 'night'`) already carries the ending: do not
  // lay the triumph swell over a quiet debt/hand-off beat.
  const lastLine = ALL_LINES.at(-1);
  if (lastLine && !SCENES.at(-1)?.bed) {
    BEDS.outro = { from: lastLine.toFrame, to: EPISODE_FRAMES, file: 'triumph', volume: 0.3 };
  }

  return {
    ALL_LINES, BEDS, CUT_FLASHES, DEBT_RM: script.canon?.debtRm ?? null,
    DEBT_WINDOWS, ENDCARD_FRAMES, ENDCARD_FROM, EPISODE_FRAMES, FPS, HOOK_FRAMES: script.hook?.frames ?? 45,
    debtValueAt,
    HOOK_TEXT: script.hook?.text ?? '', MATCHDAY, OPPONENT, SCENES, SCORE_EVENTS, SEGMENTS,
    SCOREBUG_HOME, SCOREBUG_AWAY,
    SFX_CUES, STANDINGS_DUR, STANDINGS_FROM, STANDINGS_MD, SUBTITLE_LINES, TAIL,
    debtVisibleAt, scorebugAt, showScorebugAt,
  };
};
