import { buildEpisodeTimings } from '../src/shared/episodeTimings.js';
import { SHOT_PRESETS } from '../src/shared/shotPresets.js';
import ep3 from '../../episodes/episode-3/audio-script.js';
import ep5 from '../../episodes/episode-5/audio-script.js';
import ep6 from '../../episodes/episode-6/audio-script.js';

const nameOf = (set, cam) => {
  if (!cam) return '(shot)';
  for (const [k, v] of Object.entries(SHOT_PRESETS)) {
    if (!k.startsWith(set + '.')) continue;
    if (JSON.stringify(v.position) === JSON.stringify(cam.position)
      && JSON.stringify(v.target) === JSON.stringify(cam.target)
      && (v.fov ?? null) === (cam.fov ?? null)) return k;
  }
  return `custom ${JSON.stringify(cam.position)}`;
};

const only = process.argv[2] ? Number(process.argv[2]) : null;
for (const [ep, script] of [[3, ep3], [5, ep5], [6, ep6]]) {
  if (only && only !== ep) continue;
  const t = buildEpisodeTimings(script);
  console.log(`\n==== EP ${ep} (${t.SEGMENTS.length} segments)`);
  for (const s of t.SEGMENTS) {
    if (s.set !== 'stadium' && s.set !== 'away_stadium') continue;
    console.log(`S${s.sceneN} ${s.key.padEnd(12)} ${String(s.fromFrame).padStart(4)}-${String(s.toFrame).padEnd(4)}`
      + ` (${((s.toFrame - s.fromFrame) / 30).toFixed(2)}s) ${nameOf(s.set, s.camera)}${s.goal ? ' [GOAL]' : ''}`);
  }
}
