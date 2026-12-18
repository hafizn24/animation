#!/usr/bin/env node
// Scaffold the next episode of the current season.
//
// Usage:
//   npm run episode -- new 1 --title "Episode title"
//   npm run episode -- new 1 --title "Episode title" --dry-run
//
// Season rules come from season.config.json. Episode numbers must be sequential
// and start at config.episodeStart when the ledger is empty. The scaffold writes:
//   episodes/episode-N/{manuscript.md, audio-script.json, audio-script.js}
//   remotion/src/EpisodeN/EpisodeNComposition.jsx
//   one <Composition> entry in remotion/src/Root.jsx
//   one record in episodes/story-compliance.json (story/continuityOpen empty)
// Then author the manuscript + audio-script.json, run TTS + retime, and fill
// story/continuityOpen before the checker will pass.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const CONFIG_PATH = path.join(ROOT, 'season.config.json');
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

// ------------------------------------------------------------------ config
const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
const LEDGER_PATH = path.join(ROOT, config.ledger);
const leagueOn = Boolean(config.features?.league);
const moneyOn = Boolean(config.features?.money);
const club = config.club;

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

if (!Number.isInteger(episode) || episode < 1) fail('episode must be an integer, e.g. 1');
if (!title || !title.trim()) fail('--title "Episode title" is required');
title = title.trim();
if (matchdayArg != null && !leagueOn) fail('--matchday needs features.league = true in season.config.json');

// ------------------------------------------------------------------ data
const [ledgerText, rootCode] = await Promise.all([
  readFile(LEDGER_PATH, 'utf8'),
  readFile(ROOT_FILE, 'utf8'),
]);
const ledger = JSON.parse(ledgerText);
const canon = ledger.canon ?? {};
const sorted = [...ledger.episodes].sort((a, b) => a.episode - b.episode);
const latest = sorted.at(-1) ?? null;
const expectedEpisode = latest ? latest.episode + 1 : config.episodeStart;

if (episode !== expectedEpisode) {
  fail(`expected episode ${expectedEpisode}, got ${episode} (episodes must be created in order)`);
}
if (await pathExists(path.join(ROOT, config.episodesDir, `episode-${episode}`))) {
  fail(`${config.episodesDir}/episode-${episode} already exists`);
}
if (await pathExists(path.join(ROOT, 'remotion/src', `Episode${episode}`))) {
  fail(`remotion/src/Episode${episode} already exists`);
}

let matchday = null;
let fixture = null;
let fixtures = [];
if (leagueOn) {
  fixtures = parseCsv(await readFile(path.join(ROOT, config.league.fixtures), 'utf8'));
  // The episode plan is the authority on which episodes are matchdays: a story
  // episode can sit between two matchdays (`latest.matchday` is null or stale).
  const planText = await readFile(path.join(ROOT, 'data/episode-plan.csv'), 'utf8').catch(() => '');
  const planRow = planText ? parseCsv(planText).find((r) => Number(r.episode) === episode) : null;
  const planMatchday = planRow?.matchday ? Number(planRow.matchday) : null;
  if (matchdayArg != null) {
    if (planMatchday != null && planMatchday !== matchdayArg) {
      fail(`episode-plan.csv says matchday ${planMatchday}, got ${matchdayArg}`);
    }
    matchday = matchdayArg;
  } else if (planRow) {
    matchday = planMatchday;
  } else if (latest?.matchday != null && latest.matchday < config.league.matches) {
    matchday = latest.matchday + 1;
  }
}
if (matchday != null) {
  fixture = fixtures.find((f) => Number(f.matchday) === matchday
    && (f.team_a === club || f.team_b === club));
  if (!fixture) fail(`no ${club} fixture at MD${matchday} in ${config.league.fixtures}`);
}

const clubIsHome = fixture?.team_a === club;
const home = fixture ? Number(clubIsHome ? fixture.score_a : fixture.score_b) : null;
const away = fixture ? Number(clubIsHome ? fixture.score_b : fixture.score_a) : null;
const opponent = fixture ? (clubIsHome ? fixture.team_b : fixture.team_a) : null;
const standings = matchday == null ? {} : JSON.parse(await readFile(path.join(ROOT, config.league.standings), 'utf8'));
const clubRow = matchday == null ? null : standings[String(matchday)]?.find((r) => r.club === club);
if (matchday != null && !clubRow) fail(`standings has no ${club} row at MD${matchday} — run npm --prefix remotion run standings`);

const result = matchday == null ? null : { home, away };
const tableAfter = matchday == null ? null : { pos: clubRow.pos, p: clubRow.p, pts: clubRow.pts };
const leagueMatchesLeft = matchday == null ? 0 : config.league.matches - clubRow.p;
const previousRm = latest?.debtRm ?? canon.debtRm ?? null;

// ------------------------------------------------------------------ authored skeletons
const record = {
  episode,
  title,
  matchday,
  opponent,
  result,
  tableAfter,
  leagueMatchesLeft,
  ...(moneyOn ? { debtRm: previousRm } : {}),
  audioScript: `${config.episodesDir}/episode-${episode}/audio-script.json`,
  story: [],
  continuityOpen: [],
};

const scriptCanon = {};
if (moneyOn) scriptCanon.debtRm = previousRm;
if (matchday != null) scriptCanon[`${club}AfterMd${matchday}`] = tableAfter;

const coreCast = Object.fromEntries(
  (config.format.coreSpeakers ?? []).map((key) => [key, config.voices[key]]).filter(([, v]) => v),
);
const scriptJson = {
  episode,
  title,
  matchday,
  opponent,
  result: result ? `${result.home}-${result.away}` : null,
  status: 'draft',
  fps: config.format.fps,
  width: config.format.aspect[0],
  height: config.format.aspect[1],
  language: 'ms',
  subtitles: config.format.subtitleLanguage,
  format: 'fast-cut vertical series: narrator + core cast; guest voices capped by format.maxGuestLines; '
    + 'new camera angle every <= format.cutCadenceSeconds, 1-3 word caption chunks, top status strip, '
    + '2-3 full-frame reveal cards, goal beats animate',
  cast: coreCast,
  hook: { text: 'TODO', frames: 45 },
  canon: scriptCanon,
  lines: [],
  scenes: [],
  scoreEvents: [],
  clubKits: {},
};

const bootstrap = { ...scriptJson, status: 'scaffold', endCardFrame: 0, totalFrames: 72 };

const previousHandoff = latest?.continuityOpen?.length
  ? latest.continuityOpen.map((line) => `- ${line}`).join('\n')
  : '- (previous episode has no continuityOpen yet)';
const factLine = matchday == null
  ? 'No matchday — write the beats from the season bible.'
  : `Matchday ${matchday}: ${club} vs ${opponent} — ${home}–${away} target. `
    + `After: position ${tableAfter.pos}, ${tableAfter.p}P, ${tableAfter.pts} pts; `
    + `${leagueMatchesLeft} league matches left.`;

const manuscript = `# EPISOD ${episode} — ${title.toUpperCase()}

${factLine} Target ${config.format.runtimeSeconds[0]}–${config.format.runtimeSeconds[1]}s.

## Story intake (read first, do not ask the user)

- Season story bible: files/SOURCE_OF_TRUTH.md.
- Previous handoff:
${previousHandoff}
- Season rules + limits: season.config.json.

## Episode shape (choose from the story)

- Reference format (fast-cut vertical story): thumb-stop hook in the first 2 s, then a new
  camera angle every ~2–2.5 s (never longer than \`format.cutCadenceSeconds\`, 2.5 s).
  One beat per idea: setup → reveal → reaction → consequence → hand-off.
- Every scene needs at least \`format.minShotList\` (3) distinct angles in \`shotList\`; long
  lines are split into equal beats that cycle the list automatically.
- Add 2–3 full-frame paper reveal beats (offer, letter, statement, table, news) with
  \`RevealCard\` inserts, each <= \`format.revealSeconds\` (3 s); pass any amount from the
  script/ledger, never type it in the component.
- Captions are 1–3 word chunks derived from the lines; the top status strip shows
  EPISOD | MATCHDAY | KEDUDUKAN (override with \`statusStrip.cells\` if the story needs it).
- Reuse the existing sets and rigs. A new set or rig needs 3+ episodes of reuse.
- Write every line and the hook in casual spoken Malay (contractions \`tak/dah/nak\`,
  particles \`lah/kan/pun\`, grammar still correct — see PRODUCTION_RULES.md Audio).
  Draft plain if easier, then run \`npm run episode -- casual ${episode}\`
  (ilmu-mini-v3.3 rewrite) before TTS.

## SCENE 1 — <SET>, <TIME>

VISUAL: ... (list 3+ angles; name the opening tight angle)
HUD: hook "${scriptJson.hook.text}" (0–1.5s) · status strip · hud flags as needed
REVEAL: optional RevealCard beat (kicker/title/rows/amount)
SFX/BGM: paper at frame 0 · whoosh on cuts · set bed

NARATOR (V.O.)
...

## SCENE 2 — <SET>, <TIME>

VISUAL: ...
HUD: ...

PEMILIK
...

JURULATIH
...

## Machine-readable checklist (audio-script.json)

- [ ] \`cast\`: core voices from season.config.json \`voices\`; a guest gets \`id\` on the cast entry
      and at most \`format.maxGuestLines\` lines.
- [ ] \`hook\`: 3–5 words, frames 45.
- [ ] \`lines\`: ids \`e${episode}_01\` … in scene order; speaker + text in casual spoken
      Malay (run \`casual ${episode}\` before TTS; ttsText only for pronunciation, e.g. numbers).
- [ ] \`scenes\`: heading, set, shotList (>= ${config.format.minShotList ?? 3} angles), cast, push/drift;
      optional \`openingShot\` + \`openingFrames\` on scene 1, \`bed: "night"\` for a mood change.
- [ ] \`statusStrip\`: optional \`{ cells: [{ label, value }] }\` override; derived from the
      episode/matchday/canon snapshot when omitted.
- [ ] Goal scenes: \`goal\` (scorer, atLocalFrame, ballFrom, ballTo, goalShot, goalSecondCamera)
      and \`scoreEvents\` (0-0 first, one event per goal).

## Pipeline

\`\`\`bash
npm run episode -- casual ${episode}
npm run episode -- tts ${episode}
npm run episode -- retime ${episode}
npm run episode -- check ${episode}
npm run episode -- still ${episode} --frame=0
npm run episode -- render ${episode}
\`\`\`

The checker fails until \`story\` and \`continuityOpen\` are filled in ${config.ledger}
and the audio script is locked by retime.py.
`;

const composition = `// Episode ${episode} — thin wrapper over the shared engine.
// Add episode-specific inserts + camera tweaks after authoring the script.
import React from 'react';
import { EpisodeComposition } from '../shared/EpisodeComposition.jsx';
import { buildEpisodeTimings } from '../shared/episodeTimings.js';
import script from '../../../${config.episodesDir}/episode-${episode}/audio-script.js';

export const EPISODE_${episode}_FRAMES = script.totalFrames;

const timings = buildEpisodeTimings(script);

// Episode-specific inserts. Full-frame reveal beats use the shared RevealCard
// (2-3 s max, amount passed from the script/ledger — never typed in the card):
// import { RevealCard } from '../shared/RevealCard.jsx';
// const INSERTS = [
//   { key: 'reveal_offer', from: timings.ALL_LINES[1].fromFrame, durationInFrames: 75,
//     node: <RevealCard kicker="TAWARAN" title="Kontrak Baharu" rows={[{ label: 'Nilai', value: 'RM 600,000' }]} note="+ BONUS" durationInFrames={75} /> },
// ];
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
const firstImport = rootCode.split('\n').find((line) => line.startsWith('import '));
if (!firstImport) fail('template patch failed: Root import anchor');
let nextRoot = replaceOnce(rootCode, `${firstImport}\n`, `${firstImport}\n${importLine}\n`, 'Root import');
const compositionBlock = [
  '    <Composition',
  `      id="Episode${episode}"`,
  `      component={Episode${episode}Composition}`,
  `      durationInFrames={EPISODE_${episode}_FRAMES}`,
  `      fps={${config.format.fps}}`,
  `      width={${config.format.aspect[0]}}`,
  `      height={${config.format.aspect[1]}}`,
  '    />',
].join('\n');
nextRoot = replaceOnce(nextRoot, '  </>\n);', `${compositionBlock}\n  </>\n);`, 'Root composition');

const formatRecord = (entry) => {
  const nullOr = (value) => (value == null ? 'null' : JSON.stringify(value));
  const lines = [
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
  ];
  if (entry.debtRm !== undefined) lines.push(`      "debtRm": ${entry.debtRm},`);
  lines.push(
    `      "audioScript": ${JSON.stringify(entry.audioScript)},`,
    '      "story": [],',
    '      "continuityOpen": []',
    '    }',
  );
  return lines.join('\n');
};

const today = new Date().toISOString().slice(0, 10);
let nextLedger;
if (/"episodes"\s*:\s*\[\s*\]/.test(ledgerText)) {
  // Empty season ledger: replace the empty array with the first record.
  nextLedger = ledgerText
    .replace(/"episodes"\s*:\s*\[\s*\]/, `"episodes": [\n${formatRecord(record)}\n  ]`)
    .replace(/"updated": "[^"]+"/, `"updated": "${today}"`);
} else {
  const episodesEnd = ledgerText.lastIndexOf('\n  ]\n}');
  if (episodesEnd < 0) fail(`cannot find the episodes array in ${config.ledger}`);
  const beforeEpisodes = ledgerText.slice(0, episodesEnd);
  const afterEpisodes = ledgerText.slice(episodesEnd);
  const separator = beforeEpisodes.trimEnd().endsWith('[') ? '' : ',';
  nextLedger = `${beforeEpisodes}${separator}\n${formatRecord(record)}${afterEpisodes}`
    .replace(/"updated": "[^"]+"/, `"updated": "${today}"`);
}

// ------------------------------------------------------------------ write
const files = [
  [path.join(ROOT, config.episodesDir, `episode-${episode}`, 'manuscript.md'), manuscript],
  [path.join(ROOT, config.episodesDir, `episode-${episode}`, 'audio-script.json'),
    `${JSON.stringify(scriptJson, null, 2)}\n`],
  [path.join(ROOT, config.episodesDir, `episode-${episode}`, 'audio-script.js'),
    '// Scaffold bootstrap — retime.py replaces this file after TTS.\n'
      + `// Author ${config.episodesDir}/episode-${episode}/audio-script.json, not this file.\n`
      + `export default ${JSON.stringify(bootstrap, null, 2)};\n`],
  [path.join(ROOT, 'remotion/src', `Episode${episode}`, `Episode${episode}Composition.jsx`), composition],
  [ROOT_FILE, nextRoot],
  [LEDGER_PATH, nextLedger],
];

const summary = [
  `Episode ${episode} — ${title}`,
  matchday == null
    ? 'No matchday'
    : `Matchday ${matchday}: ${club} vs ${opponent} (${home}–${away}) → `
      + `position ${tableAfter.pos}, ${tableAfter.pts} pts, ${leagueMatchesLeft} left`,
  dryRun ? 'Dry run — no files written.' : 'Files written:',
  ...files.map(([file]) => `  ${path.relative(ROOT, file)}`),
  '',
  'Next:',
  `  1. Author ${config.episodesDir}/episode-${episode}/manuscript.md and audio-script.json.`,
  `  2. npm run episode -- tts ${episode}`,
  `  3. npm run episode -- retime ${episode}`,
  `  4. Fill story + continuityOpen in ${config.ledger}.`,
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
