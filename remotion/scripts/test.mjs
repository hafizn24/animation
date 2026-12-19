#!/usr/bin/env node
// Fast contract tests — no rendering, no network. Run with `npm test`.
// Covers the cheap-to-check invariants that used to fail only at render time:
//   - every configured set builds, disposes and has valid shots/marks
//   - every cast kind has a rig that follows the rig contract
//   - shot preset names belong to configured sets and resolve
//   - index.html lists every set and rig (viewer stays in sync)
//   - the shared timing builder is driven by config (listen/talk clips)
//   - data CSVs are parseable and match the config
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SETS, RIGS } from '../src/shared/TableauDirector.js';
import { SHOT_PRESETS, resolveCamera } from '../src/shared/shotPresets.js';
import { buildEpisodeTimings } from '../src/shared/episodeTimings.js';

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

console.log(`\n${failed === 0 ? 'PASS' : 'FAIL'}  ${failed === 0 ? 'all contract tests passed' : `${failed} failed`}`);
process.exitCode = failed === 0 ? 0 : 1;
