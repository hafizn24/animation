import assert from 'node:assert';
import * as THREE from 'three';
import { App } from './characters/character-default.js';
import { SuitOutfitApp } from './characters/character-suit.js';
import { SoccerCoachOutfitApp } from './characters/character-coach.js';
import { SoccerOutfitApp } from './characters/character-soccer.js';
import { AnotherCasualOutfitApp } from './characters/character-casual.js';
import { ChairmanApp } from './characters/character-chairman.js';
import { NewOwnerApp } from './characters/character-new-owner.js';
import { SponsorApp } from './characters/character-sponsor.js';
import { KarimApp } from './characters/character-karim.js';
import { AzamApp } from './characters/character-azam.js';
import { ClubOfficeApp } from './environments/club-office.js';
import { HAIR_STYLES } from './characters/character-hair.js';
import { CharacterInspector } from './Inspector.js';
import {
  createArmbandTexture,
  createBackNameTexture,
  createFrontNameTexture,
  createStripedTexture,
  DIVISION_5_CLUBS,
  createClubKitTexture,
} from './characters/core/kits.js';
import { SHARED_POSES, WALK_POSES } from './characters/core/poses.js';
import { CHARACTER_IDS, createActor } from './characters/index.js';
import { ENVIRONMENT_IDS, createEnvironment } from './environments/index.js';
import { createStage, sampleKeys, FPS } from './remotion/src/scene/stageKit.js';
import * as presets from './remotion/src/presets/index.js';

// Minimal canvas stub so the canvas-textured characters can build in Node
if (typeof globalThis.document === 'undefined') {
  const ctx = new Proxy({}, {
    get: (t, p) => {
      if (p === 'createLinearGradient' || p === 'createRadialGradient') {
        return () => ({ addColorStop() {} });
      }
      return () => {};
    },
    set: () => true,
  });
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
  };
}

const container = { clientWidth: 800, clientHeight: 600, appendChild() {}, removeChild() {} };
const manager = new App(container);

manager.setupScene();
manager.addLights();

const char = manager.createProceduralCharacter();
assert.strictEqual(char.children.length, 7, 'procedural character has 7 part groups');

const inspector = new CharacterInspector(manager);
inspector.character = char;
inspector.inspectorPanel = { innerHTML: '' };

inspector.update();
assert.ok(inspector.inspectorPanel.innerHTML.includes('Character Inspector'), 'panel renders');
assert.ok(inspector.inspectorPanel.innerHTML.includes('Head'), 'lists named child objects');

inspector.selectObject(2);
assert.strictEqual(inspector.selectedObject, char.children[2], 'selection works');

manager.resetScene();
assert.ok(manager.character, 'resetScene rebuilds character');
assert.strictEqual(manager.character.children.length, 7, 'rebuilt character has 7 part groups');
assert.strictEqual(manager.scene.children.filter(c => c.isLight).length, 2, 'resetScene restores 2 lights');

assert.strictEqual(inspector.sanitize('abc'), 'NaN', 'sanitize NaN');
assert.strictEqual(inspector.sanitize(1.23456), '1.235', 'sanitize rounds');

// --- The whole cast shares one standardised rig ---
const CAST = [
  [App, 'Default', []],
  [SuitOutfitApp, 'Suit', []],
  [SoccerCoachOutfitApp, 'Coach', []],
  [SoccerOutfitApp, 'Soccer', []],
  [AnotherCasualOutfitApp, 'Casual', []],
  [ChairmanApp, 'Chairman', ['idle', 'walk', 'stride', 'thoughtful', 'gavel', 'pipe']],
  [NewOwnerApp, 'NewOwner', ['idle', 'walkA', 'walkB', 'walkC', 'handshake', 'document', 'coffee', 'keys']],
  [SponsorApp, 'Sponsor', ['idle', 'walk', 'dismiss', 'offer', 'phone', 'checkWatch']],
];

for (const [Cls, label, poses] of CAST) {
  const actor = new Cls(container);
  actor.setupScene();
  actor.addLights();

  const body = actor.createProceduralCharacter();
  assert.strictEqual(body.children.length, 7, `${label} has 7 part groups`);

  // Every character wears a hairstyle
  const hair = actor.characterParts.head.getObjectByName('Hair');
  assert.ok(hair, `${label} has a hairstyle group`);
  assert.ok(hair.children.length > 0, `${label} hairstyle has geometry`);
  assert.ok(HAIR_STYLES.includes(actor.hairStyle), `${label} uses a known hairstyle`);

  // Hands are mittens - no separate finger meshes
  const hand = actor.characterParts.leftArm.getObjectByName('Hand');
  assert.ok(hand, `${label} has a hand group`);
  let fingers = 0;
  hand.traverse((child) => {
    if (child.isMesh && child.geometry.type === 'CapsuleGeometry') fingers++;
  });
  assert.strictEqual(fingers, 0, `${label} hand has no separate fingers`);

  // Hairstyles can be swapped
  actor.changeHairStyle('afro');
  const swapped = actor.characterParts.head.getObjectByName('Hair');
  assert.ok(swapped && swapped.children.length > 0, `${label} hairstyle can be swapped`);

  // Every pose in the library applies without throwing
  if (typeof actor.setPose === 'function') {
    for (const pose of poses) {
      actor.setPose(pose);
      assert.strictEqual(actor.currentPose, pose, `${label} pose "${pose}" applied`);
    }
    actor.setPose('idle');
  }
  actor.dispose();
  assert.strictEqual(actor.character, null, `${label} disposes cleanly`);
}

// --- Episode 4 assets: Karim rig and the ClubOffice set ---
const karim = new KarimApp(container);
karim.setupScene();
karim.addLights();
const karimBody = karim.createProceduralCharacter();
assert.strictEqual(karimBody.children.length, 7, 'Karim has 7 part groups');
assert.ok(karimBody.getObjectByName('Head').getObjectByName('Hair'), 'Karim has a hairstyle');
assert.ok(karim.characterParts.backPanel, 'Karim jersey has a back name panel');
assert.ok(karim.characterParts.frontPanel, 'Karim jersey has a front name panel');
assert.ok(karim.characterParts.boots, 'Karim carries a boots prop');
assert.ok(karim.characterParts.leftArm.getObjectByName('Hand'), 'Karim has a hand group');
karim.dispose();
assert.strictEqual(karim.character, null, 'Karim disposes cleanly');

// --- Episode 5: Azam (#7) shares Karim's rig contract ---
const azam = new AzamApp(container);
azam.setupScene();
azam.addLights();
const azamBody = azam.createProceduralCharacter();
assert.strictEqual(azamBody.children.length, 7, 'Azam has 7 part groups');
assert.ok(azamBody.getObjectByName('Head').getObjectByName('Hair'), 'Azam has a hairstyle');
assert.ok(azam.characterParts.backPanel, 'Azam jersey has a back name panel');
assert.ok(azam.characterParts.frontPanel, 'Azam jersey has a front name panel');
assert.ok(azam.characterParts.boots, 'Azam exposes the Karim-compatible boots slot');
assert.ok(azam.characterParts.leftArm.getObjectByName('Hand'), 'Azam has a hand group');
assert.strictEqual(azamBody.getObjectByName('Hair').children.length > 0, true, 'Azam quiff has geometry');
['idle', 'stride', 'reveal', 'flex', 'point'].forEach((pose) => {
  azam.setPose(pose);
  assert.strictEqual(azam.currentPose, pose, `Azam pose "${pose}" applied`);
});
azam.dispose();
assert.strictEqual(azam.character, null, 'Azam disposes cleanly');

const office = new ClubOfficeApp(container);
office.setupScene();
office.addLights();
const officeSet = office.createProceduralCharacter();
assert.ok(officeSet, 'ClubOffice builds a procedural set');
['offerSheet', 'pen', 'whiteboard', 'doorHinge', 'hallwayGlow'].forEach((key) => {
  assert.ok(office.anchors[key], `ClubOffice exposes ${key} hero prop`);
});
assert.ok(office.lights.lamp && office.lights.hallway, 'ClubOffice has lamp and hallway lights');
office.dispose();
assert.strictEqual(office.character, null, 'ClubOffice disposes cleanly');

// --- Shared kit textures paint without a real canvas ---
assert.ok(createStripedTexture(0xde1326, 0xffffff), 'striped kit texture builds');
assert.ok(createBackNameTexture('RIZAL', 10), 'back name texture builds');
assert.ok(createFrontNameTexture('RIZAL', 10), 'front name texture builds');
assert.ok(createArmbandTexture('C'), 'armband texture builds');

// --- Pose library drives the shared fallback ---
assert.ok(SHARED_POSES.idle && SHARED_POSES.talk && SHARED_POSES.thought, 'shared poses exist');
assert.ok(WALK_POSES.has('walk') && WALK_POSES.has('run'), 'walk poses exist');
assert.ok(!WALK_POSES.has('idle'), 'idle is not a walking pose');

// --- Soccer rig exposes the full football-kit contract ---
const soccer = new SoccerOutfitApp(container);
soccer.setupScene();
soccer.addLights();
soccer.createProceduralCharacter();
['backPanel', 'frontPanel', 'armband', 'boots', 'leftHand', 'rightHand'].forEach((key) => {
  assert.ok(soccer.characterParts[key], `Soccer exposes ${key}`);
});
assert.strictEqual(soccer.characterParts.backPanel.visible, false, 'print hidden by default');
assert.strictEqual(soccer.characterParts.armband.visible, false, 'armband hidden by default');
soccer.setPlayerPrint('RIZAL', 10);
assert.strictEqual(soccer.characterParts.backPanel.visible, true, 'setPlayerPrint reveals the plaque');
soccer.setArmbandVisible(true);
assert.strictEqual(soccer.characterParts.armband.visible, true, 'setArmbandVisible works');
soccer.setBootsVisible(false);
assert.strictEqual(soccer.characterParts.boots.visible, false, 'setBootsVisible works');
soccer.dispose();
assert.strictEqual(soccer.character, null, 'Soccer disposes cleanly');

// Karim ships the captain's band; Azam's stays hidden after the sale.
const karimParts = new KarimApp(container);
karimParts.setupScene();
karimParts.addLights();
karimParts.createProceduralCharacter();
assert.strictEqual(karimParts.characterParts.armband.visible, true, 'Karim wears the armband');
karimParts.dispose();
const azamParts = new AzamApp(container);
azamParts.setupScene();
azamParts.addLights();
azamParts.createProceduralCharacter();
assert.strictEqual(azamParts.characterParts.armband.visible, false, "Azam's armband is hidden");
azamParts.dispose();

// --- Every character mounts headlessly and steps deterministically ---
for (const id of CHARACTER_IDS) {
  const scene = new THREE.Scene();
  const { app, rig, parts } = await createActor(scene, id, { position: [1, 0, 2], scale: 0.9 });
  assert.strictEqual(rig.parent, scene, `${id} is injected into the scene`);
  assert.ok(parts.leftHand && parts.rightHand, `${id} exposes both hands`);
  app.update(0, FPS);
  app.update(15, FPS);
  scene.remove(rig);
  app.dispose();
  assert.strictEqual(app.character, null, `${id} disposes cleanly`);
}

// --- Every environment builds headlessly with stage metadata ---
for (const id of ENVIRONMENT_IDS) {
  const scene = new THREE.Scene();
  const { env, camera, presets } = await createEnvironment(scene, id);
  assert.ok(env.character, `${id} builds a set`);
  assert.ok(camera, `${id} exposes a camera`);
  assert.ok(env.envId, `${id} declares envId`);
  assert.strictEqual(typeof env.isIndoor, 'boolean', `${id} declares isIndoor`);
  ['minX', 'maxX', 'minZ', 'maxZ', 'floorY', 'ceilingY'].forEach((key) => {
    assert.strictEqual(typeof env.bounds[key], 'number', `${id} bounds.${key} is numeric`);
  });
  assert.deepStrictEqual(
    Object.keys(presets).sort(),
    ['detailClose', 'mediumA', 'mediumB', 'wideEstablish'],
    `${id} exposes four camera presets`
  );
  env.dispose();
  assert.strictEqual(env.character, null, `${id} disposes cleanly`);
}

// --- stageKit builds a full shot and steps it frame by frame ---
const stageSceneKeys = [
  [0, [6, 4, 8], [0, 1.2, 0], 55],
  [4, [3, 2.4, 5], [0, 1.2, 0], 45],
];
const stage = createStage({ render() {} }, {
  width: 720,
  height: 1280,
  environment: 'clubOffice',
  camera: { fov: 55, keys: stageSceneKeys },
  actors: [
    { id: 'boss', outfit: 'navyOwner', position: [0.4, 0, -1.4], pose: 'idle' },
    { id: 'karim', outfit: 'matchJersey', position: [-1.2, 0, -2.2] },
  ],
});
assert.strictEqual(stage.actors.length, 2, 'stageKit builds both actors');
assert.ok(stage.scene.children.some((c) => c.isLight), 'stage scene has lights');
assert.ok(stage.actors.every((a) => a.rig.parent === stage.scene), 'actors live in the stage scene');
stage.render(0);
stage.render(30);
assert.ok(stage.presets.wideEstablish.pos.length === 3, 'stage exposes camera presets');
stage.dispose();
assert.strictEqual(stage.env.character, null, 'stage disposes the set');
stage.actors.forEach((a, i) => assert.strictEqual(a.app.character, null, `stage actor ${i} disposed`));

// --- camera key sampling is deterministic and ordered ---
const early = sampleKeys(stageSceneKeys, 0);
const mid = sampleKeys(stageSceneKeys, 2);
const late = sampleKeys(stageSceneKeys, 99);
assert.deepStrictEqual(early.pos, stageSceneKeys[0][1], 'sampleKeys clamps below the first key');
assert.deepStrictEqual(late.pos, stageSceneKeys[stageSceneKeys.length - 1][1], 'sampleKeys clamps past the last key');
assert.ok(mid.pos[0] < early.pos[0] && mid.pos[0] > late.pos[0], 'sampleKeys interpolates between keys');

// --- Episode 7: Azam's flex/point poses are distinct from idle ---
{
  const azamStage = createStage({ render() {} }, {
    width: 320,
    height: 180,
    environment: 'clubOffice',
    camera: { fov: 50, keys: stageSceneKeys },
    actors: [{ id: 'azam', position: [0, 0, 0] }],
  });
  const azamApp = azamStage.actors[0].app;
  const armSnapshot = () => {
    const { leftArm, rightArm, leftHand, rightHand, torso } = azamApp.characterParts;
    return [
      leftArm.rotation.x, leftArm.rotation.z,
      rightArm.rotation.x, rightArm.rotation.z,
      leftHand.rotation.x, rightHand.rotation.x,
      torso.rotation.x, torso.rotation.y,
    ];
  };
  azamApp.setPose('idle');
  const idleArms = armSnapshot();
  azamApp.setPose('flex');
  const flexArms = armSnapshot();
  azamApp.setPose('point');
  const pointArms = armSnapshot();
  assert.ok(
    flexArms.some((v, i) => Math.abs(v - idleArms[i]) > 0.05),
    `azam 'flex' differs from 'idle'`
  );
  assert.ok(
    pointArms.some((v, i) => Math.abs(v - idleArms[i]) > 0.05),
    `azam 'point' differs from 'idle'`
  );
  assert.ok(
    flexArms.some((v, i) => Math.abs(v - pointArms[i]) > 0.05),
    `azam 'flex' differs from 'point'`
  );
  assert.strictEqual(azamApp.characterParts.armband.visible, false, 'azam armband stays hidden');
  azamStage.dispose();
}

// --- Episode 7: all 12 Division 5 clubs build valid kit textures ---
{
  const clubs = Object.keys(DIVISION_5_CLUBS);
  assert.strictEqual(clubs.length, 12, '12 Division 5 clubs registered');
  assert.ok(clubs.includes('buluh') && clubs.includes('harimau-lembah'), 'canon clubs present');
  for (const clubId of clubs) {
    const texture = createClubKitTexture(clubId);
    assert.ok(texture, `${clubId} builds a kit texture`);
    assert.strictEqual(typeof texture.dispose, 'function', `${clubId} texture is disposable`);
    texture.dispose();
  }
  let threw = false;
  try {
    createClubKitTexture('not-a-club');
  } catch {
    threw = true;
  }
  assert.ok(threw, 'unknown club id throws');
}

// --- Animation preset library (remotion/src/presets) ---
{
  // The full library is re-exported through the barrel
  [
    'idleBreathing', 'headNod', 'headShake', 'handGesture', 'disappointedSlump', 'walkCycle',
    'celebrationJump', 'excitedBounce', 'victoryPump', 'facepalm', 'surpriseFlinch',
    'shoulderShrug', 'doubleHandGesture', 'leanIn', 'headTurn', 'dejectedHeadHang',
    'weightShift', 'microGlance', 'idleFidget', 'crowdWave', 'nodAlong',
    'cameraShot', 'cameraShake', 'dampedShake', 'handheldDrift', 'impactZoom',
    'dutchTilt', 'heartbeatPulse', 'stitchKeys', 'cutTo',
    'revealProgress', 'bounceProgress', 'overshootProgress', 'elasticProgress', 'snapProgress',
    'cutFlashEnvelope', 'lightFlicker', 'pendulumSwing', 'floatBob', 'kickRecoil',
    'hash01', 'pulseEnvelope', 'findBodyPart', 'combineActorPresets',
  ].forEach((name) => {
    assert.strictEqual(typeof presets[name], 'function', `preset barrel exports ${name}`);
  });
  for (const name of ['overTheShoulder', 'lowAngleHero', 'highAnglePressure', 'vertigoPush', 'craneDown', 'whipPan', 'orbitArc']) {
    assert.strictEqual(typeof presets.cameraPresets[name], 'function', `cameraPresets exports ${name}`);
  }

  // A preset stage mirrors the standard 7-part rig contract
  const makePresetRig = () => {
    const rig = new THREE.Group();
    const head = new THREE.Group(); head.name = 'Head';
    const torso = new THREE.Group(); torso.name = 'Torso';
    const pelvis = new THREE.Group(); pelvis.name = 'Pelvis';
    const leftArm = new THREE.Group(); leftArm.rotation.z = -0.32;
    const rightArm = new THREE.Group(); rightArm.rotation.z = 0.32;
    const leftLeg = new THREE.Group();
    const rightLeg = new THREE.Group();
    const leftHand = new THREE.Group(); leftHand.name = 'Hand';
    const rightHand = new THREE.Group(); rightHand.name = 'Hand';
    rig.add(head, torso, pelvis, leftArm, rightArm, leftLeg, rightLeg);
    return {
      rig,
      parts: { head, torso, pelvis, leftArm, rightArm, leftHand, rightHand, leftLeg, rightLeg },
    };
  };
  const presetContext = (frame, stage) => ({
    t: frame / FPS,
    frame,
    rig: stage.rig,
    parts: stage.parts,
    app: null,
    scene: null,
    extra: {},
  });
  const vec = (v) => [v.x, v.y, v.z];
  const rigPose = (stage) => JSON.stringify({
    rig: [vec(stage.rig.position), vec(stage.rig.rotation), vec(stage.rig.scale)],
    parts: Object.entries(stage.parts).map(([name, part]) => [name, vec(part.position), vec(part.rotation)]),
  });

  // Transient presets return the rig exactly to rest after their beat
  const transientCatalog = [
    presets.celebrationJump({ start: 0.3, duration: 1.2, repeats: 2 }),
    presets.excitedBounce({ start: 0.2, duration: 1.4 }),
    presets.victoryPump({ start: 0.2, duration: 1.1 }),
    presets.victoryPump({ side: 'left', start: 0.4, duration: 0.9 }),
    presets.facepalm({ start: 0.3, duration: 1.4 }),
    presets.surpriseFlinch({ start: 0.1, duration: 0.7 }),
    presets.shoulderShrug({ start: 0.2, duration: 1 }),
    presets.doubleHandGesture({ start: 0.2, duration: 1.2 }),
    presets.headTurn({ start: 0.2, duration: 0.5, hold: 0.3, returnDuration: 0.5 }),
    presets.leanIn({ start: 0.2, hold: 0.5, release: 0.4 }),
    presets.disappointedSlump({ start: 0.1, duration: 0.5, hold: 0.5, recover: 0.5 }),
    presets.dejectedHeadHang({ start: 0.1, duration: 0.6, hold: 0.6, recover: 0.5 }),
    presets.microGlance({ seed: 2, every: 1, glance: 0.4 }),
    presets.idleFidget({ seed: 4, every: 1.5, twitch: 0.1 }),
    presets.headNod({ start: 0.2, duration: 0.8 }),
    presets.handGesture({ start: 0.2, duration: 0.8 }),
  ];
  transientCatalog.forEach((animate, i) => {
    const stage = makePresetRig();
    const rest = rigPose(stage);
    for (let frame = 0; frame <= 150; frame++) {
      animate(presetContext(frame, stage));
      assert.ok(Number.isFinite(stage.rig.position.y), `transient preset ${i} stays finite`);
    }
    assert.deepStrictEqual(rigPose(stage), rest, `transient preset ${i} returns the rig to rest`);
  });

  // Continuous presets stay finite and periodic
  [
    presets.idleBreathing(),
    presets.weightShift({ period: 4 }),
    presets.crowdWave({ phase: 1.7 }),
    presets.nodAlong({ bpm: 110 }),
    presets.walkCycle(),
    presets.leanIn(),
  ].forEach((animate, i) => {
    const stage = makePresetRig();
    for (let frame = 0; frame <= 240; frame += 2) {
      animate(presetContext(frame, stage));
      assert.ok(Number.isFinite(stage.rig.position.y) && Number.isFinite(stage.parts.head.rotation.x), `continuous preset ${i} stays finite`);
    }
  });

  // Layered stacks are render-order independent (Remotion can start anywhere)
  const stack = presets.combineActorPresets(
    presets.idleBreathing(),
    presets.weightShift({ period: 4 }),
    presets.microGlance({ seed: 9, every: 1.8 }),
    presets.headTurn({ start: 1, hold: 0.2 }),
    presets.victoryPump({ start: 2.2, duration: 1 }),
    presets.celebrationJump({ start: 3.6, duration: 1.2, repeats: 2 }),
  );
  const orderedStage = makePresetRig();
  for (let frame = 0; frame <= 150; frame++) stack(presetContext(frame, orderedStage));
  stack(presetContext(150, orderedStage));
  const orderedPose = rigPose(orderedStage);
  const shuffledStage = makePresetRig();
  const order = [];
  for (let frame = 0; frame <= 150; frame++) order.push(frame);
  let seed = 7;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  order.forEach((frame) => stack(presetContext(frame, shuffledStage)));
  stack(presetContext(150, shuffledStage));
  assert.strictEqual(rigPose(shuffledStage), orderedPose, 'preset stacks are render-order independent');

  // New camera presets produce keys the real sampleKeys can drive
  const newShots = [
    presets.cameraPresets.overTheShoulder(0, 2),
    presets.cameraPresets.lowAngleHero(0, 2),
    presets.cameraPresets.highAnglePressure(0, 2),
    presets.cameraPresets.vertigoPush(0, 2),
    presets.cameraPresets.craneDown(0, 2.5),
    presets.cameraPresets.whipPan(0, 0.16),
    presets.cameraPresets.orbitArc(0, 3),
  ];
  newShots.forEach((keys, i) => {
    assert.ok(keys.length >= 2, `camera preset ${i} emits keys`);
    keys.forEach((key) => {
      assert.strictEqual(key.length, 4, `camera preset ${i} key is a sampleKeys entry`);
      assert.ok(key[1].every(Number.isFinite) && key[2].every(Number.isFinite) && key[3] > 0, `camera preset ${i} key is well formed`);
    });
    const sampled = sampleKeys(keys, 1);
    assert.ok(sampled.pos.every(Number.isFinite) && sampled.target.every(Number.isFinite) && Number.isFinite(sampled.fov), `camera preset ${i} samples cleanly`);
  });
  assert.strictEqual(presets.cameraPresets.orbitArc(0, 3).length, 5, 'orbitArc emits segments+1 keys');

  // stitchKeys collapses matching boundaries and preserves hard cuts
  const cutShot = presets.stitchKeys(
    presets.cameraPresets.cinematicPushIn(0, 2),
    presets.cutTo(2, { position: [0.85, 1.75, 3.2], target: [-0.55, 1.4, 0], fov: 42 }),
    presets.cameraPresets.overTheShoulder(2, 4, { side: 1 }),
  );
  assert.strictEqual(cutShot.filter((key) => key[0] === 2).length, 2, 'hard cut keeps a two-key pair at the cut second');
  const postCut = sampleKeys(cutShot, 2.02);
  assert.ok(Math.abs(postCut.pos[0] - 0.85) < 0.05, 'post-cut framing starts from the cut position');

  // postCamera effects compose with a real perspective camera
  const cam = new THREE.PerspectiveCamera(48, 720 / 1280, 0.1, 500);
  cam.position.set(0, 2, 6);
  cam.lookAt(0, 1.2, 0);
  const punch = presets.impactZoom({ startFrame: 20, durationFrames: 8, amount: 4 });
  punch({ camera: cam, frame: 10 });
  assert.strictEqual(cam.fov, 48, 'impactZoom is idle outside its window');
  punch({ camera: cam, frame: 24 });
  assert.ok(cam.fov < 48, 'impactZoom punches in during its window');
  cam.fov = 48;
  const tilt = presets.dutchTilt({ angle: 0.12, startFrame: 0, durationFrames: 10 });
  cam.lookAt(0, 1.2, 0);
  const beforeTilt = cam.rotation.z;
  tilt({ camera: cam, frame: 40 });
  assert.ok(Math.abs(cam.rotation.z - (beforeTilt + 0.12)) < 1e-6, 'dutchTilt rolls on top of lookAt');
  const shake = presets.cameraShake({ startFrame: 30, durationFrames: 6, intensity: 0.05 });
  cam.position.set(0, 2, 6);
  shake({ camera: cam, frame: 10 });
  assert.ok(cam.position.equals(new THREE.Vector3(0, 2, 6)), 'cameraShake is idle outside its window');

  // Scalar helpers stay deterministic and gated
  assert.strictEqual(presets.revealProgress(5, { fromFrame: 10, durationFrames: 6 }), 0, 'revealProgress is 0 before start');
  assert.strictEqual(presets.snapProgress(60, { fromFrame: 10, durationFrames: 6 }), 1, 'snapProgress settles to 1');
  assert.strictEqual(presets.cutFlashEnvelope(9, { atFrame: 10 }), 0, 'cutFlashEnvelope is 0 before the cut');
  assert.strictEqual(presets.hash01(3, 1), presets.hash01(3, 1), 'hash01 is deterministic');
  assert.notStrictEqual(presets.hash01(3, 1), presets.hash01(4, 1), 'hash01 varies with the seed');
}

console.log('ALL CHECKS PASSED');
