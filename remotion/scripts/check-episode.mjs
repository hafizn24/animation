#!/usr/bin/env node
// Episode format + story/art compliance checker.
//
// Usage: node remotion/scripts/check-episode.mjs episodes/episode-1
//
// Reads the generated audio-script.js, the episode ledger
// (episodes/story-compliance.json), and season.config.json, then writes
// <episode>/compliance-report.json. Exit code 1 if any check fails, so the
// render pipeline stops before a non-compliant episode ships.
//
// Every rule comes from season.config.json:
//  - `format`  : runtime, narration split, speakers, hook, cuts, sets, cast kinds.
//  - `features`: optional systems. `league` adds fixture/table checks;
//                `money` adds the debt-ledger checks (canon.debtRm + CSV history);
//                `forbiddenLineTerms` bans words in any line.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const config = JSON.parse(await readFile(path.join(ROOT, 'season.config.json'), 'utf8'));
const ledgerPath = path.join(ROOT, config.ledger);
const epArg = process.argv[2] ?? `${config.episodesDir}/episode-${config.episodeStart}`;
const epDir = path.resolve(ROOT, epArg);
const scriptPath = path.join(epDir, 'audio-script.js');

const parseCsv = (text) => {
  const [head, ...rows] = text.trim().split(/\r?\n/);
  const keys = head.split(',').map((k) => k.trim());
  return rows.filter(Boolean).map((row) => Object.fromEntries(
    row.split(',').map((v, i) => [keys[i], v.trim()]),
  ));
};
const readJson = (rel) => readFile(path.join(ROOT, rel), 'utf8').then(JSON.parse);
const readCsv = (rel) => readFile(path.join(ROOT, rel), 'utf8').then(parseCsv);

const features = config.features ?? {};
const [ledger, { default: script }, { SETS }, MOVE, { resolveCamera }, { buildEpisodeTimings }, { sampleScenePositions }] = await Promise.all([
  readJson(config.ledger),
  import(`${pathToFileURL(scriptPath).href}?v=${Date.now()}`),
  import(pathToFileURL(path.join(ROOT, 'remotion/src/shared/TableauDirector.js')).href),
  import(pathToFileURL(path.join(ROOT, 'animations/basic-movement.js')).href),
  import(pathToFileURL(path.join(ROOT, 'remotion/src/shared/shotPresets.js')).href),
  import(pathToFileURL(path.join(ROOT, 'remotion/src/shared/episodeTimings.js')).href),
  import(pathToFileURL(path.join(ROOT, 'remotion/src/shared/pitchSample.js')).href),
]);
const fmt = config.format;
const canon = ledger.canon ?? {};
const club = config.club;
const leagueOn = Boolean(features.league);
const moneyOn = Boolean(features.money);
const [fixtures, standings, debtHistory] = await Promise.all([
  leagueOn ? readCsv(config.league.fixtures) : [],
  leagueOn ? readJson(config.league.standings) : {},
  moneyOn ? readCsv(config.money.ledgerCsv) : [],
]);

const record = ledger.episodes.find((e) => e.episode === script.episode);
if (!record) {
  console.error(`FAIL  episode ${script.episode} is not in ${config.ledger} — scaffold it with npm run episode -- new`);
  process.exit(1);
}

const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
// Craft advisories: reported, never fatal (older episodes predate the rule).
const warnings = [];
const secs = (frames) => frames / script.fps;
const isMatchEpisode = record.matchday !== null && record.matchday !== undefined;
const result = record.result ?? null;

// ---------------------------------------------------------------- format
check('audio script locked', script.status === 'locked-measured', `${script.status}`);
check('fps', script.fps === fmt.fps, `${script.fps}`);
check('aspect', script.width === fmt.aspect[0] && script.height === fmt.aspect[1],
  `${script.width}x${script.height}`);
const runtime = secs(script.totalFrames);
check(`runtime ${fmt.runtimeSeconds[0]}-${fmt.runtimeSeconds[1]}s`,
  runtime >= fmt.runtimeSeconds[0] && runtime <= fmt.runtimeSeconds[1],
  `${runtime.toFixed(2)}s`);

const spoken = script.lines.reduce((n, l) => n + l.audioFrames, 0);
const narrationFrames = script.lines
  .filter((l) => l.speaker === 'narrator' || !l.speaker)
  .reduce((n, l) => n + l.audioFrames, 0);
const share = spoken ? narrationFrames / spoken : 0;
check('narration/dialogue split', share >= fmt.narrationShare[0] && share <= fmt.narrationShare[1],
  `${(share * 100).toFixed(1)}% narration / ${((1 - share) * 100).toFixed(1)}% dialogue`);

const speakers = [...new Set(script.lines.map((l) => l.speaker ?? 'narrator'))];
check('speakers allowed', speakers.every((s) => fmt.speakers.includes(s)), speakers.join(', '));
const voices = config.voices ?? {};
const missingVoices = speakers.filter((s) => {
  const v = voices[s]?.voice;
  return !v || /^tbd$/i.test(v);
});
check('speaker voices assigned', missingVoices.length === 0,
  missingVoices.length ? `missing voice for: ${missingVoices.join(', ')} (season.config.json voices)` : speakers.join(', '));
check('narrator present', speakers.includes('narrator'));
const coreSpeakers = fmt.coreSpeakers ?? ['narrator', 'owner', 'coach'];
const guestLines = script.lines
  .filter((l) => !coreSpeakers.includes(l.speaker ?? 'narrator'));
check('guest dialogue capped', guestLines.length <= (fmt.maxGuestLines ?? 0),
  `${guestLines.length}/${fmt.maxGuestLines ?? 0}${guestLines.length
    ? `: ${guestLines.map((l) => l.id).join(', ')}` : ''}`);
check('subtitle language', script.subtitles === fmt.subtitleLanguage, `${script.subtitles}`);

check('title present', typeof record.title === 'string' && record.title.trim().length > 0,
  record.title ?? 'missing');
check('scenes present', script.scenes.length > 0, `${script.scenes.length}`);
check('lines present', script.lines.length > 0, `${script.lines.length}`);
check(`hook <= ${fmt.hookMaxSeconds}s`, script.hook && secs(script.hook.frames) <= fmt.hookMaxSeconds,
  script.hook ? `${secs(script.hook.frames).toFixed(1)}s "${script.hook.text}"` : 'missing hook');
const hookWords = script.hook?.text?.trim().split(/\s+/).length ?? 0;
check('hook 3-5 words', hookWords >= 3 && hookWords <= 5, `${hookWords} words`);
const first = script.scenes[0];
check(`opening cut <= ${fmt.firstCutMaxSeconds}s`, first?.openingShot !== undefined
  && secs(first.openingFrames ?? Infinity) <= fmt.firstCutMaxSeconds,
  first?.openingShot !== undefined ? `${secs(first.openingFrames).toFixed(1)}s` : 'no openingShot');

const longest = script.lines.length ? script.lines.reduce((a, l) =>
  (l.toFrame - l.fromFrame > a.toFrame - a.fromFrame ? l : a)) : null;
check(`cut per line <= ${fmt.maxLineSeconds}s`, longest
  && secs(longest.toFrame - longest.fromFrame) <= fmt.maxLineSeconds,
  longest ? `${longest.id} ${secs(longest.toFrame - longest.fromFrame).toFixed(2)}s` : 'no lines');

check('known sets', script.scenes.every((s) => fmt.sets.includes(s.set)),
  script.scenes.map((s) => s.set).join(', '));
check('scene frames ordered', script.scenes.every((s, i, arr) =>
  s.fromFrame < s.toFrame && (i === 0 || arr[i - 1].toFrame <= s.fromFrame)));
check('every scene has lines', script.scenes.every((s) =>
  script.lines.some((l) => l.scene === s.n)));

// ---------------------------------------------------------------- art
check('scene headings present', script.scenes.every((s) =>
  typeof s.heading === 'string' && s.heading.trim().length > 0),
  script.scenes.filter((s) => !s.heading).map((s) => `S${s.n}`).join(', '));
check('scene cast present', script.scenes.every((s) =>
  Array.isArray(s.cast) && s.cast.length > 0),
  script.scenes.filter((s) => !s.cast?.length).map((s) => `S${s.n}`).join(', '));

const allCast = script.scenes.flatMap((s) => s.cast ?? []);
const badKinds = allCast.filter((a) => !fmt.castKinds.includes(a.kind));
check('cast kinds valid', badKinds.length === 0,
  [...new Set(badKinds.map((a) => a.kind))].join(', '));
const badNumbers = allCast.filter((a) => a.kind === 'player' && !Number.isInteger(a.number));
check('player numbers valid', badNumbers.length === 0,
  badNumbers.map((a) => `#${a.number}`).join(', '));
// A full squad sheet: within one scene, no two players on the same team may
// wear the same number (opponent teams use their club, Buluh uses no club).
const duplicateNumbers = script.scenes.flatMap((s) => {
  const seen = new Map();
  for (const a of s.cast ?? []) {
    if (a.kind !== 'player') continue;
    const team = a.club ?? club;
    const key = `${team}#${a.number}`;
    if (seen.has(key)) seen.set(key, seen.get(key) + 1);
    else seen.set(key, 1);
  }
  return [...seen.entries()].filter(([, n]) => n > 1).map(([key]) => `S${s.n} ${key}`);
});
check('squad numbers unique per team', duplicateNumbers.length === 0, duplicateNumbers.join(', '));
const clubsUsed = [...new Set(allCast.filter((a) => a.club).map((a) => a.club))];
const missingKits = clubsUsed.filter((c) => c !== club && !script.clubKits?.[c]);
check('opponent kits defined', missingKits.length === 0, missingKits.join(', '));

// Set contracts: the director builds sets by key, uses marks by index and
// resolves every shot/camera name through shotPresets. Validate all three here
// so a typo fails before the render instead of at frame N.
const setInfo = {};
for (const key of new Set(script.scenes.map((s) => s.set))) {
  const Cls = SETS[key];
  if (!Cls) { setInfo[key] = null; continue; }
  const app = new Cls();
  setInfo[key] = { shots: app.shots.map((sh) => sh.name), shotDefs: app.shots, marks: app.marks.length };
  app.dispose();
}
const unknownSets = script.scenes.filter((s) => !setInfo[s.set]).map((s) => `S${s.n}:${s.set}`);
check('set contract exists', unknownSets.length === 0, unknownSets.join(', '));

const markProblems = script.scenes.flatMap((s) => {
  const info = setInfo[s.set];
  return (s.cast ?? []).flatMap((a, i) => {
    const p = [];
    if (a.mark !== undefined) {
      if (!Number.isInteger(a.mark)) p.push(`S${s.n}#${i}:mark not integer`);
      else if (info && (a.mark < 0 || a.mark >= info.marks)) p.push(`S${s.n}#${i}:mark ${a.mark} >= ${info.marks}`);
    }
    if (a.position !== undefined && (!Array.isArray(a.position) || a.position.length !== 2
      || !a.position.every(Number.isFinite))) p.push(`S${s.n}#${i}:bad position`);
    return p;
  });
});
check('cast marks/positions valid', markProblems.length === 0, markProblems.join(', '));

const clipProblems = allCast
  .filter((a) => a.clip !== undefined && !MOVE.CLIPS[a.clip])
  .map((a) => a.clip);
check('cast clips valid', clipProblems.length === 0,
  clipProblems.length ? clipProblems.join(', ') : [...new Set(allCast.map((a) => a.clip).filter(Boolean))].join(', ') || 'default');

// Authored ball-contact events (pass/kick/tackle pose when the ball leaves a
// cast member): the actor index and clip must resolve, or the director drops it.
const eventProblems = script.scenes.flatMap((s) => (s.ball?.events ?? []).flatMap((e, i) => {
  const p = [];
  if (!Number.isInteger(e.frame) || e.frame < 0) p.push(`S${s.n}.event${i}: bad frame`);
  if (!Number.isInteger(e.actor) || e.actor < 0 || e.actor >= (s.cast?.length ?? 0)) p.push(`S${s.n}.event${i}: actor ${e.actor} out of cast`);
  if (!MOVE.CLIPS[e.clip]) p.push(`S${s.n}.event${i}: unknown clip ${e.clip}`);
  return p;
}));
const eventCount = script.scenes.reduce((n, s) => n + (s.ball?.events?.length ?? 0), 0);
check('ball contact events valid', eventProblems.length === 0, eventProblems.join(', ') || `${eventCount} events`);

const cameraRefs = [];
for (const s of script.scenes) {
  const info = setInfo[s.set];
  if (!info) continue;
  const named = [
    ['camera', s.camera], ['openingCamera', s.openingCamera], ['goalShot', s.goalShot],
    ['goalSecondCamera', s.goalSecondCamera], ['goalCloseCamera', s.goalCloseCamera],
    // A line camera may be one preset or an array with one camera per beat.
    ...Object.entries(s.lineCameras ?? {}).flatMap(([id, cam]) => (
      (Array.isArray(cam) ? cam : [cam]).map((c, i) => (
        [`lineCamera:${id}${Array.isArray(cam) ? `[${i}]` : ''}`, c]
      ))
    )),
  ];
  for (const [slot, value] of named) {
    if (typeof value !== 'string') continue;
    try { resolveCamera(s.set, value); } catch (err) { cameraRefs.push(`S${s.n}.${slot}: ${err.message}`); }
  }
  const shotNames = s.shotList ?? [];
  for (const name of shotNames) {
    if (info.shots.includes(name)) continue;
    if (typeof name === 'string' && name.includes('.')) {
      try { resolveCamera(s.set, name); continue; } catch (err) {
        cameraRefs.push(`S${s.n}.shotList: ${err.message}`);
        continue;
      }
    }
    cameraRefs.push(`S${s.n}.shotList: unknown shot "${name}"`);
  }
  if (s.shot !== undefined && !info.shots.includes(s.shot)) cameraRefs.push(`S${s.n}.shot: unknown shot "${s.shot}"`);
  if (typeof s.goalShot === 'number' && (s.goalShot < 0 || s.goalShot >= info.shots.length)) {
    cameraRefs.push(`S${s.n}.goalShot: index ${s.goalShot} out of range`);
  }
}
check('cameras and shots resolve', cameraRefs.length === 0, cameraRefs.join('; '));

const minShotList = fmt.minShotList ?? 3;
const multiLineScenes = script.scenes.filter((s) => !s.goal
  && script.lines.filter((l) => l.scene === s.n).length > 1);
const badCoverage = multiLineScenes.filter((s) => {
  const lineCount = script.lines.filter((l) => l.scene === s.n).length;
  return (s.shotList?.length ?? 0) < minShotList
    && Object.keys(s.lineCameras ?? {}).length < lineCount;
});
check(`multi-line scenes cut angles (shotList >= ${minShotList})`, badCoverage.length === 0,
  badCoverage.map((s) => `S${s.n}`).join(', '));

// ---------------------------------------------------------------- pacing
// Fast-cut vertical format: beat cuts every <= cutCadenceSeconds (goal beats
// get a little more room), 1-3 word caption chunks, and a status strip.
let cutSegments = [];
try {
  const timings = buildEpisodeTimings(script);
  cutSegments = timings.SEGMENTS ?? [];
  const cadence = fmt.cutCadenceSeconds ?? 2.5;
  const goalTol = fmt.goalMaxCutSeconds ?? 4.2;
  const tooLong = cutSegments.filter((seg) => {
    const dur = secs(seg.toFrame - seg.fromFrame);
    return seg.goal ? dur > goalTol + 0.05 : dur > cadence + 0.05;
  });
  check(`cut cadence <= ${cadence}s`, tooLong.length === 0,
    tooLong.length
      ? tooLong.map((s) => `${s.key} ${secs(s.toFrame - s.fromFrame).toFixed(2)}s`).join(', ')
      : `${cutSegments.length} cuts, avg ${(secs(script.totalFrames) / cutSegments.length).toFixed(2)}s`);
  const angleOf = (seg) => (seg.camera
    ? `cam:${(seg.camera.position ?? []).join(',')}|${(seg.camera.target ?? []).join(',')}|${seg.camera.fov ?? ''}`
    : `shot:${seg.shot}`);
  const repeated = cutSegments.filter((seg, i) => i > 0
    && angleOf(seg) === angleOf(cutSegments[i - 1]));
  check('no repeated adjacent angle', repeated.length === 0,
    repeated.length
      ? repeated.map((s) => `${s.key}@${secs(s.fromFrame).toFixed(2)}s`).join(', ')
      : `${cutSegments.length} segments`);
  const firstSeg = cutSegments[0];
  const firstCutSeg = firstSeg
    ? cutSegments.find((seg) => angleOf(seg) !== angleOf(firstSeg)) : null;
  const firstAngleCut = firstCutSeg ? secs(firstCutSeg.fromFrame) : Infinity;
  check(`first angle cut <= ${fmt.firstCutMaxSeconds}s`,
    firstAngleCut <= fmt.firstCutMaxSeconds + 1e-6,
    Number.isFinite(firstAngleCut) ? `${firstAngleCut.toFixed(2)}s` : 'never cuts');
  const chunks = timings.CAPTION_CHUNKS ?? [];
  const maxWords = fmt.captions?.maxWords ?? 3;
  const badChunks = chunks.filter((c) => !c.text?.trim() || c.end <= c.start
    || c.text.trim().split(/\s+/).length > maxWords);
  check(`caption chunks <= ${maxWords} words`, chunks.length > 0 && badChunks.length === 0,
    `${chunks.length} chunks${badChunks.length ? ` (${badChunks.length} bad)` : ''}`);
  const stripCells = timings.STATUS_CELLS ?? [];
  check('status strip cells present', fmt.statusStrip === false
    || stripCells.every((c) => c.label && c.value != null),
    stripCells.map((c) => `${c.label}:${c.value}`).join(' | '));

  // Advisory: a match beat with nothing in frame reads as empty turf. Project
  // the ball and every cast member into the resolved camera; the beat is only
  // flagged when none of them lands inside the frame.
  const matchSets = new Set(['stadium', 'away_stadium', 'training_ground']);
  const aspect = script.width / script.height;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const project = (p, cam) => {
    const k = 0.045; // same portrait tighten as the director
    const pos = [0, 1, 2].map((i) => cam.position[i] + (cam.target[i] - cam.position[i]) * k);
    const fov = (((cam.fov || 45) * 0.965) * Math.PI) / 180;
    const fwd = norm(sub(cam.target, pos));
    const right = norm(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);
    const rel = sub(p, pos);
    const z = dot(rel, fwd);
    if (z <= 0.5) return null;
    return [dot(rel, right) / (z * Math.tan(fov / 2) * aspect),
      dot(rel, up) / (z * Math.tan(fov / 2))];
  };
  const emptyBeats = [];
  for (const seg of cutSegments) {
    const scene = script.scenes.find((s) => s.n === seg.sceneN);
    if (!scene || !matchSets.has(seg.set)) continue;
    const mid = Math.round((seg.fromFrame + seg.toFrame) / 2);
    const { cast, ball } = sampleScenePositions(scene, mid - scene.fromFrame);
    const cam = seg.camera ?? (Number.isInteger(seg.shot) ? setInfo[seg.set]?.shotDefs?.[seg.shot] : null);
    if (!cam?.target) continue;
    const shift = cam.followBallX && ball
      ? Math.max(-22, Math.min(22, (ball[0] - cam.target[0]) * cam.followBallX)) : 0;
    const camAt = shift ? { ...cam,
      position: [cam.position[0] + shift, cam.position[1], cam.position[2]],
      target: [cam.target[0] + shift, cam.target[1], cam.target[2]] } : cam;
    const subjects = cast.map((a) => [a.x, 1.0, a.z]);
    if (ball) subjects.push(ball);
    const inFrame = subjects.some((p) => {
      const ndc = project(p, camAt);
      return ndc && Math.abs(ndc[0]) <= 1.02 && Math.abs(ndc[1]) <= 1.02;
    });
    if (!inFrame) emptyBeats.push(seg.key);
  }
  if (emptyBeats.length) {
    warnings.push({ name: 'action framing',
      detail: `${emptyBeats.length} match beats with no player or ball in frame: ${emptyBeats.join(', ')}` });
  }
} catch (err) {
  check('timings build', false, err.message);
}

// ---------------------------------------------------------------- goals
const ballR = fmt.ballRadius;
const goalScenes = script.scenes.filter((s) => s.goal);
const goalAngles = (scene) => new Set([scene.goalShot, scene.goalSecondCamera]
  .filter((v) => v != null).map(String));
goalScenes.forEach((scene, i) => {
  const angles = goalAngles(scene);
  check(`S${scene.n} two distinct goal angles`, angles.size >= 2, [...angles].join(', '));
  const prev = goalScenes[i - 1];
  if (prev) {
    const prevAngles = goalAngles(prev);
    const reused = [...angles].filter((a) => prevAngles.has(a));
    check(`S${scene.n} goal angles fresh vs S${prev.n}`, reused.length === 0,
      reused.length ? `reused ${reused.join(', ')}` : [...angles].join(', '));
  }
});
const scorerClub = (scene) => scene.cast?.[scene.goal.scorer]?.club ?? null;
goalScenes.forEach((scene) => {
  const { goal } = scene;
  const [x, y, z] = goal.ballTo;
  // Goals can be scored at either end (opponent goals at -x): mirror the line
  // and net-depth checks by the side the ball finishes on.
  const goalDir = x < 0 ? -1 : 1;
  check(`S${scene.n} ball crosses line`, goalDir * x - ballR > fmt.goalLineX,
    `ball x=${x}, line=${fmt.goalLineX}, trailing edge=${(goalDir * x - ballR).toFixed(2)}`);
  check(`S${scene.n} ball inside net`, goalDir * x + ballR < fmt.netBackX[1],
    `leading edge=${(goalDir * x + ballR).toFixed(2)}, net back=${fmt.netBackX[1]}`);
  check(`S${scene.n} ball under bar`, y > ballR && y + ballR < fmt.goalHeight, `y=${y}`);
  check(`S${scene.n} ball inside posts`, Math.abs(z) + ballR < fmt.goalWidth / 2, `z=${z}`);
  check(`S${scene.n} scorer index`, Number.isInteger(goal.scorer)
    && goal.scorer >= 0 && goal.scorer < scene.cast.length, `#${goal.scorer}`);
  check(`S${scene.n} scorer in cast`, Boolean(scene.cast?.[goal.scorer]),
    `#${goal.scorer}`);
  check(`S${scene.n} second camera`, Boolean(scene.goalSecondCamera),
    scene.goalSecondCamera ? 'present' : 'missing');
  check(`S${scene.n} ball path`, Array.isArray(goal.ballFrom) && goal.ballFrom.length === 3
    && Array.isArray(goal.ballTo) && goal.ballTo.length === 3,
    `${goal.ballFrom?.length ?? 0} -> ${goal.ballTo?.length ?? 0}`);
  check(`S${scene.n} goal beat in line`, goal.atLocalFrame >= 0
    && goal.atLocalFrame + 48 < scene.toFrame - scene.fromFrame, `+${goal.atLocalFrame}f`);
  const goalClips = ['scorerClip', 'celebrateClip'].filter((k) => goal[k] != null);
  check(`S${scene.n} goal clips valid`, goalClips.every((k) => MOVE.CLIPS[goal[k]]),
    goalClips.length ? goalClips.map((k) => `${k}=${goal[k]}`).join(', ') : 'kick/celebrate');
  const goalNumbers = ['arc', 'bend', 'spin', 'approachFrames', 'approachArc', 'keeperLead']
    .filter((k) => goal[k] != null);
  check(`S${scene.n} goal numbers finite`, goalNumbers.every((k) => Number.isFinite(goal[k])),
    goalNumbers.map((k) => `${k}=${goal[k]}`).join(', ') || 'defaults');
  const hasKeeper = goal.keeper != null || goal.keeperDive != null;
  if (hasKeeper) {
    const keeper = scene.cast?.[goal.keeper];
    check(`S${scene.n} keeper index`, Number.isInteger(goal.keeper)
      && goal.keeper >= 0 && goal.keeper < scene.cast.length && goal.keeper !== goal.scorer,
      `#${goal.keeper}`);
    check(`S${scene.n} keeper is player`, keeper?.kind === 'player', keeper?.kind ?? 'missing');
    check(`S${scene.n} keeper dive side`, goal.keeperDive === 'left' || goal.keeperDive === 'right',
      String(goal.keeperDive));
  }
  if (goal.ballStart != null) {
    check(`S${scene.n} approach ball path`, Array.isArray(goal.ballStart)
      && goal.ballStart.length === 3 && goal.ballStart.every(Number.isFinite),
      `${goal.ballStart?.length ?? 0} coords`);
    check(`S${scene.n} approach starts before launch`, goal.atLocalFrame + 8
      - (goal.approachFrames ?? 14) >= 0,
      `${goal.atLocalFrame + 8 - (goal.approachFrames ?? 14)}f`);
  }
});

// Goal scenes must match the episode result when the ledger records one.
if (result) {
  const homeGoals = goalScenes.filter((s) => !scorerClub(s)).length;
  const awayGoals = goalScenes.filter((s) => scorerClub(s)).length;
  check('goal scenes = result goals', goalScenes.length === result.home + result.away,
    `${goalScenes.length} scenes / ${result.home}-${result.away}`);
  check(`${club} goal scenes = home`, homeGoals === result.home, `${homeGoals} / ${result.home}`);
  check('opponent goal scenes = away', awayGoals === result.away, `${awayGoals} / ${result.away}`);

  const events = script.scoreEvents ?? [];
  check('score starts 0-0', events[0]?.home === 0 && events[0]?.away === 0,
    events[0] ? `${events[0].home}-${events[0].away}` : 'missing');
  const increments = events.slice(1).map((e, i) => ({
    home: e.home - events[i].home,
    away: e.away - events[i].away,
  }));
  check('score increments one goal', increments.every((d) =>
    d.home + d.away === 1 && d.home >= 0 && d.away >= 0),
    increments.map((d) => `${d.home}-${d.away}`).join(' '));
  check('one score event per goal scene', increments.length === goalScenes.length,
    `${increments.length} events / ${goalScenes.length} scenes`);
  const lineIds = new Set(script.lines.map((l) => l.id));
  const badEvents = events.slice(1).filter((e) => !lineIds.has(e.afterLine));
  check('score events reference lines', badEvents.length === 0,
    badEvents.map((e) => e.afterLine).join(', '));
  const goalLineIds = new Set(goalScenes.flatMap((s) =>
    script.lines.filter((l) => l.scene === s.n).map((l) => l.id)));
  const offGoalEvents = events.slice(1).filter((e) => !goalLineIds.has(e.afterLine));
  check('score events follow goal lines', offGoalEvents.length === 0,
    offGoalEvents.map((e) => e.afterLine).join(', '));

  const finalScore = events.at(-1);
  check('final score matches story', finalScore?.home === result.home
    && finalScore?.away === result.away,
    `${finalScore?.home}-${finalScore?.away}`);
  const monotonic = (xs) => xs.every((v, i) => i === 0 || v >= xs[i - 1]);
  check('score never goes backwards',
    monotonic(events.map((e) => e.home)) && monotonic(events.map((e) => e.away)),
    `${events.map((e) => e.home).join('/')} - ${events.map((e) => e.away).join('/')}`);
}

if (isMatchEpisode) {
  check('matchday matches ledger', script.matchday === record.matchday, `${script.matchday}`);
  check('opponent matches ledger', script.opponent === record.opponent, script.opponent);
  const scriptResult = typeof script.result === 'string'
    ? script.result.split('-').map(Number) : null;
  if (result) {
    check('script result matches ledger', scriptResult?.[0] === result.home
      && scriptResult?.[1] === result.away,
      `${script.result} / ${result.home}-${result.away}`);
  }
}

// League fixtures + table: only when season.config.json enables the league.
if (leagueOn && isMatchEpisode) {
  const league = config.league;
  const fixture = fixtures.find((f) => Number(f.matchday) === record.matchday
    && (f.team_a === club || f.team_b === club));
  const clubIsHome = fixture?.team_a === club;
  const fixtureHome = fixture ? Number(clubIsHome ? fixture.score_a : fixture.score_b) : null;
  const fixtureAway = fixture ? Number(clubIsHome ? fixture.score_b : fixture.score_a) : null;
  const fixtureOpponent = fixture ? (clubIsHome ? fixture.team_b : fixture.team_a) : null;
  check('fixture present', Boolean(fixture),
    fixture ? `MD${record.matchday}` : `no ${club} fixture at MD${record.matchday}`);
  check('fixture opponent matches ledger', fixtureOpponent === record.opponent,
    `${fixtureOpponent} / ${record.opponent}`);
  check('fixture result matches ledger', fixtureHome === result.home && fixtureAway === result.away,
    `${fixtureHome}-${fixtureAway} / ${result.home}-${result.away}`);

  const afterKey = Object.keys(script.canon ?? {}).find((k) => /AfterMd/.test(k));
  const after = afterKey ? script.canon[afterKey] : null;
  check('table after matches ledger', after && after.pos === record.tableAfter.pos
    && after.p === record.tableAfter.p && after.pts === record.tableAfter.pts,
    after ? `${after.pos}. ${after.pts}pts (${after.p}P)` : 'missing table snapshot in script.canon');
  const table = standings[String(record.matchday)];
  const row = table?.find((r) => r.club === club);
  check('generated standings match ledger', row && row.pos === record.tableAfter.pos
    && row.p === record.tableAfter.p && row.pts === record.tableAfter.pts,
    row ? `${row.pos}. ${row.pts}pts` : `${club} row missing`);
  check('matches left from canon', record.leagueMatchesLeft
    === league.matches - record.tableAfter.p,
    `${record.leagueMatchesLeft} left after ${record.tableAfter.p} played`);
}

// Money: only when season.config.json enables it. The script and ledger must
// agree, and any change from the previous episode needs a CSV row.
if (moneyOn) {
  const coversEpisode = (cell, ep) => {
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(cell ?? '');
    if (range) return ep >= Number(range[1]) && ep <= Number(range[2]);
    return /^\d+$/.test(cell ?? '') && Number(cell) === ep;
  };
  const debtArithmetic = debtHistory.every((row, i) => i === 0
    || Number(debtHistory[i - 1].running_balance_rm) + Number(row.change_rm)
      === Number(row.running_balance_rm));
  check('debt history arithmetic', debtArithmetic, `${debtHistory.length} rows`);
  const previousRecord = [...ledger.episodes]
    .filter((e) => e.episode < record.episode)
    .sort((a, b) => a.episode - b.episode).at(-1);
  const debtChanged = !previousRecord || record.debtRm !== previousRecord.debtRm;
  const debtRow = [...debtHistory].reverse()
    .find((row) => coversEpisode(row.episode, record.episode));
  check('debt matches ledger', script.canon?.debtRm === record.debtRm,
    `RM${script.canon?.debtRm} / RM${record.debtRm}`);
  check('debt change has history', !debtChanged
    || Boolean(debtRow && Number(debtRow.running_balance_rm) === record.debtRm),
    debtChanged
      ? (debtRow ? `CSV RM${debtRow.running_balance_rm} / ledger RM${record.debtRm}`
        : `no CSV row covers episode ${record.episode}`)
      : `unchanged from Episode ${previousRecord.episode}`);
}

// ---------------------------------------------------------------- story rules
const forbidden = features.forbiddenLineTerms ?? [];
const hits = script.lines.flatMap((l) => forbidden
  .filter((term) => new RegExp(term, 'i').test(l.text ?? ''))
  .map((term) => `${l.id}:${term}`));
check('forbidden line terms absent', hits.length === 0, hits.join(', '));

if (fmt.noCta ?? canon.noCta) {
  check('no CTA language', !script.lines.some((l) =>
    /(subscribe|follow|like|share|langgan|kongsi)|klik pautan|link di/i.test(l.text ?? '')));
}

check('end card fits before total', script.endCardFrame < script.totalFrames
  && script.endCardFrame > 0, `@${script.endCardFrame}/${script.totalFrames}`);
check('story record present', Array.isArray(record.story) && record.story.length > 0,
  `${record.story?.length ?? 0} facts`);
check('continuity handoff present',
  Array.isArray(record.continuityOpen) && record.continuityOpen.length > 0,
  `${record.continuityOpen?.length ?? 0} open threads`);

// ---------------------------------------------------------------- report
const failed = checks.filter((c) => !c.ok);
const report = {
  episode: script.episode,
  title: record.title,
  phase: isMatchEpisode ? 'matchday' : 'post-season',
  checkedAt: new Date().toISOString(),
  ok: failed.length === 0,
  checks,
  warnings,
};
await writeFile(path.join(epDir, 'compliance-report.json'),
  `${JSON.stringify(report, null, 2)}\n`, 'utf8');

for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? ` — ${c.detail}` : ''}`);
}
for (const w of warnings) {
  console.log(`WARN  ${w.name}${w.detail ? ` — ${w.detail}` : ''}`);
}
console.log(`\n${failed.length === 0 ? 'PASS' : 'FAIL'}  Episode ${script.episode}`
  + ` — ${checks.length - failed.length}/${checks.length} checks`);
process.exitCode = failed.length === 0 ? 0 : 1;
