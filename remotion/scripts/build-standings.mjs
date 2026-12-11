// Build per-matchday standings snapshots from ../../data/fixtures.csv.
// Asserts Buluh's locked MD1-5 canon results and that the MD11 table equals
// ../../data/expected-league-table.csv exactly. Output: src/data/standings.json
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const parseCsv = (file) => {
  const [head, ...rows] = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.filter(Boolean).map((r) => Object.fromEntries(r.split(',').map((v, i) => [keys[i], v])));
};

const fixtures = parseCsv(path.join(root, 'data/fixtures.csv'));
const expected = parseCsv(path.join(root, 'data/expected-league-table.csv'));

const CANON = [
  [1, 'Harimau Lembah FC', 1, 1], [2, 'Menara Gading FC', 1, 2], [3, 'Padang Lalang FC', 2, 2],
  [4, 'Sungai Bunyi FC', 1, 0], [5, 'Rimba Raya FC', 2, 1],
];
for (const [md, opp, gf, ga] of CANON) {
  const row = fixtures.find((f) => +f.matchday === md && (f.team_a === 'Buluh FC' || f.team_b === 'Buluh FC'));
  const buluhGoals = row.team_a === 'Buluh FC' ? +row.score_a : +row.score_b;
  const oppGoals = row.team_a === 'Buluh FC' ? +row.score_b : +row.score_a;
  assert.equal(row.team_a === 'Buluh FC' ? row.team_b : row.team_a, opp, `MD${md} opponent`);
  assert.equal(buluhGoals, gf, `MD${md} Buluh goals`);
  assert.equal(oppGoals, ga, `MD${md} conceded`);
}

const blank = () => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
function tableAfter(md) {
  const t = new Map();
  const get = (club) => { if (!t.has(club)) t.set(club, blank()); return t.get(club); };
  for (const f of fixtures) {
    if (+f.matchday > md) continue;
    const a = get(f.team_a), b = get(f.team_b);
    const [sa, sb] = [+f.score_a, +f.score_b];
    a.p++; b.p++; a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
    if (sa > sb) { a.w++; b.l++; a.pts += 3; }
    else if (sa < sb) { b.w++; a.l++; b.pts += 3; }
    else { a.d++; b.d++; a.pts++; b.pts++; }
  }
  return [...t].map(([club, s]) => ({ club, ...s, gd: s.gf - s.ga }))
    .sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.club.localeCompare(y.club))
    .map((r, i) => ({ pos: i + 1, ...r }));
}

const out = {};
for (let md = 1; md <= 11; md++) out[md] = tableAfter(md);

const final = out[11];
assert.equal(final.length, expected.length, 'final table size');
expected.forEach((e, i) => {
  const r = final[i];
  assert.equal(r.club, e.club, `final pos ${i + 1} club`);
  for (const k of ['p', 'w', 'd', 'l', 'gf', 'ga', 'gd', 'pts']) assert.equal(r[k], +e[k], `final ${e.club}.${k}`);
});

const dest = path.join(root, 'remotion/src/data/standings.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n');
const md6 = out[6].find((r) => r.club === 'Buluh FC');
console.log(`ok — standings MD1-11 written; Buluh MD6: P${md6.p} pos${md6.pos} ${md6.pts}pts; MD11 matches expected table`);
