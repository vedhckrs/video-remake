// internals-demo scenes: cine3d PhoneInternals3D (the procedural inside of the iPhone 18 Pro) in the 2D studio world.
// Every scene is 120 design frames; stills are taken at the frames listed in ../README (see stills.mjs).
import React from 'react';
import * as THREE from 'three';
import {SiLens} from '../../../src/kit/explainer/silicon';
import {Callout} from '../../../src/kit/explainer/stage';
import {PartsFloor, PhoneInternals3D, PhoneShot, Stage3D, Studio, camAt, explodeShell, internalsView, poseAt, poseMatrix, type CamKey, type InternalsState, type OrbitKey, type PoseKey, type V3} from '../../../src/kit/cine3d';
import {StudioWorld, smooth} from '../../cine3d-demo/worlds/common';

/** the lens layer of the demos without the out-of-focus dust discs (they read as glow blobs over small parts) */
const Lens: React.FC<{W: number; H: number; t: number; seed?: number}> = ({W, H, t, seed = 5}) => <SiLens W={W} H={H} t={t} blur={0} vignette={0.62} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />;
/** phone-space point -> world for a pose */
const world = (pose: PoseKey[], p: V3): V3 => { const v = new THREE.Vector3(...p).applyMatrix4(poseMatrix(poseAt(pose, 0))); return [v.x, v.y, v.z]; };

type P = {t: number; W: number; H: number};
const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
/** phone-space point -> world for the flat pose (back up, top of the phone away from the camera) */
const flat = (p: V3): V3 => [p[0], p[2], -p[1]];
const only = (ids: string[], extra: NonNullable<InternalsState['parts']> = {}): NonNullable<InternalsState['parts']> => {
  const all = ['chassis', 'display', 'coil', 'battery', 'vaporChamber', 'board', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId', 'usbPort'];
  const o: Record<string, object> = {};
  for (const id of all) if (!ids.includes(id)) o[id] = {visible: false};
  return {...o, ...extra} as NonNullable<InternalsState['parts']>;
};

// ---- 01: just inside the shell, dark, parts lit one by one ---------------------------------------------------------
const C1: CamKey[] = [{t: -10, pos: [2.2, -3.0, 2.9], tgt: [-0.2, 0.1, -0.1], fov: 36}, {t: 130, pos: [1.2, -1.9, 2.6], tgt: [-0.35, 0.9, -0.1], fov: 36}];
const S1: React.FC<P> = ({t, W, H}) => {
  const lit = (i: number) => 0.05 + 0.95 * smooth((t - 6 - i * 22) / 16);
  const parts = {coil: {visible: false}, vaporChamber: {visible: false}, display: {visible: false}, chassis: {lit: 0.25 + 0.75 * lit(0)}, battery: {lit: lit(0)}, board: {lit: lit(1)}, usbPort: {lit: lit(1)}, taptic: {lit: lit(2)}, speakerBottom: {lit: lit(2)}, cameras: {lit: lit(3)}, speakerTop: {lit: lit(3)}};
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.5]}>
      <PhoneShot t={t} W={W} H={H} cam={C1} shell={{backGlass: {opacity: 0}, inner: {opacity: 0}}} fx={{dof: {range: 3.2, blur: 9}}} light={{main: 0.6, fill: 0.35, rim: 1.1, env: 0.6}}>
        <PhoneInternals3D parts={parts} />
      </PhoneShot>
      <Lens W={W} H={H} t={t} seed={31} />
    </StudioWorld>
  );
};

// ---- 02: the layer stack exploded, real shell in the stack (phone lying flat, back up: the layers rise out of it) ----
const C2: OrbitKey[] = [{t: -10, yaw: 60, pitch: 23, dist: 28.5, fov: 22, tgt: [0, -0.05, 0]}, {t: 130, yaw: 72, pitch: 22, dist: 28.5, fov: 22, tgt: [0, -0.05, 0]}];
const S2: React.FC<P> = ({t, W, H}) => {
  const e = smooth((t - 4) / 84);
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.42]}>
      <PhoneShot t={t} W={W} H={H} cam={C2} pose={FLAT} shell={explodeShell(e)} fx={{dof: {range: 16, blur: 5}}} light={{main: 1.15, fill: 1.5, rim: 1.2, top: 1.2, radius: 9, target: [0, 1.5, 0]}}>
        <PhoneInternals3D pose={poseAt(FLAT, t)} explode={e} parts={{coil: {active: 0.001 + t / 60}}} />
      </PhoneShot>
      <Lens W={W} H={H} t={t} seed={32} />
    </StudioWorld>
  );
};

// ---- 03: the modules as heroes, laid out on the studio floor --------------------------------------------------------
const TILT3: PoseKey[] = [{t: 0, pitch: -58}];
const T3 = world(TILT3, [-1.0, -1.35, 0]);
const C3: OrbitKey[] = [{t: -10, yaw: 16, pitch: -2, dist: 12.9, fov: 26, tgt: T3}, {t: 130, yaw: 8, pitch: 1, dist: 12.3, fov: 26, tgt: T3}];
const S3: React.FC<P> = ({t, W, H}) => {
  const j = Math.sin(t * 0.9) * Math.exp(-((t % 40) / 12));
  const parts = only(['battery', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId'], {
    battery: {lift: [-3.4, 2.77, 0], active: 0.72}, cameras: {lift: [1.5, -2.2, 0]}, cameraMain: {active: 0.5},
    taptic: {lift: [-2.96, 2.01, 0], active: j}, speakerBottom: {lift: [-3.45, 2.01, 0], active: j}, speakerTop: {lift: [-0.9, -6.94, 0.04]},
    dotProjector: {lift: [0.9, -6.77, 0.2], turn: 180}, frontCamera: {lift: [2.2, -6.77, 0.2], turn: 180}, irCamera: {lift: [0.98, -6.86, 0.2], turn: 180},
  });
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.4]}>
      <Stage3D t={t} W={W} H={H} cam={camAt(C3, t)} fx={{dof: {range: 5.5, blur: 7}}}>
        <Studio radius={8} main={1.2} fill={1.0} rim={1.2} top={1.5} target={T3} />
        <PartsFloor pose={poseAt(TILT3, t)} at={[-1, 0]} radius={9.5} />
        <PhoneInternals3D pose={poseAt(TILT3, t)} parts={parts} />
      </Stage3D>
      <Lens W={W} H={H} t={t} seed={33} />
    </StudioWorld>
  );
};

// ---- 04: the board out of the phone, the sandwich hinged open -----------------------------------------------------
const C4: OrbitKey[] = [{t: -10, yaw: 24, pitch: 36, dist: 8.4, fov: 26, tgt: flat([0, 1.25, 0.25])}, {t: 130, yaw: 10, pitch: 32, dist: 8.0, fov: 26, tgt: flat([0, 1.3, 0.35])}];
const S4: React.FC<P> = ({t, W, H}) => {
  const o = smooth((t - 6) / 80);
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.45]}>
      <Stage3D t={t} W={W} H={H} cam={camAt(C4, t)} fx={{dof: {range: 3.4, blur: 8}}}>
        <Studio radius={4} main={1.1} fill={0.9} target={flat([0, 1, 0])} keyFrom={[-0.9, 0.8, -0.25]} />
        <PhoneInternals3D pose={poseAt(FLAT, t)} boardOpen={o} parts={only(['board'])} />
      </Stage3D>
      <Lens W={W} H={H} t={t} seed={34} />
    </StudioWorld>
  );
};

// ---- 05: A20 Pro on the outside of the sandwich, the vapor chamber lowering onto it --------------------------------
const C5: OrbitKey[] = [{t: -10, yaw: -34, pitch: 20, dist: 5.4, fov: 28, tgt: flat([-0.1, 0.95, 0.22])}, {t: 130, yaw: -24, pitch: 24, dist: 5.0, fov: 28, tgt: flat([-0.1, 0.95, 0.12])}];
const S5: React.FC<P> = ({t, W, H}) => (
  <StudioWorld W={W} H={H} glow={[0.5, 0.45]}>
    <Stage3D t={t} W={W} H={H} cam={camAt(C5, t)} fx={{dof: {range: 1.9, blur: 10}}}>
      <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
      <PhoneInternals3D pose={poseAt(FLAT, t)} chamberLower={smooth((t - 10) / 100)} parts={only(['board', 'vaporChamber'], {a20Pro: {highlight: 0.35}})} />
    </Stage3D>
    <Lens W={W} H={H} t={t} seed={35} />
  </StudioWorld>
);

// ---- 06: the lid goes to glass: die and memory side by side --------------------------------------------------------
const C6: OrbitKey[] = [{t: -10, yaw: 20, pitch: 46, dist: 3.9, fov: 28, tgt: flat([-0.1, 0.95, -0.05])}, {t: 130, yaw: 10, pitch: 52, dist: 3.5, fov: 28, tgt: flat([-0.12, 0.95, -0.05])}];
const S6: React.FC<P> = ({t, W, H}) => (
  <StudioWorld W={W} H={H} glow={[0.5, 0.45]}>
    <Stage3D t={t} W={W} H={H} cam={camAt(C6, t)} fx={{dof: {range: 1.5, blur: 10}}}>
      <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
      <PhoneInternals3D pose={poseAt(FLAT, t)} lidGlass={smooth((t - 8) / 44)} parts={only(['board'])} />
    </Stage3D>
    <Lens W={W} H={H} t={t} seed={36} />
  </StudioWorld>
);

// ---- 07: modem, wireless module, power chips (labels from internalsView anchors) -----------------------------------
const C7: OrbitKey[] = [{t: -10, yaw: 26, pitch: 40, dist: 7.6, fov: 28, tgt: flat([0.05, 0.72, -0.1])}, {t: 130, yaw: 16, pitch: 44, dist: 7.2, fov: 28, tgt: flat([0.05, 0.72, -0.1])}];
const S7: React.FC<P> = ({t, W, H}) => {
  const h = (i: number) => 0.55 * smooth((t - 14 - i * 12) / 12);
  const state: InternalsState = {parts: only(['board'], {c2: {highlight: h(0)}, n1: {highlight: h(1)}, pmic: {highlight: h(2)}})};
  const v = internalsView({t, cam: C7, pose: FLAT, W, H, state});
  const c2 = v.point('c2'), n1 = v.point('n1'), pm = v.point('pmic');
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.45]}>
      <Stage3D t={t} W={W} H={H} cam={v.cam} fx={{dof: {range: 3.2, blur: 8}}}>
        <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
        <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} />
      </Stage3D>
      <Lens W={W} H={H} t={t} seed={37} />
      <Callout t={t} at={16} from={[c2.x, c2.y]} to={[W * 0.8, H * 0.2]} text="C2 modem" gloss="its own package" W={W} color="#62E0FF" />
      <Callout t={t} at={28} from={[n1.x, n1.y]} to={[W * 0.1, H * 0.66]} text="N1 wireless" gloss="shielded module" W={W} color="#62E0FF" />
      <Callout t={t} at={40} from={[pm.x, pm.y]} to={[W * 0.1, H * 0.16]} text="Power chips" gloss="next to the A20 Pro" W={W} color="#62E0FF" />
    </StudioWorld>
  );
};

// ---- 08: Face ID parts behind the real shell in x-ray, from the front ----------------------------------------------
const TURN8: PoseKey[] = [{t: 0, yaw: 180}];
const T8 = world(TURN8, [0.62, 4.42, -0.3]);
const C8: OrbitKey[] = [{t: -10, yaw: -28, pitch: 5, dist: 5.0, fov: 26, tgt: T8}, {t: 130, yaw: -20, pitch: 8, dist: 4.6, fov: 26, tgt: T8}];
const S8: React.FC<P> = ({t, W, H}) => {
  const x = smooth((t - 4) / 30), h = 0.45 * smooth((t - 30) / 20);
  return (
    <StudioWorld W={W} H={H} glow={[0.5, 0.45]}>
      <PhoneShot t={t} W={W} H={H} cam={C8} pose={TURN8} shell={{display: {glass: x, opacity: 1 - 0.5 * x}, frame: {glass: x * 0.92}, camera: {glass: x, opacity: 1 - 0.93 * x}, backGlass: {glass: x, opacity: 1 - 0.85 * x}, inner: {opacity: 0}}} fx={{dof: {range: 1.6, blur: 9}}} light={{main: 1, fill: 1.4}}>
        <PhoneInternals3D pose={poseAt(TURN8, t)} parts={only(['faceId', 'speakerTop'], {dotProjector: {highlight: h}, irCamera: {highlight: h}, speakerTop: {xray: x, opacity: 1 - 0.5 * x}})} highlightColor="#BFD6FF" />
      </PhoneShot>
      <Lens W={W} H={H} t={t} seed={38} />
    </StudioWorld>
  );
};

export const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
