// cine3d internals (1 Dec 2026): the INSIDE of the iPhone 18 Pro as real, procedural 3D - everything Apple's model
// (exterior only) does not have. Built in phone space (10 units tall, 1 unit = 15 mm, y up, back = +z) so it sits
// inside the real shell of PhoneShot, and it also stands alone in a Stage3D as an exploded diagram.
//
//   <PhoneShot ... shell={{...xrayShell(1), ...explodeShell(e)}}><PhoneInternals3D pose={poseAt(POSE, t)} explode={e} /></PhoneShot>
//   <Stage3D ...><Studio /><PhoneInternals3D boardLift={1} boardOpen={o} parts={{battery: {visible: false}}} /></Stage3D>
//   const v = internalsView({t, cam, pose, W, H, state});  v.point('a20Pro') -> px for a 2D label
//
// Pure function of its props (no clocks, no Math.random - seeded); nothing is loaded (all geometry and textures are
// generated), so there is nothing to guard with delayRender beyond what Stage3D / PhoneShot already hold.
// Stack along z (back to front): back glass (Apple's model) | coil + magnet ring | vapor chamber | A20 Pro lid | top
// board | interposer ring (storage inside) | bottom board ... battery beside the board ... | chassis plate | display.
// The A20 Pro faces the BACK (as in the approved Act 1 x-ray); see the report for how that differs from the teardown.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {DEG, camAt, clamp, drawTexture, makeCamera, mixN, projectPoint, seeded, type CamKey, type OrbitKey, type Px, type V3} from './core';
import {poseAt, poseMatrix, type Pose, type PoseKey, type Shell} from './phone';
import {add, addInst, batteryTex, emitterTex, box, brushTex, chassisTex, circle, cyl, decal, dimpleTex, displayBackTex, face, grainTex, lathe, lensTex, markTex, mat, mat4, merge, newPart, oledTex, passiveGeo, passives, pcbTex, type Footprint, poly, rimMat, rr, screwGeo, slab, uvBox, withHoles, type P2, type PartRec, type Rect} from './internals_parts';

// ---------------------------------------------------------------------------------------------------------------
// Parts, state, layout (pure maths - shared by the 3D component and by internalsView)

export const INTERNAL_PARTS = ['chassis', 'display', 'coil', 'battery', 'vaporChamber', 'boardBottom', 'interposer', 'boardTop', 'a20Pro', 'c2', 'n1', 'pmic', 'storage', 'cameraMain', 'cameraUltra', 'cameraTele', 'cameraFrame', 'taptic', 'speakerTop', 'speakerBottom', 'dotProjector', 'irCamera', 'frontCamera', 'usbPort'] as const;
export type InternalPart = (typeof INTERNAL_PARTS)[number];
/** group names: a state given to a group applies to all its members (a member's own state wins / multiplies) */
export const INTERNAL_GROUPS = {
  board: ['boardBottom', 'interposer', 'boardTop', 'a20Pro', 'c2', 'n1', 'pmic', 'storage'],
  cameras: ['cameraMain', 'cameraUltra', 'cameraTele', 'cameraFrame'],
  faceId: ['dotProjector', 'irCamera', 'frontCamera'],
} as const satisfies Record<string, readonly InternalPart[]>;
export type InternalGroup = keyof typeof INTERNAL_GROUPS;
export type InternalPartState = {
  visible?: boolean;
  /** explode offset: a number moves the part along the stack normal (+z = out of the back; for parts on the top
   *  board: along that board's own normal), a vector moves it in phone space */
  lift?: number | V3;
  opacity?: number;
  /** 0..1 ghost glass with bright edges (Taptic Engine and speakers: only the casing ghosts, the works stay solid) */
  xray?: number;
  /** 0..1 the part's own rim light / emissive (on its surface - never an overlay) */
  highlight?: number;
  /** part-specific motion: battery 0..1 charge level, taptic -1..1 mass position, speakers -1..1 cone, cameraMain
   *  0..1 iris closing, coil = phase (turns) of the current running round the copper (0 = off), display 0..1 layers apart */
  active?: number;
  /** degrees: turn the part about its own vertical axis (hero layouts: e.g. 180 shows a front module's face to a back camera) */
  turn?: number;
  /** 0..1 how lit the part is (1 default; 0 = black) - for "lit one by one" in a dark interior */
  lit?: number;
};
export type InternalsState = {
  parts?: Partial<Record<InternalPart | InternalGroup, InternalPartState>>;
  /** 0..1 the layer stack apart: back glass -> coil -> battery -> board -> cameras -> [frame] -> display */
  explode?: number;
  /** 0..1 the sandwich hinges open about its top edge */
  boardOpen?: number;
  /** 0..1 the board lifts out of the frame (BOARD_LIFT units towards the back) */
  boardLift?: number;
  /** 0 = vapor chamber raised off the chip, 1 = seated on the A20 Pro lid (default 1) */
  chamberLower?: number;
  /** 0..1 the A20 Pro lid turns to glass (die and memory show) */
  lidGlass?: number;
  highlightColor?: string;
};

/** z offset of each layer at explode = 1 (model units) */
export const EXPLODE = {backGlass: 4.3, coil: 3.1, battery: 2.2, board: 1.5, chamber: 0.36, cameras: 0.8, chassis: 0, faceId: -0.45, display: -0.9};
export const BOARD_LIFT = 2.6, BOARD_OPEN_DEG = 108, CHAMBER_RAISE = 1.15;
/** the real shell's lifts that go with `explode` (merge into PhoneShot's shell) */
export const explodeShell = (e: number, glass = 0): Shell => ({backGlass: {lift: EXPLODE.backGlass * clamp(e), glass}, display: {lift: -EXPLODE.display * clamp(e)}, inner: {opacity: 0}});

const LAYER: Record<InternalPart, number> = {
  chassis: 0, display: EXPLODE.display, coil: EXPLODE.coil, battery: EXPLODE.battery, vaporChamber: EXPLODE.board, boardBottom: EXPLODE.board, interposer: EXPLODE.board, boardTop: EXPLODE.board,
  a20Pro: EXPLODE.board, c2: EXPLODE.board, n1: EXPLODE.board, pmic: EXPLODE.board, storage: EXPLODE.board, cameraMain: EXPLODE.cameras, cameraUltra: EXPLODE.cameras, cameraTele: EXPLODE.cameras,
  cameraFrame: EXPLODE.cameras, taptic: EXPLODE.battery, speakerTop: EXPLODE.cameras, speakerBottom: EXPLODE.battery, dotProjector: EXPLODE.faceId, irCamera: EXPLODE.faceId, frontCamera: EXPLODE.faceId, usbPort: EXPLODE.battery,
};
const TOP_FAMILY: InternalPart[] = ['boardTop', 'a20Pro', 'c2', 'pmic', 'vaporChamber'];
const BOARD_FAMILY: InternalPart[] = [...INTERNAL_GROUPS.board, 'vaporChamber'];

// --- dimensions (units) ---
const BT: Rect = {x: 0, y: 1.01, w: 4.12, h: 1.38};              // top board / sandwich (y 0.32 .. 1.70)
const ARM: Rect = {x: -1.54, y: -0.1, w: 1.04, h: 0.86};          // the bottom board's arm (y -0.53 .. 0.33)
const ZB = {b0: -0.275, b1: -0.228, r1: -0.128, t1: -0.082};      // bottom board | ring | top board
const HINGE: V3 = [0, BT.y + BT.h / 2, ZB.r1];
const A20: Rect = {x: -0.159, y: 0.94, w: 1.06, h: 0.94};
const DIE: Rect = {x: A20.x - 0.215, y: A20.y, w: 0.533, h: 0.82}, MEM: Rect = {x: A20.x + 0.29, y: A20.y, w: 0.4, h: 0.82};
const C2R: Rect = {x: 1.2, y: 1.12, w: 0.62, h: 0.62}, XCVR: Rect = {x: 1.74, y: 1.22, w: 0.34, h: 0.34};
const PM: Rect = {x: -1.42, y: 1.24, w: 0.38, h: 0.38}, PM2: Rect = {x: -1.52, y: 0.68, w: 0.3, h: 0.26}, PM3: Rect = {x: 0.56, y: 0.56, w: 0.24, h: 0.2};
const N1R: Rect = {x: -1.54, y: -0.06, w: 0.74, h: 0.38};
const NAND: Rect = {x: 0.55, y: 1.0, w: 0.8, h: 0.88};
const BAT = {x0: -2.02, x1: 2.02, y0: -3.74, y1: 0.2, nx: -0.9, ny: -0.66, z0: -0.29, z1: 0.045};
const COIL: P2 = [0, -1.08];
const CAM = {
  main: {lx: -1.436, ly: 4.042, body: {x: -1.436, y: 4.042, w: 1.2, h: 1.2}, r: 0.4},
  ultra: {lx: -1.436, ly: 2.76, body: {x: -1.436, y: 2.78, w: 1.1, h: 1.14}, r: 0.36},
  tele: {lx: -0.229, ly: 3.401, body: {x: 0.14, y: 3.401, w: 1.86, h: 1.06}, r: 0.36},
};
const TAP: Rect = {x: -1.24, y: -4.21, w: 1.48, h: 0.7}, SPK: Rect = {x: 1.25, y: -4.21, w: 1.5, h: 0.72}, SPT: Rect = {x: 0.5, y: 4.74, w: 1.04, h: 0.24};
const DOT: P2 = [0.3, 4.467], SELFIE: P2 = [-0.4, 4.467], IRC: P2 = [1.62, 4.56];
const DISP = {w: 4.435, h: 9.648, z0: -0.445, z1: -0.36};

/** Named anchors: [the part they ride on, point in phone space at rest]. */
export const INTERNAL_ANCHORS = {
  battery: ['battery', [0.2, -1.9, BAT.z1]], coil: ['coil', [COIL[0], COIL[1] + 1.1, 0.09]], board: ['boardTop', [0.55, 1.5, ZB.t1]],
  sandwichTop: ['boardTop', [1.9, 0.42, ZB.t1]], sandwichBottom: ['boardBottom', [1.9, 0.42, ZB.b1]], interposer: ['interposer', [0, BT.y - BT.h / 2 + 0.04, ZB.r1]],
  a20Pro: ['a20Pro', [A20.x, A20.y, -0.02]], a20Die: ['a20Pro', [DIE.x, DIE.y, -0.036]], memory: ['a20Pro', [MEM.x, MEM.y, -0.036]],
  c2: ['c2', [C2R.x, C2R.y, -0.04]], n1: ['n1', [N1R.x, N1R.y, -0.16]], pmic: ['pmic', [PM.x, PM.y, -0.05]], storage: ['storage', [NAND.x, NAND.y, -0.17]],
  camerasMain: ['cameraMain', [CAM.main.lx, CAM.main.ly, 0.24]], camerasUltra: ['cameraUltra', [CAM.ultra.lx, CAM.ultra.ly, 0.24]], camerasTele: ['cameraTele', [CAM.tele.lx, CAM.tele.ly, 0.24]],
  taptic: ['taptic', [TAP.x, TAP.y, 0.04]], speakerTop: ['speakerTop', [SPT.x, SPT.y, -0.14]], speakerBottom: ['speakerBottom', [SPK.x, SPK.y, 0.04]],
  dotProjector: ['dotProjector', [DOT[0], DOT[1], -0.35]], irCamera: ['irCamera', [IRC[0], IRC[1], -0.35]], frontCamera: ['frontCamera', [SELFIE[0], SELFIE[1], -0.35]],
  display: ['display', [0, -0.6, DISP.z0]], vaporChamber: ['vaporChamber', [1.3, 1.0, 0.03]], usbPort: ['usbPort', [0, -4.7, -0.05]], chassis: ['chassis', [0, -2, -0.336]],
} as const satisfies Record<string, readonly [InternalPart, V3]>;
export type InternalAnchor = keyof typeof INTERNAL_ANCHORS;

const CENTRE = Object.fromEntries(INTERNAL_PARTS.map((id) => [id, (Object.values(INTERNAL_ANCHORS).find((v) => v[0] === id)?.[1] ?? [-0.5, 3.4, -0.1]) as V3])) as Record<InternalPart, V3>;
type Resolved = {visible: boolean; lift: number | V3; opacity: number; xray: number; highlight: number; active: number; lit: number};
const groupOf = (id: InternalPart) => (Object.keys(INTERNAL_GROUPS) as InternalGroup[]).find((g) => (INTERNAL_GROUPS[g] as readonly string[]).includes(id));
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const liftM = (l: number | V3 | undefined) => (l === undefined ? new THREE.Matrix4() : typeof l === 'number' ? T(0, 0, l) : T(l[0], l[1], l[2]));

/** Every part's matrix in phone space and its resolved state, for one frame's props. */
export const internalsLayout = (s: InternalsState = {}) => {
  const e = clamp(s.explode ?? 0), bo = clamp(s.boardOpen ?? 0), bl = clamp(s.boardLift ?? 0), cl = clamp(s.chamberLower ?? 1);
  const B = T(0, 0, bl * BOARD_LIFT).multiply(liftM(s.parts?.board?.lift));
  const Hm = T(HINGE[0], HINGE[1], HINGE[2]).multiply(new THREE.Matrix4().makeRotationX(-bo * BOARD_OPEN_DEG * DEG)).multiply(T(-HINGE[0], -HINGE[1], -HINGE[2]));
  const m = {} as Record<InternalPart, THREE.Matrix4>, st = {} as Record<InternalPart, Resolved>;
  for (const id of INTERNAL_PARTS) {
    const g = groupOf(id), gs = g ? s.parts?.[g] : undefined, ps = s.parts?.[id];
    st[id] = {
      visible: (gs?.visible ?? true) && (ps?.visible ?? true), lift: ps?.lift ?? 0, opacity: clamp(gs?.opacity ?? 1) * clamp(ps?.opacity ?? 1), xray: clamp(Math.max(gs?.xray ?? 0, ps?.xray ?? 0)),
      highlight: Math.max(gs?.highlight ?? 0, ps?.highlight ?? 0), active: ps?.active ?? gs?.active ?? 0, lit: clamp(ps?.lit ?? gs?.lit ?? 1),
    };
    let M = T(0, 0, e * LAYER[id]);
    if (BOARD_FAMILY.includes(id)) M = M.multiply(B);
    else if (g && g !== 'board') M = M.multiply(liftM(gs?.lift));
    if (TOP_FAMILY.includes(id)) M = M.multiply(Hm);
    if (id === 'vaporChamber') M = M.multiply(T(0, 0, (1 - cl) * CHAMBER_RAISE + e * EXPLODE.chamber));
    M.multiply(liftM(ps?.lift));
    const tn = ps?.turn ?? gs?.turn ?? 0;
    if (tn) { const c = CENTRE[id]; M.multiply(T(c[0], c[1], c[2])).multiply(new THREE.Matrix4().makeRotationY(tn * DEG)).multiply(T(-c[0], -c[1], -c[2])); }
    m[id] = M;
  }
  return {m, st, lidGlass: clamp(s.lidGlass ?? 0)};
};

export type InternalsViewArgs = {t: number; cam: (CamKey | OrbitKey)[]; pose?: PoseKey[]; W: number; H: number; left?: number; top?: number; state?: InternalsState};
/** Screen px of the named anchors (and of any point riding on a part) for 2D labels. Pure maths, no canvas. */
export const internalsView = ({t, cam: camKeys, pose, W, H, left = 0, top = 0, state}: InternalsViewArgs) => {
  const cam = camAt(camKeys, t), camera = makeCamera(cam, W / H), P = poseMatrix(poseAt(pose, t)), L = internalsLayout(state);
  const world = (part: InternalPart, p: V3) => new THREE.Vector3(...p).applyMatrix4(L.m[part]).applyMatrix4(P);
  const px = (w: THREE.Vector3): Px => { const q = projectPoint(camera, w, W, H); return {...q, x: q.x + left, y: q.y + top}; };
  return {
    cam, camera, layout: L,
    /** px of a named anchor */
    point: (a: InternalAnchor): Px => px(world(INTERNAL_ANCHORS[a][0], INTERNAL_ANCHORS[a][1] as V3)),
    /** world position of a named anchor (e.g. for a camera target or focus) */
    world: (a: InternalAnchor) => world(INTERNAL_ANCHORS[a][0], INTERNAL_ANCHORS[a][1] as V3),
    /** px of any phone-space point riding on `part` */
    on: (part: InternalPart, p: V3): Px => px(world(part, p)),
    /** the A20 die plane (rides on a20Pro): four corners, for quadMatrix3d / a 2D overlay on the die */
    diePlane: (): Px[] => ([[DIE.x - DIE.w / 2, DIE.y + DIE.h / 2], [DIE.x + DIE.w / 2, DIE.y + DIE.h / 2], [DIE.x + DIE.w / 2, DIE.y - DIE.h / 2], [DIE.x - DIE.w / 2, DIE.y - DIE.h / 2]] as P2[]).map(([x, y]) => px(world('a20Pro', [x, y, -0.035]))),
  };
};
export type InternalsView = ReturnType<typeof internalsView>;
/** rest positions in phone space (for camera targets): INTERNAL_POINTS.a20Pro etc. */
export const INTERNAL_POINTS = Object.fromEntries(Object.entries(INTERNAL_ANCHORS).map(([k, v]) => [k, v[1]])) as unknown as Record<InternalAnchor, V3>;

// ---------------------------------------------------------------------------------------------------------------
// The build (once)

const col = (c: string) => new THREE.Color(c);
type Built = {parts: Record<InternalPart, PartRec>; root: THREE.Group; lid: {m: THREE.MeshPhysicalMaterial; rim: THREE.ShaderMaterial; ghost: THREE.Mesh; logo: THREE.Material}; display: THREE.Group[]};
let BUILT: Built | null = null;

const build = (): Built => {
  const parts = {} as Record<InternalPart, PartRec>;
  const root = new THREE.Group();
  root.matrixAutoUpdate = false;
  for (const id of INTERNAL_PARTS) { parts[id] = newPart(id); root.add(parts[id].group); }
  const grain = grainTex(), brush = brushTex();
  let lidRef: Built['lid'] | null = null;
  // material presets
  const mould = (p: PartRec, c = '#15171A') => mat(p, {color: c, roughness: 0.7, bumpMap: grain, bumpScale: 0.5});
  const steel = (p: PartRec, c = '#A3A8B0', rough = 0.3, casing = false) => mat(p, {color: c, metalness: 1, roughness: rough, map: brush, anisotropy: 0.35, casing});
  const blackAno = (p: PartRec) => mat(p, {color: '#0B0C0E', metalness: 0.85, roughness: 0.42});
  const gold = (p: PartRec) => mat(p, {color: '#D9AE55', metalness: 1, roughness: 0.28});
  const copper = (p: PartRec, extra: Parameters<typeof mat>[1] = {}) => mat(p, {color: '#C8743A', metalness: 1, roughness: 0.3, anisotropy: 0.6, ...extra});
  const flexM = (p: PartRec) => mat(p, {color: '#0D0E11', roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.35});
  const rubber = (p: PartRec) => mat(p, {color: '#08090A', roughness: 0.92});
  const pg = passiveGeo(), screw = screwGeo();
  const termM = (p: PartRec) => mat(p, {color: '#A4A9B0', metalness: 1, roughness: 0.5, envMapIntensity: 0.75});
  const putPassives = (p: PartRec, seed: number, area: Rect[], keep: Rect[], rows: number, z: number, back = false, placed: Footprint[] = []) => {
    const q = passives(seed, area, keep, rows, z, back, placed);
    addInst(p, pg.body, mat(p, {color: '#FFFFFF', roughness: 0.55}), q.body, q.cols, {shadow: false});
    addInst(p, pg.term, termM(p), q.body, undefined, {shadow: false});
  };
  const putScrews = (p: PartRec, at: [number, number, number][], r = 1) => {
    addInst(p, screw, steel(p, '#C4C8CE', 0.22), at.map(([x, y, z]) => mat4(x, y, z, r, r, 1)));
    addInst(p, cyl(0, 0, 0.02, 0, 0.0165, 3), blackAno(p), at.map(([x, y, z], i) => mat4(x, y, z, r, r, 1, i * 0.7)), undefined, {shadow: false});
  };
  /** a black flex tail (polyline, axis-aligned runs) with a steel-backed connector at its far end */
  const flexTail = (p: PartRec, pts: P2[], z: number, wd = 0.2) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]], horiz = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
      const w = horiz ? Math.abs(b[0] - a[0]) + wd : wd, h = horiz ? wd : Math.abs(b[1] - a[1]) + wd;
      add(p, box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w, h, z, z + 0.008, wd * 0.3, 0.002), flexM(p), {shadow: false});
    }
    const e = pts[pts.length - 1];
    add(p, box(e[0], e[1], wd * 1.12, wd * 0.5, z + 0.008, z + 0.026, 0.015, 0.006), steel(p, '#6F747C', 0.42));
  };
  /** board-to-board connector: dark body, gold contact rows, optionally a plugged cable's steel cowl */
  const pins: Partial<Record<InternalPart, THREE.Matrix4[]>> = {};
  const b2b = (p: PartRec, id: InternalPart, cx: number, cy: number, len: number, horiz: boolean, z: number, plug = false) => {
    const w = horiz ? len : 0.11, h = horiz ? 0.11 : len;
    add(p, box(cx, cy, w, h, z, z + 0.03, 0.012, 0.005), mould(p, '#1B1C20'));
    const n = Math.floor(len / 0.028), arr = (pins[id] ??= []);
    for (let i = 0; i < n; i++) for (const sd of [-1, 1]) { const o = (i - (n - 1) / 2) * 0.028; arr.push(mat4(cx + (horiz ? o : sd * 0.06), cy + (horiz ? sd * 0.06 : o), z, horiz ? 0.013 : 0.03, horiz ? 0.03 : 0.013, 0.014)); }
    if (plug) add(p, box(cx, cy, w + 0.02, h + 0.02, z + 0.03, z + 0.042, 0.015, 0.004), steel(p, '#B4B8BE', 0.28));
  };
  const unitBox = new THREE.BoxGeometry(1, 1, 1); unitBox.translate(0, 0, 0.5);
  /** a moulded (or silver shielded) package with its laser mark */
  const chip = (p: PartRec, r: Rect, z0: number, hgt: number, o: {key: string; lines?: string[]; logo?: 'outline' | 'faint'; silver?: boolean; matrix?: boolean; back?: boolean; color?: string; fs?: number}) => {
    const m = o.silver ? steel(p, '#BFC3C9', 0.34) : mould(p, o.color);
    add(p, box(r.x, r.y, r.w, r.h, o.back ? z0 - hgt : z0, o.back ? z0 : z0 + hgt, 0.018, 0.006), m);
    decal(p, markTex(o.key, {w: r.w, h: r.h, lines: o.lines, logo: o.logo, matrix: o.matrix, dot: !o.silver, fs: o.fs, ink: o.silver ? 'rgba(34,38,46,0.72)' : undefined}), r.x, r.y, r.w, r.h, o.back ? z0 - hgt : z0 + hgt, {back: o.back, rot: o.back ? Math.PI : 0, rough: 0.5});
  };

  // ---- chassis: the mid plate everything is screwed to (below the cameras) ----
  {
    const p = parts.chassis, x0 = -2.26, x1 = 2.26, y0 = -4.84, y1 = 2.1;
    const sh: Rect[] = [{x: 0, y: (BAT.y0 + BAT.y1) / 2, w: BAT.x1 - BAT.x0, h: BAT.y1 - BAT.y0}, {x: BT.x, y: BT.y, w: BT.w, h: BT.h}, ARM, TAP, SPK];
    add(p, uvBox(slab(rr(x1 - x0, y1 - y0, 0.42, 0, (y0 + y1) / 2), -0.356, -0.336, 0.004), x0, y0, x1, y1), mat(p, {map: chassisTex(x0, y0, x1, y1, sh), metalness: 0.75, roughness: 0.5}));
    add(p, merge([box(0, 0.26, 4.1, 0.035, -0.336, -0.3, 0.01, 0.004), box(0, -3.8, 4.2, 0.035, -0.336, -0.3, 0.01, 0.004), box(-2.1, -1.8, 0.035, 3.9, -0.336, -0.3, 0.01, 0.004), box(2.1, -1.8, 0.035, 3.9, -0.336, -0.3, 0.01, 0.004)]), mat(p, {color: '#2A2D33', metalness: 0.8, roughness: 0.45}));
    const r = seeded(5), sc: [number, number, number][] = [];
    for (let i = 0; i < 13; i++) sc.push([i < 7 ? -2.17 : 2.17, -3.6 + (i % 7) * 0.62 + r() * 0.05, -0.334]);
    putScrews(p, sc, 0.8);
  }

  // ---- display: cover-glass side, OLED, back plate (active spreads the three layers) ----
  const dispLayers: THREE.Group[] = [];
  {
    const p = parts.display;
    for (let i = 0; i < 3; i++) { const g = new THREE.Group(); p.group.add(g); dispLayers.push(g); }
    add(p, slab(rr(DISP.w, DISP.h, 0.5), DISP.z0, DISP.z0 + 0.03, 0.006), mat(p, {color: '#C8DCF0', roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1}), {into: dispLayers[0], shadow: false, order: 4});
    const ox = DISP.w / 2 - 0.05, oy = DISP.h / 2 - 0.05;
    add(p, uvBox(slab(rr(DISP.w - 0.1, DISP.h - 0.1, 0.46), DISP.z0 + 0.032, DISP.z0 + 0.052, 0.004), -ox, -oy, ox, oy), mat(p, {color: '#030304', roughness: 0.1, clearcoat: 1, emissiveMap: oledTex(), emissive: col('#FFFFFF'), emissiveIntensity: 0, hi: 0.3}), {into: dispLayers[1]});
    add(p, uvBox(slab(rr(DISP.w - 0.06, DISP.h - 0.06, 0.48), DISP.z0 + 0.054, DISP.z1, 0.004), -DISP.w / 2, -DISP.h / 2, DISP.w / 2, DISP.h / 2), mat(p, {map: displayBackTex(DISP.w, DISP.h), roughness: 0.5, metalness: 0.5}), {into: dispLayers[2]});
    add(p, box(0.2, -4.2, 1.5, 0.3, DISP.z1, DISP.z1 + 0.012, 0.03, 0.003), flexM(p), {into: dispLayers[2], shadow: false});
    add(p, box(-0.1, -4.2, 0.5, 0.1, DISP.z1 + 0.012, DISP.z1 + 0.026, 0.01, 0.004), mat(p, {color: '#1A2030', roughness: 0.25, metalness: 0.4}), {into: dispLayers[2], shadow: false});
  }

  // ---- wireless-charging coil + magnet ring (on the inside of the back glass) ----
  {
    const p = parts.coil, [cx, cy] = COIL, z = 0.062;
    add(p, slab(circle(1.5, cx, cy), z, z + 0.006, 0.002, 1, 40), mat(p, {color: '#111316', roughness: 0.55, metalness: 0.3}));
    const prof: P2[] = [], n = 15, r0 = 0.74, r1 = 1.44, pt = (r1 - r0) / n;
    for (let i = n - 1; i >= 0; i--) { const a = r0 + i * pt; prof.push([a + pt * 0.9, z + 0.006], [a + pt * 0.78, z + 0.024], [a + pt * 0.5, z + 0.03], [a + pt * 0.22, z + 0.024], [a + pt * 0.1, z + 0.006]); }
    const cf = `float a = atan(vObj.y - (${cy.toFixed(3)}), vObj.x - (${cx.toFixed(3)})); float rd = length(vec2(vObj.x - (${cx.toFixed(3)}), vObj.y - (${cy.toFixed(3)}))); float s = pow(0.5 + 0.5 * sin(a - uAct * 6.2832 + rd * 9.0), 8.0); totalEmissiveRadiance += vec3(1.0, 0.5, 0.16) * s * 1.1 * step(0.0005, abs(uAct));`;
    add(p, lathe(prof, cx, cy, 160), copper(p, {frag: cf, roughness: 0.26}));
    flexTail(p, [[cx + 0.3, cy + 0.74], [cx + 0.3, 0.3]], z, 0.22);
    // magnet ring: segments with a gap at the bottom, and the alignment bar below
    const arc = new THREE.Shape();
    arc.absarc(0, 0, 1.86, -0.142, 0.142, false); arc.absarc(0, 0, 1.6, 0.142, -0.142, true); arc.closePath();
    const ms: THREE.Matrix4[] = [];
    for (let i = 0; i < 20; i++) { if (i === 15) continue; ms.push(mat4(cx, cy, z, 1, 1, 1, (i / 20) * Math.PI * 2)); }
    addInst(p, slab(arc, 0, 0.03, 0.005, 2, 8), mat(p, {color: '#6A6F77', metalness: 1, roughness: 0.38}), ms, undefined, {ghost: true});
    add(p, box(cx, cy - 2.32, 0.52, 0.15, z, z + 0.03, 0.03, 0.005), mat(p, {color: '#6A6F77', metalness: 1, roughness: 0.38}));
  }

  // ---- battery: L-shaped steel can in its printed wrap, flex + connector at the top right ----
  {
    const p = parts.battery, b = BAT;
    const shape = poly([[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.nx, b.y1], [b.nx, b.ny], [b.x0, b.ny]], 0.13);
    const lf = `float lv = mix(${b.y0.toFixed(2)}, ${b.y1.toFixed(2)}, uAct); float on = step(0.0005, uAct) * step(0.0, vObj.z); totalEmissiveRadiance += vec3(0.14, 0.86, 0.46) * on * (0.014 * smoothstep(lv + 0.03, lv - 0.03, vObj.y) + 0.55 * smoothstep(0.03, 0.0, abs(vObj.y - lv)));`;
    // brushed steel can
    add(p, uvBox(slab(shape, b.z0, b.z1, 0.032, 4, 8), b.x0, b.y0, b.x1, b.y1), [mat(p, {color: '#7F858D', map: brushTex('brushCan', [1, 3]), metalness: 1, roughness: 0.44, anisotropy: 0.4, envMapIntensity: 0.62, frag: lf}), mat(p, {color: '#5F656D', metalness: 0.9, roughness: 0.6, envMapIntensity: 0.4})]);
    // printed label (matte black film) and the two pull-tab adhesive films beside it
    const lab: Rect = {x: 0.12, y: -1.82, w: 1.72, h: 3.1};
    add(p, uvBox(face(rr(lab.w, lab.h, 0.08, lab.x, lab.y), b.z1 + 0.0012), lab.x - lab.w / 2, lab.y - lab.h / 2, lab.x + lab.w / 2, lab.y + lab.h / 2), mat(p, {map: batteryTex(lab.w, lab.h), roughness: 0.62, frag: lf, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), {shadow: false, ghost: false});
    const film = mat(p, {color: '#1E2A40', roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0.7, clearcoat: 0.6, clearcoatRoughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
    add(p, merge([face(rr(0.92, 2.5, 0.07, -1.38, -2.2), b.z1 + 0.0012), face(rr(0.78, 3.5, 0.07, 1.52, -1.72), b.z1 + 0.0012)]), film, {shadow: false, ghost: false});
    // protection-circuit strip along the top edge, where the flex leaves
    add(p, box(1.0, b.y1 + 0.075, 1.9, 0.15, b.z0 + 0.03, b.z1 - 0.03, 0.03, 0.01), mat(p, {color: '#0C0D10', roughness: 0.5, clearcoat: 0.3}));
    flexTail(p, [[1.5, b.y1 - 0.05], [1.5, b.y1 + 0.2]], b.z1 - 0.1, 0.34);
  }

  // ---- logic board: bottom board (with the arm), interposer ring, top board; chips are their own parts ----
  const FE1: Rect = {x: 1.72, y: 0.72, w: 0.3, h: 0.24}, FE2: Rect = {x: 1.26, y: 0.56, w: 0.34, h: 0.2}, U9: Rect = {x: -1.0, y: 1.32, w: 0.4, h: 0.26};
  const fpTop = [{...A20, w: A20.w + 0.08, h: A20.h + 0.08, pads: true}, {...C2R, pads: true}, {...XCVR, pads: true}, {...PM, pads: true}, PM2, PM3, FE1, FE2, U9];
  const topShape = () => rr(BT.w, BT.h, 0.07, BT.x, BT.y);
  const bx0 = BT.x - BT.w / 2, bx1 = BT.x + BT.w / 2, by0 = BT.y - BT.h / 2, by1 = BT.y + BT.h / 2, ay0 = ARM.y - ARM.h / 2, ax1 = ARM.x + ARM.w / 2;
  const botShape = () => poly([[bx0, ay0], [ax1, ay0], [ax1, by0], [bx1, by0], [bx1, by1], [bx0, by1]], 0.07);
  const edgeM = (p: PartRec) => mat(p, {color: '#6E4A30', metalness: 0.7, roughness: 0.5, envMapIntensity: 0.8});
  const maskM = (p: PartRec) => mat(p, {color: '#090B0E', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.4});
  const skin = (p: PartRec, shape: THREE.Shape, z: number, back: boolean, t: THREE.Texture, r: [number, number, number, number]) =>
    add(p, uvBox(face(shape, z + (back ? -0.0008 : 0.0008), back), r[0], r[1], r[2], r[3]), mat(p, {map: t, roughness: 0.72, clearcoat: 0.05, clearcoatRoughness: 0.6, metalness: 0.1, envMapIntensity: 0.5}), {shadow: false, ghost: false});
  {
    const p = parts.boardTop, z = ZB.t1;
    add(p, slab(topShape(), ZB.r1, ZB.t1, 0.003, 1), [maskM(p), edgeM(p)]);
    skin(p, topShape(), ZB.t1, false, pcbTex('pcbTopOut', bx0, by0, bx1, by1, 900, 11, fpTop), [bx0, by0, bx1, by1]);
    const fpIn: Rect[] = [{x: -1.2, y: 1.1, w: 0.36, h: 0.3}, {x: -0.3, y: 0.7, w: 0.26, h: 0.26}, {x: -0.55, y: 1.36, w: 0.3, h: 0.22}];
    const canIn: Rect[] = [{x: 1.42, y: 1.0, w: 0.92, h: 0.86}, {x: -1.62, y: 0.62, w: 0.5, h: 0.36}];
    add(p, merge(canIn.map((r) => box(r.x, r.y, r.w, r.h, ZB.r1 - 0.036, ZB.r1, 0.03, 0.008))), steel(p, '#A9ADB4', 0.42));
    add(p, merge(canIn.map((r) => box(r.x, r.y, r.w - 0.07, r.h - 0.07, ZB.r1 - 0.04, ZB.r1 - 0.03, 0.02, 0.003))), steel(p, '#9EA3AA', 0.46), {shadow: false});
    canIn.forEach((r, i) => decal(p, markTex('canIn' + i, {w: r.w, h: r.h, lines: i ? ['SHIELD B'] : ['RF SHIELD', 'LOT 2640'], matrix: !i, ink: 'rgba(36,40,48,0.7)'}), r.x, r.y, r.w, r.h, ZB.r1 - 0.04, {back: true, rot: Math.PI}));
    skin(p, topShape(), ZB.r1, true, pcbTex('pcbTopIn', bx0, by0, bx1, by1, 700, 12, fpIn, true), [bx0, by0, bx1, by1]);
    fpIn.forEach((r, i) => chip(p, r, ZB.r1, 0.03, {key: 'in' + i, lines: ['IC ' + (i + 4), '2640'], back: true}));
    putPassives(p, 21, [{x: BT.x, y: BT.y, w: BT.w - 0.3, h: BT.h - 0.3}], [...fpIn, ...canIn, NAND], 70, ZB.r1, true);
    const fpA: Footprint[] = [];
    putPassives(p, 22, [{x: BT.x, y: BT.y, w: BT.w - 0.1, h: BT.h - 0.1}], [...fpTop, {x: 1.4, y: 1.01, w: 1.26, h: 1.26}], 74, z, false, fpA);
    // RF section: shield fence round the modem, small silver front-end modules, generic ICs
    add(p, slab(withHoles(rr(1.26, 1.26, 0.04, 1.4, 1.01), [rr(1.22, 1.22, 0.03, 1.4, 1.01)]), z, z + 0.042, 0.002, 1), steel(p, '#C2C6CC', 0.3));
    chip(p, FE1, z, 0.034, {key: 'fe1', silver: true, lines: ['FEM 1'], matrix: true});
    chip(p, FE2, z, 0.034, {key: 'fe2', silver: true, lines: ['FEM 2']});
    chip(p, PM3, z, 0.03, {key: 'u7', lines: ['U7', 'AUDIO']});
    chip(p, U9, z, 0.03, {key: 'u9', lines: ['CTRL 2640']});
    putPassives(p, 23, [{x: 1.4, y: 1.01, w: 1.1, h: 1.1}], fpTop, 12, z, false, fpA);
    b2b(p, 'boardTop', -1.9, 0.98, 0.5, false, z, true); b2b(p, 'boardTop', -0.9, 0.42, 0.42, true, z); b2b(p, 'boardTop', 0.5, 1.58, 0.46, true, z, true); b2b(p, 'boardTop', -0.5, 1.6, 0.36, true, z); b2b(p, 'boardTop', 0.62, 0.96, 0.34, false, z, true);
    addInst(p, unitBox, gold(p), pins.boardTop!, undefined, {shadow: false});
    const sc: P2[] = [[-2.0, 0.42], [0.25, 0.42], [-2.0, 1.6], [1.98, 1.62]];
    add(p, merge(sc.map(([x, y]) => cyl(x, y, 0.075, z, z + 0.004, 24))), gold(p), {shadow: false});
    putScrews(p, sc.map(([x, y]) => [x, y, z + 0.004]));
  }
  {
    const p = parts.boardBottom, z = ZB.b1;
    add(p, slab(botShape(), ZB.b0, ZB.b1, 0.003, 1), [maskM(p), edgeM(p)]);
    const fps = [{...NAND, pads: true}, {x: -0.6, y: 1.2, w: 0.32, h: 0.3, pads: true}, {x: -0.75, y: 0.66, w: 0.26, h: 0.22}, {x: 1.5, y: 1.3, w: 0.34, h: 0.26}, {x: 1.45, y: 0.66, w: 0.4, h: 0.3}, {x: -1.5, y: 1.0, w: 0.3, h: 0.4}, {...N1R, pads: true}];
    skin(p, botShape(), z, false, pcbTex('pcbBot', bx0, ay0, bx1, by1, 700, 14, fps), [bx0, ay0, bx1, by1]);
    chip(p, fps[1], z, 0.034, {key: 'usbc', lines: ['USB CTRL', '2640 A']});
    chip(p, fps[2], z, 0.03, {key: 'u3', lines: ['U3']});
    chip(p, fps[3], z, 0.034, {key: 'u5', lines: ['SENSOR', 'HUB']});
    chip(p, fps[4], z, 0.04, {key: 'u6', silver: true, lines: ['AMP'], matrix: true});
    chip(p, fps[5], z, 0.032, {key: 'u8', lines: ['U8', 'CODEC']});
    const fpB: Footprint[] = [];
    putPassives(p, 31, [{x: BT.x, y: BT.y, w: BT.w - 0.34, h: BT.h - 0.34}], fps, 80, z, false, fpB);
    putPassives(p, 32, [{x: ARM.x, y: ARM.y - 0.04, w: ARM.w - 0.12, h: ARM.h - 0.14}], fps, 16, z, false, fpB);
    b2b(p, 'boardBottom', -1.54, -0.42, 0.5, true, z, true);
    addInst(p, unitBox, gold(p), pins.boardBottom!, undefined, {shadow: false});
    // display side: two shield cans
    add(p, merge([box(-0.8, 1.0, 1.5, 0.9, ZB.b0 - 0.035, ZB.b0, 0.04, 0.008), box(1.2, 1.0, 1.3, 1.0, ZB.b0 - 0.035, ZB.b0, 0.04, 0.008)]), steel(p, '#B9BDC3', 0.3));
  }
  {
    const p = parts.interposer;
    const ring = withHoles(rr(BT.w, BT.h, 0.07, BT.x, BT.y), [rr(BT.w - 0.2, BT.h - 0.2, 0.05, BT.x, BT.y)]);
    add(p, slab(ring, ZB.b1, ZB.r1 - 0.004, 0.002, 1), [mat(p, {color: '#14181A', roughness: 0.5}), mat(p, {color: '#6A5636', metalness: 0.6, roughness: 0.5})]);
    // solder balls along the ring (two rows)
    const ms: THREE.Matrix4[] = [], q = 0.013, pitch = 0.036;
    for (const off of [0.032, 0.068]) {
      const w = BT.w - off * 2, h = BT.h - off * 2;
      for (let x = -w / 2 + 0.05; x <= w / 2 - 0.05; x += pitch) for (const sy of [-1, 1]) ms.push(mat4(BT.x + x, BT.y + (sy * h) / 2, ZB.r1 - 0.004, q, q, q * 0.5));
      for (let y = -h / 2 + 0.05; y <= h / 2 - 0.05; y += pitch) for (const sx of [-1, 1]) ms.push(mat4(BT.x + (sx * w) / 2, BT.y + y, ZB.r1 - 0.004, q, q, q * 0.5));
    }
    addInst(p, new THREE.SphereGeometry(1, 10, 6), mat(p, {color: '#D8DBE0', metalness: 1, roughness: 0.2}), ms, undefined, {shadow: false});
  }
  chip(parts.storage, NAND, ZB.b1, 0.058, {key: 'nand', silver: true, lines: ['FLASH STORAGE', 'NAND  2640'], matrix: true, fs: 0.1});
  {
    // A20 Pro: substrate, die + memory side by side, the metal lid (outlined Apple mark, one generic edge line)
    const p = parts.a20Pro, z = ZB.t1;
    add(p, box(A20.x, A20.y, A20.w + 0.08, A20.h + 0.08, z, z + 0.016, 0.02, 0.003), mat(p, {color: '#10221C', roughness: 0.45, clearcoat: 0.4}));
    add(p, merge([box(DIE.x, DIE.y, DIE.w + 0.03, DIE.h + 0.03, z + 0.016, z + 0.024, 0.02, 0.006), box(MEM.x, MEM.y, MEM.w + 0.03, MEM.h + 0.03, z + 0.016, z + 0.024, 0.02, 0.006)]), mat(p, {color: '#0A0B0D', roughness: 0.35}), {ghost: false});
    add(p, box(DIE.x, DIE.y, DIE.w, DIE.h, z + 0.016, z + 0.046, 0.006, 0.003), mat(p, {color: '#AEB9CC', metalness: 1, roughness: 0.1, iridescence: 0.45, iridescenceIOR: 1.6, envMapIntensity: 1.7}), {ghost: false});
    add(p, box(MEM.x, MEM.y, MEM.w, MEM.h, z + 0.016, z + 0.036, 0.006, 0.003), mat(p, {color: '#3F4756', metalness: 1, roughness: 0.2, envMapIntensity: 1.5}), {ghost: false});
    add(p, box(MEM.x + 0.012, MEM.y, MEM.w - 0.06, MEM.h - 0.03, z + 0.036, z + 0.046, 0.006, 0.003), mat(p, {color: '#4C5568', metalness: 1, roughness: 0.16, envMapIntensity: 1.5}), {ghost: false});
    decal(p, markTex('mem', {w: MEM.w, h: MEM.h, lines: ['MEMORY', 'DRAM'], ink: 'rgba(220,228,240,0.7)'}), MEM.x + 0.012, MEM.y, MEM.w - 0.06, MEM.h - 0.03, z + 0.046, {opacity: 0.85, metal: 0.3});
    // bond line + scribe frame round the logic die
    add(p, slab(withHoles(rr(DIE.w - 0.02, DIE.h - 0.02, 0.004, DIE.x, DIE.y), [rr(DIE.w - 0.034, DIE.h - 0.034, 0.003, DIE.x, DIE.y)]), z + 0.046, z + 0.0468, 0, 1), mat(p, {color: '#2B3140', metalness: 1, roughness: 0.3}), {ghost: false, shadow: false});
    const cs: THREE.Matrix4[] = [];
    for (let i = 0; i < 26; i++) cs.push(mat4(A20.x - 0.44 + (i % 13) * 0.073, A20.y + (i < 13 ? 0.44 : -0.44), z + 0.016, 0.05, 0.026, 0.02));
    addInst(p, pg.body, mat(p, {color: '#9A8463', roughness: 0.5}), cs, undefined, {shadow: false});
    addInst(p, pg.term, termM(p), cs, undefined, {shadow: false});
    const lidM = mat(p, {color: '#C9BCA6', metalness: 1, roughness: 0.3, map: brushTex('brushLid', [2, 7]), anisotropy: 0.3, envMapIntensity: 1.15});
    const lidG = uvBox(box(A20.x, A20.y, A20.w, A20.h, z + 0.016, -0.02, 0.05, 0.009), A20.x - A20.w / 2, A20.y - A20.h / 2, A20.x + A20.w / 2, A20.y + A20.h / 2);
    add(p, lidG, lidM, {order: 5});
    const lidRim = rimMat(), ghost = new THREE.Mesh(lidG, lidRim);
    ghost.renderOrder = 6; ghost.visible = false; p.group.add(ghost);
    const logo = decal(p, markTex('a20lid', {w: A20.w, h: A20.h, logo: 'outline', logoH: 0.36, edge: 'KV07HF 2640 T', ink: 'rgba(52,44,34,0.78)'}), A20.x, A20.y, A20.w, A20.h, -0.02, {metal: 0.6, rough: 0.5});
    logo.renderOrder = 7;
    lidRef = {m: lidM, rim: lidRim, ghost, logo: logo.material as THREE.Material};
  }
  {
    const p = parts.c2, z = ZB.t1;
    chip(p, C2R, z, 0.044, {key: 'c2', logo: 'outline', lines: ['5G MODEM']});
    chip(p, XCVR, z, 0.036, {key: 'xcvr', lines: ['RF', 'XCVR']});
  }
  {
    const p = parts.pmic, z = ZB.t1;
    chip(p, PM, z, 0.036, {key: 'pm1', lines: ['PWR MGMT', '2640 B'], color: '#12151B'});
    chip(p, PM2, z, 0.032, {key: 'pm2', lines: ['PWR 2'], color: '#12151B'});
    const ms: THREE.Matrix4[] = [];
    for (let i = 0; i < 6; i++) ms.push(mat4(-1.06 + (i % 3) * 0.135, 0.62 + Math.floor(i / 3) * 0.135, z, 0.115, 0.115, 0.06));
    for (let i = 0; i < 4; i++) ms.push(mat4(-1.84 + i * 0.125, 0.43 + 0.33, z, 0.105, 0.105, 0.055));
    addInst(p, box(0, 0, 1, 1, 0, 1, 0.14, 0.1), mat(p, {color: '#4A4E55', metalness: 0.5, roughness: 0.6, bumpMap: grain, bumpScale: 0.5}), ms, undefined, {ghost: true});
  }
  {
    // N1 wireless module: silver shielded can, 2:1, laser-etched data matrix
    const p = parts.n1, z = ZB.b1;
    add(p, box(N1R.x, N1R.y, N1R.w, N1R.h, z, z + 0.068, 0.02, 0.008), steel(p, '#C5C9CF', 0.3));
    decal(p, markTex('n1', {w: N1R.w, h: N1R.h, lines: ['WIRELESS MODULE', 'WI-FI  BT  THREAD'], matrix: true, ink: 'rgba(40,44,52,0.62)'}), N1R.x, N1R.y, N1R.w, N1R.h, z + 0.068);
  }

  // ---- vapor chamber: copper plate with dimple grid, cut-outs, screw tabs; thermal pad under it over the chip ----
  {
    const p = parts.vaporChamber, z0 = -0.012, z1 = 0.03, w = 4.12, h = 1.5, cy = 1.0, a = cy - h / 2, b = cy + h / 2;
    const pts: P2[] = [[-w / 2, a], [-1.2, a], [-1.2, a - 0.1], [-0.9, a - 0.1], [-0.9, a], [1.1, a], [1.1, a - 0.1], [1.4, a - 0.1], [1.4, a], [w / 2, a], [w / 2, b], [1.4, b], [1.4, b + 0.1], [1.1, b + 0.1], [1.1, b], [-0.9, b], [-0.9, b + 0.1], [-1.2, b + 0.1], [-1.2, b], [-w / 2, b]];
    const holes = [rr(0.2, 0.56, 0.04, -1.9, 0.98), rr(0.5, 0.16, 0.04, 0.5, 1.58), ...([[-1.05, a - 0.04], [1.25, a - 0.04], [1.25, b + 0.04], [-1.05, b + 0.04]] as P2[]).map(([x, y]) => circle(0.04, x, y))];
    const g = uvBox(slab(withHoles(poly(pts, 0.045), holes), z0, z1, 0.008, 2), 0, 0, 1 / 6.5, 1 / 6.5);
    add(p, g, copper(p, {bumpMap: dimpleTex(), bumpScale: 2.2, roughness: 0.42, anisotropy: 0.3, color: '#D07B3F'}));
    add(p, box(A20.x, A20.y, A20.w - 0.1, A20.h - 0.1, -0.02, z0, 0.03, 0.002), mat(p, {color: '#7C8088', roughness: 0.8, bumpMap: grain, bumpScale: 1}), {shadow: false});
  }

  // ---- rear cameras ----
  const camera = (p: PartRec, c: {lx: number; ly: number; body: Rect; r: number}, kind: 'main' | 'ultra' | 'tele') => {
    const zb0 = -0.325, zb1 = 0.1, {lx, ly, body, r} = c;
    add(p, box(body.x, body.y, body.w, body.h, zb0, zb1, 0.07, 0.018), steel(p, kind === 'tele' ? '#8F949C' : '#9EA3AB', 0.34));
    add(p, slab(withHoles(rr(body.w - 0.08, body.h - 0.08, 0.05, body.x, body.y), [circle(r * 1.2, lx, ly)]), zb1, zb1 + 0.012, 0.003, 1, 24), blackAno(p));
    add(p, lathe([[r * 1.2, zb1], [r * 1.2, zb1 + 0.028], [r * 1.07, zb1 + 0.044], [r * 1.07, 0.222], [r, 0.238], [r * 0.8, 0.238], [r * 0.74, 0.222], [r * 0.74, 0.186]], lx, ly), blackAno(p));
    add(p, lathe([[r * 1.085, 0.17], [r * 1.085, 0.178]], lx, ly), steel(p, '#6E737B', 0.3), {shadow: false});
    // the stack seen through the cover glass: stepped black barrel rings down to a small coated element
    add(p, lathe([[r * 0.74, 0.186], [r * 0.62, 0.16], [r * 0.62, 0.13], [r * 0.48, 0.105], [r * 0.48, 0.075], [r * 0.34, 0.05]], lx, ly), mat(p, {color: '#08090B', roughness: 0.3, metalness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.9}), {shadow: false});
    const deep = new THREE.CircleGeometry(r * 0.35, 48); deep.translate(lx, ly, 0.051);
    add(p, deep, mat(p, {map: lensTex('lens' + kind, kind === 'tele' ? ['#1E5068', '#0B1A2A'] : ['#2A2F78', '#0F1230']), roughness: 0.2, metalness: 0.2, envMapIntensity: 0.5}), {shadow: false});
    const a = 0.55, R = (r * 0.74) / Math.sin(a), dome = new THREE.SphereGeometry(R, 40, 10, 0, Math.PI * 2, 0, a);
    dome.rotateX(Math.PI / 2); dome.translate(lx, ly, 0.222 - R * Math.cos(a));
    add(p, dome, mat(p, {color: '#0A0E1C', roughness: 0.02, transparent: true, opacity: 0.3, depthWrite: false, clearcoat: 1, envMapIntensity: 3.2, hi: 0.5}), {shadow: false, order: 3, ghost: false});
    if (kind === 'main') {
      // six-blade iris under the glass (active closes it)
      const ring = new THREE.RingGeometry(0.5, 1, 6, 1);
      const mesh = add(p, ring, mat(p, {color: '#0A0A0C', roughness: 0.5, metalness: 0.6, flatShading: true, side: THREE.DoubleSide}), {shadow: false, ghost: false});
      mesh.position.set(lx, ly, 0.132); mesh.scale.setScalar(r * 0.62);
      p.anim = (act) => { const k = mixN(0.62, 0.2, clamp(act)), pos = ring.getAttribute('position'); for (let i = 0; i <= 6; i++) { const an = (i / 6) * Math.PI * 2 + act * 0.5; pos.setXYZ(i, Math.cos(an) * k, Math.sin(an) * k, 0); } pos.needsUpdate = true; };
    }
    if (kind === 'tele') {
      // folded optics: the prism housing along the body
      add(p, box(body.x + 0.42, body.y, 0.86, body.h - 0.22, zb1 + 0.012, zb1 + 0.05, 0.05, 0.012), steel(p, '#7C8189', 0.36));
      decal(p, markTex('tele', {w: 2, h: 1, lines: ['TELE 48MP', 'PRISM  OIS']}), body.x + 0.42, body.y, 0.7, 0.35, zb1 + 0.05, {opacity: 0.7});
    }
    const sx = body.w / 2 - 0.1, sy = body.h / 2 - 0.1;
    putScrews(p, ([[-sx, -sy], [sx, sy], [-sx, sy], [sx, -sy]] as P2[]).filter(([x, y]) => Math.hypot(body.x + x - lx, body.y + y - ly) > r * 1.3).map(([x, y]) => [body.x + x, body.y + y, zb1 + 0.012]), 0.7);
  };
  camera(parts.cameraMain, CAM.main, 'main');
  camera(parts.cameraUltra, CAM.ultra, 'ultra');
  camera(parts.cameraTele, CAM.tele, 'tele');
  flexTail(parts.cameraMain, [[-0.84, 4.4], [-0.6, 4.4]], -0.2, 0.3);
  flexTail(parts.cameraUltra, [[-1.3, 2.2], [-1.3, 1.95]], -0.2, 0.34);
  flexTail(parts.cameraTele, [[0.6, 2.9], [0.6, 2.62]], -0.2, 0.34);
  {
    // the bracket the three modules sit in, plus flash, microphone and LiDAR on their flex
    const p = parts.cameraFrame, out = (d: number, r: number) => poly([[-2.1 + d, 2.14 + d], [-0.8 - d, 2.14 + d], [-0.8 - d, 2.8 + d], [1.14 - d, 2.8 + d], [1.14 - d, 4.0 - d], [-0.76 - d, 4.0 - d], [-0.76 - d, 4.7 - d], [-2.1 + d, 4.7 - d]], r);
    add(p, slab(out(0, 0.12), -0.345, -0.328, 0.004), steel(p, '#5E636B', 0.4));
    add(p, slab(withHoles(out(0, 0.12), [out(0.03, 0.1)]), -0.328, -0.2, 0.003, 1), steel(p, '#6B7078', 0.36));
    flexTail(p, [[1.6, 4.25], [1.6, 2.4]], -0.1, 0.5);
    add(p, lathe([[0.2, -0.092], [0.2, 0.16], [0.17, 0.18], [0.0001, 0.18]], 1.473, 4.079, 32), mat(p, {color: '#A9A389', roughness: 0.55, envMapIntensity: 0.7}));
    add(p, lathe([[0.19, -0.092], [0.19, 0.15], [0.16, 0.17], [0.0001, 0.17]], 1.473, 2.723, 32), mat(p, {color: '#0A0A10', roughness: 0.12, clearcoat: 1}));
    add(p, box(1.473, 3.401, 0.22, 0.16, -0.092, 0.02, 0.03, 0.01), steel(p, '#C9A85A', 0.35));
  }

  // ---- Taptic Engine: dark steel can (casing), inside: tungsten mass on leaf springs, two copper coils ----
  {
    const p = parts.taptic, r = TAP, z0 = -0.29, z1 = 0.04;
    add(p, box(r.x, r.y, r.w, r.h, z0, z1, 0.05, 0.016), steel(p, '#2A2C31', 0.4, true), {casing: true});
    add(p, box(r.x, r.y, r.w - 0.09, r.h - 0.09, z1, z1 + 0.006, 0.035, 0.003), steel(p, '#34373D', 0.36, true), {casing: true, shadow: false});
    decal(p, markTex('taptic', {w: r.w, h: r.h, lines: ['TAPTIC ENGINE', 'LINEAR ACTUATOR'], fs: 0.15}), r.x, r.y, r.w - 0.1, r.h - 0.1, z1 + 0.006, {opacity: 0.8});
    p.mats[p.mats.length - 1].casing = true;
    // mounting ears with their screws
    add(p, merge([box(r.x - r.w / 2 - 0.06, r.y - 0.16, 0.2, 0.22, z0, z0 + 0.03, 0.05, 0.006), box(r.x + r.w / 2 + 0.06, r.y + 0.16, 0.2, 0.22, z0, z0 + 0.03, 0.05, 0.006)]), steel(p, '#9BA0A8', 0.34, true), {casing: true});
    putScrews(p, [[r.x - r.w / 2 - 0.09, r.y - 0.16, z0 + 0.03], [r.x + r.w / 2 + 0.09, r.y + 0.16, z0 + 0.03]], 0.8);
    const mass = new THREE.Group(); p.group.add(mass);
    add(p, box(r.x, r.y, r.w * 0.6, r.h * 0.68, z0 + 0.05, z1 - 0.05, 0.03, 0.012), steel(p, '#C9CDD3', 0.24), {into: mass, ghost: false});
    for (const sx of [-1, 1]) {
      add(p, slab(withHoles(rr(0.3, 0.36, 0.1, r.x + sx * 0.2, r.y), [rr(0.14, 0.2, 0.05, r.x + sx * 0.2, r.y)]), z1 - 0.05, z1 - 0.022, 0.006), copper(p), {ghost: false});
      const e = r.x + sx * 0.46, q = r.x + sx * 0.68;
      const sp = poly(sx > 0 ? [[e, r.y - 0.2], [q, r.y - 0.02], [q, r.y + 0.02], [e, r.y + 0.2], [e + 0.02, r.y + 0.2], [q + 0.03, r.y], [e + 0.02, r.y - 0.2]] : [[e, r.y - 0.2], [e - 0.02, r.y - 0.2], [q - 0.03, r.y], [e - 0.02, r.y + 0.2], [e, r.y + 0.2], [q, r.y + 0.02], [q, r.y - 0.02]], 0.004);
      add(p, slab(sp, z0 + 0.08, z1 - 0.08, 0.002, 1), steel(p, '#AEB3BA', 0.3), {ghost: false, shadow: false});
    }
    flexTail(p, [[r.x - 0.3, r.y + r.h / 2 - 0.05], [r.x - 0.3, r.y + r.h / 2 + 0.16]], z1 - 0.12, 0.3);
    p.anim = (act) => { mass.position.x = clamp(act, -1, 1) * 0.07; };
  }

  // ---- speakers: moulded enclosure (casing), steel cover, the driver: rubber surround + dome (active pulses) ----
  const speaker = (p: PartRec, r: Rect, z0: number, z1: number, portDown: boolean) => {
    const x0 = r.x - r.w / 2, x1 = r.x + r.w / 2, y0 = r.y - r.h / 2, y1 = r.y + r.h / 2, st = r.h * 0.26;
    const out = poly([[x0, y0], [x1, y0], [x1, y1 - st], [x1 - r.w * 0.22, y1 - st], [x1 - r.w * 0.26, y1], [x0, y1]], 0.05);
    add(p, slab(out, z0, z1, 0.014, 3), mat(p, {color: '#111214', roughness: 0.62, bumpMap: grain, bumpScale: 0.7, casing: true}), {casing: true});
    const dw = Math.min(r.w * 0.5, 0.74), dh = r.h * 0.6, dx = r.x - r.w * 0.16, dy = r.y + (portDown ? 0.04 : -0.04);
    add(p, slab(withHoles(rr(dw + 0.12, dh + 0.12, 0.07, dx, dy), [rr(dw, dh, 0.05, dx, dy)]), z1, z1 + 0.012, 0.004), steel(p, '#8C9199', 0.32, true), {casing: true});
    const cone = new THREE.Group(); p.group.add(cone);
    add(p, slab(withHoles(rr(dw, dh, 0.05, dx, dy), [rr(dw - 0.1, dh - 0.1, 0.03, dx, dy)]), z1 - 0.012, z1 + 0.004, 0.007, 3), rubber(p), {ghost: false});
    add(p, slab(rr(dw - 0.1, dh - 0.1, 0.03, dx, dy), z1 - 0.01, z1 + 0.002, 0.005, 2), mat(p, {color: '#3A3D44', metalness: 0.9, roughness: 0.3, map: brush}), {into: cone, ghost: false});
    // port: a row of fine holes on the edge that meets the grille
    const py = portDown ? y0 + 0.06 : y1 - 0.06, hs: THREE.Matrix4[] = [];
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) hs.push(mat4(x0 + 0.1 + i * ((r.w * 0.66) / 26), py + (j - 0.5) * 0.04, z1 + 0.0005));
    addInst(p, cyl(0, 0, 0.011, 0, 0.002, 8), mat(p, {color: '#000000', roughness: 0.9}), hs, undefined, {shadow: false});
    putScrews(p, [[x0 + 0.09, y1 - 0.09, z1], [x1 - 0.09, y0 + 0.09, z1]], 0.7);
    p.anim = (act) => { cone.position.z = clamp(act, -1, 1) * 0.014; };
  };
  speaker(parts.speakerBottom, SPK, -0.29, 0.04, true);
  speaker(parts.speakerTop, SPT, -0.33, -0.14, false);

  // ---- front: dot projector and selfie camera (in the island), infrared camera (under the display); they face -z ----
  const frontModule = (p: PartRec, at: P2, w: number, h: number, kind: 'dot' | 'ir' | 'selfie') => {
    const zf = -0.345, zb = -0.17, F = new THREE.Matrix4().makeTranslation(at[0], at[1], zf).multiply(new THREE.Matrix4().makeRotationY(Math.PI));
    const put = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], o: {shadow?: boolean; ghost?: boolean} = {}) => { g.applyMatrix4(F); return add(p, g, m, o); };
    const d = zf - zb; // local z: 0 = the face (towards the screen), negative = into the phone
    // stamped steel can on a small black substrate, black moulded top
    put(box(0, 0, w + 0.05, h + 0.05, d, d + 0.02, 0.02, 0.004), mat(p, {color: '#0C0E11', roughness: 0.45, clearcoat: 0.4, hi: 0.3}));
    put(box(0, 0, w, h, d + 0.02, -0.04, 0.04, 0.012), mat(p, {color: '#A4A9B1', metalness: 1, roughness: 0.36, map: brush, anisotropy: 0.3, hi: 0.3}));
    put(box(0, 0, w - 0.035, h - 0.035, -0.04, -0.01, 0.035, 0.008), mat(p, {color: '#0B0C0E', metalness: 0.5, roughness: 0.5, bumpMap: grain, bumpScale: 0.4, hi: 0.4}));
    if (kind === 'dot') {
      // emitter window: a recessed coated glass over the laser array (a fine dot grid on a small die) - no glow of its own
      const ww = w * 0.56, wh = h * 0.56;
      put(slab(withHoles(rr(ww + 0.05, wh + 0.05, 0.035), [rr(ww, wh, 0.02)]), -0.012, 0, 0.004, 2), mat(p, {color: '#4A4E56', metalness: 1, roughness: 0.3, hi: 0.5}));
      put(uvBox(box(0, 0, ww, wh, -0.016, -0.006, 0.02, 0.002), -ww / 2, -wh / 2, ww / 2, wh / 2), mat(p, {map: emitterTex(), roughness: 0.08, metalness: 0.35, clearcoat: 1, envMapIntensity: 1.4, hi: 0.9}), {shadow: false});
    } else {
      const r = Math.min(w, h) * (kind === 'ir' ? 0.34 : 0.38);
      put(lathe([[r * 1.2, -0.04], [r * 1.2, -0.016]]), mat(p, {color: '#08090B', metalness: 0.8, roughness: 0.34, hi: 0.5}));
      put(lathe([[r * 1.2, -0.016], [r * 1.06, -0.003], [r, 0]]), mat(p, {color: '#8A8F97', metalness: 1, roughness: 0.3, hi: 0.5}), {shadow: false});
      put(lathe([[r, 0], [r * 0.76, 0], [r * 0.68, -0.014], [r * 0.54, -0.03], [r * 0.54, -0.05]]), mat(p, {color: '#08090B', metalness: 0.8, roughness: 0.34, side: THREE.DoubleSide, hi: 0.5}), {shadow: false});
      const g = new THREE.CircleGeometry(r * 0.55, 40); g.translate(0, 0, -0.049);
      put(g, mat(p, {map: lensTex('lf' + kind, kind === 'ir' ? ['#8A2238', '#2C0C15'] : ['#2C4C92', '#0E1630']), roughness: 0.12, metalness: 0.3, envMapIntensity: 0.6, hi: 0.8}), {shadow: false});
      const a = 0.3, R = (r * 0.72) / Math.sin(a), dome = new THREE.SphereGeometry(R, 32, 8, 0, Math.PI * 2, 0, a);
      dome.rotateX(Math.PI / 2); dome.translate(0, 0, -0.004 - R * Math.cos(a));
      put(dome, mat(p, {color: kind === 'ir' ? '#1A0810' : '#0A0E1C', roughness: 0.03, transparent: true, opacity: 0.3, depthWrite: false, clearcoat: 1, envMapIntensity: 1.6, hi: 0.6}), {shadow: false, ghost: false});
    }
    // flex tail with its gold contact row
    put(box(0, -h / 2 - 0.13, w * 0.62, 0.3, d, d + 0.008, 0.03, 0.002), flexM(p), {shadow: false});
    const pads: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) pads.push(box((i - 2.5) * w * 0.085, -h / 2 - 0.24, w * 0.05, 0.05, d + 0.008, d + 0.011, 0.004, 0.001));
    put(merge(pads), gold(p), {shadow: false, ghost: false});
  };
  frontModule(parts.dotProjector, DOT, 0.34, 0.3, 'dot');
  frontModule(parts.frontCamera, SELFIE, 0.34, 0.34, 'selfie');
  frontModule(parts.irCamera, IRC, 0.36, 0.34, 'ir');

  // ---- USB-C port and its long flex up the right side ----
  {
    const p = parts.usbPort;
    add(p, box(0, -4.62, 0.66, 0.5, -0.27, -0.06, 0.09, 0.012), steel(p, '#A9AEB6', 0.3));
    add(p, box(0, -4.3, 0.9, 0.16, -0.29, -0.27, 0.03, 0.003), flexM(p), {shadow: false});
    flexTail(p, [[0.42, -3.82], [2.13, -3.82], [2.13, 0.05]], -0.3, 0.1);
    putScrews(p, [[-0.42, -4.5, -0.2], [0.42, -4.5, -0.2]], 0.7);
  }
  for (const id of INTERNAL_PARTS) parts[id].anim?.(0);
  return {parts, root, lid: lidRef!, display: dispLayers};
};

// ---------------------------------------------------------------------------------------------------------------
// The component

export type PhoneInternals3DProps = InternalsState & {
  /** design frame (unused by the maths - every motion comes from the props; kept for the kit's convention) */
  t?: number;
  /** the phone's pose (give PhoneShot's: poseAt(POSE, t)) */
  pose?: Pose;
  /** environment reflection strength */
  envIntensity?: number;
};

export const PhoneInternals3D: React.FC<PhoneInternals3DProps> = ({pose, envIntensity = 1, highlightColor = '#8FC2FF', ...state}) => {
  const b = useMemo(() => (BUILT ??= build()), []);
  const L = internalsLayout(state);
  b.root.matrix.copy(poseMatrix(pose ?? {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]}));
  for (const id of INTERNAL_PARTS) {
    const p = b.parts[id], s = L.st[id];
    p.group.visible = s.visible && s.opacity > 0.004;
    p.group.matrix.copy(L.m[id]);
    p.u.uHi.value = s.highlight; p.u.uHiC.value.set(highlightColor); p.u.uLit.value = s.lit; p.u.uAct.value = s.active;
    p.rim.uniforms.uO.value = s.opacity * s.xray;
    for (const g of p.ghosts) g.g.visible = s.xray > 0.004 && (!p.hasCasing || g.casing);
    for (const r of p.mats) {
      const solid = s.opacity * (!p.hasCasing || r.casing ? 1 - s.xray : 1), tr = solid < 0.999 || r.tr, m = r.m as THREE.MeshPhysicalMaterial;
      if (m.transparent !== tr) m.needsUpdate = true;
      m.transparent = tr; m.opacity = r.o * solid; m.depthWrite = solid < 0.999 ? solid > 0.6 && r.dw : r.dw; m.visible = solid > 0.004;
      m.envMapIntensity = 1.25 * envIntensity * r.e;
    }
    p.anim?.(s.active);
  }
  // the lid going to glass
  {
    const g = L.lidGlass, s = L.st.a20Pro, m = b.lid.m, tr = g > 0.002 || s.opacity < 0.999;
    if (m.transparent !== tr) m.needsUpdate = true;
    m.transparent = tr; m.opacity = s.opacity * (1 - s.xray) * mixN(1, 0.14, g); m.depthWrite = g < 0.02 && s.opacity > 0.6; m.metalness = 1 - g; m.roughness = mixN(0.3, 0.04, g);
    m.color.set('#C9BCA6').lerp(new THREE.Color('#31465E'), g); m.envMapIntensity *= mixN(1, 0.3, g);
    b.lid.rim.uniforms.uO.value = g * 0.4 * s.opacity; b.lid.ghost.visible = g > 0.004;
    (b.lid.logo as THREE.MeshPhysicalMaterial).opacity = s.opacity * mixN(1, 0.4, g);
  }
  // display: active spreads cover glass / OLED / back plate; highlight lights the panel
  {
    const s = L.st.display;
    b.display[0].position.z = -0.55 * s.active; b.display[2].position.z = 0.55 * s.active;
    for (const r of b.parts.display.mats) if ((r.m as THREE.MeshPhysicalMaterial).emissiveMap) (r.m as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.9 * s.highlight;
  }
  b.root.traverse((o) => { o.matrixWorldNeedsUpdate = true; });
  return <primitive object={b.root} />;
};

/** A studio floor / table top for parts laid out as heroes: a soft-edged satin disc in the phone's plane z = `z`
 *  (give it the same `pose` as PhoneInternals3D) that takes the key light and the parts' real shadows. */
export const PartsFloor: React.FC<{pose?: Pose; z?: number; at?: P2; radius?: number; color?: string; opacity?: number}> = ({pose, z = -0.36, at = [0, 0], radius = 9, color = '#101A2E', opacity = 1}) => {
  const mesh = useMemo(() => {
    const fade = drawTexture((g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, '#C8C8C8'); gr.addColorStop(0.8, '#3A3A3A'); gr.addColorStop(1, '#000000');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, 256, 256, false);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({roughness: 0.9, metalness: 0, transparent: true, alphaMap: fade, depthWrite: false, envMapIntensity: 0.12}));
    m.receiveShadow = true; m.renderOrder = -2; m.matrixAutoUpdate = false;
    return m;
  }, []);
  const mt = mesh.material as THREE.MeshStandardMaterial;
  mt.color.set(color); mt.opacity = opacity;
  mesh.matrix.copy(poseMatrix(pose ?? {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]})).multiply(new THREE.Matrix4().compose(new THREE.Vector3(at[0], at[1], z), new THREE.Quaternion(), new THREE.Vector3(radius, radius, 1)));
  mesh.matrixWorldNeedsUpdate = true;
  return <primitive object={mesh} />;
};
