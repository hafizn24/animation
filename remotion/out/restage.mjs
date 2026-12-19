// One-off restaging of the match scenes in episodes 3, 5 and 6.
// Rewrites cast positions/facing/clips, match-ball paths, shot lists and goal
// camera angles in episodes/episode-N/audio-script.json. Run:
//   node remotion/out/restage.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry');

const keyOf = (a) => {
  if (a.kind !== 'player') return a.kind;
  if (a.id) return a.id;
  return `${a.club ? 'OPP' : 'BUL'}#${a.number}`;
};

const FACE_BALL = ['zul', 'azam', 'rizal', 'aiman', 'iqbal', 'BUL#2', 'BUL#3', 'BUL#4', 'BUL#5',
  'BUL#6', 'BUL#8', 'OPP#1', 'OPP#2', 'OPP#3', 'OPP#4', 'OPP#5', 'OPP#6', 'OPP#7', 'OPP#8',
  'OPP#9', 'OPP#10', 'OPP#11'];

// Compact helper: { key: [x, z] } -> plan entries. clip defaults to idle.
const pos = (map, clip = 'run', extra = {}) => Object.fromEntries(
  Object.entries(map).map(([k, v]) => {
    const e = Array.isArray(v) ? { pos: v } : { ...v };
    return [k, { clip, faceBall: true, ...extra, ...e }];
  }),
);

// ---------------------------------------------------------------------------
// Match-play templates (opponent = "OPP", Buluh = "BUL").
// All action is around the +x goal (line x 34).
// ---------------------------------------------------------------------------

// Buluh attacking: wingers high, full-backs pushed on.
const buluhAttack = (o = {}) => pos({
  zul: [-24, 0.2],
  'BUL#2': o.lb ?? [7, -11],
  'BUL#3': [4, -3.6],
  'BUL#4': [4.8, 3.4],
  'BUL#5': o.rb ?? [8, 11],
  'BUL#6': o.cm1 ?? [15, -6],
  'BUL#8': o.cm2 ?? [17, 2],
  iqbal: o.rm ?? [22, 3],
  azam: o.cam ?? [24, 0.4],
  rizal: o.st ?? [25, -1.4],
  aiman: o.rw ?? [26.8, 1.8],
}, 'run');

// Opponent defending the +x goal: deep block.
const oppDefend = (o = {}) => pos({
  'OPP#1': [33.15, 0.1],
  'OPP#2': o.lb ?? [30.6, -6.2],
  'OPP#3': o.cb1 ?? [31.2, -2.2],
  'OPP#4': o.cb2 ?? [31.0, 2.8],
  'OPP#5': o.rb ?? [30.2, 6.4],
  'OPP#6': o.cm1 ?? [27.6, -4.0],
  'OPP#7': o.cm2 ?? [27.8, -0.2],
  'OPP#8': o.cm3 ?? [27.6, 3.4],
  'OPP#9': o.st ?? [28.4, 1.2],
  'OPP#10': o.cm4 ?? [24.8, -3.6],
  'OPP#11': o.lm ?? [26.2, 6.0],
}, 'run');

// Opponent attacking: Buluh defending deep in front of Zul.
const oppAttack = (o = {}) => pos({
  'OPP#1': [-24, 0],
  'OPP#2': [10, -12],
  'OPP#3': [5, -4],
  'OPP#4': [6, 3],
  'OPP#5': [11, 11],
  'OPP#6': o.cm1 ?? [16, -6],
  'OPP#7': o.cm2 ?? [18, 2],
  'OPP#8': o.cam ?? [21, -1],
  'OPP#9': o.st ?? [28.2, 1.2],
  'OPP#10': o.rw ?? [22.6, 5.0],
  'OPP#11': o.lw ?? [21.4, 8.4],
}, 'run');

const buluhDefend = (o = {}) => pos({
  zul: { pos: [33.15, 0.2], clip: 'idle' },
  'BUL#2': [30.4, -6.6],
  'BUL#3': [31.1, -2.6],
  'BUL#4': [31.0, 2.6],
  'BUL#5': [30.2, 6.6],
  'BUL#6': o.cm1 ?? [27.0, -4.6],
  'BUL#8': o.cm2 ?? [26.8, -0.6],
  azam: [26.6, 2.6],
  iqbal: o.rm ?? [26.2, 5.6],
  rizal: [23.6, 0.2],
  aiman: [22.8, -3.6],
}, 'run');

// ---------------------------------------------------------------------------
// Scene plans
// ---------------------------------------------------------------------------
const PLANS = {
  3: {
    // S2 — Kota Baja press, Buluh defend deep; Zul directs.
    2: {
      shots: ['away_stadium.tvWide', 'away_stadium.tvGantry', 'away_stadium.tvTouchlineLow', 'away_stadium.tvBehindGoalHigh'],
      lineCameras: {
        e3_06: 'away_stadium.tvWide',
        e3_07: 'away_stadium.tvBehindGoalHigh',
        e3_08: 'away_stadium.tvTouchlineLow',
      },
      ball: { spin: 1.1, keys: [
        [0, 16.5, 0.11, -6.5],
        [48, 19.0, 0.11, 1.9],
        [96, 22.9, 0.11, 5.0],
        [150, 23.9, 0.11, -0.7],
        [210, 27.3, 0.11, 1.8],
        [262, 28.6, 0.11, 2.6],
        [324, 29.6, 0.11, 1.4],
      ] },
      cast: {
        ...oppAttack({
          cm1: { pos: [16, -6], moveTo: [18.6, -5.2] },
          cm2: [18.6, 2.4],
          cam: [23.4, -0.4],
          st: { pos: [28.2, 1.2] },
          rw: [22.4, 5.4],
          lw: [21.8, -8.6],
        }),
        ...buluhDefend({
          cm1: [26.6, -5.2],
          cm2: [26.2, -0.8],
          rm: [25.8, 6.6],
        }),
        zul: { pos: [33.15, 0.3], clip: 'idle', faceBall: true, lineClips: { e3_07: 'point' } },
        azam: { pos: [26.4, 2.8], clip: 'run', faceBall: true },
        rizal: { pos: [21.6, 2.2], clip: 'run', faceBall: true },
        aiman: { pos: [20.6, -3.4], clip: 'run', faceBall: true },
        'BUL#2': { pos: [30.4, -6.8], clip: 'run', faceBall: true, moveTo: [30.0, -5.6] },
        'BUL#5': { pos: [30.2, 6.6], clip: 'run', faceBall: true, moveTo: [29.8, 5.8] },
      },
    },
    // S3 — Goal 1: Rahmat #9 finishes early. Angle: main gantry -> behind net.
    3: {
      shots: ['away_stadium.tvGantry', 'away_stadium.tvBehindNetLow', 'away_stadium.tvWide'],
      goalShot: 'away_stadium.tvGantry',
      goalSecondCamera: 'away_stadium.tvBehindNetLow',
      goalCloseCamera: 'away_stadium.rahmatNearPostClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 1, keeperDive: 'right', atLocalFrame: 18,
        scorerClip: 'kick', celebrateClip: 'roar',
        ballFrom: [29.05, 0.11, 1.0], ballTo: [34.92, 0.42, 2.55],
        arc: 0.3, bend: 0.1, spin: 1.1,
      },
      cast: pos({
        // Kota Baja (scoring)
        'OPP#9': [28.6, 1.0], 'OPP#8': [26.6, 4.2], 'OPP#10': [24.9, -3.6], 'OPP#11': [23.8, 3.4],
        'OPP#6': [18, 0], 'OPP#7': [20, 5], 'OPP#2': [13, -11], 'OPP#3': [8, -4],
        'OPP#4': [9, 3], 'OPP#5': [15, 10], 'OPP#1': [-24, 0],
        // Buluh (conceding)
        zul: [33.15, -0.1], 'BUL#4': [31.4, 4.0], 'BUL#3': [30.4, -1.8], 'BUL#5': [29.6, 5.8],
        'BUL#2': [29.8, -5.2], 'BUL#8': [26.0, -1.2], 'BUL#6': [25.2, 3.4], azam: [24.2, 0.0],
        rizal: [22.4, -2.6], iqbal: [21.6, 4.6], aiman: [23.2, 6.0],
      }),
    },
    // S4 — Buluh attack, Rizal leads, Azam demands it, Aiman runs the right wing.
    4: {
      shots: ['away_stadium.tvGantry', 'away_stadium.tvTouchlineLow', 'away_stadium.tvReverse', 'away_stadium.tvBehindGoalHigh'],
      lineCameras: {
        e3_10: 'away_stadium.tvGantry',
        e3_11: 'away_stadium.tvTouchlineLow',
        e3_12: 'away_stadium.tvReverse',
        e3_13: 'away_stadium.tvBehindGoalHigh',
      },
      ball: { spin: 1.2, keys: [
        [0, 17.6, 0.11, 1.0],
        [60, 24.5, 0.11, 0.3],
        [120, 26.9, 0.11, 3.1],
        [190, 28.6, 0.11, 4.9],
        [260, 28.9, 0.11, 5.9],
        [330, 30.2, 0.11, 6.6],
        [371, 31.0, 0.11, 6.9],
      ] },
      cast: {
        ...buluhAttack({
          lb: [8, -12], cm1: [15, -6], cm2: [17, 1.5], rm: { pos: [16, 8], clip: 'run' },
        }),
        rizal: { pos: [25.0, -1.4], clip: 'idle', faceBall: true, lineClips: { e3_10: 'point' } },
        azam: { pos: [24.0, 0.8], clip: 'idle', faceBall: true, lineClips: { e3_11: 'wave' } },
        aiman: { pos: [26.6, 2.0], clip: 'run', faceBall: true, lineClips: { e3_11: 'run' }, moveTo: [29.2, 6.4] },
        ...oppDefend({
          lb: [30.6, -6.6], cb1: [31.2, -2.4], cb2: [31.0, 2.6], rb: [31.0, 8.0],
          cm1: [27.2, -4.2], cm2: [26.6, 0.2], cm3: [30.6, 4.4], st: [29.0, 1.2],
          cm4: [23.6, -5.6], lm: [22.4, 8.2],
        }),
      },
    },
    // S5 — Goal 2: Rizal #10 low strike. Angle: high behind goal -> reverse.
    5: {
      shots: ['away_stadium.tvBehindGoalHigh', 'away_stadium.tvReverse', 'away_stadium.tvWide'],
      goalShot: 'away_stadium.tvBehindGoalHigh',
      goalSecondCamera: 'away_stadium.tvReverse',
      goalCloseCamera: 'away_stadium.rizalLowClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 3, keeperDive: 'left', atLocalFrame: 16,
        scorerClip: 'kick', celebrateClip: 'celebrate',
        ballFrom: [28.35, 0.11, -1.55], ballTo: [34.92, 0.42, -2.55],
        arc: 0.28, bend: -0.35, spin: 1.0,
      },
      cast: pos({
        // Buluh (scoring)
        rizal: [28.0, -1.6], azam: [26.0, -2.8], aiman: [26.6, 0.2], iqbal: [21.5, 4.5],
        'BUL#6': [20.0, -4.2], 'BUL#8': [18.0, 1.6], 'BUL#2': [8, -12], 'BUL#3': [4, -4],
        'BUL#4': [5, 3], 'BUL#5': [9, 12], zul: [-24, 0],
        // Kota Baja (conceding)
        'OPP#1': [33.15, -0.3], 'OPP#2': [29.4, 2.6], 'OPP#3': [30.2, -4.4], 'OPP#4': [31.6, 1.4],
        'OPP#5': [28.6, 4.6], 'OPP#6': [25.6, -4.6], 'OPP#7': [24.4, 0.6], 'OPP#8': [23.0, -3.8],
        'OPP#9': [26.4, 3.4], 'OPP#10': [21.8, -0.8], 'OPP#11': [20.4, 6.2],
      }),
    },
    // S6 — Goal 3: Rahmat #9 side volley from a left-wing cross.
    // Angle: touchline low -> corner high.
    6: {
      shots: ['away_stadium.tvWide', 'away_stadium.tvTouchlineLow', 'away_stadium.tvGantry'],
      goalShot: 'away_stadium.tvWide',
      goalSecondCamera: 'away_stadium.tvTouchlineLow',
      goalCloseCamera: 'away_stadium.rahmatSecondClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 1, keeperDive: 'right', atLocalFrame: 18,
        scorerClip: 'volley', celebrateClip: 'roar',
        ballStart: [28.0, 0.8, -5.2], approachFrames: 14, approachArc: 0.35,
        ballFrom: [29.0, 0.52, 0.8], ballTo: [34.9, 1.0, 2.7],
        arc: 0.28, bend: 0.35, spin: 1.25,
      },
      cast: pos({
        // Kota Baja (scoring)
        'OPP#9': [28.7, 0.8], 'OPP#8': [26.9, -2.2], 'OPP#10': [27.2, 3.2], 'OPP#11': [24.6, 5.0],
        'OPP#6': [15, -6], 'OPP#7': [16, 3], 'OPP#2': [8, -12], 'OPP#3': [4, -4],
        'OPP#4': [5, 3], 'OPP#5': [9, 12], 'OPP#1': [-24, 0],
        // Buluh (conceding)
        zul: [33.15, -0.4], 'BUL#4': [31.4, -1.8], 'BUL#3': [30.4, 3.6], 'BUL#2': [29.8, -5.0],
        'BUL#5': [28.4, 4.8], 'BUL#6': [25.6, -3.4], 'BUL#8': [26.0, -0.8], azam: [24.8, 1.6],
        rizal: [22.8, -2.4], aiman: [23.6, 3.4], iqbal: [21.8, 5.8],
      }),
    },
    // S7 — Buluh push, Aiman shoots over the bar.
    7: {
      shots: ['away_stadium.tvGantry', 'away_stadium.tvWide', 'away_stadium.tvTouchlineLow', 'away_stadium.tvBehindGoalHigh'],
      lineCameras: {
        e3_16: 'away_stadium.tvGantry',
        e3_17: 'away_stadium.benchTwo',
        e3_18: 'away_stadium.tvGantry',
      },
      ball: { spin: 1.2, keys: [
        [0, 16.5, 0.11, -5.8],
        [50, 18.6, 0.11, 1.8],
        [100, 24.9, 0.11, 0.0],
        [160, 26.4, 0.11, 1.9],
        [241, 27.0, 0.11, 1.5],
        [252, 30.2, 0.9, 1.1],
        [270, 34.2, 3.4, 0.6],
        [300, 39.5, 5.2, 0.2],
        [340, 44.5, 4.4, 0.0],
      ] },
      cast: {
        ...buluhAttack({
          lb: [7, -11], rb: [8, 11], cm1: [16, -5], cm2: [18, 2.4], rm: [17, 6.4],
          cam: [24.6, 0.4], st: [25.2, -1.4],
        }),
        rizal: { pos: [25.2, -1.4], clip: 'idle', faceBall: true, lineClips: { e3_16: 'point' } },
        azam: { pos: [24.6, 0.4], clip: 'idle', faceBall: true, lineClips: { e3_16: 'listen' } },
        aiman: { pos: [27.5, 1.2], clip: 'idle', faceBall: true, lineClips: { e3_18: 'kick' } },
        ...oppDefend({
          lb: [30.6, -6.2], cb1: [31.2, -2.2], cb2: [31.0, 2.8], rb: [30.2, 6.6],
          cm1: [27.8, -3.4], cm2: [26.4, -0.2], cm3: [28.0, 4.4], st: [29.0, -0.6],
          cm4: [22.6, -5.2], lm: [21.8, 7.2],
        }),
      },
    },
    // S8 — Goal 4: Rahmat #9 header from a right-wing cross.
    // Angle: low reverse -> wide main stand.
    8: {
      shots: ['away_stadium.tvReverseLow', 'away_stadium.tvCornerHigh', 'away_stadium.tvBehindGoalHigh'],
      goalShot: 'away_stadium.tvReverseLow',
      goalSecondCamera: 'away_stadium.tvCornerHigh',
      goalCloseCamera: 'away_stadium.rahmatThirdClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 1, keeperDive: 'right', atLocalFrame: 16,
        scorerClip: 'header', celebrateClip: 'roar',
        ballStart: [30.6, 0.55, 5.6], approachFrames: 16, approachArc: 0.4,
        ballFrom: [29.12, 1.72, 0.4], ballTo: [34.9, 1.25, 2.6],
        arc: 0.12, bend: -0.2, spin: 1.15,
      },
      cast: pos({
        // Kota Baja (scoring)
        'OPP#9': [28.8, 0.4], 'OPP#8': [27.2, -3.4], 'OPP#10': [27.4, 3.4], 'OPP#11': [24.6, 4.8],
        'OPP#6': [15, -6], 'OPP#7': [16, 3], 'OPP#2': [8, -12], 'OPP#3': [4, -4],
        'OPP#4': [5, 3], 'OPP#5': [9, 12], 'OPP#1': [-24, 0],
        // Buluh (conceding)
        zul: [33.15, 0.3], 'BUL#4': [31.4, -2.0], 'BUL#3': [31.9, 4.0], 'BUL#2': [29.6, -5.0],
        'BUL#5': [28.2, 4.6], 'BUL#6': [24.6, -4.4], 'BUL#8': [26.4, -1.4], azam: [24.8, 1.8],
        rizal: [22.8, -2.6], aiman: [23.4, 4.0], iqbal: [21.8, 6.2],
      }),
    },
  },

  5: {
    // S2 — Puncak Perak press; Buluh crowded in front of Zul; coach shouts.
    2: {
      shots: ['stadium.tvWide', 'stadium.tvGantry', 'stadium.tvTouchlineLow', 'stadium.tvReverse'],
      lineCameras: {
        e5_05: 'stadium.tvWide',
        e5_06: 'stadium.tvBehindGoalHigh',
        e5_07: 'stadium.coachClose',
      },
      ball: { spin: 1.1, keys: [
        [0, 16.2, 0.11, -6.6],
        [55, 18.8, 0.11, 1.6],
        [110, 21.4, 0.11, -0.5],
        [165, 23.2, 0.11, 4.6],
        [220, 25.6, 0.11, 6.4],
        [275, 28.8, 0.11, 3.4],
        [290, 28.3, 0.11, 1.75],
        [305, 31.4, 0.9, 0.9],
        [315, 32.8, 1.2, 3.4],
        [329, 34.4, 1.6, 6.2],
      ] },
      cast: {
        ...oppAttack({
          cm1: [17, -6], cm2: { pos: [19, 2.2], moveTo: [20.4, 1.2] }, cam: [21, -1.0],
          st: [28.2, 1.2], rw: [22.7, 5.0], lw: [24.8, 8.0],
        }),
        ...buluhDefend({
          cm1: [27.4, -4.4], cm2: [27.0, -0.6], rm: [26.8, 6.6],
        }),
        zul: { pos: [33.15, 0.3], clip: 'idle', faceBall: true, lineClips: { e5_06: 'point' } },
        azam: { pos: [27.0, 2.8], clip: 'run', faceBall: true },
        rizal: { pos: [23.6, 0.0], clip: 'run', faceBall: true },
        aiman: { pos: [22.8, -4.0], clip: 'run', faceBall: true },
        'BUL#4': { pos: [30.9, 3.2], clip: 'run', faceBall: true },
        'BUL#3': { pos: [31.1, -2.6], clip: 'run', faceBall: true, moveTo: [30.6, -3.6] },
      },
    },
    // S3 — Goal 1 (Puncak Perak #9). Angle: main gantry -> behind the net.
    3: {
      shots: ['stadium.tvGantry', 'stadium.tvBehindNetLow', 'stadium.tvWide'],
      goalShot: 'stadium.tvGantry',
      goalSecondCamera: 'stadium.tvBehindNetLow',
      goalCloseCamera: 'stadium.puncakScorerClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 1, keeperDive: 'left', atLocalFrame: 18,
        scorerClip: 'kick', celebrateClip: 'roar',
        ballFrom: [29.05, 0.11, 1.2], ballTo: [34.91, 0.5, -2.55],
        arc: 0.35, bend: -0.45, spin: 1.2,
      },
      cast: pos({
        // Puncak Perak (scoring)
        'OPP#9': [28.6, 1.2], 'OPP#8': [27.0, -1.4], 'OPP#10': [27.4, 4.0], 'OPP#11': [24.6, 6.6],
        'OPP#6': [15, -6], 'OPP#7': [18, 2.4], 'OPP#2': [8, -12], 'OPP#3': [4, -4],
        'OPP#4': [5, 3], 'OPP#5': [9, 12], 'OPP#1': [-24, 0],
        // Buluh (conceding)
        zul: [33.15, -0.2], 'BUL#4': [31.2, 2.6], 'BUL#3': [30.2, -3.8], 'BUL#2': [29.6, -6.0],
        'BUL#5': [29.2, 5.0], 'BUL#6': [26.2, -3.6], 'BUL#8': [25.8, 0.6], azam: [25.4, 2.6],
        rizal: [23.8, -1.6], aiman: [24.4, 4.6], iqbal: [22.4, 0.8],
      }),
    },
    // S4 — Buluh attack; Azam releases Aiman behind the defence.
    4: {
      shots: ['stadium.tvGantry', 'stadium.tvTouchlineLow', 'stadium.tvWide', 'stadium.tvBehindGoalHigh'],
      lineCameras: {
        e5_09: 'stadium.tvGantry',
        e5_10: 'stadium.tvWide',
        e5_11: 'stadium.coachClose',
        e5_12: 'stadium.tvTouchlineLow',
      },
      ball: { spin: 1.2, keys: [
        [0, 24.3, 0.11, 0.0],
        [70, 26.4, 0.11, 2.5],
        [140, 27.7, 0.11, 3.2],
        [220, 28.9, 0.11, 3.9],
        [300, 30.0, 0.11, 4.8],
        [380, 31.2, 0.11, 6.4],
        [474, 32.6, 0.11, 8.8],
      ] },
      cast: {
        ...buluhAttack({
          lb: [8, -12], rb: [9, 12], cm2: [17, 2.4], cm1: [15, -6],
        }),
        rizal: { pos: [25.0, -1.2], clip: 'idle', faceBall: true },
        azam: { pos: [24.0, 0.4], clip: 'run', faceBall: true },
        aiman: { pos: [26.6, 2.4], clip: 'run', faceBall: true, moveTo: [30.6, 6.2] },
        iqbal: { pos: [22.6, 2.8], clip: 'run', faceBall: true },
        ...oppDefend({
          lb: [30.8, -6.0], cb1: [31.2, -2.2], cb2: [31.0, 2.6], rb: [31.0, 8.0],
          cm1: [27.4, -4.2], cm2: [27.2, 0.6], cm3: [28.4, 4.2], st: [28.6, 1.8],
          cm4: [23.4, -4.4], lm: [22.8, 7.4],
        }),
      },
    },
    // S5 — Goal 2 (Aiman #11). Angle: high behind goal -> low reverse.
    5: {
      shots: ['stadium.tvBehindGoalHigh', 'stadium.tvReverseLow', 'stadium.tvWide'],
      goalShot: 'stadium.tvBehindGoalHigh',
      goalSecondCamera: 'stadium.tvReverseLow',
      goalCloseCamera: 'stadium.aimanClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 3, keeperDive: 'right', atLocalFrame: 16,
        scorerClip: 'kick', celebrateClip: 'roar',
        ballFrom: [28.65, 0.11, -1.55], ballTo: [34.92, 0.46, 2.55],
        arc: 0.42, bend: 0.5, spin: 1.0,
      },
      cast: pos({
        // Buluh (scoring)
        aiman: [28.1, -1.6], azam: [26.6, -0.4], rizal: [26.6, 1.6], iqbal: [23.0, 1.6],
        'BUL#8': [22.8, -2.8], 'BUL#6': [20.2, -5.0], 'BUL#2': [8, -12], 'BUL#3': [4, -4],
        'BUL#4': [5, 3], 'BUL#5': [9, 12], zul: [-24, 0],
        // Puncak Perak (conceding)
        'OPP#1': [33.15, 0.1], 'OPP#2': [30.0, -5.2], 'OPP#3': [29.2, 3.4], 'OPP#4': [30.4, 3.8],
        'OPP#5': [31.4, -2.4], 'OPP#6': [26.6, -3.4], 'OPP#7': [24.8, -0.8], 'OPP#8': [25.4, 2.4],
        'OPP#9': [27.6, 4.6], 'OPP#10': [23.8, 4.0], 'OPP#11': [24.6, -4.4],
      }),
    },
    // S6 — Buluh siege vs a deep Puncak block; coach urges width.
    6: {
      shots: ['stadium.tvGantry', 'stadium.tvWide', 'stadium.tvTouchlineLow', 'stadium.tvReverse'],
      lineCameras: {
        e5_14: 'stadium.tvWide',
        e5_15: 'stadium.coachClose',
        e5_16: 'stadium.tvBehindGoalHigh',
      },
      ball: { spin: 1.2, keys: [
        [0, 17.6, 0.11, 1.0],
        [55, 24.6, 0.11, -0.2],
        [120, 26.9, 0.11, 3.9],
        [185, 25.4, 0.11, -0.9],
        [240, 26.4, 0.9, -0.5],
        [252, 28.0, 0.7, 0.6],
        [262, 29.6, 0.6, 2.2],
        [285, 32.0, 1.3, 5.6],
        [325, 33.4, 1.2, 8.6],
        [364, 35.0, 0.11, 10.5],
      ] },
      cast: {
        ...buluhAttack({
          lb: [7, -11], rb: [8, 11], cm1: [15, -6], cm2: [17, 1.6], rm: [22.6, 2.8],
        }),
        rizal: { pos: [25.0, -1.4], clip: 'idle', faceBall: true },
        aiman: { pos: [26.6, 3.6], clip: 'run', faceBall: true, moveTo: [27.4, 7.0] },
        azam: { pos: [24.2, 0.6], clip: 'run', faceBall: true },
        iqbal: { pos: [22.6, 2.8], clip: 'run', faceBall: true },
        ...oppDefend({
          lb: [31.0, -5.8], cb1: [31.6, -2.0], cb2: [31.6, 2.2], rb: [31.0, 5.8],
          cm1: [28.2, -4.2], cm2: [28.4, -0.4], cm3: [28.2, 3.2], st: [27.6, 1.0],
          cm4: [25.4, -3.2], lm: [26.4, 8.2],
        }),
      },
    },
    // S7 — Goal 3 (Rizal #10 volley, winner). Angle: touchline low -> corner high.
    7: {
      shots: ['stadium.tvTouchlineLow', 'stadium.tvWide', 'stadium.tvGantry'],
      goalShot: 'stadium.tvTouchlineLow',
      goalSecondCamera: 'stadium.tvWide',
      goalCloseCamera: 'stadium.rizalWinnerClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 3, keeperDive: 'left', atLocalFrame: 16,
        scorerClip: 'volley', celebrateClip: 'roar',
        ballStart: [25.2, 0.11, 0.2], approachFrames: 14, approachArc: 0.16,
        ballFrom: [26.8, 0.5, 0.4], ballTo: [34.9, 0.9, -2.75],
        arc: 0.38, bend: -0.55, spin: 1.3,
      },
      cast: pos({
        // Buluh (scoring)
        rizal: [26.4, 0.4], azam: [24.6, 0.2], aiman: [25.8, 5.0], 'BUL#8': [22.4, 1.2],
        iqbal: [20.8, 2.6], 'BUL#6': [20.2, -4.2], 'BUL#2': [7, -11], 'BUL#3': [4, -3.4],
        'BUL#4': [4.6, 3.4], 'BUL#5': [8, 11], zul: [-24, 0],
        // Puncak Perak (conceding)
        'OPP#1': [33.15, -0.2], 'OPP#2': [31.6, -4.8], 'OPP#3': [31.8, 2.6], 'OPP#4': [29.6, -3.4],
        'OPP#5': [30.4, 1.8], 'OPP#6': [27.4, -3.4], 'OPP#7': [24.2, -2.2], 'OPP#8': [25.0, 2.6],
        'OPP#9': [27.8, 4.0], 'OPP#10': [22.8, 4.4], 'OPP#11': [23.4, -4.8],
      }),
    },
  },

  6: {
    // S2 — Menara Gading keep the ball; Buluh chase shadows; coach barks.
    2: {
      shots: ['stadium.tvWide', 'stadium.tvGantry', 'stadium.tvTouchlineLow', 'stadium.tvReverse'],
      lineCameras: {
        e6_05: 'stadium.tvWide',
        e6_06: 'stadium.tvGantry',
        e6_07: ['stadium.coachClose', 'stadium.techAreaWide'],
      },
      ball: { spin: 1.2, keys: [
        [0, 15.4, 0.11, -6.4],
        [45, 18.5, 0.11, 1.1],
        [90, 21.6, 0.11, -0.4],
        [135, 21.4, 0.11, 7.8],
        [190, 26.2, 0.11, 7.4],
        [240, 27.4, 0.11, 3.4],
        [290, 27.4, 0.11, 2.2],
        [340, 29.4, 0.11, 3.4],
        [416, 25.6, 0.11, 5.4],
      ] },
      cast: {
        ...oppAttack({
          cm1: [16, -6], cm2: [18, 1.6], cam: [21, -0.8], st: [28.6, 1.4],
          rw: [22.8, 4.4], lw: [21.4, 8.4],
        }),
        ...buluhDefend({
          cm1: { pos: [27.0, -4.6], moveTo: [25.8, -4.2] },
          cm2: [26.6, -0.6], rm: [26.2, 5.6],
        }),
        zul: { pos: [33.15, 0.2], clip: 'idle', faceBall: true },
        azam: { pos: [26.6, 2.4], clip: 'run', faceBall: true },
        rizal: { pos: [23.4, 2.6], clip: 'run', faceBall: true, moveTo: [24.0, 3.6] },
        aiman: { pos: [23.0, -3.0], clip: 'run', faceBall: true, moveTo: [24.0, -2.6] },
        'BUL#2': { pos: [30.6, -6.4], clip: 'run', faceBall: true, moveTo: [30.2, -5.2] },
        'BUL#5': { pos: [30.4, 6.4], clip: 'run', faceBall: true, moveTo: [30.0, 5.6] },
      },
    },
    // S3 — Goal (Menara Gading #10) from a through ball.
    // Angle: main gantry -> low reverse.
    3: {
      shots: ['stadium.tvBehindGoalHigh', 'stadium.tvWide', 'stadium.tvGantry'],
      goalShot: 'stadium.tvBehindGoalHigh',
      goalSecondCamera: 'stadium.tvWide',
      goalCloseCamera: 'stadium.menaraClose',
      goalCloseFrames: 30,
      goal: {
        scorer: 0, keeper: 1, keeperDive: 'right', atLocalFrame: 18,
        scorerClip: 'kick', celebrateClip: 'celebrate',
        ballStart: [24.6, 0.11, 0.4], approachFrames: 16, approachArc: 0.12,
        ballFrom: [29.05, 0.11, -1.15], ballTo: [34.92, 0.62, 2.7],
        arc: 0.45, bend: 0.55, spin: 1.25,
      },
      cast: pos({
        // Menara Gading (scoring)
        'OPP#10': [28.6, -1.2], 'OPP#8': [25.2, -2.6], 'OPP#9': [28.2, 2.8], 'OPP#11': [22.8, 3.6],
        'OPP#7': [20, 0.6], 'OPP#6': [16, -6], 'OPP#2': [8, -12], 'OPP#3': [4, -4],
        'OPP#4': [5, 3], 'OPP#5': [9, 12], 'OPP#1': [-24, 0],
        // Buluh (conceding)
        zul: [33.15, 0.1], 'BUL#4': [31.4, -2.2], 'BUL#3': [30.6, 3.6], 'BUL#2': [29.4, -5.4],
        'BUL#5': [28.8, 4.8], 'BUL#6': [26.0, -4.8], 'BUL#8': [26.2, 1.8], azam: [24.6, 2.4],
        rizal: [23.4, -1.8], aiman: [23.6, 5.0], iqbal: [21.8, 1.4],
      }),
    },
    // S5 — Buluh press, Menara block every shot; owner urges them on.
    5: {
      shots: ['stadium.tvGantry', 'stadium.tvWide', 'stadium.tvTouchlineLow', 'stadium.tvReverse'],
      lineCameras: {
        e6_14: 'stadium.tvGantry',
        e6_15: 'stadium.tvBehindGoalHigh',
        e6_16: 'stadium.ownerClose',
      },
      ball: { spin: 1.2, keys: [
        [0, 17.0, 0.11, -1.8],
        [50, 24.6, 0.11, -0.2],
        [100, 26.2, 0.11, 1.4],
        [160, 25.4, 0.11, -1.0],
        [170, 26.5, 0.6, -0.6],
        [178, 27.2, 0.45, -0.2],
        [186, 28.8, 0.8, 1.6],
        [220, 31.0, 1.2, 5.4],
        [260, 33.6, 1.0, 8.8],
        [300, 35.2, 0.11, 10.6],
        [370, 35.4, 0.11, 11.2],
      ] },
      cast: {
        ...buluhAttack({
          lb: [8, -12], rb: [9, 12], cm1: [15, -6], cm2: [18, -1], rm: [22.2, 2.8],
        }),
        rizal: { pos: [25.0, -1.4], clip: 'idle', faceBall: true },
        aiman: { pos: [26.8, 1.8], clip: 'run', faceBall: true },
        azam: { pos: [24.0, 0.4], clip: 'run', faceBall: true },
        iqbal: { pos: [22.2, 2.8], clip: 'run', faceBall: true },
        ...oppDefend({
          lb: [30.6, -6.2], cb1: [31.2, -2.2], cb2: [31.0, 2.8], rb: [30.2, 6.4],
          cm1: [27.6, -4.0], cm2: [27.8, -0.2], cm3: [27.6, 3.4], st: [28.4, 1.2],
          cm4: [24.8, -3.6], lm: [26.2, 6.0],
        }),
      },
    },
    // S6 — Corner: Zul goes up, cross, Aiman hits the post, Zul dejected.
    6: {
      shots: ['stadium.tvWide', 'stadium.tvGantry', 'stadium.tvTouchlineLow', 'stadium.tvBehindGoalHigh'],
      lineCameras: {
        e6_17: 'stadium.tvWide',
        e6_18: ['stadium.coachClose', 'stadium.tvGantry'],
        e6_19: ['stadium.tvCornerHigh', 'stadium.zulClose'],
      },
      ball: { spin: 1.3, keys: [
        [0, 22.9, 0.11, -2.1],
        [60, 23.8, 0.11, 0.9],
        [85, 25.6, 0.11, 10.4],
        [118, 33.3, 0.11, 20.6],
        [140, 33.8, 0.11, 21.5],
        [150, 32.9, 1.9, 15.4],
        [160, 31.6, 2.9, 8.6],
        [174, 30.5, 1.95, 0.9],
        [188, 28.0, 0.11, 1.3],
        [204, 28.0, 0.11, 1.3],
        [218, 27.9, 0.11, 1.35],
        [234, 31.6, 0.75, 2.6],
        [244, 33.8, 0.85, 3.55],
        [250, 32.6, 0.75, 5.4],
        [270, 30.2, 0.11, 6.8],
        [310, 27.0, 0.11, 8.4],
        [367, 22.0, 0.11, 10.0],
      ] },
      cast: {
        rizal: { pos: [32.0, 20.9], clip: 'idle', faceBall: true },
        aiman: { pos: [27.4, 1.4], clip: 'idle', faceBall: true },
        azam: { pos: [24.4, 0.6], clip: 'run', faceBall: true },
        zul: { pos: [30.6, 0.4], clip: 'idle', faceBall: true, lineClips: { e6_19: 'dejected' } },
        'BUL#6': { pos: [22.2, -2.6], clip: 'run', faceBall: true },
        'BUL#8': { pos: [25.0, 2.9], clip: 'run', faceBall: true },
        'BUL#2': { pos: [18, -3], clip: 'idle', faceBall: true },
        'BUL#3': { pos: [19, -0.6], clip: 'idle', faceBall: true },
        'BUL#4': { pos: [18.6, 1.8], clip: 'idle', faceBall: true },
        'BUL#5': { pos: [17.8, 4], clip: 'idle', faceBall: true },
        iqbal: { pos: [21.8, 0.8], clip: 'run', faceBall: true },
        ...pos({
          'OPP#1': [33.15, 0.1],
          'OPP#9': [28.8, 2.8],
          'OPP#5': [29.0, -1.0],
          'OPP#4': [30.4, -2.0],
          'OPP#2': [30.8, -4.0],
          'OPP#3': [31.0, 3.6],
          'OPP#6': [28.4, -3.2],
          'OPP#7': [28.8, 4.6],
          'OPP#8': [25.6, 1.6],
          'OPP#10': [26.4, -3.8],
          'OPP#11': [24.4, -2.2],
        }, 'idle'),
      },
    },
  },
};

// ---------------------------------------------------------------------------
const problems = [];
const warn = (m) => problems.push(m);

function applyEpisode(ep) {
  const file = path.join(ROOT, 'episodes', `episode-${ep}`, 'audio-script.json');
  const raw = fs.readFileSync(file, 'utf8');
  const script = JSON.parse(raw);
  const plans = PLANS[ep];

  for (const [nStr, plan] of Object.entries(plans)) {
    const n = Number(nStr);
    const scene = script.scenes.find((s) => s.n === n);
    if (!scene) throw new Error(`ep${ep} scene ${n} missing`);

    // camera config
    if (plan.shots) scene.shotList = plan.shots;
    if (plan.lineCameras) scene.lineCameras = plan.lineCameras;
    if (plan.goalShot) scene.goalShot = plan.goalShot;
    if (plan.goalSecondCamera) scene.goalSecondCamera = plan.goalSecondCamera;
    if (plan.goalCloseCamera) scene.goalCloseCamera = plan.goalCloseCamera;
    if (plan.goalCloseFrames) scene.goalCloseFrames = plan.goalCloseFrames;
    if (plan.ball) scene.ball = plan.ball;
    else delete scene.ball;
    if (plan.goal) scene.goal = { ...scene.goal, ...plan.goal };

    const isGoal = Boolean(scene.goal);
    let scoringTeam = null;
    if (isGoal) scoringTeam = scene.cast[scene.goal.scorer]?.club ?? null;

    // cast
    const planCast = plan.cast;
    for (let i = 0; i < scene.cast.length; i++) {
      const a = scene.cast[i];
      if (a.kind !== 'player') continue;
      const k = keyOf(a);
      const p = planCast[k];
      if (!p || !p.pos) { warn(`ep${ep} S${n}: ${k} has ${p ? JSON.stringify(p) : 'no plan'}`); continue; }
      delete a.mark;
      a.position = [...p.pos];
      // keep identity, drop stale overrides
      delete a.lineClips;
      if (p.lineClips) a.lineClips = p.lineClips;
      if (p.moveTo) a.moveTo = p.moveTo; else delete a.moveTo;
      if (p.faceBall) a.faceBall = true; else delete a.faceBall;
      if (p.clip) a.clip = p.clip;

      if (isGoal) {
        // goal staging: orientation to the shot, celebration/dejection clips
        const scorerIdx = scene.goal.scorer;
        const scorer = scene.cast[scorerIdx];
        const focus = i === scorerIdx ? scene.goal.ballTo : scene.goal.ballFrom;
        a.rotationY = Math.atan2(focus[0] - a.position[0], focus[2] - a.position[1]);
        if (a.rotationY > Math.PI) a.rotationY -= Math.PI * 2;
        if (i === scorerIdx) {
          a.clip = 'celebrate';
        } else if ((a.club ?? null) === scoringTeam) {
          a.clip = a.number === 8 ? 'roar' : 'celebrate';
        } else {
          a.clip = 'dejected';
        }
      } else if (p.rotationY != null) {
        a.rotationY = p.rotationY;
      } else if (!p.faceBall) {
        // keep existing rotation when not tracking the ball
      }
    }

    validateScene(ep, scene);
  }

  if (!DRY) {
    fs.writeFileSync(file, JSON.stringify(script, null, 2) + '\n', 'utf8');
  }
  return script;
}

function validateScene(ep, scene) {
  const tag = `ep${ep} S${scene.n}`;
  const players = scene.cast.filter((a) => a.kind === 'player');
  const isGoal = Boolean(scene.goal);
  const posAt = (a, f) => {
    if (!a.moveTo) return a.position;
    const from = a.moveStart ?? 0;
    const to = a.moveEnd ?? (scene.toFrame - scene.fromFrame);
    const t = Math.min(1, Math.max(0, (f - from) / Math.max(1, to - from)));
    const p = t * t * (3 - 2 * t);
    return [a.position[0] + (a.moveTo[0] - a.position[0]) * p,
      a.position[1] + (a.moveTo[1] - a.position[1]) * p];
  };
  // bounds + spacing at start and end
  for (const a of players) {
    for (const f of [0, scene.toFrame - scene.fromFrame]) {
      const [x, z] = posAt(a, f);
      if (x > 33.4 || x < -33 || Math.abs(z) > 21.5) warn(`${tag} ${keyOf(a)} out of pitch @${f}: ${x.toFixed(1)},${z.toFixed(1)}`);
      if (x > 32.8 && x <= 33.4 && !(a.number === 1)) warn(`${tag} ${keyOf(a)} too close to goal line: x=${x}`);
    }
    if (isGoal && a.position[0] > 32.8 && a.number !== 1) warn(`${tag} ${keyOf(a)} inside goalmouth x=${a.position[0]}`);
  }
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const d = Math.hypot(players[i].position[0] - players[j].position[0],
        players[i].position[1] - players[j].position[1]);
      if (d < 1.25) warn(`${tag} close pair ${keyOf(players[i])}/${keyOf(players[j])} d=${d.toFixed(2)}`);
      // endpoint overlap for runners
      const ei = posAt(players[i], scene.toFrame - scene.fromFrame);
      const ej = posAt(players[j], scene.toFrame - scene.fromFrame);
      const de = Math.hypot(ei[0] - ej[0], ei[1] - ej[1]);
      if (de < 1.1) warn(`${tag} end overlap ${keyOf(players[i])}/${keyOf(players[j])} d=${de.toFixed(2)}`);
    }
  }
  // ball path clearance
  const segDist = (p, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const wx = p[0] - a[0], wz = p[1] - a[1];
    const len2 = vx * vx + vz * vz || 1;
    const t = Math.min(1, Math.max(0, (wx * vx + wz * vz) / len2));
    return Math.hypot(p[0] - (a[0] + vx * t), p[1] - (a[1] + vz * t));
  };
  if (scene.ball) {
    const dur = scene.toFrame - scene.fromFrame;
    const keys = scene.ball.keys;
    for (let k = 0; k < keys.length - 1; k++) {
      const [f0, x0, y0, z0] = keys[k];
      const [f1, x1, y1, z1] = keys[k + 1];
      if (y0 > 1.3 && y1 > 1.3) continue; // aerial
      if (f1 < 0 || f0 > dur) continue;
      const steps = Math.max(1, Math.ceil((f1 - f0) / 6));
      for (let s = 0; s <= steps; s++) {
        const f = f0 + ((f1 - f0) * s) / steps;
        const t = s / steps;
        const bp = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
        for (const a of players) {
          const pp = posAt(a, f);
          const d = Math.hypot(bp[0] - pp[0], bp[1] - pp[1]);
          if (d < 0.42) warn(`${tag} ball near ${keyOf(a)} @f${Math.round(f)} d=${d.toFixed(2)}`);
        }
      }
    }
  }
  if (isGoal) {
    const g = scene.goal;
    const scorer = scene.cast[g.scorer];
    const keeper = Number.isInteger(g.keeper) ? scene.cast[g.keeper] : null;
    const path = [[g.ballFrom[0], g.ballFrom[2]], [g.ballTo[0], g.ballTo[2]]];
    for (const a of players) {
      if (a === scorer || a === keeper) continue;
      const d = segDist(a.position, path[0], path[1]);
      if (d < 1.05) warn(`${tag} shot lane near ${keyOf(a)} d=${d.toFixed(2)}`);
    }
    if (g.ballStart) {
      for (const a of players) {
        if (a === scorer || a === keeper) continue;
        const d = segDist(a.position, [g.ballStart[0], g.ballStart[2]], path[0]);
        if (d < 0.55) warn(`${tag} approach lane near ${keyOf(a)} d=${d.toFixed(2)}`);
      }
    }
    // keeper on line, shooter near ball start
    if (keeper) {
      const dx = Math.abs(keeper.position[0] - 33.15);
      if (dx > 0.3) warn(`${tag} keeper off line x=${keeper.position[0]}`);
      if (Math.hypot(keeper.position[0] - g.ballFrom[0], keeper.position[1] - g.ballFrom[2]) > 9) warn(`${tag} keeper far from shot`);
    }
    const dxf = Math.hypot(g.ballFrom[0] - scorer.position[0], g.ballFrom[2] - scorer.position[1]);
    if (dxf > 1.0 || dxf < 0.25) warn(`${tag} scorer/ballFrom gap ${dxf.toFixed(2)}`);
  }
}

for (const ep of [3, 5, 6]) applyEpisode(ep);

if (problems.length) {
  console.log(`WARNINGS (${problems.length}):`);
  for (const p of problems) console.log('  -', p);
} else {
  console.log('Geometry check: clean.');
}
console.log(DRY ? 'Dry run: nothing written.' : 'Wrote audio-script.json for episodes 3, 5, 6.');
