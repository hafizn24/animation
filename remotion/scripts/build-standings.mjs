// Build per-matchday standings snapshots from the league fixtures CSV.
//
// Off by default (season.config.json `features.league`). When on, it reads:
//   league.fixtures       data/fixtures.csv  (team_a, team_b, score_a, score_b, matchday)
//   league.expectedTable  data/expected-league-table.csv
//   league.matches        number of matchdays
//   league.lockedResults  [{ matchday, opponent, gf, ga }] results asserted as canon
// Output: config.league.standings (default remotion/src/data/standings.json)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'season.config.json'), 'utf8'));
const league = config.league;

if (!config.features?.league) {
  console.log('league feature is off (season.config.json features.league) — nothing to build');
  process.exit(0);
}
if (!league.matches) {
  console.error('FAIL  league.matches is not set in season.config.json');
  process.exit(1);
}

const parseCsv = (file) => {
  const [head, ...rows] = fs.readFileSync(path.join(root, file), 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.filter(Boolean).map((r) => Object.fromEntries(r.split(',').map((v, i) => [keys[i], v.trim()])));
};

const fixtures = parseCsv(league.fixtures);
const expected = parseCsv(league.expectedTable);
const club = config.club;

for (const { matchday, opponent, gf, ga } of league.lockedResults ?? []) {
  const row = fixtures.find((f) => +f.matchday === matchday && (f.team_a === club || f.team_b === club));
  assert.ok(row, `MD${matchday} fixture exists`);
  const clubIsHome = row.team_a === club;
  const clubGoals = clubIsHome ? +row.score_a : +row.score_b;
  const oppGoals = clubIsHome ? +row.score_b : +row.score_a;
  assert.equal(clubIsHome ? row.team_b : row.team_a, opponent, `MD${matchday} opponent`);
  assert.equal(clubGoals, gf, `MD${matchday} ${club} goals`);
  assert.equal(oppGoals, ga, `MD${matchday} conceded`);
}

const blank = () => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
function tableAfter(md) {
  const t = new Map();
  const get = (c) => { if (!t.has(c)) t.set(c, blank()); return t.get(c); };
  for (const f of fixtures) {
    if (+f.matchday > md) continue;
    const a = get(f.team_a), b = get(f.team_b);
    const [sa, sb] = [+f.score_a, +f.score_b];
    a.p++; b.p++; a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
    if (sa > sb) { a.w++; b.l++; a.pts += 3; }
    else if (sa < sb) { b.w++; a.l++; b.pts += 3; }
    else { a.d++; b.d++; a.pts++; b.pts++; }
  }
  return [...t].map(([c, s]) => ({ club: c, ...s, gd: s.gf - s.ga }))
    .sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.club.localeCompare(y.club))
    .map((r, i) => ({ pos: i + 1, ...r }));
}

const out = {};
for (let md = 1; md <= league.matches; md++) out[md] = tableAfter(md);

const final = out[league.matches];
assert.equal(final.length, expected.length, 'final table size');
expected.forEach((e, i) => {
  const r = final[i];
  assert.equal(r.club, e.club, `final pos ${i + 1} club`);
  for (const k of ['p', 'w', 'd', 'l', 'gf', 'ga', 'gd', 'pts']) {
    assert.equal(r[k], +e[k], `final ${e.club}.${k}`);
  }
});

const dest = path.join(root, league.standings);
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, `${JSON.stringify(out, null, 2)}\n`);
console.log(`ok — standings MD1-${league.matches} written; final table matches ${league.expectedTable}`);
