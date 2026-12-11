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
// The generated files are a starting point: author the manuscript and
// audio-script.json, run TTS + retime, then fill story/continuityOpen in
// episodes/story-compliance.json before the checker will pass.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const TEMPLATE_DIR = path.join(ROOT, 'remotion/src/Episode13');
const LEDGER_PATH = path.join(ROOT, 'episodes/story-compliance.json');
const ROOT_PKG_PATH = path.join(ROOT, 'package.json');
const REMOTION_PKG_PATH = path.join(ROOT, 'remotion/package.json');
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
const [ledgerText, standings, fixturesText, rootPkgText, remotionPkgText, rootCode] =
  await Promise.all([
    readFile(LEDGER_PATH, 'utf8'),
    readFile(path.join(ROOT, 'remotion/src/data/standings.json'), 'utf8').then(JSON.parse),
    readFile(path.join(ROOT, 'data/fixtures.csv'), 'utf8'),
    readFile(ROOT_PKG_PATH, 'utf8'),
    readFile(REMOTION_PKG_PATH, 'utf8'),
    readFile(ROOT_FILE, 'utf8'),
  ]);

const ledger = JSON.parse(ledgerText);
const rootPkg = JSON.parse(rootPkgText);
const remotionPkg = JSON.parse(remotionPkgText);
const fixtures = parseCsv(fixturesText);
const canon = ledger.canon;

const latest = [...ledger.episodes].sort((a, b) => a.episode - b.episode).at(-1);
if (!latest) fail('episodes/story-compliance.json has no episodes to continue from');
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
  audioScript: `episodes/episode-${episode}/audio-script.json`,
  story: [],
  continuityOpen: [],
};

const scriptCanon = {
  debtRm: canon.debtRm,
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

- Canon: debt RM${canon.debtRm.toLocaleString('en-US')}; ${scriptCanon.captaincyVacant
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
python remotion/scripts/generate_tts.py ../episodes/episode-${episode}
python remotion/scripts/retime.py ../episodes/episode-${episode}
node remotion/scripts/check-episode.mjs episodes/episode-${episode}
npm --prefix remotion run still:ep${episode}
npm --prefix remotion run render:ep${episode}
\`\`\`

The checker fails until \`story\` and \`continuityOpen\` are filled in
episodes/story-compliance.json and the audio script is locked by retime.py.
`;

// ------------------------------------------------------------------ code templates
const replaceOnce = (text, from, to, label) => {
  if (!text.includes(from)) fail(`template patch failed: ${label}`);
  return text.replace(from, to);
};
const replacePattern = (text, re, to, label) => {
  if (!re.test(text)) fail(`template patch failed: ${label}`);
  return text.replace(re, to);
};

let composition = await readFile(path.join(TEMPLATE_DIR, 'Episode13Composition.jsx'), 'utf8');
composition = composition
  .replaceAll('Episode13', `Episode${episode}`)
  .replaceAll('EPISODE_13_FRAMES', `EPISODE_${episode}_FRAMES`)
  .replaceAll('episode-13', `episode-${episode}`)
  .replaceAll('e13_', `e${episode}_`)
  .replace('episode={13}', `episode={${episode}}`);
composition = replaceOnce(composition,
  "import { LetterCard } from './components/LetterCard.jsx';\n", '', 'letter import');
composition = replacePattern(composition,
  /const LETTER_LINE =[\s\S]*?const LETTER_FRAMES = LETTER_OUT\.fromFrame - LETTER_FROM;\n\n/,
  '', 'letter constants');
composition = replacePattern(composition,
  /      <Sequence from=\{LETTER_FROM\}[\s\S]*?<\/Sequence>\n/, '', 'letter sequence');
composition = replaceOnce(composition,
  '  STANDINGS_FROM, STANDINGS_MD6, SUBTITLE_LINES, TAIL, debtVisibleAt, scorebugAt,\n',
  '  STANDINGS_FROM, STANDINGS_MD, SUBTITLE_LINES, TAIL, debtVisibleAt, scorebugAt,\n'
    + '  showScorebugAt,\n', 'timings import');
composition = replaceOnce(composition,
  'const showScorebug = score && frame < STANDINGS_FROM;',
  'const showScorebug = score && showScorebugAt(frame);', 'scorebug window');
composition = replaceOnce(composition,
  '      <Sequence from={STANDINGS_FROM} durationInFrames={STANDINGS_DUR}>\n'
    + '        <StandingsCard rows={STANDINGS_MD6} matchday={MATCHDAY} />\n'
    + '      </Sequence>',
  '      {STANDINGS_FROM >= 0 && STANDINGS_MD.length > 0 && (\n'
    + '        <Sequence from={STANDINGS_FROM} durationInFrames={STANDINGS_DUR}>\n'
    + '          <StandingsCard rows={STANDINGS_MD} matchday={MATCHDAY} />\n'
    + '        </Sequence>\n'
    + '      )}', 'standings guard');
composition = replaceOnce(composition,
  '      {showScorebug && (',
  '      {/* Episode-specific inserts (letter/table/newspaper) go here. */}\n\n'
    + '      {showScorebug && (', 'inserts TODO');
if (/LETTER_|LetterCard|STANDINGS_MD6/.test(composition)) {
  fail('template patch failed: leftover Episode 13 references in composition');
}
composition = `// Episode ${episode} — scaffolded from Episode 13 v4 (approved format).\n`
  + '// TODO: add episode-specific inserts, tune SFX/BEDS, and fix vertical framing.\n'
  + composition;

const bedsBlock = [
  'const runs = SCENES.reduce((acc, scene) => {',
  '  const last = acc.at(-1);',
  '  if (last && last.set === scene.set && last.to === scene.fromFrame) last.to = scene.toFrame;',
  '  else acc.push({ set: scene.set, from: scene.fromFrame, to: scene.toFrame });',
  '  return acc;',
  '}, []);',
  "const BED_FILE = { office: 'office', dressing: 'locker-room', stadium: 'match' };",
  'export const BEDS = Object.fromEntries(runs.map((run, i) => [',
  '  `${run.set}${i}`,',
  "  { from: run.from, to: run.to, file: BED_FILE[run.set], volume: run.set === 'stadium' ? 0.42 : 0.3 },",
  ']));',
  'const lastStadiumRun = [...runs].reverse().find((run) => run.set === \'stadium\');',
  'if (lastGoal && lastStadiumRun) {',
  "  BEDS.triumph = { from: lastGoal.fromFrame, to: lastStadiumRun.to, file: 'triumph', volume: 0.4 };",
  '}',
].join('\n');

const sfxBlock = [
  'const goalScenes = SCENES.filter((s) => s.goal);',
  'const lastGoal = goalScenes.at(-1);',
  "const stadiumScenes = SCENES.filter((s) => s.set === 'stadium');",
  'const lastStadium = stadiumScenes.at(-1);',
  '',
  'export const SFX_CUES = [',
  '  ...goalScenes.flatMap((s) => [',
  "    { frame: s.fromFrame + s.goal.atLocalFrame, file: 'kick', volume: 0.9 },",
  "    { frame: s.fromFrame + s.goal.atLocalFrame + GOAL_NET_FRAMES, file: 'net', volume: 0.5 },",
  '  ]),',
  '  ...(lastGoal ? [{ frame: lastGoal.fromFrame + lastGoal.goal.atLocalFrame'
    + " + GOAL_NET_FRAMES, file: 'crowd-big', volume: 0.7 }] : []),",
  "  ...(lastStadium ? [{ frame: lastStadium.toFrame - 15, file: 'whistle', volume: 0.6 }] : []),",
  '];',
].join('\n');

let timings = await readFile(path.join(TEMPLATE_DIR, 'timings.js'), 'utf8');
timings = timings.replaceAll('episode-13', `episode-${episode}`);
timings = replaceOnce(timings, 'export const OPPONENT = script.opponent;',
  "export const OPPONENT = script.opponent ?? 'PENENTANG';", 'opponent fallback');
timings = replaceOnce(timings, 'export const MATCHDAY = script.matchday;',
  'export const MATCHDAY = script.matchday ?? null;', 'matchday fallback');
timings = replaceOnce(timings,
  'export const STANDINGS_MD6 = standingsData[String(MATCHDAY)];\n'
    + 'const scene7 = sceneByN(7);\n'
    + 'export const STANDINGS_FROM = scene7.fromFrame + 30;\n'
    + 'export const STANDINGS_DUR = Math.min(165, scene7.toFrame - STANDINGS_FROM);',
  'export const STANDINGS_MD = MATCHDAY == null ? [] : (standingsData[String(MATCHDAY)] ?? []);\n'
    + 'const standingsScene = SCENES.find((s) => s.hud?.standings);\n'
    + 'export const STANDINGS_FROM = standingsScene ? Math.max(standingsScene.fromFrame + 30, 60) : -1;\n'
    + 'export const STANDINGS_DUR = standingsScene ? Math.min(165, standingsScene.toFrame - STANDINGS_FROM) : 0;',
  'standings window');
timings = replaceOnce(timings,
  'export const SCORE_EVENTS = script.scoreEvents.map((ev) => {\n'
    + '  const line = lineById(ev.afterLine);\n'
    + '  const scene = sceneByN(line.scene);\n'
    + '  const frame = scene?.goal ? scene.fromFrame + scene.goal.atLocalFrame + GOAL_NET_FRAMES : line.fromFrame;\n'
    + '  return { ...ev, frame };\n'
    + '});',
  'export const SCORE_EVENTS = (script.scoreEvents ?? []).map((ev) => {\n'
    + '  const line = lineById(ev.afterLine);\n'
    + '  const scene = line ? sceneByN(line.scene) : null;\n'
    + '  const frame = scene?.goal ? scene.fromFrame + scene.goal.atLocalFrame + GOAL_NET_FRAMES : line?.fromFrame ?? 0;\n'
    + '  return { ...ev, frame };\n'
    + '});',
  'score events guard');
timings = replaceOnce(timings,
  'export const scorebugAt = (frame) =>\n'
    + '  [...SCORE_EVENTS].reverse().find((e) => frame >= e.frame) ?? null;',
  'export const scorebugAt = (frame) =>\n'
    + '  [...SCORE_EVENTS].reverse().find((e) => frame >= e.frame) ?? null;\n\n'
    + '/** Show the scorebug only across the flagged match scenes. */\n'
    + "export const SCOREBUG_SCENES = SCENES.filter((s) => s.hud?.scorebug);\n"
    + "const scorebugWindow = SCOREBUG_SCENES.length ? SCOREBUG_SCENES : SCENES.filter((s) => s.set === 'stadium');\n"
    + 'export const SCOREBUG_FROM = scorebugWindow[0]?.fromFrame ?? -1;\n'
    + 'export const SCOREBUG_TO = scorebugWindow.at(-1)?.toFrame ?? -1;\n'
    + 'export const showScorebugAt = (frame) =>\n'
    + '  SCOREBUG_FROM >= 0 && frame >= SCOREBUG_FROM && frame < SCOREBUG_TO;',
  'scorebug window');
timings = replacePattern(timings, /export const SFX_CUES = \[[\s\S]*?\n\];/, sfxBlock, 'sfx cues');
timings = replacePattern(timings, /export const BEDS = \{[\s\S]*?\n\};/, bedsBlock, 'beds');
timings = `// Episode ${episode} — scaffolded from Episode 13 v4. `
  + 'Generic defaults; tune SFX/BEDS after authoring.\n' + timings;

// ------------------------------------------------------------------ wiring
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

const scriptKeys = {
  [`tts:ep${episode}`]: `python scripts/generate_tts.py ../episodes/episode-${episode}`,
  [`retime:ep${episode}`]: `python scripts/retime.py ../episodes/episode-${episode}`,
  [`check:ep${episode}`]: `node scripts/check-episode.mjs episodes/episode-${episode}`,
  [`still:ep${episode}`]: `remotion still src/index.js Episode${episode} out/episode-${episode}-still.png --frame=0 --gl=angle`,
  [`render:ep${episode}`]: `node scripts/check-episode.mjs episodes/episode-${episode} `
    + `&& remotion render src/index.js Episode${episode} out/episode-${episode}.mp4 --codec=h264 --gl=angle `
    + `&& python scripts/normalize_audio.py out/episode-${episode}.mp4`,
};
for (const key of Object.keys(scriptKeys)) {
  if (remotionPkg.scripts[key]) fail(`remotion/package.json already has script ${key}`);
}
remotionPkg.scripts = { ...remotionPkg.scripts, ...scriptKeys };
const nextRemotionPkg = `${JSON.stringify(remotionPkg, null, 2)}\n`;

rootPkg.scripts['new:episode'] ??= 'node remotion/scripts/new-episode.mjs';
rootPkg.scripts['check:episode'] ??= 'node remotion/scripts/check-episode.mjs';
const nextRootPkg = `${JSON.stringify(rootPkg, null, 2)}\n`;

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
  [path.join(ROOT, 'remotion/src', `Episode${episode}`, 'timings.js'), timings],
  [path.join(ROOT, 'remotion/src', `Episode${episode}`, `Episode${episode}Composition.jsx`), composition],
  [ROOT_FILE, nextRoot],
  [REMOTION_PKG_PATH, nextRemotionPkg],
  [ROOT_PKG_PATH, nextRootPkg],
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
  `  2. python remotion/scripts/generate_tts.py ../episodes/episode-${episode}`,
  `  3. python remotion/scripts/retime.py ../episodes/episode-${episode}`,
  `  4. Fill story + continuityOpen in episodes/story-compliance.json.`,
  `  5. node remotion/scripts/check-episode.mjs episodes/episode-${episode}`,
  `  6. npm --prefix remotion run still:ep${episode}`,
  `  7. npm --prefix remotion run render:ep${episode}`,
].join('\n');

if (!dryRun) {
  await mkdir(path.dirname(files[0][0]), { recursive: true });
  await mkdir(path.dirname(files[3][0]), { recursive: true });
  for (const [file, content] of files) await writeFile(file, content, 'utf8');
}
console.log(summary);
