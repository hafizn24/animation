#!/usr/bin/env node
// Fast contract tests — no rendering, no network. Run with `npm test`.
// Covers the cheap-to-check invariants that used to fail only at render time:
//   - every configured set builds, disposes and has valid shots/marks
//   - every cast kind has a rig that follows the rig contract
//   - shot preset names belong to configured sets and resolve
//   - index.html lists every set and rig (viewer stays in sync)
//   - the shared timing builder is driven by config (listen/talk clips)
//   - data CSVs are parseable and match the config
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SETS, RIGS, createTableau, KICK_CONTACT, goalNetFrames } from '../src/shared/TableauDirector.js';
import { bakeMatchSim, computeShotFrames, mulberry32 } from '../src/shared/matchSim.js';
import { SHOT_PRESETS, resolveCamera } from '../src/shared/shotPresets.js';
import { buildEpisodeTimings } from '../src/shared/episodeTimings.js';
import { sampleScenePositions } from '../src/shared/pitchSample.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const text = (rel) => readFile(path.join(ROOT, rel), 'utf8');
const json = async (rel) => JSON.parse(await text(rel));
const parseCsv = (t) => {
  const [head, ...rows] = t.trim().split(/\r?\n/);
  const keys = head.split(',').map((k) => k.trim());
  return rows.filter(Boolean).map((row) => Object.fromEntries(
    row.split(',').map((v, i) => [keys[i], v.trim()]),
  ));
};

let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const finite3 = (a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
const finite2 = (a) => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
const setClasses = (html, header) => {
  const start = html.indexOf(header);
  const end = html.indexOf('\n};', start);
  return [...html.slice(start, end).matchAll(/^\s{2}(\w+):\s*\{/gm)].map((m) => m[1]);
};

const config = await json('season.config.json');
const fmt = config.format;
const html = await text('index.html');

// ------------------------------------------------------------------- sets
const setDamage = [];
for (const key of fmt.sets) {
  const Cls = SETS[key];
  if (!Cls) { setDamage.push(`${key}: no class in TableauDirector`); continue; }
  const app = new Cls();
  try {
    if (typeof app.mount !== 'function') setDamage.push(`${key}: mount missing`);
    if (typeof app.dispose !== 'function') setDamage.push(`${key}: dispose missing`);
    if (!app.ambience || typeof app.ambience.background !== 'number') {
      setDamage.push(`${key}: ambience.background missing`);
    }
    if (!Array.isArray(app.shots) || app.shots.length < 2) {
      setDamage.push(`${key}: needs >=2 shots`);
    } else {
      const names = app.shots.map((sh) => sh.name);
      if (new Set(names).size !== names.length) setDamage.push(`${key}: duplicate shot name`);
      app.shots.forEach((sh, i) => {
        if (!finite3(sh.position) || !finite3(sh.target)) setDamage.push(`${key}.shot[${i}]: bad position/target`);
        if (!(sh.fov > 0 && sh.fov < 120)) setDamage.push(`${key}.shot[${i}]: bad fov`);
        if (typeof sh.name !== 'string' || !sh.name.trim()) setDamage.push(`${key}.shot[${i}]: missing name`);
      });
    }
    if (!Array.isArray(app.marks) || app.marks.length < 1) {
      setDamage.push(`${key}: no marks`);
    } else {
      app.marks.forEach((m, i) => {
        if (!finite2(m.position)) setDamage.push(`${key}.mark[${i}]: bad position`);
        if (!Number.isFinite(m.rotationY)) setDamage.push(`${key}.mark[${i}]: bad rotationY`);
      });
    }
    const names = app.shots?.map((sh) => sh.name) ?? [];
    if (app.shot && !names.includes(app.shot.name)) setDamage.push(`${key}: shot name mismatch`);
  } finally {
    app.dispose();
  }
}
check('sets in config match TableauDirector', JSON.stringify([...fmt.sets].sort())
  === JSON.stringify(Object.keys(SETS).sort()), `${fmt.sets.length} sets`);
check('set contracts valid', setDamage.length === 0, setDamage.join('; '));

// ------------------------------------------------------------------- rigs
check('cast kinds match rigs', JSON.stringify([...fmt.castKinds].sort())
  === JSON.stringify(Object.keys(RIGS).sort()), fmt.castKinds.join(', '));

const rigDamage = [];
for (const [kind, make] of Object.entries(RIGS)) {
  const app = make({ number: 7 });
  try {
    for (const fn of ['setPose', 'update', 'mount', 'dispose']) {
      if (typeof app[fn] !== 'function') rigDamage.push(`${kind}: ${fn}() missing`);
    }
    if (!app.group || !app.parts) rigDamage.push(`${kind}: group/parts missing`);
    else if (Object.keys(app.parts).length < 8) rigDamage.push(`${kind}: too few parts`);
    if (app.setPose('idle') !== true) rigDamage.push(`${kind}: setPose('idle') not true`);
  } finally {
    app.dispose();
  }
}
check('rig contracts valid', rigDamage.length === 0, rigDamage.join('; '));

// ------------------------------------------------------------- shot presets
const presetDamage = Object.entries(SHOT_PRESETS).flatMap(([key, cam]) => {
  const setKey = key.split('.')[0];
  const out = [];
  if (!fmt.sets.includes(setKey)) out.push(`${key}: unknown set "${setKey}"`);
  if (!finite3(cam.position) || !finite3(cam.target)) out.push(`${key}: bad position/target`);
  if (!(cam.fov > 0 && cam.fov < 120)) out.push(`${key}: bad fov`);
  try {
    const resolved = resolveCamera(setKey, key);
    if (!resolved || !finite3(resolved.position)) out.push(`${key}: does not resolve`);
    for (const field of ['trackBall', 'followBallX', 'followClamp', 'shake']) {
      if (cam[field] !== undefined && resolved[field] !== cam[field]) out.push(`${key}: ${field} dropped`);
    }
  } catch (err) { out.push(`${key}: ${err.message}`); }
  return out;
});
check('shot presets valid', presetDamage.length === 0, presetDamage.join('; '));

// -------------------------------------------------------- viewer (index.html)
const sceneKeys = setClasses(html, 'const SCENES = {');
const charKeys = setClasses(html, 'const CHARS = {');
check('index.html SCENES match config sets',
  JSON.stringify([...sceneKeys].sort()) === JSON.stringify([...fmt.sets].sort()),
  `viewer: ${sceneKeys.length} / config: ${fmt.sets.length}`);
check('index.html CHARS match rigs',
  JSON.stringify([...charKeys].sort()) === JSON.stringify([...Object.keys(RIGS)].sort()),
  `viewer: ${charKeys.join(', ')}`);

// ------------------------------------------------------------ data (CSV)
const [fixtures, teams, players, characters] = await Promise.all([
  text('data/fixtures.csv').then(parseCsv),
  text('data/teams.csv').then(parseCsv),
  text('data/players.csv').then(parseCsv),
  text('data/characters.csv').then(parseCsv),
]);
const badRigs = characters.filter((c) => !RIGS[c.rig]).map((c) => `${c.id}:${c.rig}`);
check('characters.csv rigs exist', badRigs.length === 0, badRigs.join(', '));
check('teams count', teams.length === 12, `${teams.length}`);
check('fixtures complete', fixtures.length === 66, `${fixtures.length} (expect 66)`);
const mdCounts = {};
for (const f of fixtures) mdCounts[f.matchday] = (mdCounts[f.matchday] ?? 0) + 1;
check('fixtures per matchday', Object.keys(mdCounts).length === 11
  && Object.values(mdCounts).every((n) => n === 6), JSON.stringify(mdCounts));
const numbers = players.map((p) => Number(p.number));
check('player numbers valid', numbers.every(Number.isInteger)
  && new Set(numbers).size === numbers.length, numbers.join(', '));

// --------------------------------------------------- shared timing builder
const fakeScript = {
  fps: 30, totalFrames: 2400, endCardFrame: 2328, episode: 1, subtitles: 'ms',
  hook: { text: 'a b c', frames: 45 },
  matchday: null, opponent: null,
  scenes: [{
    n: 1, set: 'office', fromFrame: 0, toFrame: 300, heading: 'Test',
    shotList: ['Wide', 'Close', 'Low'],
    shot: 'Wide', cast: [
      { kind: 'owner', id: 'owner', mark: 0 },
      { kind: 'exec', id: 'daniel', mark: 1 },
      { kind: 'player', id: 'azam', number: 7, mark: 2 },
    ],
  }],
  lines: [
    { id: 't01', scene: 1, speaker: 'owner', text: 'one two three four five six seven', fromFrame: 0, toFrame: 120, audioFrames: 100 },
    { id: 't02', scene: 1, speaker: 'narrator', text: 'y', fromFrame: 120, toFrame: 240, audioFrames: 100 },
  ],
};
const timings = buildEpisodeTimings(fakeScript);
const castOf = (seg) => Object.fromEntries(seg.cast.map((a) => [a.id ?? a.kind, a.clip]));
const t01Segs = timings.SEGMENTS.filter((s) => s.key.startsWith('t01'));
const t02Segs = timings.SEGMENTS.filter((s) => s.key.startsWith('t02'));
const seg1 = castOf(t01Segs[0]);
const seg2 = castOf(t02Segs[0]);
check('timing: speaker talks, listeners listen',
  seg1.owner === 'talk' && seg1.daniel === 'listen' && seg1.azam === undefined,
  JSON.stringify(seg1));
check('timing: narration keeps authored clips', seg2.owner === undefined && seg2.daniel === undefined, JSON.stringify(seg2));

const cadence = config.format.cutCadenceSeconds ?? 2.5;
const tooLong = timings.SEGMENTS.filter((s) => (s.toFrame - s.fromFrame) / 30 > cadence + 0.05);
check('timing: beat cuts stay within cadence', tooLong.length === 0
  && timings.SEGMENTS.length > 2,
  `${timings.SEGMENTS.length} segments, max ${Math.max(...timings.SEGMENTS.map((s) => (s.toFrame - s.fromFrame) / 30)).toFixed(2)}s`);
check('timing: beats cycle shotList angles',
  new Set(t01Segs.map((s) => s.shot)).size >= 2 && t01Segs.every((s, i) => i === 0 || s.timeOffset === s.fromFrame),
  t01Segs.map((s) => s.shot).join(', '));
check('timing: cut markers generated', timings.CUTS.length === timings.SEGMENTS.length - 1
  && timings.CUTS.every((c) => c.at > 0 && (c.kind === 'scene' || c.kind === 'angle')),
  `${timings.CUTS.length} cuts`);
const whooshMode = config.format.cutWhoosh ?? 'scene';
const expectedWhooshes = whooshMode === 'none' ? 0 : timings.CUTS
  .filter((c) => whooshMode === 'all' || c.kind === 'scene').length;
check('timing: whoosh cues follow format.cutWhoosh',
  timings.SFX_CUES.filter((c) => c.file === 'whoosh').length === expectedWhooshes,
  `${timings.SFX_CUES.length} cues (${whooshMode})`);

const maxWords = config.format.captions?.maxWords ?? 3;
const chunks = timings.CAPTION_CHUNKS;
const words = chunks.map((c) => c.text).join(' ');
check('timing: caption chunks cover the line',
  words === 'one two three four five six seven y'
  && chunks.every((c) => c.end > c.start && c.text.split(/\s+/).length <= maxWords),
  `${chunks.length} chunks`);
const t01Chunks = chunks.filter((c) => c.lineId === 't01');
check('timing: caption chunks span the line audio',
  t01Chunks[0].start === 0 && t01Chunks.at(-1).end === 100
  && t01Chunks.every((c, i) => i === 0 || c.start === t01Chunks[i - 1].end),
  `${t01Chunks.length} chunks -> ${t01Chunks.at(-1)?.end}f`);
check('timing: status strip cells derived',
  timings.STATUS_CELLS.length >= 2 && timings.STATUS_CELLS.some((c) => c.label === 'EPISOD'),
  timings.STATUS_CELLS.map((c) => `${c.label}:${c.value}`).join(' | '));
const matchTimings = buildEpisodeTimings({
  ...fakeScript,
  scenes: [{ ...fakeScript.scenes[0], hud: { scorebug: true } }],
});
check('timing: status strip shows only on match/league scenes',
  !timings.statusStripVisibleAt(0) && timings.statusStripOpacityAt(0) === 0
  && matchTimings.statusStripVisibleAt(0) && matchTimings.statusStripVisibleAt(150)
  && matchTimings.statusStripOpacityAt(150) > 0
  && !matchTimings.statusStripVisibleAt(matchTimings.ENDCARD_FROM),
  `story=${timings.statusStripVisibleAt(0)} match=${matchTimings.statusStripVisibleAt(150)}`);

// ------------------------------------------------- match sim & new animation API
check('matchsim: shot flight is distance-based and clamped',
  computeShotFrames([0, 0.11, 0], [6, 0.5, 0], 'header') > computeShotFrames([0, 0.11, 0], [6, 0.5, 0], 'volley')
  && computeShotFrames([0, 0.11, 0], [3, 0.11, 0], 'kick') === 11
  && computeShotFrames([0, 0.11, 0], [80, 0.11, 0], 'kick') === 42
  && goalNetFrames({ flightFrames: 20, ballFrom: [0, 0, 0], ballTo: [1, 0, 0] }) === KICK_CONTACT + 20,
  `header=${computeShotFrames([0, 0.11, 0], [6, 0.5, 0], 'header')} volley=${computeShotFrames([0, 0.11, 0], [6, 0.5, 0], 'volley')}`);
check('matchsim: seeded PRNG is deterministic', mulberry32(42)() === mulberry32(42)() && mulberry32(42)() !== mulberry32(43)());

const simCast = Array.from({ length: 22 }, (_, i) => ({
  x: (i % 11 - 5) * 3, z: (i % 3 - 1) * 8, club: i >= 11 ? 'Opp' : undefined, number: (i % 11) + 1,
}));
const simSpec = {
  seed: 42, formationHome: '4-4-2', formationAway: '4-3-3', play: 'counter_attack_right',
  passChain: [7, 11, 9], pressIntensity: 0.7,
  finish: { type: 'volley', atLocalFrame: 54, target: [34.9, 1.8, -1.2] },
};
const bake1 = bakeMatchSim(simSpec, simCast, 180);
const bake2 = bakeMatchSim(simSpec, simCast, 180);
check('matchsim: pre-bake is deterministic and finite',
  JSON.stringify(bake1.frames) === JSON.stringify(bake2.frames)
  && bake1.frames.length === 181
  && bake1.frames.every((f) => f.actors.every((a) => Number.isFinite(a.x) && Number.isFinite(a.z) && Number.isFinite(a.cumDist))
    && [f.ball.x, f.ball.y, f.ball.z].every(Number.isFinite)),
  `contact=${bake1.contactFrame} net=${bake1.netFrame}`);
check('matchsim: ball travels pass chain then finishes',
  bake1.contactFrame === 54 + KICK_CONTACT
  && Math.abs(bake1.frames[bake1.netFrame].ball.x - 34.9) < 1
  && bake1.frames.at(-1).ball.y >= 0.11 - 1e-9,
  `ball@net=${bake1.frames[bake1.netFrame].ball.x.toFixed(2)}`);

// Unified build-up -> goal through the shared timings builder.
const goalSpec = {
  scorer: 2, keeper: 3, keeperDive: 'right', atLocalFrame: 54, scorerClip: 'volley',
  celebrateClip: 'roar', ballFrom: [29, 0.6, 0.8], ballTo: [34.9, 1.4, -1.2], arc: 0.3,
};
const goalReplaySpec = { camera: 'stadium.goalReverse', fromLocal: 40, toLocal: 90, speed: 0.6, frames: 30 };
const goalTimings = buildEpisodeTimings({
  ...fakeScript, totalFrames: 3000, endCardFrame: 2928,
  scenes: [{
    n: 1, set: 'stadium', fromFrame: 0, toFrame: 600, heading: 'Goal',
    shotList: ['Wide', 'Close', 'Low'], shot: 'Wide', goal: goalSpec, goalShot: 'Wide', goalSecondCamera: 'Close',
    goalReplay: goalReplaySpec, matchSim: simSpec, trackBall: 0.65, shake: true,
    ball: { keys: [[0, 16, 0.11, -4], [28, 22, 0.11, 0], [54 + KICK_CONTACT, 29, 0.6, 0.8]] },
    hud: { scorebug: true },
    cast: [
      { kind: 'player', id: 'p7', number: 7, position: [16, -4] },
      { kind: 'player', id: 'p11', number: 11, position: [22, 0] },
      { kind: 'player', id: 'p9', number: 9, position: [28.5, 0.8] },
      { kind: 'player', id: 'gk', number: 1, club: 'Opp', position: [33, 0] },
      { kind: 'player', id: 'd4', number: 4, club: 'Opp', position: [30, -3] },
      { kind: 'player', id: 'd5', number: 5, club: 'Opp', position: [30, 3] },
    ],
  }],
  lines: [{ id: 'g01', scene: 1, speaker: 'narrator', text: 'gol', fromFrame: 0, toFrame: 600, audioFrames: 550 }],
  scoreEvents: [{ afterLine: 'g01', home: 1, away: 0 }],
});
const kickCue = goalTimings.SFX_CUES.find((c) => c.file === 'kick');
const netCue = goalTimings.SFX_CUES.find((c) => c.file === 'net');
check('timing: kick SFX locks to contact, net SFX to computed flight',
  kickCue?.frame === goalSpec.atLocalFrame + KICK_CONTACT
  && netCue?.frame === goalSpec.atLocalFrame + goalNetFrames(goalSpec),
  `kick=${kickCue?.frame} net=${netCue?.frame}`);
check('timing: segments carry matchSim/trackBall/ball build-up',
  goalTimings.SEGMENTS[0].matchSim === simSpec
  && goalTimings.SEGMENTS[0].trackBall === 0.65
  && goalTimings.SEGMENTS[0].ball?.keys?.length === 3
  && goalTimings.scorebugAt(goalSpec.atLocalFrame + goalNetFrames(goalSpec))?.home === 1,
  `segs=${goalTimings.SEGMENTS.length}`);
const replaySeg = goalTimings.SEGMENTS.find((s) => s.replay);
check('timing: goal replay remaps a window between celebration and close',
  replaySeg?.replay?.speed === 0.6 && replaySeg.replay.from === 40
  && replaySeg.goal && replaySeg.trackBall === 0,
  replaySeg ? `${replaySeg.key} ${replaySeg.fromFrame}-${replaySeg.toFrame}` : 'missing');

// Per-line cadence: the build-up before a goal can cut faster than the default.
const cadenceScript = (lineCadence) => ({
  ...fakeScript, totalFrames: 400, endCardFrame: 328, scoreEvents: [],
  scenes: [{ n: 1, set: 'stadium', fromFrame: 0, toFrame: 300, heading: 'X',
    shotList: ['Wide', 'Close', 'Low'], shot: 'Wide', lineCadence,
    cast: [{ kind: 'owner', position: [0, 0] }, { kind: 'coach', position: [2, 0] }], hud: {} }],
  lines: [{ id: 'a', scene: 1, speaker: 'narrator', text: 'x', fromFrame: 0, toFrame: 300, audioFrames: 290 }],
});
const slowBeats = buildEpisodeTimings(cadenceScript(undefined)).SEGMENTS.length;
const fastBeats = buildEpisodeTimings(cadenceScript({ a: 1.0 })).SEGMENTS.length;
check('timing: lineCadence tightens a line', fastBeats > slowBeats, `${slowBeats} -> ${fastBeats}`);

// Tableau determinism: out-of-order rendering matches in-order rendering.
{
  const fakeRenderer = { render() {} };
  const tab = createTableau(fakeRenderer, {
    width: 1080, height: 1920, set: 'stadium', shot: 0, durationFrames: 300, sceneFrames: 300,
    cast: goalTimings.SEGMENTS[0].cast, goal: goalSpec, ball: goalTimings.SEGMENTS[0].ball,
    matchSim: simSpec, trackBall: 0.65,
  });
  try {
    const snap = () => JSON.stringify({
      a: tab.actors.map((x) => [x.app.group.position.x, x.app.group.position.z, x.app.group.rotation.y]),
      b: tab.ball ? [tab.ball.position.x, tab.ball.position.y, tab.ball.position.z] : null,
    });
    tab.render(120); const at120 = snap();
    tab.render(0); tab.render(45); tab.render(299); tab.render(120);
    check('tableau: out-of-order frames are identical (pure f(frame))', snap() === at120);
    let finite = true;
    for (const f of [0, 30, 62, 80, 120, 200, 299]) {
      tab.render(f);
      if (tab.ball && ![tab.ball.position.x, tab.ball.position.y, tab.ball.position.z].every(Number.isFinite)) finite = false;
      if (!tab.actors.every((x) => Number.isFinite(x.app.group.position.x))) finite = false;
    }
    check('tableau: unified volley goal stays finite at every beat', finite);
  } finally { tab.dispose(); }
}

// Rail camera + ball-contact events: both are pure scene-frame behaviour.
{
  const fakeRenderer = { render() {} };
  const mk = (events) => createTableau(fakeRenderer, {
    width: 1080, height: 1920, set: 'stadium',
    camera: { position: [0, 2, 20], target: [0, 1, 0], fov: 45, followBallX: 1 },
    durationFrames: 120, sceneFrames: 120,
    cast: [{ kind: 'player', id: 'p7', number: 7, position: [0, 0], clip: 'idle' }],
    ball: { keys: [[0, 0, 0.11, 0], [60, 10, 0.11, 0], [120, 10, 0.11, 0]], events },
  });
  const withEvent = mk([{ frame: 40, actor: 0, clip: 'pass' }]);
  const without = mk([]);
  try {
    withEvent.render(60);
    const rail = withEvent.camera.position.x;
    withEvent.render(55);
    const posed = withEvent.actors[0].app.parts.rightLeg.rotation.x;
    withEvent.render(90);
    const recovered = withEvent.actors[0].app.parts.rightLeg.rotation.x;
    without.render(55);
    const idlePosed = without.actors[0].app.parts.rightLeg.rotation.x;
    without.render(90);
    const idleRecovered = without.actors[0].app.parts.rightLeg.rotation.x;
    check('tableau: follow rail keeps the ball framed', Math.abs(rail - 10) < 1.5,
      `camera.x=${rail.toFixed(2)}`);
    check('tableau: ball contact plays then releases its clip',
      Math.abs(posed - idlePosed) > 0.05 && Math.abs(recovered - idleRecovered) < 1e-6,
      `pass=${posed.toFixed(2)} idle=${idlePosed.toFixed(2)}`);
  } finally { withEvent.dispose(); without.dispose(); }
}

// Stadium impact: pegboard score, net ripple reset, crowd pop reset.
{
  const app = new SETS.stadium(null, { score: [3, 1] });
  try {
    const net = app._nets?.[1] ?? app._nets?.[0];
    const rest = net ? Float32Array.from(net.geometry.getAttribute('position').array) : null;
    app.setNetImpact([34.9, 1.2, 0], 0.05, [1, 0, 0]);
    const displaced = net ? net.geometry.getAttribute('position').array.some((v, i) => Math.abs(v - rest[i]) > 1e-4) : false;
    app.setNetImpact([34.9, 1.2, 0], -1);
    const resetOk = net ? net.geometry.getAttribute('position').array.every((v, i) => v === rest[i]) : false;
    const crowd = app._crowd?.[0];
    const before = crowd ? crowd.mesh.instanceMatrix.array[13] : 0;
    app.setCrowdExcitement(0.2, 'home');
    const popped = crowd ? Math.abs(crowd.mesh.instanceMatrix.array[13] - crowd.base[13]) > 1e-5 : false;
    app.setCrowdExcitement(-1, 'home');
    const crowdReset = crowd ? crowd.mesh.instanceMatrix.array[13] === crowd.base[13] : false;
    check('stadium: score option, net ripple and crowd pop are pure/resetting',
      Boolean(net && displaced && resetOk && popped && crowdReset && before === crowd.base[13]),
      `nets=${app._nets?.length}`);
  } finally { app.dispose(); }
}

// ------------------------------------------- episode format (Ep3 match format)
// Match scenes carry only the players near the action; goal close cameras
// must sit far enough from the scorer to read in portrait (fov ~32-40).
{
  const epDirs = (await readdir(path.join(ROOT, 'episodes')))
    .filter((x) => x.startsWith('episode-')).sort();
  const formatDamage = [];
  for (const dir of epDirs) {
    let script;
    try { script = await json(`episodes/${dir}/audio-script.json`); } catch { continue; }
    for (const s of script.scenes ?? []) {
      const matchSet = ['stadium', 'away_stadium', 'training_ground'].includes(s.set);
      if (matchSet && (s.cast?.length ?? 0) > 14) {
        formatDamage.push(`${dir} S${s.n}: cast ${s.cast.length} > 14`);
      }
      if (s.goal && (s.cast?.length ?? 0) > 8) {
        formatDamage.push(`${dir} S${s.n}: goal cast ${s.cast.length} > 8`);
      }
      if (s.goal && s.goalCloseCamera) {
        try {
          const cam = resolveCamera(s.set, s.goalCloseCamera);
          const [px, py, pz] = cam.position;
          const [bx, by, bz] = s.goal.ballFrom;
          const dist = Math.hypot(px - bx, py - by, pz - bz);
          if (!(dist >= 3.5)) formatDamage.push(`${dir} S${s.n}: close camera ${dist.toFixed(2)}m < 3.5m`);
        } catch (err) {
          formatDamage.push(`${dir} S${s.n}: ${err.message}`);
        }
      }
      // Ball staging: no ping-pong circuit (the same spot revisited in a later
      // run) and the ball may only pass the keeper for a short save beat.
      const ballKeys = s.ball?.keys;
      if (Array.isArray(ballKeys) && ballKeys.length > 1) {
        const runs = {};
        let prev = null;
        for (const e of ballKeys) {
          const p = `${e[1].toFixed(2)},${e[3].toFixed(2)}`;
          if (p !== prev) runs[p] = (runs[p] ?? 0) + 1;
          prev = p;
        }
        const revisited = Object.entries(runs).filter(([, n]) => n > 1);
        if (revisited.length) {
          formatDamage.push(`${dir} S${s.n}: ball revisits ${revisited[0][0]} in ${revisited[0][1]} runs`);
        }
        const keeperIdx = s.goal ? s.goal.keeper : (s.cast ?? []).findIndex((a) => a.club && a.number === 1);
        if (keeperIdx >= 0 && s.cast?.[keeperIdx]) {
          let nearRun = 0, maxNear = 0;
          for (let f = 0; f <= ballKeys.at(-1)[0]; f++) {
            const { cast, ball } = sampleScenePositions(s, f);
            const k = cast[keeperIdx];
            if (ball && k && Math.hypot(ball[0] - k.x, ball[2] - k.z) < 2.5) { nearRun += 1; maxNear = Math.max(maxNear, nearRun); } else nearRun = 0;
          }
          if (maxNear > 24) formatDamage.push(`${dir} S${s.n}: ball dwells ${(maxNear / 30).toFixed(1)}s at the keeper`);
        }
      }
      // Goal cameras in the home stadium must clear the goal net box
      // (x 34.2..40.8, |z| < 3.8) and the 7 m ball-stop fence at x = +-42.8
      // (spans |z| < 13.2), or net mesh lines cross the whole frame.
      if (s.goal && s.set === 'stadium') {
        for (const ref of [s.goalShot, s.goalSecondCamera, s.goalCloseCamera, s.goalReplay?.camera]) {
          if (!ref) continue;
          try {
            const [px, py, pz] = resolveCamera('stadium', ref).position;
            const ax = Math.abs(px);
            const inNet = ax > 34.2 && ax < 40.8 && Math.abs(pz) < 3.8;
            const behindFence = ax > 42.8 && ax < 60 && Math.abs(pz) < 13.2 && py < 7.4;
            if (inNet || behindFence) {
              formatDamage.push(`${dir} S${s.n}: camera ${ref} sits in the ${inNet ? 'goal net' : 'ball-stop fence'}`);
            }
          } catch (err) {
            formatDamage.push(`${dir} S${s.n}: ${ref} ${err.message}`);
          }
        }
      }
    }
  }
  check('episode format: cast caps, close cameras, cast/ball staging',
    formatDamage.length === 0, formatDamage.slice(0, 4).join('; '));
}

// ------------------------------------------- analysis overlays + goal banners
// Scenes that declare `analysis` must yield a non-empty radar window inside
// the scene, and the pure pitch sampler must return finite positions/ball.
{
  const damage = [];
  // Use the locked script (.js) — it carries the measured fromFrame/toFrame.
  const ep5 = (await import('../../episodes/episode-5/audio-script.js')).default;
  const timings = buildEpisodeTimings(ep5);
  const goalScenes = ep5.scenes.filter((s) => s.goal);
  if (timings.GOALS.length !== goalScenes.length) {
    damage.push(`goals ${timings.GOALS.length} != scenes ${goalScenes.length}`);
  }
  for (const g of timings.GOALS) {
    if (!g.label || !Number.isFinite(g.frame)) damage.push(`goal payload invalid S${g.sceneN}`);
  }
  const analysisScenes = ep5.scenes.filter((s) => s.analysis);
  if (timings.ANALYSES.length !== analysisScenes.length) {
    damage.push(`analyses ${timings.ANALYSES.length} != scenes ${analysisScenes.length}`);
  }
  for (const a of timings.ANALYSES) {
    if (a.durationInFrames < 15) damage.push(`${a.key} too short (${a.durationInFrames}f)`);
    if (a.fromFrame < a.scene.fromFrame || a.fromFrame + a.durationInFrames > a.scene.toFrame) {
      damage.push(`${a.key} escapes scene bounds`);
    }
    for (const lf of [0, Math.floor((a.durationInFrames) / 2), a.durationInFrames]) {
      const local = a.fromFrame - a.scene.fromFrame + lf;
      const { cast, ball } = sampleScenePositions(a.scene, local);
      if (!cast.every((c) => Number.isFinite(c.x) && Number.isFinite(c.z))) {
        damage.push(`${a.key} non-finite cast at local ${local}`);
      }
      if (ball && !ball.every(Number.isFinite)) damage.push(`${a.key} non-finite ball at local ${local}`);
    }
  }
  check('analysis overlays: radar windows + goal banner payloads derived',
    damage.length === 0, damage.slice(0, 4).join('; '));
}

console.log(`\n${failed === 0 ? 'PASS' : 'FAIL'}  ${failed === 0 ? 'all contract tests passed' : `${failed} failed`}`);
process.exitCode = failed === 0 ? 0 : 1;
