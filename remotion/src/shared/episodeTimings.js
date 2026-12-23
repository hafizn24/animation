// Shared timing builder for every episode (derives all timings from the locked script).
//
// Everything here is derived from the locked audio-script.js: beat-cut segments,
// caption chunks, status strip cells, score events, scorebug/standings/debt
// windows, SFX cues and BGM beds. Keep this module the single place where those
// rules live so a scaffold cannot drift.
import standingsData from '../data/standings.json' with { type: 'json' };
import seasonConfig from '../../../season.config.json' with { type: 'json' };
import { KICK_CONTACT, goalNetFrames } from './TableauDirector.js';
import { resolveCamera, resolveShot } from './shotPresets.js';

export const TAIL = 6;
const FMT = seasonConfig.format ?? {};
const LISTENING_KINDS = FMT.listeningKinds ?? ['owner', 'coach'];

/** Fast-cut pacing: every camera angle holds for at most `cutCadenceSeconds`
 *  (2.5 s by default, matching the reference vertical stories where the
 *  average shot is ~2.1 s). Long lines are split into equal beats that cycle
 *  the scene's shotList, so a 5 s line shows two or three angles. */
const cutCadenceFrames = (fps) => Math.max(15, Math.round((FMT.cutCadenceSeconds ?? 2.5) * fps));

/** TV-style segments: one angle per beat, cut every <= cutCadenceSeconds.
 *  Shots cycle the scene's curated shotList; cast world positions never move.
 *  Goal lines cut just after the net into a celebration angle. `timeOffset`
 *  keeps looped clips phase-continuous across cuts (Sequence-local frames). */
const buildSegments = (script, ALL_LINES) => {
  const FPS = script.fps ?? 30;
  const CADENCE = cutCadenceFrames(FPS);
  // `lineCameras[lineId]` is a preset name or an array with one camera per
  // beat, so a multi-beat line can stay on its speaker while still cutting
  // angles on cadence.
  const lineCameraRefs = (scene, line) => {
    const raw = scene.lineCameras?.[line.id];
    if (raw == null) return null;
    return Array.isArray(raw) ? raw : [raw];
  };
  const cameraFor = (scene, line) => resolveCamera(scene.set, lineCameraRefs(scene, line)?.[0])
    ?? resolveCamera(scene.set, scene.camera)
    ?? null;
  // A shotList entry can be a set shot name or a camera preset name (`set.name`).
  const shotRef = (scene, ref) => (typeof ref === 'string' && ref.includes('.')
    ? { shot: scene.shot ?? 0, camera: resolveCamera(scene.set, ref) }
    : { shot: ref, camera: null });
  // A cast entry can carry a voice id (`azam`) distinct from its rig kind (`player`).
  const actorId = (a) => a.id ?? a.kind;
  const segments = [];
  // Adjacent segments must never reuse the same angle: a lineCamera that
  // repeats the previous beat, or a shotList[0] equal to the opening shot,
  // advances to the next distinct shotList entry instead.
  const cameraKey = (camera) => (camera
    ? `cam:${(camera.position ?? []).join(',')}|${(camera.target ?? []).join(',')}|${camera.fov ?? ''}`
    : null);
  const angleKey = (camera, shot) => cameraKey(camera) ?? `shot:${shot}`;
  let lastAngle = null;
  const emit = (seg) => {
    segments.push(seg);
    lastAngle = angleKey(seg.camera, seg.shot);
  };
  const repeatsLast = (camera, shot) => angleKey(camera, shot) === lastAngle;

  for (const scene of script.scenes ?? []) {
    const lines = ALL_LINES.filter((l) => l.scene === scene.n);
    const shotList = scene.shotList?.length ? scene.shotList : [scene.shot ?? 0];
    lines.forEach((line, idx) => {
      const cast = (scene.cast ?? []).map((a) => {
        // `lineClips: { lineId: clip }` gives an actor a per-line pose override
        // (e.g. a point or think beat); otherwise the speaker talks and
        // listening kinds clasp their hands.
        let clip = a.clip;
        if (a.lineClips?.[line.id]) clip = a.lineClips[line.id];
        else if (line.speaker && line.speaker !== 'narrator') {
          // Seated actors keep seated legs: speaker/listener poses map to
          // their sit variants instead of standing the actor up mid-scene.
          if (a.clip === 'sit') {
            if (actorId(a) === line.speaker) clip = 'sitTalk';
            else if (LISTENING_KINDS.includes(a.kind)) clip = 'sitListen';
          } else if (actorId(a) === line.speaker) clip = 'talk';
          else if (LISTENING_KINDS.includes(a.kind)) clip = 'listen';
        }
        return { ...a, clip, ...(a.club ? { kit: script.clubKits?.[a.club] ?? null } : {}) };
      });
      const common = { sceneN: scene.n, set: scene.set, setOptions: scene.setOptions,
        push: scene.push, drift: scene.drift, cast,
        matchSim: scene.matchSim ?? null, trackBall: scene.trackBall, shake: scene.shake,
        crowdPulse: scene.crowdPulse ?? null,
        // Scene-local clock for live match play: actors can run between marks
        // and a match ball can follow a keyed path, identical from every angle.
        sceneFromFrame: scene.fromFrame, sceneFrames: scene.toFrame - scene.fromFrame,
        ball: scene.ball ?? null };
      const endFrame = idx === lines.length - 1 ? scene.toFrame : lines[idx + 1].fromFrame;
      const lineCamera = cameraFor(scene, line);

      if (scene.goal) {
        const netFrame = scene.fromFrame + scene.goal.atLocalFrame + goalNetFrames(scene.goal);
        const split = Math.min(netFrame + 2, endFrame - 1);
        // Goal beats always run two angles: `goalShot` (first look) then
        // `goalSecondCamera` after the net. An optional short third cut
        // (`goalCloseCamera`) trims the celebration for a close-up.
        // Pick the first candidate that differs from the previous segment;
        // candidates are the authored angle then the scene's shotList.
        const pick = (primary, entries) => {
          let firstChoice = null;
          for (const entry of entries) {
            if (!entry) continue;
            if (!firstChoice) firstChoice = entry;
            if (!repeatsLast(entry.camera, entry.shot)) return entry;
          }
          return firstChoice ?? { shot: scene.shot ?? 0, camera: lineCamera };
        };
        const asEntry = (ref, shotFallback) => {
          if (typeof ref === 'number') return { shot: ref, camera: null };
          if (typeof ref !== 'string') return null;
          if (ref.includes('.')) {
            return { shot: shotFallback, camera: resolveCamera(scene.set, ref) };
          }
          return { shot: ref, camera: null };
        };
        const goalFallback = scene.shotList?.[0] ?? scene.shot;
        const angle = pick(scene.goalShot, [
          asEntry(scene.goalShot, goalFallback) && {
            ...asEntry(scene.goalShot, goalFallback),
            camera: asEntry(scene.goalShot, goalFallback).camera ?? lineCamera,
          },
          ...(scene.shotList ?? []).map((ref) => asEntry(ref, goalFallback)),
        ]);
        emit({ ...common, key: `${line.id}a`, fromFrame: line.fromFrame,
          toFrame: split, shot: angle.shot, camera: angle.camera,
          goal: scene.goal, timeOffset: line.fromFrame });
        const closeCamera = resolveCamera(scene.set, scene.goalCloseCamera);
        const closeFrames = closeCamera
          ? Math.min(scene.goalCloseFrames ?? 30, Math.max(0, endFrame - split - 20)) : 0;
        // Optional slow-motion replay between the celebration angle and the
        // close reaction: remaps a window of the goal back over itself.
        const replaySpec = scene.goalReplay ? {
          camera: resolveCamera(scene.set, scene.goalReplay.camera),
          from: scene.goalReplay.fromLocal ?? scene.goal.atLocalFrame,
          to: scene.goalReplay.toLocal ?? netFrame - scene.fromFrame,
          speed: scene.goalReplay.speed ?? 0.6,
          frames: scene.goalReplay.frames ?? 45,
        } : null;
        const replayFrames = replaySpec?.camera
          ? Math.min(replaySpec.frames, Math.max(0, endFrame - split - 20 - closeFrames)) : 0;
        const celebrationTo = endFrame - closeFrames - replayFrames;
        const secondPrimary = asEntry(scene.goalSecondCamera, scene.shot);
        const second = pick(scene.goalSecondCamera, [
          secondPrimary && { ...secondPrimary, camera: secondPrimary.camera ?? lineCamera },
          ...(scene.shotList ?? []).map((ref) => {
            const entry = asEntry(ref, scene.shot);
            return entry && { ...entry, camera: entry.camera ?? lineCamera };
          }),
        ]);
        emit({ ...common, key: `${line.id}b`, fromFrame: split,
          toFrame: celebrationTo, shot: second.shot,
          camera: second.camera,
          goal: { ...scene.goal, frameOffset: split - scene.fromFrame }, timeOffset: split });
        if (replayFrames > 0) {
          emit({ ...common, key: `${line.id}r`, fromFrame: celebrationTo,
            toFrame: celebrationTo + replayFrames, shot: scene.shot ?? 0,
            camera: replaySpec.camera, trackBall: 0,
            replay: { from: replaySpec.from, to: replaySpec.to, speed: replaySpec.speed },
            goal: scene.goal, timeOffset: celebrationTo });
        }
        if (closeFrames > 0) {
          const closeFrom = celebrationTo + replayFrames;
          emit({ ...common, key: `${line.id}c`, fromFrame: closeFrom,
            // Close reaction cut stays locked on the scorer: tracking the
            // settled ball would aim the tight preset at empty grass.
            trackBall: 0,
            toFrame: endFrame, shot: scene.shot, camera: closeCamera,
            goal: { ...scene.goal, frameOffset: closeFrom - scene.fromFrame },
            timeOffset: closeFrom });
        }
        return;
      }

      /** Split [fromFrame, toFrame) into equal beats <= CADENCE, cycling shots.
       *  An array `lineCameras[lineId]` provides one camera per beat (each beat
       *  falls back to the shotList if its camera repeats the previous angle);
       *  a single camera only overrides the line's first beat so a static
       *  `camera` never freezes a long line. */
      const pushBeats = (fromFrame, toFrame, keyPrefix) => {
        const span = toFrame - fromFrame;
        if (span <= 0) return;
        // A line may opt into a tighter cadence (e.g. the build-up right before
        // a goal) so the edit accelerates into the finish.
        const lineCadence = scene.lineCadence?.[line.id]
          ? Math.max(15, Math.round(scene.lineCadence[line.id] * FPS)) : CADENCE;
        const beats = Math.max(1, Math.ceil(span / lineCadence));
        const rawCamera = scene.lineCameras?.[line.id];
        const refs = lineCameraRefs(scene, line);
        for (let b = 0; b < beats; b++) {
          const bFrom = fromFrame + Math.round((span * b) / beats);
          const bTo = fromFrame + Math.round((span * (b + 1)) / beats);
          if (bTo <= bFrom) continue;
          const len = shotList.length;
          const ref = Array.isArray(rawCamera) ? refs[b] : b === 0 ? refs?.[0] : null;
          const beatCam = ref != null ? resolveCamera(scene.set, ref) : null;
          let chosen = null;
          const consider = (entry) => {
            if (!chosen) chosen = entry;
            if (!repeatsLast(entry.camera, entry.shot)) { chosen = entry; return true; }
            return false;
          };
          let found = false;
          for (let off = 0; off <= len && !found; off++) {
            const beat = shotRef(scene, shotList[(idx + b + off) % len]);
            // Try the authored beat camera first; if it repeats the previous
            // angle, fall back to the beat's own shotList shot before
            // advancing to the next shotList entry.
            if (beatCam && off === 0) {
              found = consider({ shot: beat.shot, camera: beatCam });
              if (found) break;
            }
            found = consider({ shot: beat.shot, camera: beat.camera });
          }
          emit({
            ...common,
            key: beats === 1 ? keyPrefix : `${keyPrefix}_${b + 1}`,
            fromFrame: bFrom, toFrame: bTo,
            shot: chosen.shot,
            camera: chosen.camera,
            timeOffset: bFrom,
          });
        }
      };

      // Pattern interrupt: tight opening angle, then cut to the wide before 2s.
      if (scene.openingShot !== undefined && idx === 0) {
        const cut = Math.min(line.fromFrame + (scene.openingFrames ?? 45), endFrame - 1);
        const open = shotRef(scene, scene.openingShot);
        emit({ ...common, key: `${line.id}_open`, fromFrame: line.fromFrame,
          toFrame: cut, shot: open.shot,
          camera: resolveCamera(scene.set, scene.openingCamera) ?? open.camera,
          timeOffset: line.fromFrame });
        pushBeats(cut, endFrame, `${line.id}_rest`, true);
        return;
      }

      pushBeats(line.fromFrame, endFrame, line.id, true);
    });
  }
  return [...segments].sort((a, b) => a.fromFrame - b.fromFrame);
};

/** Split each line into short caption chunks (<= format.captions.maxWords)
 *  whose durations follow the chunk's character weight across the audio span. */
const buildCaptionChunks = (ALL_LINES, script, maxWords) => ALL_LINES.flatMap((line) => {
  const text = (line.text ?? '').trim();
  if (!text) return [];
  const words = text.split(/\s+/);
  const groups = [];
  for (let i = 0; i < words.length; i += maxWords) groups.push(words.slice(i, i + maxWords));
  const weights = groups.map((g) => g.join(' ').length + 2);
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const span = Math.max(1, line.audioFrames || (line.toFrame - line.fromFrame) || 1);
  let cursor = line.fromFrame;
  return groups.map((group, i) => {
    const dur = i === groups.length - 1
      ? line.fromFrame + span - cursor
      : Math.max(1, Math.round((span * weights[i]) / totalWeight));
    const start = cursor;
    const end = Math.max(start + 1, start + dur);
    cursor = end;
    return {
      id: `${line.id}_c${i + 1}`,
      lineId: line.id,
      start, end,
      text: group.join(' '),
      chunkIndex: i,
      chunkCount: groups.length,
      narration: !line.speaker || line.speaker === 'narrator',
      speakerLabel: script.cast?.[line.speaker]?.label ?? null,
    };
  });
});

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

  const CAPTIONS_MODE = FMT.captions?.mode ?? 'chunk';
  const CAPTION_MAX_WORDS = Math.max(1, FMT.captions?.maxWords ?? 3);
  const CAPTION_CHUNKS = buildCaptionChunks(ALL_LINES, script, CAPTION_MAX_WORDS);

  const SEGMENTS = buildSegments(script, ALL_LINES);
  const CUTS = SEGMENTS.slice(1).map((seg, i) => ({
    at: seg.fromFrame,
    kind: SEGMENTS[i].sceneN === seg.sceneN ? 'angle' : 'scene',
  }));

  /** Status strip cells (top HUD: e.g. EPISOD | MATCHDAY | KEDUDUKAN).
   *  A script can override via `statusStrip.cells`; otherwise derive from the
   *  episode record + canon snapshot. Money never appears here while the
   *  money feature is off. */
  const STATUS_STRIP = FMT.statusStrip !== false;
  const STATUS_CELLS = (() => {
    const explicit = script.statusStrip?.cells;
    if (Array.isArray(explicit) && explicit.length > 0) {
      return explicit.filter((c) => c && c.label && c.value != null).slice(0, 4);
    }
    const afterKey = Object.keys(script.canon ?? {}).find((k) => /AfterMd/.test(k));
    const snap = afterKey ? script.canon[afterKey] : null;
    const cells = [{ label: 'EPISOD', value: String(script.episode ?? '') }];
    if (MATCHDAY != null) cells.push({ label: 'MATCHDAY', value: String(MATCHDAY) });
    if (snap?.pos != null) cells.push({ label: 'KEDUDUKAN', value: `#${snap.pos}` });
    cells.push({ label: 'LIGA', value: `DIV ${seasonConfig.league?.division ?? '-'}` });
    return cells.slice(0, 4);
  })();
  // HUD windows come from contiguous runs of flagged scenes: a story scene
  // that drops both scorebug and strip (e.g. a half-time dressing-room beat)
  // stays clean while the HUD returns for the next flagged run.
  const mergeSceneWindows = (scenes) => {
    const windows = [];
    for (const s of [...scenes].sort((a, b) => a.fromFrame - b.fromFrame)) {
      const from = s.fromFrame;
      const to = Math.min(s.toFrame, ENDCARD_FROM);
      if (to <= from) continue;
      const last = windows.at(-1);
      if (last && from <= last.to) last.to = Math.max(last.to, to);
      else windows.push({ from, to });
    }
    return windows;
  };
  const stripFlagged = SCENES.filter((s) => s.hud?.scorebug);
  const stripScenes = [
    ...(stripFlagged.length ? stripFlagged : SCENES.filter((s) => s.set === 'stadium')),
    ...SCENES.filter((s) => s.hud?.standings),
  ];
  const stripWindows = mergeSceneWindows(stripScenes);
  const statusStripVisibleAt = (frame) => STATUS_STRIP && frame < ENDCARD_FROM
    && stripWindows.some((w) => frame >= w.from && frame < w.to);
  const statusStripOpacityAt = (frame) => {
    let opacity = 0;
    for (const w of stripWindows) {
      if (frame < w.from || frame >= w.to) continue;
      const fadeIn = Math.max(0, Math.min(1, (frame - w.from + 1) / 6));
      const fadeOut = Math.max(0, Math.min(1, (w.to - frame) / 6));
      opacity = Math.max(opacity, Math.min(fadeIn, fadeOut));
    }
    return opacity;
  };
  // A cell may switch its value on a story line (e.g. KEDUDUKAN shows the
  // pre-match slot until the full-time result line reveals the new rank) so
  // the top HUD never spoils the ending from frame 0.
  const STATUS_CELLS_AT = STATUS_CELLS.map((cell) => {
    if (cell.afterLine == null || cell.afterValue == null) return { ...cell };
    const at = lineById(cell.afterLine)?.fromFrame;
    return at == null ? { ...cell } : { ...cell, switchFrom: at };
  });
  const statusCellsAt = (frame) => STATUS_CELLS_AT.map((cell) => (
    cell.switchFrom != null && frame >= cell.switchFrom
      ? { ...cell, value: cell.afterValue } : { ...cell }
  ));

  /** Score becomes official when the ball hits the net in a goal scene.
   *  Narration usually names the goal as the ball leaves the boot, so a script
   *  can opt into `scoreAt: 'kick'` to change the bug on the kick instead. */
  const SCORE_AT = script.scoreAt === 'kick' ? 'kick' : 'net';
  const SCORE_EVENTS = (script.scoreEvents ?? []).map((ev) => {
    const line = lineById(ev.afterLine);
    const scene = line ? sceneByN(line.scene) : null;
    const frame = scene?.goal
      ? scene.fromFrame + scene.goal.atLocalFrame
        + (SCORE_AT === 'kick' ? KICK_CONTACT : goalNetFrames(scene.goal))
      : line?.fromFrame ?? 0;
    return { ...ev, frame };
  });
  const scorebugAt = (frame) => {
    const ev = [...SCORE_EVENTS].reverse().find((e) => frame >= e.frame) ?? null;
    return ev && AWAY ? { ...ev, home: ev.away, away: ev.home } : ev;
  };

  /** Show the scorebug only across the flagged match scenes (merged runs). */
  const scorebugFlagged = SCENES.filter((s) => s.hud?.scorebug);
  const scorebugWindow = scorebugFlagged.length
    ? scorebugFlagged : SCENES.filter((s) => s.set === 'stadium' || s.set === 'away_stadium');
  const SCOREBUG_WINDOWS = mergeSceneWindows(scorebugWindow);
  const showScorebugAt = (frame) =>
    SCOREBUG_WINDOWS.some((w) => frame >= w.from && frame < w.to);

  const STANDINGS_MD = MATCHDAY == null ? [] : (standingsData[String(MATCHDAY)] ?? []);
  const standingsScene = SCENES.find((s) => s.hud?.standings);
  // A script can hold the table until the line that actually reads it
  // (`hud.standingsFromLine`) so the ending does not spoil the rank early.
  const standingsAnchor = standingsScene?.hud?.standingsFromLine
    ? lineById(standingsScene.hud.standingsFromLine)?.fromFrame : null;
  const STANDINGS_FROM = standingsScene ? Math.max(standingsAnchor ?? standingsScene.fromFrame + 30, 60) : -1;
  const STANDINGS_DUR = standingsScene
    ? Math.min(165, Math.min(standingsScene.toFrame, ENDCARD_FROM) - STANDINGS_FROM) : 0;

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

  // Goal scenes: kick → net, banner payload, and the pre-goal density dip.
  const goalScenes = SCENES.filter((s) => s.goal);
  const lastGoal = goalScenes.at(-1);
  const lastGoalNet = lastGoal
    ? lastGoal.fromFrame + lastGoal.goal.atLocalFrame + goalNetFrames(lastGoal.goal) : null;
  // The big crowd swell belongs to a winning goal only. A last-minute equaliser
  // or a last goal that is merely a consolation must not sound like a win.
  const finalScore = (script.scoreEvents ?? []).at(-1);
  const lastGoalIsBuluhs = lastGoal && !lastGoal.cast?.[lastGoal.goal.scorer]?.club;
  const buluhWon = Boolean(finalScore) && finalScore.home > finalScore.away;
  const winningGoal = Boolean(lastGoalIsBuluhs) && buluhWon;
  const lastStadium = SCENES.filter((s) => s.set === 'stadium' || s.set === 'away_stadium').at(-1);
  // The whistle belongs to the full-time scene, not the last stadium scene: an
  // episode can keep playing post-match beats on the same set.
  const whistleScene = SCENES.find((s) => s.whistle) ?? lastStadium;

  /** Goal graphic payloads (one per goal scene): net frame + scorer label. */
  const GOALS = goalScenes.map((s) => {
    const scorer = s.cast?.[s.goal.scorer] ?? {};
    const isBuluh = !scorer.club;
    const name = scorer.id
      ? `${String(scorer.id).toUpperCase()}`
      : (scorer.club ? String(scorer.club).toUpperCase() : 'BULUH FC');
    const label = scorer.number != null ? `${name} · #${scorer.number}` : name;
    const netFrame = s.fromFrame + s.goal.atLocalFrame + goalNetFrames(s.goal);
    const launchFrame = s.fromFrame + s.goal.atLocalFrame + KICK_CONTACT;
    return { sceneN: s.n, frame: netFrame, launchFrame, label, isBuluh };
  });

  /** Tactical radar windows declared by scenes (`analysis: {fromLine,toLine,label,shape}`). */
  const ANALYSES = SCENES.filter((s) => s.analysis).map((s) => {
    const from = lineById(s.analysis.fromLine)?.fromFrame ?? s.fromFrame;
    const to = lineById(s.analysis.toLine)?.toFrame ?? s.toFrame;
    const fromFrame = Math.max(s.fromFrame, from);
    const toFrame = Math.min(s.toFrame, to);
    return {
      key: `radar-s${s.n}`, scene: s, analysis: s.analysis, fromFrame, toFrame,
      durationInFrames: Math.max(15, toFrame - fromFrame),
    };
  }).filter((a) => a.toFrame > a.fromFrame);

  // Whoosh policy from season.config.json `format.cutWhoosh`:
  // 'scene' (default) = scene cuts only, 'all' = every cut, 'none' = no whoosh.
  const CUT_WHOOSH = FMT.cutWhoosh ?? 'scene';
  const whooshCuts = CUT_WHOOSH === 'none' ? []
    : CUTS.filter((c) => CUT_WHOOSH === 'all' || c.kind === 'scene');
  const SFX_CUES = [
    { frame: 0, file: 'paper', volume: 0.7 },
    // Every cut gets a whoosh (scene cuts louder than angle cuts) so the
    // fast-cut rhythm is heard as well as seen.
    ...whooshCuts.map((c) => ({ frame: c.at, file: 'whoosh', volume: c.kind === 'scene' ? 0.42 : 0.18 })),
    ...goalScenes.flatMap((s) => [
      { frame: s.fromFrame + s.goal.atLocalFrame + KICK_CONTACT, file: 'kick', volume: 1.0 },
      { frame: s.fromFrame + s.goal.atLocalFrame + goalNetFrames(s.goal), file: 'net', volume: 0.65 },
    ]),
    ...SCENES.filter((s) => !s.goal && s.matchSim?.finish).flatMap((s) => [
      { frame: s.fromFrame + s.matchSim.finish.atLocalFrame + KICK_CONTACT, file: 'kick', volume: 1.0 },
    ]),
    ...(winningGoal ? [{ frame: lastGoalNet, file: 'crowd-big', volume: 0.8 }] : []),
    // Every goal gets a crowd pop (home louder than conceding), not just the winner.
    ...GOALS.map((g) => ({ frame: g.frame, file: 'crowd-big', volume: g.isBuluh ? 0.5 : 0.22 })),
    // Pulse before each goal: tension riser (bass hit) on the build-up.
    ...GOALS.map((g) => ({ frame: Math.max(0, g.launchFrame - 10), file: 'bass-hit', volume: g.isBuluh ? 0.35 : 0.18 })),
    ...(whistleScene ? [{ frame: whistleScene.toFrame - 15, file: 'whistle', volume: 0.8 }] : []),
    ...SCENES.filter((s) => s.kickoffWhistle).map((s) => ({ frame: s.fromFrame, file: 'whistle', volume: 0.8 })),
    ...SCENES.filter((s) => s.crowdPulse).map((s) => ({
      frame: s.fromFrame + (s.crowdPulse.at ?? 0), file: 'crowd-big', volume: 0.3,
    })),
  ];

  const CUT_FLASHES = [
    ...CUTS.map((c) => ({ at: c.at, peak: c.kind === 'scene' ? 0.08 : 0.05 })),
    ...goalScenes.map((s) => ({
      at: s.fromFrame + s.goal.atLocalFrame + goalNetFrames(s.goal), peak: 0.14,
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
  // Every set maps to a real bed file (previously boardroom/mamak/press/bus/
  // training/away all fell back to 'office').
  const BED_FILE = {
    office: 'office', dressing: 'locker-room', stadium: 'match', away_stadium: 'match',
    night: 'tense', boardroom: 'tense', training_ground: 'warm', mamak: 'warm',
    press_room: 'tension-pulse', bus: 'tension-pulse',
  };
  const MATCH_BEDS = ['stadium', 'away_stadium'];
  const BEDS = Object.fromEntries(runs.map((run, i) => [
    `${run.bed}${i}`,
    { from: run.from, to: i === runs.length - 1 ? EPISODE_FRAMES : run.to,
      file: BED_FILE[run.bed] ?? 'office',
      volume: MATCH_BEDS.includes(run.bed) ? 0.52 : run.bed === 'night' ? 0.34 : 0.4 },
  ]));
  const lastStadiumRun = [...runs].reverse().find((run) => MATCH_BEDS.includes(run.bed));
  // A triumph swell only scores a Buluh win — a loss or draw keeps its match bed.
  if (buluhWon && lastGoal && lastStadiumRun) {
    BEDS.triumph = { from: lastGoal.fromFrame, to: lastStadiumRun.to, file: 'triumph', volume: 0.5 };
  }
  // Swell under the last beat and the end card on a win — the dressing-room bed
  // alone would read as silence. An explicit closing bed (`bed: 'night'`)
  // already carries the ending: never lay a triumph swell over it.
  const lastLine = ALL_LINES.at(-1);
  if (buluhWon && lastLine && !SCENES.at(-1)?.bed) {
    BEDS.outro = { from: lastLine.toFrame, to: EPISODE_FRAMES, file: 'triumph', volume: 0.38 };
  }

  // Optional per-scene location cards (reference-style kicker + title at the
  // top). Skipped on scene 1 (hook owns the top), goal scenes and HUD scenes.
  const HOOK_FRAMES = script.hook?.frames ?? 45;
  const SCENE_TITLES = SCENES
    .filter((s) => s.sceneTitle?.title && s.fromFrame >= HOOK_FRAMES
      && !s.goal && !s.hud?.scorebug && !s.hud?.standings)
    .map((s) => ({
      sceneN: s.n, kicker: s.sceneTitle.kicker ?? null, title: s.sceneTitle.title,
      from: s.fromFrame, durationInFrames: s.sceneTitle.frames ?? 42,
    }));

  // Pre-winner silence: the bed/crowd drops out for the beat before the
  // winning strike so the net sound and crowd explosion hit harder.
  const SILENCE_WINDOWS = (winningGoal && lastGoal)
    ? [{ from: lastGoal.fromFrame + lastGoal.goal.atLocalFrame, to: lastGoalNet + 2 }]
    : [];

  return {
    ALL_LINES, BEDS, CAPTION_CHUNKS, CAPTIONS_MODE, CUTS, CUT_FLASHES, DEBT_RM: script.canon?.debtRm ?? null,
    DEBT_WINDOWS, ENDCARD_FRAMES, ENDCARD_FROM, EPISODE_FRAMES, FPS, GOALS, ANALYSES, SILENCE_WINDOWS,
    HOOK_FRAMES: HOOK_FRAMES,
    debtValueAt,
    HOOK_TEXT: script.hook?.text ?? '', MATCHDAY, OPPONENT, SCENE_TITLES, SCENES, SCORE_EVENTS, SEGMENTS,
    SCOREBUG_HOME, SCOREBUG_AWAY,
    SFX_CUES, STANDINGS_DUR, STANDINGS_FROM, STANDINGS_MD, STATUS_CELLS, STATUS_STRIP,
    SUBTITLE_LINES, TAIL,
    debtVisibleAt, scorebugAt, showScorebugAt, statusCellsAt, statusStripVisibleAt, statusStripOpacityAt,
  };
};
