// Deterministic tactical pre-baker (yuka), invoked once per tableau.
//
// Pure pre-bake: frames 0..totalFrames at dt = 1/30, seeded PRNG only, no
// Math.random, no state carried into render. TableauDirector reads
// bakedFrames[frame] by index, so out-of-order Remotion rendering is exact.
import {
  EntityManager, Vehicle, Vector3, Path,
  OffsetPursuitBehavior, InterposeBehavior, FollowPathBehavior,
  SeparationBehavior, ArriveBehavior,
} from 'yuka';

export const KICK_CONTACT = 8; // frames from action start to foot/head contact
const SHOT_SPEED = { kick: 21, volley: 22.5, header: 12, pass: 18 };

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Realistic shot flight frames from 3D distance, clamped [11, 42]. */
export function computeShotFrames(ballFrom, ballTo, shotType) {
  const a = ballFrom || [0, 0.11, 0], b = ballTo || [0, 0.11, 0];
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const speed = SHOT_SPEED[shotType] ?? 21;
  return Math.min(42, Math.max(11, Math.round((dist / speed) * 30)));
}

export const goalFlightFrames = (goal) => (goal
  ? Math.max(1, Math.round(goal.flightFrames ?? computeShotFrames(goal.ballFrom, goal.ballTo, goal.scorerClip)))
  : 40);
export const goalNetFrames = (goal) => KICK_CONTACT + goalFlightFrames(goal);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, w) => a + (b - a) * w;
const turf = (p) => 1 - Math.pow(1 - clamp01(p), 2); // decelerating ground roll

function parseFormation(str, fallback = [4, 4, 2]) {
  const nums = String(str ?? '').split('-').map((n) => parseInt(n, 10)).filter(Number.isInteger);
  if (nums.length === 3) return [1, ...nums];
  if (nums.length === 4) return nums.map((n, i) => (i === 0 ? Math.max(1, n) : n));
  return [1, ...fallback];
}

function formationSlots(formation, dir) { // dir +1 attacks +x, -1 attacks -x
  const [gk, def, mid, fwd] = formation;
  const slots = [{ role: 'gk', x: -32 * dir, z: 0 }];
  const line = (n, x, spread, role) => {
    for (let i = 0; i < n; i++) {
      const z = n === 1 ? 0 : -spread / 2 + (i / (n - 1)) * spread;
      slots.push({ role, x: x * dir, z: dir > 0 ? z : -z });
    }
  };
  line(def, -17, 26, 'def');
  line(mid, -4, 30, 'mid');
  line(fwd, 9, 18, 'fwd');
  return slots;
}

/**
 * Bake a matchSim scene. `castStarts[i] = {x, z, club, number}` aligned with
 * the tableau cast array. Returns { frames, meta, actionFrame, contactFrame,
 * netFrame, flightFrames } or null when there is nothing to simulate.
 */
export function bakeMatchSim(spec, castStarts, totalFrames, opts = {}) {
  if (!spec || !castStarts?.length) return null;
  const rng = mulberry32(spec.seed ?? 42);
  const dt = 1 / 30;
  const goal = opts.goal ?? null;
  const actionFrame = goal ? goal.atLocalFrame
    : Math.max(0, Math.round(spec.finish?.atLocalFrame ?? 30));
  const contactFrame = actionFrame + KICK_CONTACT;
  const finishType = spec.finish?.type ?? goal?.scorerClip ?? 'kick';
  const attackDir = goal && castStarts[goal.scorer]?.club ? -1 : 1;
  let flightFrames = goal ? goalFlightFrames(goal) : 11;
  let netFrame = contactFrame + flightFrames;

  const formations = {
    home: parseFormation(spec.formationHome, [4, 4, 2]),
    away: parseFormation(spec.formationAway, [4, 3, 3]),
  };
  const slotsByTeam = { home: formationSlots(formations.home, 1), away: formationSlots(formations.away, -1) };
  const teamOf = (c, i) => (c?.club ? 'away' : (castStarts.some((s) => s.club) ? 'home' : (i < castStarts.length / 2 ? 'home' : 'away')));

  const manager = new EntityManager();
  const ballVeh = new Vehicle(); ballVeh.updateOrientation = false; ballVeh.maxSpeed = 40;
  const goalCentre = { home: new Vehicle(), away: new Vehicle() };
  for (const t of ['home', 'away']) {
    goalCentre[t].updateOrientation = false;
    goalCentre[t].position.set(t === 'home' ? -34 : 34, 0, 0);
  }

  const vehicles = castStarts.map((c, i) => {
    const team = teamOf(c, i);
    const teamIdx = castStarts.slice(0, i + 1).filter((s, j) => teamOf(s, j) === team).length - 1;
    const slots = slotsByTeam[team];
    const slot = slots[Math.min(teamIdx, slots.length - 1)];
    const v = new Vehicle();
    v.updateOrientation = false;
    v.position.set(c.x, 0, c.z);
    v.maxSpeed = (slot.role === 'gk' ? 3.5 : slot.role === 'def' ? 5.5 : slot.role === 'mid' ? 6.5 : 7.5)
      * (0.9 + rng() * 0.2);
    v.maxForce = 60;
    manager.add(v);
    return { v, team, slot, number: c.number ?? teamIdx + 1, index: i, cumDist: 0, prevX: c.x, prevZ: c.z, startX: c.x, startZ: c.z };
  });
  for (const a of vehicles) a.v.neighbors = vehicles.filter((b) => b !== a).map((b) => b.v);

  const press = Math.min(1, Math.max(0, spec.pressIntensity ?? 0.5));
  const play = String(spec.play ?? '');
  const flank = play.includes('left') ? 1 : -1; // right flank = -z when attacking +x

  for (const a of vehicles) {
    const atk = a.team === 'home' ? 1 : -1;
    const isAttacking = atk === attackDir;
    const sep = new SeparationBehavior(); sep.weight = 1.2;
    a.v.steering.add(sep);
    if (a.slot.role === 'gk') {
      const ownGoal = goalCentre[a.team];
      const inter = new InterposeBehavior(ballVeh, ownGoal, 3); inter.weight = 2.5;
      a.v.steering.add(inter);
    } else if (a.slot.role === 'def' && !isAttacking) {
      // Defensive line: offset target recomputed each frame from the ball.
      const beh = new OffsetPursuitBehavior(ballVeh, new Vector3()); beh.weight = 1.6;
      a.v.steering.add(beh);
      a.defOffset = beh;
    } else {
      // Targets are relative to the authored cast position (30% toward the
      // formation slot, plus the play's attacking shift) so authored scenes
      // keep their staging instead of migrating to absolute formation spots.
      const runX = a.startX + (a.slot.x - a.startX) * 0.3 + atk * (isAttacking ? 6 : -3);
      const runZ = a.startZ + (a.slot.z - a.startZ) * 0.3 + (a.slot.role === 'fwd' || a.slot.role === 'mid'
        ? flank * atk * (play.includes('counter') ? 6 : 3) * (0.4 + rng() * 0.6) : 0);
      const path = new Path();
      path.add(new Vector3((a.startX + runX) / 2 + (rng() - 0.5) * 3, 0,
        (a.startZ + runZ) / 2 + (rng() - 0.5) * 4));
      path.add(new Vector3(runX, 0, runZ));
      const follow = new FollowPathBehavior(path, 1.2); follow.weight = 1.1;
      a.v.steering.add(follow);
      const arrive = new ArriveBehavior(new Vector3(runX, 0, runZ), 2.5); arrive.weight = 0.7;
      a.v.steering.add(arrive);
      if (!isAttacking && a.slot.role !== 'gk' && press > 0.25 && rng() < press) {
        const hunt = new ArriveBehavior(ballVeh.position, 2); hunt.weight = press;
        a.v.steering.add(hunt); // pressing player chases the ball carrier
      }
    }
  }

  // Ball: pass chain -> finish. Numbers resolve inside the attacking team.
  const byNumber = new Map(vehicles.map((a) => [`${a.team === 'home' ? 1 : -1}:${a.number}`, a]));
  const chainNums = (spec.passChain ?? []).filter((n) => Number.isInteger(n));
  const chain = chainNums.map((n) => byNumber.get(`${attackDir}:${n}`) ?? vehicles.find((a) => a.number === n)).filter(Boolean);
  const scorer = chain.length ? chain[chain.length - 1]
    : (goal ? vehicles[goal.scorer] : vehicles.find((a) => a.slot.role === 'fwd') ?? vehicles[0]);
  if (!chain.length) chain.push(scorer);
  const finishTarget = spec.finish?.target ?? goal?.ballTo ?? [34.9 * attackDir, 1.2, (rng() - 0.5) * 3];
  if (!goal) {
    flightFrames = spec.finish?.flightFrames
      ?? computeShotFrames(spec.finish?.from ?? [castStarts[scorer.index].x, 0.11, castStarts[scorer.index].z],
        finishTarget, finishType);
    netFrame = contactFrame + flightFrames;
  }

  const segLen = Math.max(1, actionFrame / Math.max(1, chain.length));
  let segFrom = null, segIdx = -1, ballCum = 0, prevBall = null;
  let shotFrom = null, settleV = null, settlePos = null;
  const frames = [];

  const ballAt = (f) => {
    if (f < contactFrame) {
      const idx = Math.min(chain.length - 1, Math.floor(f / segLen));
      if (idx !== segIdx) { segIdx = idx; const a = chain[idx].v.position; segFrom = [a.x, a.z]; }
      const cur = chain[idx].v.position;
      if (idx >= chain.length - 1 || f >= actionFrame) return [cur.x, 0.11, cur.z];
      const nxt = chain[idx + 1].v.position;
      const p = clamp01((f - idx * segLen) / segLen);
      const loft = (finishType === 'volley' || finishType === 'header' || play.includes('cross'))
        && idx === chain.length - 2;
      const e = loft ? p : turf(p);
      const arc = loft ? Math.hypot(nxt.x - segFrom[0], nxt.z - segFrom[1]) * 0.10 : 0;
      return [lerp(segFrom[0], nxt.x, e), 0.11 + 4 * arc * p * (1 - p), lerp(segFrom[1], nxt.z, e)];
    }
    // Shot flight (parabolic) then a simple damped settle inside the goal area.
    if (!shotFrom) {
      shotFrom = [scorer.v.position.x, scorer.v.position.z];
    }
    if (f < netFrame) {
      const p = clamp01((f - contactFrame) / flightFrames);
      const y0 = finishType === 'header' ? 1.7 : finishType === 'volley' ? 0.6 : 0.11;
      const arc = goal?.arc ?? 0.3;
      return [lerp(shotFrom[0], finishTarget[0], p),
        lerp(y0, finishTarget[1], p) + 4 * arc * p * (1 - p),
        lerp(shotFrom[1], finishTarget[2], p)];
    }
    if (!settleV) {
      settlePos = [...finishTarget];
      const dx = finishTarget[0] - shotFrom[0], dz = finishTarget[2] - shotFrom[1];
      const L = Math.hypot(dx, dz) || 1;
      settleV = [-(dx / L) * 2.2, 0.8, -(dz / L) * 2.2];
    }
    const sd = dt;
    if (settlePos[1] > 0.11 || Math.abs(settleV[1]) > 0.4) settleV[1] -= 9.81 * sd;
    settlePos[0] += settleV[0] * sd; settlePos[1] += settleV[1] * sd; settlePos[2] += settleV[2] * sd;
    settleV[0] *= 0.92; settleV[2] *= 0.92;
    if (settlePos[1] < 0.11) { settlePos[1] = 0.11; settleV[1] = Math.abs(settleV[1]) > 0.8 ? -settleV[1] * 0.45 : 0; }
    return [...settlePos];
  };

  for (let f = 0; f <= totalFrames; f++) {
    const ball = ballAt(f);
    if (prevBall) ballCum += Math.hypot(ball[0] - prevBall[0], ball[1] - prevBall[1], ball[2] - prevBall[2]);
    prevBall = ball;
    ballVeh.velocity.set(
      (ball[0] - ballVeh.position.x) / dt, 0, (ball[2] - ballVeh.position.z) / dt);
    ballVeh.position.set(ball[0], 0, ball[2]);

    for (const a of vehicles) {
      if (a.defOffset) {
        // Line target: authored spot shifted 35% toward the ball (unit stays
        // compact around its staging area as play moves).
        const tx = a.startX + (ball[0] - a.startX) * 0.35;
        const tz = a.startZ + (ball[2] - a.startZ) * 0.35 + (a.slot.z - a.startZ) * 0.1;
        a.defOffset.offset.set(tx - ball[0], 0, tz - ball[2]);
      }
    }
    manager.update(dt);

    const actors = vehicles.map((a) => {
      const { x, z } = a.v.position;
      const dx = x - a.prevX, dz = z - a.prevZ;
      const step = Math.hypot(dx, dz);
      a.cumDist += step; a.prevX = x; a.prevZ = z;
      const speed = a.v.getSpeed();
      return {
        x, z, speed, cumDist: a.cumDist,
        rotY: speed > 0.15 ? Math.atan2(a.v.velocity.x, a.v.velocity.z) : 0,
        clip: speed < 0.25 ? 'idle' : speed < 2.4 ? 'walk' : 'run',
      };
    });
    const spinA = ballCum / 0.11;
    frames.push({
      actors,
      ball: { x: ball[0], y: ball[1], z: ball[2], rx: spinA * 0.8, ry: spinA * 0.3, rz: spinA * 0.5 },
    });
  }

  return {
    frames, actionFrame, contactFrame, netFrame, flightFrames,
    meta: vehicles.map((a) => ({ team: a.team, role: a.slot.role, number: a.number })),
  };
}
