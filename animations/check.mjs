// Runnable self-check for the clip library: node animations/check.mjs
import assert from 'node:assert/strict';
import * as MOVE from './basic-movement.js';

const HIP_Y = 0.92, THIGH = 0.40, SHIN = 0.40, ANKLE = 0.12;
const rootOffset = (pose, side) => {
  const hip = pose[side + 'Leg'][0];
  const knee = pose[side + 'Shin'][0];
  return HIP_Y - THIGH * Math.cos(hip) - SHIN * Math.cos(hip + knee) - ANKLE;
};

// Every clip returns complete, finite poses.
for (const [name, clip] of Object.entries(MOVE.CLIPS)) {
  for (const t of [0, clip.duration * 0.25, clip.duration * 0.75, clip.duration]) {
    const pose = MOVE.sample(name, t);
    for (const joint of MOVE.JOINTS) {
      assert.ok(Array.isArray(pose[joint]) && pose[joint].length === 3, `${name}.${joint} is a 3-vector`);
      pose[joint].forEach((v) => assert.ok(Number.isFinite(v), `${name}.${joint} finite at t=${t}`));
    }
    assert.ok(pose.root.every(Number.isFinite), `${name}.root finite at t=${t}`);
  }
}

// Ground contact: the walk plants the lowest shoe on y = 0.
for (let i = 0; i < 60; i++) {
  const t = (i / 60) * MOVE.CLIPS.walk.duration;
  const pose = MOVE.sample('walk', t);
  const lowest = Math.min(rootOffset(pose, 'left'), rootOffset(pose, 'right')) + pose.root[1];
  assert.ok(Math.abs(lowest) < 1e-9, `walk foot contact at t=${t.toFixed(2)} (${lowest})`);
}

const closePose = (a, b, label, eps = 1e-9) => {
  for (const joint of [...MOVE.JOINTS, 'root']) {
    for (let axis = 0; axis < 3; axis++) {
      assert.ok(Math.abs(a[joint][axis] - b[joint][axis]) < eps, `${label} ${joint}[${axis}]`);
    }
  }
};

// Looping clips wrap, one-shots clamp.
closePose(MOVE.sample('walk', 0.1), MOVE.sample('walk', 0.1 + MOVE.CLIPS.walk.duration * 2), 'walk wraps');
closePose(MOVE.sample('nod', 5), MOVE.sample('nod', 5 + MOVE.CLIPS.nod.duration), 'nod clamps');

// Blending is symmetric and exact at the endpoints.
const idle = MOVE.sample('idle', 0);
const walk = MOVE.sample('walk', 0.2);
closePose(MOVE.blend(idle, walk, 0), idle, 'blend w=0');
closePose(MOVE.blend(idle, walk, 1), walk, 'blend w=1');
const half = MOVE.blend(idle, walk, 0.5);
for (const joint of MOVE.JOINTS) {
  for (let axis = 0; axis < 3; axis++) {
    const expected = (idle[joint][axis] + walk[joint][axis]) / 2;
    assert.ok(Math.abs(half[joint][axis] - expected) < 1e-12, `blend ${joint}[${axis}]`);
  }
}

// Apply writes every channel onto a rig-shaped object.
const part = () => ({ rotation: { set(...r) { this.v = r; } }, position: { set(...p) { this.v = p; } } });
const parts = {};
for (const joint of [...MOVE.JOINTS, 'root']) parts[joint] = part();
MOVE.apply(parts, walk);
for (const joint of MOVE.JOINTS) assert.deepEqual(parts[joint].rotation.v, walk[joint]);
assert.deepEqual(parts.root.position.v, walk.root);
MOVE.reset(parts);
for (const joint of MOVE.JOINTS) assert.deepEqual(parts[joint].rotation.v, [0, 0, 0]);
assert.deepEqual(parts.root.position.v, [0, 0, 0]);

console.log(`ok — ${Object.keys(MOVE.CLIPS).length} clips, ground contact, wrap/clamp, blend, apply/reset`);
