#!/usr/bin/env node
// Scaffold the next Buluh FC episode from the approved Episode 13 format.
//
// Usage:
//   node remotion/scripts/new-episode.mjs 14 --title "Separuh Musim, Separuh Harapan"
//   node remotion/scripts/new-episode.mjs 14 --title "..." --matchday 7
//   node remotion/scripts/new-episode.mjs 14 --title "..." --dry-run
//
// The fixture result, opponent and table snapshot are derived from
// data/fixtures.csv + remotion/src/data/standings.json. Never hand-type them.
// The generated composition is a thin wrapper over the shared engine; the
// generated files are a starting point: author the manuscript and
// audio-script.json, run TTS + retime, then fill story/continuityOpen in
// episodes/story-compliance.json before the checker will pass.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const LEDGER_PATH = path.join(ROOT, 'episodes/story-compliance.json');
const ROOT_FILE = path.join(ROOT, 'remotion/src/Root.jsx');

const fail = (message) => {
  console.error(`FAIL  ${message}`);
  process.exit(1);
};

const parseCsv = (text) => {
  const [head, ...rows] = text.trim().split(/\r?\n/);
  const keys = head.split(',').map((k) => k.trim());
  return rows.filter(Boolean).map((row) => Object.fromEntries(
    row.split(',').map((v, i) => [keys[i], v.trim()]),
  ));
};

const pathExists = async (target) => {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
};

// ------------------------------------------------------------------ CLI
const argv = process.argv.slice(2);
let episode = null;
let title = null;
let matchdayArg = null;
let dryRun = false;

for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === '--dry-run') {
    dryRun = true;
  } else if (arg === '--title') {
    title = argv[++i];
  } else if (arg === '--matchday') {
    matchdayArg = Number(argv[++i]);
  } else if (arg.startsWith('--')) {
    fail(`unknown option ${arg}`);
  } else if (episode == null) {
    episode = Number(arg);
  } else {
    fail(`unexpected argument ${arg}`);
  }
}

if (!Number.isInteger(episode) || episode < 1) fail('episode must be an integer, e.g. 14');
if (!title || !title.trim()) fail('--title "Episode title" is required');
title = title.trim();
if (matchdayArg != null && (!Number.isInteger(matchdayArg) || matchdayArg < 1 || matchdayArg > 11)) {
  fail('--matchday must be an integer between 1 and 11');
}

// ------------------------------------------------------------------ data
const [ledgerText, standings, fixturesText, rootCode] =
  await Promise.all([
    readFile(LEDGER_PATH, 'utf8'),
    readFile(path.join(ROOT, 'remotion/src/data/standings.json'), 'utf8').then(JSON.parse),
    readFile(path.join(ROOT, 'data/fixtures.csv'), 'utf8'),
    readFile(ROOT_FILE, 'utf8'),
  ]);

const ledger = JSON.parse(ledgerText);
const fixtures = parseCsv(fixturesText);
const canon = ledger.canon;

const latest = [...ledger.episodes].sort((a, b) => a.episode - b.episode).at(-1);
if (!latest) fail('episodes/story-compliance.json has no episodes to continue from');
if (!Number.isInteger(latest.debtRm)) {
  fail(`ledger episode ${latest.episode} has no debtRm — add it before scaffolding episode ${episode}`);
}
if (episode !== latest.episode + 1) {
  fail(`expected episode ${latest.episode + 1}, got ${episode} (episodes must be created in order)`);
}
if (await pathExists(path.join(ROOT, 'episodes', `episode-${episode}`))) {
  fail(`episodes/episode-${episode} already exists`);
}
if (await pathExists(path.join(ROOT, 'remotion/src', `Episode${episode}`))) {
  fail(`remotion/src/Episode${episode} already exists`);
}

let matchday = null;
if (matchdayArg != null) {
  if (latest.matchday == null) fail('previous episode is post-season; omit --matchday');
  if (matchdayArg !== latest.matchday + 1) {
    fail(`expected matchday ${latest.matchday + 1}, got ${matchdayArg}`);
  }
  matchday = matchdayArg;
} else if (latest.matchday != null && latest.matchday < canon.league.matches) {
  matchday = latest.matchday + 1;
}

let fixture = null;
if (matchday != null) {
  fixture = fixtures.find((f) => Number(f.matchday) === matchday
    && (f.team_a === canon.club || f.team_b === canon.club));
  if (!fixture) fail(`no Buluh fixture at MD${matchday} in data/fixtures.csv`);
}

const buluhIsHome = fixture?.team_a === canon.club;
const home = fixture ? Number(buluhIsHome ? fixture.score_a : fixture.score_b) : null;
const away = fixture ? Number(buluhIsHome ? fixture.score_b : fixture.score_a) : null;
const opponent = fixture ? (buluhIsHome ? fixture.team_b : fixture.team_a) : null;
const buluhRow = matchday == null ? null : standings[String(matchday)]?.find((r) => r.club === canon.club);
if (matchday != null && !buluhRow) fail(`standings.json has no Buluh row at MD${matchday}`);

const result = matchday == null ? null : { home, away };
const tableAfter = matchday == null ? null : { pos: buluhRow.pos, p: buluhRow.p, pts: buluhRow.pts };
const leagueMatchesLeft = matchday == null ? 0 : canon.league.matches - buluhRow.p;

// ------------------------------------------------------------------ authored skeletons
const record = {
  episode,
  title,
  matchday,
  opponent,
  result,
  tableAfter,
  leagueMatchesLeft,
  debtRm: latest.debtRm,
  audioScript: `episodes/episode-${episode}/audio-script.json`,
  story: [],
  continuityOpen: [],
};

const scriptCanon = {
  debtRm: latest.debtRm,
  captaincyVacant: episode < canon.captaincy.awardedEpisode,
  karimAppears: canon.karim.appears,
};
if (matchday != null) scriptCanon[`BuluhAfterMd${matchday}`] = tableAfter;

const scriptJson = {
  episode,
  title,
  matchday,
  opponent,
  result: result ? `${result.home}-${result.away}` : null,
  status: 'draft',
  fps: 30,
  width: 1080,
  height: 1920,
  language: 'ms',
  subtitles: 'ms',
  format: 'owner-perspective 80% narration / 20% dialogue (Owner+Coach only), '
    + 'held tableaux, TV angle cut per line (~5s), goal montage',
  cast: {
    narrator: { voice: 'voice_1', speed: 1.15, label: null, narration: true },
    owner: { voice: 'voice_4', speed: 1.0, label: 'PEMILIK' },
    coach: { voice: 'voice_2', speed: 1.08, label: 'JURULATIH' },
  },
  hook: { text: 'TODO', frames: 45 },
  canon: scriptCanon,
  lines: [],
  scenes: [],
  scoreEvents: [],
  clubKits: {},
};

const bootstrap = { ...scriptJson, status: 'scaffold', endCardFrame: 0, totalFrames: 72 };

const previousHandoff = latest.continuityOpen?.length
  ? latest.continuityOpen.map((line) => `- ${line}`).join('\n')
  : '- (previous episode has no continuityOpen yet)';
const factLine = matchday == null
  ? 'Post-season episode — no matchday. Follow the CONTINUATION arc.'
  : `Matchday ${matchday}: Buluh FC vs ${opponent} — ${home}–${away} target. `
    + `After: position ${tableAfter.pos}, ${tableAfter.p}P, ${tableAfter.pts} pts; `
    + `${leagueMatchesLeft} league matches left.`;
const goalNote = matchday == null
  ? 'Post-season: replace the goal scenes with this episode\'s beats; no goal scenes are required.'
  : 'One scene per goal, including conceded goals. A conceded goal uses the same beat: '
    + 'put the opponent in the cast (with its club), point goal.scorer at that entry, '
    + 'and give the Buluh keeper a dejected clip.';

const manuscript = `# EPISOD ${episode} — ${title.toUpperCase()}

${factLine} Format: Episode 13 v4 owner-perspective — ~80% narration / ~20%
Owner+Coach dialogue, held tableaux, TV angle cut per line (~5s), goal montage only
on goal beats. Target 60–75s.

## Story intake (read first, do not ask the user)

- Canon: debt RM${latest.debtRm.toLocaleString('en-US')}; ${scriptCanon.captaincyVacant
  ? `captaincy vacant until Episode ${canon.captaincy.awardedEpisode}`
  : `captaincy held by ${canon.captaincy.awardedTo}`}; Karim departed and never appears.
- Previous handoff:
${previousHandoff}
- Title, matchday, result and cliffhanger: files/CONTINUATION.md → Episode ${episode}.
- Fixture truth: data/fixtures.csv. Never invent a result, opponent or table position.
- Table snapshot: remotion/src/data/standings.json (already generated).

## Scene shape (default; adapt only when the story needs it)

1. PEJABAT KELAB — the owner faces the episode's new problem. Hook overlay.
2. BILIK PERSALINAN — the decision is stated in front of the squad/coach.
3–6. STADIUM — match beats and goal scenes. ${goalNote}
7. STADIUM — final whistle / immediate aftermath.
8. BILIK PERSALINAN — quiet aftermath and the cliffhanger.

## SCENE 1 — PEJABAT KELAB, PAGI

VISUAL: ...
HUD: Hook "TODO" (0–1.5s) · debt ticker · letter/table insert if any
SFX/BGM: paper at frame 0 · office bed

NARATOR (V.O.)
...

## SCENE 2 — BILIK PERSALINAN, SEBELUM LATIHAN

VISUAL: ...
HUD: debt ticker
SFX/BGM: locker-room bed

PEMILIK
...

JURULATIH
...

## SCENE 3 — STADIUM, PERLAWANAN

VISUAL: ...
HUD: scorebug 0–0
SFX/BGM: match bed

NARATOR (V.O.)
...

## SCENE 4 — STADIUM, GOL

VISUAL: kicker left, net right; cut to the celebration after the net
HUD: scorebug · SFX kick, net
GOAL: scorer, atLocalFrame, ballFrom, ballTo, goalSecondCamera

NARATOR (V.O.)
...

## SCENE 5 — STADIUM, GOL

VISUAL: ...
HUD: scorebug · SFX kick, net

NARATOR (V.O.)
...

## SCENE 6 — STADIUM, GOL

VISUAL: ...
HUD: scorebug · SFX kick, net, crowd

NARATOR (V.O.)
...

## SCENE 7 — STADIUM, WISEL AKHIR

VISUAL: ...
HUD: scorebug until the whistle
SFX/BGM: whistle, triumph bed

NARATOR (V.O.)
...

## SCENE 8 — BILIK PERSALINAN, MALAM

VISUAL: owner alone or with the coach; debt ticker; front-facing coverage
HUD: debt ticker
SFX/BGM: locker-room bed

NARATOR (V.O.)
...

## Machine-readable checklist (audio-script.json)

- [ ] \`cast\`: narrator voice_1, owner voice_4, coach voice_2; labels PEMILIK/JURULATIH.
- [ ] \`hook\`: 3–5 words, frames 45.
- [ ] \`lines\`: ids \`e${episode}_01\` … in scene order; speaker + text (+ ttsText for numbers).
- [ ] \`scenes\`: heading, set, shotList (≥2 for multi-line scenes), cast, push.
- [ ] \`hud.debt\` on office/dressing scenes; \`hud.scorebug\` on match scenes;
      \`hud.standings\` on the scene with the table card.
- [ ] \`goal\`: scorer, atLocalFrame, ballFrom, ballTo, goalSecondCamera on each goal scene.
- [ ] \`scoreEvents\`: 0–0 first, then one event per goal after its line.
- [ ] \`clubKits\`: a distinct palette for the opponent.
- [ ] \`canon.BuluhAfterMd<matchday>\`: pos/p/pts from the table snapshot (match episodes only).

## Pipeline

\`\`\`bash
npm run episode -- tts ${episode}
npm run episode -- retime ${episode}
npm run episode -- check ${episode}
npm run episode -- still ${episode} --frame=0
npm run episode -- render ${episode}
\`\`\`

The checker fails until \`story\` and \`continuityOpen\` are filled in
episodes/story-compliance.json and the audio script is locked by retime.py.
`;

// ------------------------------------------------------------------ composition
const composition = `// Episode ${episode} — thin wrapper over the shared engine.
// TODO: add episode-specific inserts and tune shots/SFX after authoring.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../episodes/episode-${episode}/audio-script.js';

export const EPISODE_${episode}_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

// Episode-specific inserts, e.g. a letter/table/newspaper card:
// { key: 'insert', from: timings.ALL_LINES[1].fromFrame, durationInFrames: 120, node: <Card /> }
const INSERTS = [];

export const Episode${episode}Composition = () => (
  <EpisodeComposition episode={${episode}} timings={timings} inserts={INSERTS} />
);
`;

// ------------------------------------------------------------------ wiring
const replaceOnce = (text, from, to, label) => {
  if (!text.includes(from)) fail(`template patch failed: ${label}`);
  return text.replace(from, to);
};
const importLine = `import { Episode${episode}Composition, EPISODE_${episode}_FRAMES }`
  + ` from './Episode${episode}/Episode${episode}Composition.jsx';`;
if (rootCode.includes(`id="Episode${episode}"`)) fail(`Root.jsx already has Episode${episode}`);
let nextRoot = replaceOnce(rootCode,
  "import { Composition } from 'remotion';\n",
  `import { Composition } from 'remotion';\n${importLine}\n`, 'Root import');
const compositionBlock = [
  '    <Composition',
  `      id="Episode${episode}"`,
  `      component={Episode${episode}Composition}`,
  `      durationInFrames={EPISODE_${episode}_FRAMES}`,
  '      fps={30}',
  '      width={1080}',
  '      height={1920}',
  '    />',
].join('\n');
nextRoot = replaceOnce(nextRoot, '  </>\n);', `${compositionBlock}\n  </>\n);`, 'Root composition');

const formatRecord = (entry) => {
  const nullOr = (value) => (value == null ? 'null' : JSON.stringify(value));
  return [
    '    {',
    `      "episode": ${entry.episode},`,
    `      "title": ${JSON.stringify(entry.title)},`,
    `      "matchday": ${entry.matchday == null ? 'null' : entry.matchday},`,
    `      "opponent": ${nullOr(entry.opponent)},`,
    `      "result": ${entry.result == null
      ? 'null' : `{ "home": ${entry.result.home}, "away": ${entry.result.away} }`},`,
    `      "tableAfter": ${entry.tableAfter == null
      ? 'null' : `{ "pos": ${entry.tableAfter.pos}, "p": ${entry.tableAfter.p}, "pts": ${entry.tableAfter.pts} }`},`,
    `      "leagueMatchesLeft": ${entry.leagueMatchesLeft},`,
    `      "debtRm": ${entry.debtRm},`,
    `      "audioScript": ${JSON.stringify(entry.audioScript)},`,
    '      "story": [],',
    '      "continuityOpen": []',
    '    }',
  ].join('\n');
};

const episodesEnd = ledgerText.lastIndexOf('\n  ]\n}');
if (episodesEnd < 0) fail('cannot find the episodes array in episodes/story-compliance.json');
const beforeEpisodes = ledgerText.slice(0, episodesEnd);
const afterEpisodes = ledgerText.slice(episodesEnd);
const separator = beforeEpisodes.trimEnd().endsWith('[') ? '' : ',';
const today = new Date().toISOString().slice(0, 10);
const nextLedger = `${beforeEpisodes}${separator}\n${formatRecord(record)}${afterEpisodes}`
  .replace(/"updated": "[^"]+"/, `"updated": "${today}"`);

// ------------------------------------------------------------------ write
const files = [
  [path.join(ROOT, 'episodes', `episode-${episode}`, 'manuscript.md'), manuscript],
  [path.join(ROOT, 'episodes', `episode-${episode}`, 'audio-script.json'),
    `${JSON.stringify(scriptJson, null, 2)}\n`],
  [path.join(ROOT, 'episodes', `episode-${episode}`, 'audio-script.js'),
    '// Scaffold bootstrap — retime.py replaces this file after TTS.\n'
      + `// Author episodes/episode-${episode}/audio-script.json, not this file.\n`
      + `export default ${JSON.stringify(bootstrap, null, 2)};\n`],
  [path.join(ROOT, 'remotion/src', `Episode${episode}`, `Episode${episode}Composition.jsx`), composition],
  [ROOT_FILE, nextRoot],
  [LEDGER_PATH, nextLedger],
];

const summary = [
  `Episode ${episode} — ${title}`,
  matchday == null
    ? 'Post-season episode'
    : `Matchday ${matchday}: Buluh FC vs ${opponent} (${home}–${away}) → `
      + `position ${tableAfter.pos}, ${tableAfter.pts} pts, ${leagueMatchesLeft} left`,
  dryRun ? 'Dry run — no files written.' : 'Files written:',
  ...files.map(([file]) => `  ${path.relative(ROOT, file)}`),
  '',
  'Next:',
  `  1. Author episodes/episode-${episode}/manuscript.md and audio-script.json.`,
  `  2. npm run episode -- tts ${episode}`,
  `  3. npm run episode -- retime ${episode}`,
  `  4. Fill story + continuityOpen in episodes/story-compliance.json.`,
  `  5. npm run episode -- check ${episode}`,
  `  6. npm run episode -- still ${episode} --frame=0`,
  `  7. npm run episode -- render ${episode}`,
].join('\n');

if (!dryRun) {
  await mkdir(path.dirname(files[0][0]), { recursive: true });
  await mkdir(path.dirname(files[3][0]), { recursive: true });
  for (const [file, content] of files) await writeFile(file, content, 'utf8');
}
console.log(summary);
