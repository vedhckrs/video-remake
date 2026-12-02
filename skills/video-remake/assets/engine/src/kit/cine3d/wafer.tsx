// cine3d wafer kit (Act 3 "Into the chip"): a procedural 300 mm silicon wafer and what the factory does to it -
// bare mirror silicon, layer-by-layer exposure (field by field, shown on the wafer only), the diffraction sheen,
// dicing on blue tape in a steel film frame, tape stretch, wafer test, die pick, die macro.
// Same rules as the rest of cine3d: a pure function of its props (the scene derives them from the design time `t`),
// seeded, nothing loaded (all textures are generated), alpha background, lives inside <Stage3D>.
// Units: the kit is modelled in millimetres and scaled by WAFER.unit (15 mm per world unit, like the phone), so the
// wafer is 20 world units across. Wafer space: XZ plane, top +y, notch at +z; die (col, row) spans
// x col*PX..(col+1)*PX, z row*PZ..(row+1)*PZ (col -18..17, row -12..11).
import React, {useMemo} from 'react';
import {Environment, Lightformer} from '@react-three/drei';
import * as THREE from 'three';
import {DEG, camAt, clamp, keepAlpha, makeCamera, projectPoint, type CamKey, type OrbitKey, type Px, type StudioProps, type V3} from './core';
import {poseAt, poseMatrix, type Pose, type PoseKey} from './phone';
import {NS, PX, PZ, SAW, WAFER, bladeGeos, cellAt, dieGeo, frameGeo, sawAt, tapeGeo, waferDicedGeo, waferLayout, waferSolidGeo} from './wafer_parts';
import {PAD, diePads, legendTex, softboxTex, steelTex, tapeTex} from './wafer_tex';
import {waferMaterial, waferUniforms} from './wafer_mat';

export {WAFER, PX as WAFER_PITCH_X, PZ as WAFER_PITCH_Z, waferLayout, sawAt, cellAt};
export type DieRef = {col: number; row: number};
export type WaferState = {
  /** printed layers 0..4 (0 = polished silicon inside the grid) */
  layers?: number;
  /** the layer printing now (1..4, normally layers + 1) and its progress 0..1 over the fields in serpentine order */
  expose?: {layer: number; progress: number};
  /** diffraction sheen 0..1 (grows with the printed layers by itself) */
  sheen?: number;
  /** polished, no pattern at all */
  bare?: boolean;
  /** blue dicing tape + steel film frame */
  ring?: boolean;
  /** saw progress 0..1 along all the streets (first the streets along x, then the ones along z) */
  dice?: number;
  /** show the saw blade at its current street */
  blade?: boolean;
  /** extra straight-up retract of the saw (spindle + blade), mm above its working height (default 0) */
  bladeRaise?: number;
  /** blade turn in degrees (default: derived from `dice`) */
  bladeSpin?: number;
  /** tape stretch 0..1: the dies part */
  separate?: number;
  /** pass / fail tint sweep 0..1 in prober order */
  test?: number;
  /** one die lifts out of the grid; `height` in mm (default WAFER.pickHeight), `tilt` in degrees: above 0 turns its top face toward +z (the notch side) */
  pick?: DieRef & {lift: number; height?: number; tilt?: number};
  /** the die's own rim light (never a halo) */
  highlightDie?: DieRef & {amount?: number};
  /** die close-up: stronger relief and raised bond pads on one die (default: the picked / highlighted die) */
  macro?: boolean | DieRef;
  /** turn of the wafer about its own axis, degrees */
  spin?: number;
};
export type Wafer3DProps = WaferState & {pose?: Pose; highlightColor?: string; envIntensity?: number; /** how much a printing field brightens (0.4) */ glow?: number};

const NO_POSE: Pose = {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]};
/** wafer space (mm) -> world */
export const waferMatrix = (pose: Pose = NO_POSE, spin = 0) =>
  poseMatrix(pose).multiply(new THREE.Matrix4().makeRotationY(spin * DEG)).multiply(new THREE.Matrix4().makeScale(WAFER.unit, WAFER.unit, WAFER.unit));
const sepOf = (s: WaferState) => WAFER.stretch * clamp(s.separate ?? 0);
/** centre of a die's top face in wafer space (mm), following the tape stretch and the pick lift */
export const dieLocal = (s: WaferState, col: number, row: number): V3 => {
  const k = 1 + sepOf(s), pk = s.pick && s.pick.col === col && s.pick.row === row ? s.pick : null;
  return [(col + 0.5) * PX * k, WAFER.T + (pk ? clamp(pk.lift) * (pk.height ?? WAFER.pickHeight) : 0), (row + 0.5) * PZ * k];
};
const bladeY = (lift: number) => WAFER.tapeY - 0.03 + WAFER.bladeR + lift * SAW.lift;

// ---------------------------------------------------------------------------------------------------------------
// The view: screen px of the named anchors for 2D labels. Pure maths, no canvas.
export type WaferViewArgs = {t: number; cam: (CamKey | OrbitKey)[]; pose?: PoseKey[]; W: number; H: number; left?: number; top?: number; state?: WaferState};
export const waferView = ({t, cam: camKeys, pose, W, H, left = 0, top = 0, state = {}}: WaferViewArgs) => {
  const cam = camAt(camKeys, t), camera = makeCamera(cam, W / H), M = waferMatrix(poseAt(pose, t), state.spin ?? 0), L = waferLayout();
  const world = (p: V3) => new THREE.Vector3(...p).applyMatrix4(M);
  const px = (p: V3): Px => { const q = projectPoint(camera, world(p), W, H); return {...q, x: q.x + left, y: q.y + top}; };
  const T = WAFER.T, R = WAFER.R, saw = sawAt(state.dice ?? 0);
  const field = L.fields[Math.min(L.fields.length - 1, Math.floor(clamp(state.expose?.progress ?? 0) * L.fields.length))];
  const local: Record<string, V3> = {
    center: [0, T, 0], notch: [0, T, R - WAFER.notchDepth], diameterA: [-R, T, 0], diameterB: [R, T, 0], rimTop: [0, T, -R], rimRight: [R, T, 0], rimLeft: [-R, T, 0],
    currentField: [field.cx, T, field.cz], blade: [saw.contact[0], T, saw.contact[1]], bladeHub: [saw.x, bladeY(saw.lift), saw.z],
    pickedDie: state.pick ? dieLocal(state, state.pick.col, state.pick.row) : [0, T, 0], frameTop: [0, WAFER.frameT, -(WAFER.frameIn + WAFER.frameFlat) / 2],
  };
  type Anchor = 'center' | 'notch' | 'diameterA' | 'diameterB' | 'rimTop' | 'rimRight' | 'rimLeft' | 'currentField' | 'blade' | 'bladeHub' | 'pickedDie' | 'frameTop';
  return {
    cam, camera, matrix: M, saw, field,
    /** px of a named anchor */
    point: (a: Anchor): Px => px(local[a]),
    /** world position of a named anchor or of any wafer-space point in mm (camera targets, focus) */
    world: (a: Anchor | V3): V3 => { const v = world(typeof a === 'string' ? local[a] : a); return [v.x, v.y, v.z]; },
    /** px of any wafer-space point (mm) */
    at: (p: V3): Px => px(p),
    /** px of the centre of die (col, row), riding with the tape stretch and the pick */
    die: (col: number, row: number): Px => px(dieLocal(state, col, row)),
    /** the four corners of a die's top face (for quadMatrix3d / a 2D mark laid on the die): -x-z, +x-z, +x+z, -x+z */
    dieQuad: (col: number, row: number): Px[] => { const c = dieLocal(state, col, row), hx = WAFER.dieW / 2, hz = WAFER.dieH / 2; return ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as [number, number][]).map(([x, z]) => px([c[0] + x, c[1], c[2] + z])); },
    /** px of the centre of exposure field `i` (serpentine index) */
    fieldPoint: (i: number): Px => { const q = L.fields[Math.max(0, Math.min(L.fields.length - 1, Math.round(i)))]; return px([q.cx, T, q.cz]); },
    /** whole dies in prober order, with their pass / fail result */
    dies: L.whole,
  };
};
export type WaferView = ReturnType<typeof waferView>;

// ---------------------------------------------------------------------------------------------------------------
// The model
const P = THREE.MeshPhysicalMaterial;
const buildKit = () => {
  const u = waferUniforms(), root = new THREE.Group();
  root.matrixAutoUpdate = false;
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true, into: THREE.Object3D = root) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; into.add(o); return o; };
  const mats = {solid: waferMaterial(u, 'solid'), diced: waferMaterial(u, 'diced'), die: waferMaterial(u, 'die')};
  const solid = mesh(waferSolidGeo(), mats.solid);
  let diced: THREE.Mesh | null = null;
  const ensureDiced = () => (diced ??= mesh(waferDicedGeo(), mats.diced, false));
  const dicedIfBuilt = () => diced;
  // the picked die: its own small mesh (so it casts a real shadow), raised pads only in macro mode
  const die = new THREE.Group(); die.matrixAutoUpdate = false; root.add(die);
  const dieMesh = mesh(dieGeo(), mats.die, true, die);
  const padSpots = diePads(), padH = 0.012;
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(PAD.size * 0.84, padH, PAD.size * 0.84), new P({color: '#DCE0E7', metalness: 1, roughness: 0.34, envMapIntensity: 1.2}), padSpots.length);
  padSpots.forEach(([x, z], i) => pads.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x - PX / 2, WAFER.T + padH / 2, z - PZ / 2)));
  pads.matrixAutoUpdate = false; pads.receiveShadow = true; root.add(pads);
  // tape + film frame
  const ring = new THREE.Group(); root.add(ring);
  // pale, slightly translucent UV dicing film: soft blue-grey, a satin sheen, light scattered inside the film (sheen + a faint own glow)
  mesh(tapeGeo(), new P({map: tapeTex(), roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.25, sheenColor: new THREE.Color('#B4C6DE'), sheenRoughness: 0.55, emissive: new THREE.Color('#4A5568'), emissiveIntensity: 0.06, envMapIntensity: 0.7}), false, ring);
  mesh(frameGeo(), new P({color: '#C2C6CC', map: steelTex(), metalness: 0.9, roughness: 0.46, anisotropy: 0.45, envMapIntensity: 1.1}), true, ring);
  // the saw: blade group = position / heading, wheel = the spinning part
  const blade = new THREE.Group(), wheel = new THREE.Group(), bg = bladeGeos(); blade.matrixAutoUpdate = false; root.add(blade); blade.add(wheel);
  const hubTex = steelTex().clone(); hubTex.repeat.set(5, 1.5); hubTex.needsUpdate = true;
  mesh(bg.rim, new P({color: '#5E636B', metalness: 0.85, roughness: 0.58, envMapIntensity: 0.9}), true, wheel);
  mesh(bg.hub, new P({color: '#C6CAD0', map: hubTex, metalness: 1, roughness: 0.24, anisotropy: 0.5, envMapIntensity: 1.15}), true, wheel);
  mesh(bg.steel, new P({color: '#9CA1A9', metalness: 1, roughness: 0.26}), true, wheel);
  mesh(bg.legend, keepAlpha(new THREE.MeshStandardMaterial({map: legendTex(), transparent: true, depthWrite: false, roughness: 0.6, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4})), false, wheel);
  // spindle: anodised gunmetal housing (brushed), bright machined steel nose and clamp collars, the coolant block
  const brushed = steelTex().clone(); brushed.repeat.set(4, 0.6); brushed.needsUpdate = true;
  const brushedFine = steelTex().clone(); brushedFine.repeat.set(3, 0.25); brushedFine.needsUpdate = true;
  mesh(bg.housing, new P({color: '#4A505A', map: brushed, metalness: 0.85, roughness: 0.45, anisotropy: 0.4, clearcoat: 0.15, clearcoatRoughness: 0.45, envMapIntensity: 0.85}), true, blade);
  mesh(bg.nose, new P({color: '#AEB3BA', map: brushedFine, metalness: 1, roughness: 0.3, anisotropy: 0.4, envMapIntensity: 0.9}), true, blade);
  mesh(bg.collars, new P({color: '#767C85', map: brushedFine, metalness: 1, roughness: 0.46, envMapIntensity: 0.55}), true, blade);
  mesh(bg.nozzle, new P({color: '#5A616C', map: brushed, metalness: 0.85, roughness: 0.34, anisotropy: 0.4, clearcoat: 0.2, envMapIntensity: 1.05}), true, blade);
  return {u, root, solid, ensureDiced, dicedIfBuilt, die, dieMesh, pads, ring, blade, wheel, mats};
};

export const Wafer3D: React.FC<Wafer3DProps> = ({pose, highlightColor = '#8FC2FF', envIntensity = 1, glow = 0.4, ...s}) => {
  const K = useMemo(buildKit, []);
  const {u} = K, dice = clamp(s.dice ?? 0), sep = sepOf(s), pk = s.pick && cellAt(s.pick.col, s.pick.row) ? s.pick : null;
  K.root.matrix.copy(waferMatrix(pose, s.spin ?? 0)); K.root.matrixWorldNeedsUpdate = true;
  u.uInv.value.copy(K.root.matrix).invert(); u.uLp.value.forEach((l, i) => u.uLpL.value[i].copy(l).applyMatrix4(u.uInv.value));
  u.uSawOn.value = s.blade ? 1 : 0; u.uDieO.value.set(0, 0, 0, 0);
  u.uLayers.value = s.bare ? 0 : Math.max(0, Math.min(WAFER.layers, Math.round(s.layers ?? 0)));
  u.uExpose.value.set(s.bare || !s.expose ? 0 : s.expose.layer, clamp(s.expose?.progress ?? 0));
  u.uSheen.value = clamp(s.sheen ?? 1, 0, 2); u.uBare.value = s.bare ? 1 : 0; u.uTest.value = clamp(s.test ?? 0); u.uGlow.value = glow;
  const hi = s.highlightDie; u.uHi.value.set(hi?.col ?? 999, hi?.row ?? 999, hi ? hi.amount ?? 1 : 0); u.uHiC.value.set(highlightColor);
  u.uBump.value = s.macro ? 1.0 : 0.3; u.uMacro.value = s.macro ? 1 : 0; u.uSaw.value = dice * NS; u.uSep.value = sep; u.uPickCell.value.set(pk?.col ?? 999, pk?.row ?? 999);
  for (const m of Object.values(K.mats)) m.envMapIntensity = envIntensity;
  // whole wafer until the saw starts; then the one-mesh diced wafer
  const isDiced = dice > 0 || sep > 0 || !!pk;
  K.solid.visible = !isDiced;
  if (isDiced) K.ensureDiced().visible = true; else { const d = K.dicedIfBuilt(); if (d) d.visible = false; }
  K.die.visible = !!pk;
  if (pk) {
    const c = dieLocal(s, pk.col, pk.row);
    u.uRest.value.set((pk.col + 0.5) * PX, (pk.row + 0.5) * PZ);
    K.die.matrix.makeTranslation(c[0], c[1] - WAFER.T, c[2]).multiply(new THREE.Matrix4().makeRotationX((pk.tilt ?? 0) * DEG * clamp(pk.lift)));
    K.die.matrixWorldNeedsUpdate = true;
    u.uDieO.value.set(c[0], c[1] - WAFER.T, c[2], clamp((c[1] - WAFER.T) / 1.5));
  }
  const md = s.macro ? (typeof s.macro === 'object' ? s.macro : pk ?? hi ?? null) : null;
  K.pads.visible = !!md;
  if (md) {
    const onPick = pk && md.col === pk.col && md.row === pk.row, c = dieLocal(s, md.col, md.row);
    if (onPick) K.pads.matrix.copy(K.die.matrix); else K.pads.matrix.makeTranslation(c[0], c[1] - WAFER.T, c[2]);
    K.pads.matrixWorldNeedsUpdate = true;
  }
  K.ring.visible = !!s.ring;
  K.blade.visible = !!s.blade;
  if (s.blade) {
    const w = sawAt(dice);
    K.blade.matrix.makeTranslation(w.x, bladeY(w.lift) + (s.bladeRaise ?? 0), w.z).multiply(new THREE.Matrix4().makeRotationY(-w.heading * DEG));
    K.blade.matrixWorldNeedsUpdate = true;
    const ax = new THREE.Vector3(0, 0, -1).transformDirection(K.blade.matrix);
    u.uSawC.value.set(w.x, bladeY(w.lift) + (s.bladeRaise ?? 0), w.z); u.uSawA.value.copy(u.uSawC.value).addScaledVector(ax, 12); u.uSawB.value.copy(u.uSawC.value).addScaledVector(ax, 117);
    K.wheel.rotation.z = -(s.bladeSpin ?? dice * NS * 1573) * DEG;
  }
  return <primitive object={K.root} />;
};

// ---------------------------------------------------------------------------------------------------------------
// Studio for a flat mirror. The same softboxes and lamps as core `Studio` (same numbers, so a wafer shot matches the
// other cine3d shots) plus one large graded panel that the polished wafer reflects: `sky` = its strength, `skyYaw` /
// `skyPitch` = where it hangs as seen from the target (put it opposite the camera: camera yaw + 180, about the same
// pitch), `skySize` = its width and height in world units.
export type WaferStudioProps = StudioProps & {sky?: number; skyYaw?: number; skyPitch?: number; skyDist?: number; skySize?: [number, number]; skyColor?: string; /** turn of the panel about its own normal, degrees */ skyRoll?: number; /** a wide dim ceiling behind the panel, so the mirror is never pitch black */ skyFill?: number; skyFillSize?: [number, number]};
export const WaferStudio: React.FC<WaferStudioProps> = ({main = 1, lamp = 1, rim = 1, fill = 1, top = 0.35, env = 1, warm = '#FFF3E6', cool = '#9CC3FF', target = [0, 0, 0], radius = 14, keyFrom = [-0.55, 0.75, 0.6], castShadow = true, sky = 1, skyYaw = 200, skyPitch = 34, skyDist = 30, skySize = [11, 34], skyColor = '#E4ECFF', skyRoll = 24, skyFill = 0.12, skyFillSize = [90, 60]}) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(warm, 1); l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.004; l.shadow.radius = 3; return l; }, [warm]);
  const c = light.shadow.camera as THREE.OrthographicCamera;
  c.left = -radius; c.right = radius; c.top = radius; c.bottom = -radius; c.near = 0.1; c.far = radius * 8; c.updateProjectionMatrix();
  light.castShadow = castShadow; light.intensity = 1.6 * main * lamp;
  const n = Math.hypot(...keyFrom) || 1;
  light.position.set(target[0] + (keyFrom[0] / n) * radius * 3, target[1] + (keyFrom[1] / n) * radius * 3, target[2] + (keyFrom[2] / n) * radius * 3);
  light.target.position.set(...target); light.target.updateMatrixWorld();
  const fillPanel = useMemo(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: softboxTex(), side: THREE.DoubleSide, toneMapped: false})); m.matrixAutoUpdate = false; return m; }, []);
  const panel = useMemo(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: softboxTex(), side: THREE.DoubleSide, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})); m.renderOrder = 2; m.matrixAutoUpdate = false; return m; }, []);
  const dir = new THREE.Vector3(Math.sin(skyYaw * DEG) * Math.cos(skyPitch * DEG), Math.sin(skyPitch * DEG), Math.cos(skyYaw * DEG) * Math.cos(skyPitch * DEG));
  const at = dir.clone().multiplyScalar(skyDist), look = new THREE.Matrix4().lookAt(at, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0));
  const qq = new THREE.Quaternion().setFromRotationMatrix(look);
  panel.matrix.compose(at, qq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), skyRoll * DEG)), new THREE.Vector3(skySize[0], skySize[1], 1));
  (panel.material as THREE.MeshBasicMaterial).color.set(skyColor).multiplyScalar(2.3 * sky);
  fillPanel.matrix.compose(at.clone().multiplyScalar(1.25), qq, new THREE.Vector3(skyFillSize[0], skyFillSize[1], 1));
  (fillPanel.material as THREE.MeshBasicMaterial).color.set('#B8C8EE').multiplyScalar(skyFill * sky);
  return (
    <>
      <Environment resolution={1024} frames={1} environmentIntensity={env}>
        <Lightformer form="rect" intensity={7 * main} position={[-7, 8, 7]} rotation={[-0.7, -0.75, 0]} scale={[13, 8, 1]} color={warm} />
        <Lightformer form="rect" intensity={4.2 * rim} position={[11, 1.5, -2]} rotation-y={-Math.PI / 2.2} scale={[2.2, 16, 1]} color={cool} />
        <Lightformer form="rect" intensity={2.6 * rim} position={[-11, 0, -4]} rotation-y={Math.PI / 2.4} scale={[1.4, 14, 1]} color="#DCE8FF" />
        <Lightformer form="rect" intensity={1.7 * fill} position={[3, 1, 13]} scale={[20, 12, 1]} color="#C9D8F2" />
        <Lightformer form="rect" intensity={1.3 * top} position={[0, 13, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} color="#E6EEFF" />
        <Lightformer form="rect" intensity={0.5 * fill} position={[0, -9, 2]} rotation-x={Math.PI / 2} scale={[14, 8, 1]} color="#35507E" />
        <primitive object={fillPanel} />
        <primitive object={panel} />
      </Environment>
      <ambientLight intensity={0.1 * fill} color="#AFC6EE" />
      <primitive object={light} />
      <primitive object={light.target} />
      <directionalLight position={[target[0] + 9, target[1] + 3, target[2] - 7]} intensity={1.5 * rim} color={cool} />
      <directionalLight position={[target[0] - 3, target[1] - 2, target[2] + 9]} intensity={0.35 * fill} color="#DDE6F5" />
    </>
  );
};
