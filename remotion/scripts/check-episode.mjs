#!/usr/bin/env node
// Episode format + story-compliance checker.
//
// Usage: node remotion/scripts/check-episode.mjs episodes/episode-13
//
// Reads the generated audio-script.js, the cross-episode ledger at
// episodes/story-compliance.json, and the generated standings, then writes
// <episode>/compliance-report.json. Exit code 1 if any check fails, so the
// render pipeline stops before a non-compliant episode ships.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const epArg = process.argv[2] ?? 'episodes/episode-13';
const epDir = path.resolve(ROOT, epArg);
const scriptPath = path.join(epDir, 'audio-script.js');
const ledgerPath = path.join(ROOT, 'episodes/story-compliance.json');
const standingsPath = path.join(ROOT, 'remotion/src/data/standings.json');

const [ledger, standings] = await Promise.all([
  readFile(ledgerPath, 'utf8').then(JSON.parse),
  readFile(standingsPath, 'utf8').then(JSON.parse),
]);
const { default: script } = await import(`${pathToFileURL(scriptPath).href}?v=${Date.now()}`);

const record = ledger.episodes.find((e) => e.episode === script.episode);
const fmt = ledger.format;
const canon = ledger.canon;
const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });

if (!record) {
  console.error(`FAIL  episode ${script.episode} is not in episodes/story-compliance.json`);
  process.exit(1);
}

const secs = (frames) => frames / script.fps;
const sceneByN = (n) => script.scenes.find((s) => s.n === n);

// ---------------------------------------------------------------- format
check('fps', script.fps === fmt.fps, `${script.fps}`);
check('aspect', script.width === fmt.aspect[0] && script.height === fmt.aspect[1],
  `${script.width}x${script.height}`);
const runtime = secs(script.totalFrames);
check('runtime 60-75s', runtime >= fmt.runtimeSeconds[0] && runtime <= fmt.runtimeSeconds[1],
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
check('narrator present', speakers.includes('narrator'));

check('hook <= 2s', script.hook && secs(script.hook.frames) <= fmt.hookMaxSeconds,
  script.hook ? `${secs(script.hook.frames).toFixed(1)}s "${script.hook.text}"` : 'missing hook');
const first = script.scenes[0];
check('opening cut <= 2s', first?.openingShot !== undefined
  && secs(first.openingFrames ?? Infinity) <= fmt.firstCutMaxSeconds,
  first?.openingShot !== undefined ? `${secs(first.openingFrames).toFixed(1)}s` : 'no openingShot');

const longest = script.lines.reduce((a, l) =>
  (l.toFrame - l.fromFrame > a.toFrame - a.fromFrame ? l : a));
check('cut per line <= 7s', secs(longest.toFrame - longest.fromFrame) <= fmt.maxLineSeconds,
  `${longest.id} ${secs(longest.toFrame - longest.fromFrame).toFixed(2)}s`);

const sets = ['office', 'dressing', 'stadium'];
check('known sets', script.scenes.every((s) => sets.includes(s.set)),
  script.scenes.map((s) => s.set).join(', '));
check('scene frames ordered', script.scenes.every((s, i, arr) =>
  s.fromFrame < s.toFrame && (i === 0 || arr[i - 1].toFrame <= s.fromFrame)));
check('every scene has lines', script.scenes.every((s) =>
  script.lines.some((l) => l.scene === s.n)));

// ---------------------------------------------------------------- goals
const ballR = fmt.ballRadius;
const goalScenes = script.scenes.filter((s) => s.goal);
check('goal count matches result', goalScenes.length === record.result.home,
  `${goalScenes.length} goal scenes / ${record.result.home} goals`);
goalScenes.forEach((scene) => {
  const { goal } = scene;
  const [x, y, z] = goal.ballTo;
  check(`S${scene.n} ball crosses line`, x - ballR > fmt.goalLineX,
    `ball x=${x}, line=${fmt.goalLineX}, trailing edge=${(x - ballR).toFixed(2)}`);
  check(`S${scene.n} ball inside net`, x + ballR < fmt.netBackX[1],
    `leading edge=${(x + ballR).toFixed(2)}, net back=${fmt.netBackX[1]}`);
  check(`S${scene.n} ball under bar`, y > ballR && y + ballR < fmt.goalHeight, `y=${y}`);
  check(`S${scene.n} ball inside posts`, Math.abs(z) + ballR < fmt.goalWidth / 2, `z=${z}`);
  check(`S${scene.n} scorer index`, Number.isInteger(goal.scorer)
    && goal.scorer >= 0 && goal.scorer < scene.cast.length, `#${goal.scorer}`);
  check(`S${scene.n} goal beat in line`, goal.atLocalFrame >= 0
    && goal.atLocalFrame + 48 < scene.toFrame - scene.fromFrame, `+${goal.atLocalFrame}f`);
});

const finalScore = script.scoreEvents.at(-1);
check('final score matches story', finalScore?.home === record.result.home
  && finalScore?.away === record.result.away,
  `${finalScore?.home}-${finalScore?.away}`);
const homeSeries = script.scoreEvents.map((e) => e.home);
const awaySeries = script.scoreEvents.map((e) => e.away);
const monotonic = (xs) => xs.every((v, i) => i === 0 || v >= xs[i - 1]);
check('score never goes backwards', monotonic(homeSeries) && monotonic(awaySeries),
  `${homeSeries.join('/')} - ${awaySeries.join('/')}`);

// ---------------------------------------------------------------- story canon
check('matchday matches ledger', script.matchday === record.matchday, `${script.matchday}`);
check('opponent matches ledger', script.opponent === record.opponent, script.opponent);
check('debt matches ledger', script.canon.debtRm === canon.debtRm, `RM${script.canon.debtRm}`);

const afterKey = Object.keys(script.canon).find((k) => /^BuluhAfter/.test(k));
const after = afterKey ? script.canon[afterKey] : null;
check('table after matches ledger', after && after.pos === record.tableAfter.pos
  && after.p === record.tableAfter.p && after.pts === record.tableAfter.pts,
  after ? `${after.pos}. ${after.pts}pts (${after.p}P)` : 'missing BuluhAfter*');

const table = standings[String(record.matchday)];
const buluh = table?.find((r) => r.club === canon.club);
check('generated standings match ledger', buluh && buluh.pos === record.tableAfter.pos
  && buluh.p === record.tableAfter.p && buluh.pts === record.tableAfter.pts,
  buluh ? `${buluh.pos}. ${buluh.pts}pts` : 'Buluh row missing');
check('matches left from canon', record.leagueMatchesLeft
  === canon.league.matches - record.tableAfter.p,
  `${record.leagueMatchesLeft} left after ${record.tableAfter.p} played`);

const allCast = script.scenes.flatMap((s) => s.cast ?? []);
check('Karim never appears', canon.karim.appears !== false
  || (!allCast.some((a) => /karim/i.test(a.kind ?? ''))
    && !script.lines.some((l) => /karim/i.test(l.text))));
check('no CTA language', !script.lines.some((l) =>
  /subscribe|follow|like|share|langgan|kongsi|klik pautan|link di/i.test(l.text)));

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
  checkedAt: new Date().toISOString(),
  ok: failed.length === 0,
  checks,
};
await writeFile(path.join(epDir, 'compliance-report.json'),
  `${JSON.stringify(report, null, 2)}\n`, 'utf8');

for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? ` — ${c.detail}` : ''}`);
}
console.log(`\n${failed.length === 0 ? 'PASS' : 'FAIL'}  Episode ${script.episode}`
  + ` — ${checks.length - failed.length}/${checks.length} checks`);
process.exitCode = failed.length === 0 ? 0 : 1;
