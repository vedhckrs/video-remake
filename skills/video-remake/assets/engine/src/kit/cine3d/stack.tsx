// cine3d stack kit (2 Dec 2026, Act 4 "Why nobody copies it"): a vertical stack of thick glass layers - chip at the
// bottom, then the operating system, frameworks, apps - lighting up from within, settling into one block, or (the
// other model) sitting slightly offset with a fit gap and shims between layers from different makers.
// Same rules as the rest of cine3d: a pure function of its props (the scene derives them from the design time `t`),
// seeded, nothing loaded (every texture is generated), alpha background, lives inside <Stage3D>.
//
// The glass is our own shading on a MeshPhysicalMaterial (three's transmission pass is an extra scene render and
// wrong over an alpha canvas): three computes the studio reflections (Fresnel, roughness, the softboxes); the
// fragment then traces the refracted view ray INSIDE the slab - it bends at the face (IOR), may reflect totally off
// the top or bottom face, crosses the frosted panel plane (the layer's pattern, lit by the key, shadowed by the slab
// above) and finally leaves; the colour is written premultiplied, so where the ray leaves into the background the
// 2D world shows through and the reflections stay additive light. The slab above is known to the shader: it
// shadows the panel, darkens it a little (contact), and blocks the sky in the top face's reflection (a lit layer
// above shows in the glass below instead).
// Stack space: y up, the base of the bottom slab at y = 0, slabs centred on the y axis, front edges (+z) face
// yaw 0 of an OrbitKey. Layer i = 0 is the bottom (CHIP).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {DEG, camAt, clamp, makeCamera, projectPoint, seeded, type CamKey, type OrbitKey, type Px, type V3} from './core';
import {poseMatrix, type Pose} from './phone';
import {STACK, edgeTex, patternTex, shimGeo, slabGeo, type StackPattern, type StackSize} from './stack_parts';

export {STACK, type StackPattern};
export type StackLayer = {
  id: string;
  /** for the 2D callouts (not drawn in 3D) */
  label?: string;
  /** the layer's restrained colour: what its panel glows with and how its glass is faintly tinted */
  tint?: string;
  /** Simple Icons names without the `si` prefix (`apple`, `android`, `qualcomm`...), drawn as an etched mark on the
   *  slab's front edge, centred as a row */
  logos?: string[];
  pattern?: StackPattern;
};
export type GlassLook = {
  /** index of refraction (1.5) */
  ior?: number;
  /** how much the glass darkens what is behind it per world unit of path (0.05) */
  absorb?: number;
  /** surface roughness of the glass (0.035) */
  roughness?: number;
  /** strength of the studio reflections (1) */
  reflect?: number;
  /** opacity of the frosted panel (0.93) */
  panel?: number;
  /** a lit panel also lights the slab's edges (light piped through the glass), 0..1 (0.35) */
  edgeGlow?: number;
};
export type StackState = {
  layers: StackLayer[];
  /** clear space between slabs (STACK.gap) */
  gap?: number;
  /** inner light per layer 0..1 (by index or by id) */
  lit?: number[] | Record<string, number>;
  /** 1 = perfectly aligned (default); 0 = the "other model": seeded offsets, turns and small tilts */
  align?: number;
  /** the seed and size of the offsets at align 0 (amount 1 = about 0.5 units, 5 degrees, 0.55 degree tilt; tilts need a gap of 0.2 or more) */
  misalign?: {seed?: number; amount?: number};
  /** 0..1: the layers spread apart (gap -> STACK.explodeGap) */
  explode?: number;
  /** 0..1: the layers close into one tight block (gap -> STACK.mergeGap) */
  merge?: number;
  /** id of a layer to single out: its edges catch a cool rim, the others dim a little */
  highlight?: string | null;
  /** shims in the fit gaps (default: shown as the alignment drops) */
  shims?: boolean;
  /** turn of the stack about its own vertical axis, degrees */
  spin?: number;
  /** pose of the whole stack (yaw / pitch / roll in degrees, pos) */
  pose?: Pose;
  /** scale of the whole stack (1) */
  scale?: number;
  size?: Partial<StackSize>;
  glass?: GlassLook;
};

const NO_POSE: Pose = {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]};
const DEFAULT_TINTS = ['#ADA4EE', '#CFE2FF', '#62DCCB', '#FFE7CC'];
const sizeOf = (s: StackState): StackSize => ({w: STACK.w, d: STACK.d, t: STACK.t, rc: STACK.rc, rb: STACK.rb, ...(s.size ?? {})});
const litOf = (s: StackState, i: number) => {
  const l = s.lit;
  if (!l) return 0;
  if (Array.isArray(l)) return clamp(l[i] ?? 0);
  return clamp(l[s.layers[i].id] ?? 0);
};

// ---------------------------------------------------------------------------------------------------------------
// Layout: one matrix per slab (slab space -> stack space -> world). Shared by the model and by stackView.

export type ShimPlace = {matrix: THREE.Matrix4; between: [number, number]; center: V3};
export const stackLayout = (s: StackState) => {
  const z = sizeOf(s), n = s.layers.length;
  const mis = 1 - clamp(s.align ?? 1), amt = s.misalign?.amount ?? 1, rnd = seeded(((s.misalign?.seed ?? 7) * 7919) % 2147483646 + 1);
  const gap0 = s.gap ?? STACK.gap;
  const gapE = gap0 + (STACK.explodeGap - gap0) * clamp(s.explode ?? 0);
  const gapNow = gapE + (STACK.mergeGap - gapE) * clamp(s.merge ?? 0);
  const off = Array.from({length: n}, (_, i) => {
    const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()].map((v) => (v - 0.5) * 2);
    const k = mis * amt * (i === 0 ? 0.35 : 1);
    return {dx: r[0] * 0.5 * k, dz: r[1] * 0.42 * k, yaw: r[2] * 5 * k, tx: r[3] * 0.55 * k, tz: r[4] * 0.55 * k, gapK: 1 + r[5] * 0.35 * k};
  });
  // tilts need clearance: they fade out as the gap closes
  const tiltK = clamp((gapNow - 0.06) / 0.14);
  const root = poseMatrix(s.pose ?? NO_POSE).multiply(new THREE.Matrix4().makeRotationY((s.spin ?? 0) * DEG)).multiply(new THREE.Matrix4().makeScale(s.scale ?? 1, s.scale ?? 1, s.scale ?? 1));
  let y = 0;
  const local: THREE.Matrix4[] = [], world: THREE.Matrix4[] = [], ys: number[] = [];
  for (let i = 0; i < n; i++) {
    const o = off[i];
    const m = new THREE.Matrix4().makeTranslation(o.dx, y + z.t / 2, o.dz)
      .multiply(new THREE.Matrix4().makeRotationY(o.yaw * DEG))
      .multiply(new THREE.Matrix4().makeRotationX(o.tx * DEG * tiltK))
      .multiply(new THREE.Matrix4().makeRotationZ(o.tz * DEG * tiltK));
    local.push(m); world.push(root.clone().multiply(m)); ys.push(y + z.t / 2);
    y += z.t + gapNow * (i < n - 1 ? off[i + 1].gapK : 1);
  }
  const height = y - gapNow * (n > 0 ? off[n - 1].gapK : 1);
  // shims: two per gap at alternating corners, filling the local gap exactly (minus a hair: no touching faces)
  const shimK = s.shims === false ? 0 : s.shims === true ? 1 : clamp(mis * 3);
  const shims: (ShimPlace & {k: number})[] = [];
  if (shimK > 0.001) {
    for (let i = 0; i < n - 1; i++) {
      const sx = z.w / 2 - 1.05, sz = z.d / 2 - 0.95;
      const spots: [number, number][] = i % 2 ? [[sx, sz], [-sx, -sz]] : [[-sx, sz], [sx, -sz]];
      for (const [px, pz] of spots) {
        const A = new THREE.Vector3(px, z.t / 2, pz).applyMatrix4(local[i]);
        const inUp = A.clone().applyMatrix4(local[i + 1].clone().invert());
        const B = new THREE.Vector3(inUp.x, -z.t / 2, inUp.z).applyMatrix4(local[i + 1]);
        const h = Math.max(0.001, A.distanceTo(B) - 0.012);
        const c = A.clone().add(B).multiplyScalar(0.5);
        const rot = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(local[i]));
        const mm = new THREE.Matrix4().compose(c, rot, new THREE.Vector3(0.62, h * shimK, 0.46));
        shims.push({matrix: root.clone().multiply(mm), between: [i, i + 1], center: [c.x, c.y, c.z], k: shimK});
      }
    }
  }
  return {size: z, root, local, world, ys, height, gap: gapNow, shims};
};
export type StackLayoutResult = ReturnType<typeof stackLayout>;

// ---------------------------------------------------------------------------------------------------------------
// The view: screen px of the anchors for 2D labels. Pure maths, no canvas.

export type StackViewArgs = {t: number; cam: (CamKey | OrbitKey)[]; W: number; H: number; left?: number; top?: number; state: StackState};
export type LayerAnchors = {front: Px; top: Px; left: Px; right: Px; back: Px; center: Px; frontLeft: Px; frontRight: Px; backRight: Px};
export const stackView = ({t, cam: camKeys, W, H, left = 0, top = 0, state}: StackViewArgs) => {
  const cam = camAt(camKeys, t), camera = makeCamera(cam, W / H), L = stackLayout(state), z = L.size;
  const px = (m: THREE.Matrix4, p: V3): Px => { const q = projectPoint(camera, new THREE.Vector3(...p).applyMatrix4(m), W, H); return {...q, x: q.x + left, y: q.y + top}; };
  const idx = (id: string | number) => (typeof id === 'number' ? id : Math.max(0, state.layers.findIndex((l) => l.id === id)));
  const hw = z.w / 2, hd = z.d / 2, ht = z.t / 2;
  const layer = (id: string | number): LayerAnchors => {
    const m = L.world[idx(id)];
    return {
      front: px(m, [0, 0, hd]), top: px(m, [0, ht, 0]), left: px(m, [-hw, 0, 0]), right: px(m, [hw, 0, 0]), back: px(m, [0, 0, -hd]), center: px(m, [0, 0, 0]),
      frontLeft: px(m, [-hw + z.rc * 0.3, 0, hd - z.rc * 0.3]), frontRight: px(m, [hw - z.rc * 0.3, 0, hd - z.rc * 0.3]), backRight: px(m, [hw - z.rc * 0.3, 0, -hd + z.rc * 0.3]),
    };
  };
  const worldOf = (id: string | number, p: V3): V3 => { const v = new THREE.Vector3(...p).applyMatrix4(L.world[idx(id)]); return [v.x, v.y, v.z]; };
  const n = state.layers.length;
  return {
    cam, camera, layout: L,
    layer,
    /** px of any slab-space point of a layer */
    at: (id: string | number, p: V3): Px => px(L.world[idx(id)], p),
    /** world position of a slab-space point of a layer (camera targets, focus) */
    world: worldOf,
    /** top centre of the top slab, and the base centre under the bottom slab */
    top: px(L.root, [0, L.height, 0]),
    base: px(L.root, [0, 0, 0]),
    /** the middle of the stack in world units (a camera target) */
    centerWorld: ((): V3 => { const v = new THREE.Vector3(0, L.height / 2, 0).applyMatrix4(L.root); return [v.x, v.y, v.z]; })(),
    /** the midpoint of the gap between two layers at their front edges (for a "fit gap" callout) */
    gap: (a: string | number, b: string | number): Px => {
      const A = new THREE.Vector3(0, ht, hd - 0.2).applyMatrix4(L.world[idx(a)]), B = new THREE.Vector3(0, -ht, hd - 0.2).applyMatrix4(L.world[idx(b)]);
      const q = projectPoint(camera, A.add(B).multiplyScalar(0.5), W, H); return {...q, x: q.x + left, y: q.y + top};
    },
    /** px of the centre of shim k (two per gap, bottom gap first), if shims are shown */
    shim: (k: number): Px | null => { const s = L.shims[k]; if (!s) return null; const q = projectPoint(camera, new THREE.Vector3(...s.center).applyMatrix4(L.root), W, H); return {...q, x: q.x + left, y: q.y + top}; },
    count: n,
  };
};
export type StackView = ReturnType<typeof stackView>;

// ---------------------------------------------------------------------------------------------------------------
// The glass material

const VERT_PARS = `varying vec3 vSp; varying vec3 vSn;\n`;
const FRAG_PARS = `
varying vec3 vSp; varying vec3 vSn;
uniform mat4 uInv; uniform vec3 uHalf; uniform float uRc; uniform vec3 uPan; uniform float uPanY;
uniform float uIor; uniform float uAbs; uniform vec3 uTint; uniform float uLit; uniform float uPanA; uniform float uEdgeGlow;
uniform float uHi; uniform float uDim; uniform float uRefl;
uniform sampler2D uPat; uniform sampler2D uEdge; uniform float uEdgeOn;
uniform vec3 uKeyL; uniform vec3 uKeyC; uniform vec3 uAmb;
uniform float uAbove; uniform mat4 uToA; uniform vec3 uATint; uniform float uALit;
float sRR(vec2 p, vec2 h, float r){ vec2 q = abs(p) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// the frosted panel at a point H on its plane (slab space): colour, coverage in m
vec3 sPanel(vec3 H, float back, out float m){
  float sd = sRR(H.xz, uPan.xy, uPan.z);
  float aa = max(fwidth(sd), 0.002);
  m = 1.0 - smoothstep(-aa, aa, sd);
  vec2 uv = vec2(H.x / (2.0 * uPan.x) + 0.5, 0.5 - H.z / (2.0 * uPan.y));
  vec3 tx = texture2D(uPat, uv).rgb;
  // seen from below: the frosted back of the panel (the pattern only as a soft, dim shape)
  if (back > 0.5) tx = vec3(dot(texture2D(uPat, uv, 8.0).rgb, vec3(0.3, 0.5, 0.2))) * 0.55 + 0.012;
  float sh = 1.0, ao = 1.0; vec3 gift = vec3(0.0);
  if (uAbove > 0.5) {
    // the panel above: soft shadow of the key light, a little contact darkening, and its own glow falling down
    vec3 Ha = (uToA * vec4(H, 1.0)).xyz; vec3 La = normalize(mat3(uToA) * uKeyL);
    float t = (uPanY - Ha.y) / max(La.y, 0.05);
    float soft = 0.06 + 0.1 * t;
    float sdA = sRR(Ha.xz + La.xz * t, uPan.xy, uPan.z);
    sh = 1.0 - 0.6 * (1.0 - smoothstep(-soft, soft, sdA));
    float dy = abs(uPanY - Ha.y);
    float foot = 1.0 - smoothstep(-0.5 - 0.3 * dy, 0.5 + 0.3 * dy, sRR(Ha.xz, uPan.xy, uPan.z));
    ao = 1.0 - 0.28 * exp(-dy / 1.6) * foot;
    gift = uATint * uALit * 0.05 * exp(-dy / 1.4) * foot;
  }
  float lum = dot(tx, vec3(0.3, 0.5, 0.2));
  vec3 c = tx * (uAmb + uKeyC * max(uKeyL.y, 0.0) * sh * (1.0 - back)) * ao + gift * (0.4 + tx);
  // inner light: the panel itself brightens in the layer's colour (pattern first, then the frosted body)
  c += uTint * uLit * (1.0 - 0.55 * back) * (0.045 + 2.3 * mix(tx, vec3(lum), 0.4) * (0.35 + 0.65 * smoothstep(0.08, 0.3, lum)));
  // the panel's own edge: a fine bright rim just inside its border
  float rim = 1.0 - smoothstep(0.0, 0.03 + aa, abs(sd + 0.035));
  c += rim * mix(vec3(0.75, 0.8, 0.9), uTint, 0.6) * (0.08 + 0.55 * uLit);
  return c;
}
`;
const FRAG_MAIN = `
{
  vec3 camL = (uInv * vec4(cameraPosition, 1.0)).xyz;
  vec3 P = vSp; vec3 N = normalize(vSn);
  vec3 I = normalize(P - camL);
  float ci = clamp(-dot(I, N), 0.0, 1.0);
  float Fr = 0.04 + 0.96 * pow(1.0 - ci, 5.0);
  vec3 D = refract(I, N, 1.0 / uIor);
  if (dot(D, D) < 0.5) D = I;
  vec3 O = P; float path = 0.0, through = 1.0; vec3 pc = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    if (abs(D.y) < 1e-4) break;
    float tf = ((D.y > 0.0 ? uHalf.y : -uHalf.y) - O.y) / D.y;
    float tp = (uPanY - O.y) / D.y;
    if (tp > 1e-4 && tp < tf) {
      vec3 H = O + D * tp; float mm; vec3 cc = sPanel(H, step(0.0, D.y), mm);
      mm *= 1.0 - step(-0.02, sRR(H.xz, uHalf.xz, uRc));     // only inside the slab
      float att = exp(-(path + tp) * uAbs);
      pc += cc * mm * uPanA * through * att;
      through *= 1.0 - mm * uPanA;
    }
    vec3 X = O + D * tf; path += tf;
    if (sRR(X.xz, uHalf.xz, uRc) > -0.06) break;           // leaves through the side
    float c2 = D.y * D.y;
    if (1.0 - c2 > 1.0 / (uIor * uIor)) { D.y = -D.y; O = X; } // total internal reflection at the top / bottom face
    else break;                                               // leaves through the face
  }
  float wall = 1.0 - abs(N.y);
  float tr = 1.0 - Fr;
  vec3 col = pc * tr;
  float alpha = 1.0 - through * tr * exp(-path * uAbs);
  // long paths through the glass (the edges) pick up the faint green-blue of real glass
  col += vec3(0.010, 0.022, 0.024) * through * (1.0 - exp(-path * 0.35));
  // reflections (three's studio light), with the sky blocked by the slab above in the top face's reflection
  float occ = 0.0; vec3 occC = vec3(0.0);
  if (uAbove > 0.5 && N.y > 0.3) {
    vec3 Rr = reflect(I, N); vec3 Pa = (uToA * vec4(P, 1.0)).xyz; vec3 Ra = mat3(uToA) * Rr;
    if (Ra.y > 1e-3) {
      float t = (-uHalf.y - Pa.y) / Ra.y;
      if (t > 0.0) {
        vec2 Q = Pa.xz + Ra.xz * t;
        occ = 1.0 - smoothstep(-0.25 - 0.06 * t, 0.25 + 0.06 * t, sRR(Q, uHalf.xz, uRc));
        float onPan = 1.0 - smoothstep(-0.2, 0.2, sRR(Q, uPan.xy, uPan.z));
        occC = (vec3(0.012, 0.014, 0.02) + uATint * uALit * 0.55 * onPan) * occ;
      }
    }
  }
  col += totalSpecular * uRefl * (1.0 - 0.88 * occ) + occC * Fr * 3.0;
  // a lit panel pipes a little of its light to the slab's edges (only on the glass itself, never a halo)
  col += uTint * uLit * uEdgeGlow * wall * (0.05 + 0.25 * pow(1.0 - ci, 2.0));
  // single-out: a cool rim on the edges
  col += uHi * vec3(0.55, 0.75, 1.0) * wall * 0.22 * (0.3 + pow(1.0 - ci, 1.5));
  alpha = clamp(alpha + wall * 0.02, 0.0, 1.0);
  // etched maker marks on the front wall
  if (uEdgeOn > 0.5 && N.z > 0.92) {
    vec2 euv = vec2(P.x / (2.0 * uHalf.x) + 0.5, P.y / (2.0 * uHalf.y) + 0.5);
    float a = texture2D(uEdge, euv).a;
    vec3 etch = vec3(0.62, 0.65, 0.72) * (0.35 + 0.65 * clamp(dot(N, uKeyL) + 0.4, 0.0, 1.0)) + uTint * uLit * 0.9;
    col = mix(col, etch, a * 0.82);
    alpha = mix(alpha, 1.0, a * 0.82);
  }
  gl_FragColor = vec4(col * uDim, alpha);
}
`;

export const stackGlassMaterial = () => {
  const m = new THREE.MeshPhysicalMaterial({color: '#000000', metalness: 0, roughness: 0.035, ior: 1.5, specularIntensity: 1, envMapIntensity: 1, transparent: true, depthWrite: true});
  m.blending = THREE.CustomBlending;
  m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendEquationAlpha = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  const u = {
    uInv: {value: new THREE.Matrix4()}, uHalf: {value: new THREE.Vector3(4, 0.4, 4)}, uRc: {value: STACK.rc}, uPan: {value: new THREE.Vector3(3.45, 3.45, STACK.panelR)}, uPanY: {value: STACK.panelY},
    uIor: {value: 1.5}, uAbs: {value: 0.05}, uTint: {value: new THREE.Color('#FFFFFF')}, uLit: {value: 0}, uPanA: {value: 0.93}, uEdgeGlow: {value: 0.5},
    uHi: {value: 0}, uDim: {value: 1}, uRefl: {value: 1},
    uPat: {value: patternTex('none')}, uEdge: {value: patternTex('none')}, uEdgeOn: {value: 0},
    uKeyL: {value: new THREE.Vector3(-0.5, 0.7, 0.5).normalize()}, uKeyC: {value: new THREE.Color(0.62, 0.6, 0.57)}, uAmb: {value: new THREE.Color(0.26, 0.28, 0.33)},
    uAbove: {value: 0}, uToA: {value: new THREE.Matrix4()}, uATint: {value: new THREE.Color('#FFFFFF')}, uALit: {value: 0},
  };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT_PARS + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSp = position; vSn = normal;');
    sh.fragmentShader = FRAG_PARS + sh.fragmentShader.replace('#include <opaque_fragment>', FRAG_MAIN);
  };
  m.customProgramCacheKey = () => 'c3stackglass';
  return {m, u};
};
type GlassU = ReturnType<typeof stackGlassMaterial>['u'];

// ---------------------------------------------------------------------------------------------------------------
// The model

export type LayerStack3DProps = StackState & {
  /** where the key light comes from (world direction; match the Studio's keyFrom) */
  keyFrom?: V3;
  /** overall strength of the inner light (1) */
  glow?: number;
};

const buildStack = (layers: StackLayer[], size: StackSize) => {
  const root = new THREE.Group();
  const geo = slabGeo(size);
  const slabs = layers.map((l, i) => {
    const {m: mat, u} = stackGlassMaterial();
    u.uPat.value = patternTex(l.pattern ?? 'none');
    if (l.logos && l.logos.length) { u.uEdge.value = edgeTex(l.logos, size.w, size.t); u.uEdgeOn.value = 1; }
    u.uTint.value.set(l.tint ?? DEFAULT_TINTS[i % DEFAULT_TINTS.length]);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.matrixAutoUpdate = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.renderOrder = 10 + i;
    root.add(mesh);
    return {mesh, mat, u};
  });
  const shimMat = new THREE.MeshPhysicalMaterial({color: '#7E858F', metalness: 0.92, roughness: 0.32, clearcoat: 0.2, clearcoatRoughness: 0.4, envMapIntensity: 1.1});
  const shims = Array.from({length: Math.max(0, layers.length - 1) * 2}, () => {
    const s = new THREE.Mesh(shimGeo(), shimMat); s.matrixAutoUpdate = false; s.castShadow = true; s.receiveShadow = true; root.add(s); return s;
  });
  return {root, slabs, shims};
};

export const LayerStack3D: React.FC<LayerStack3DProps> = ({keyFrom = [-0.55, 0.75, 0.6], glow = 1, ...s}) => {
  const size = sizeOf(s);
  const sig = s.layers.map((l) => `${l.id}|${l.pattern ?? ''}|${(l.logos ?? []).join(',')}|${l.tint ?? ''}`).join(';') + `|${size.w},${size.d},${size.t},${size.rc},${size.rb}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const K = useMemo(() => buildStack(s.layers, size), [sig]);
  const L = stackLayout(s);
  const g = s.glass ?? {}, key = new THREE.Vector3(...keyFrom).normalize();
  const hiIdx = s.highlight ? s.layers.findIndex((l) => l.id === s.highlight) : -1;
  const inv = L.world.map((m) => m.clone().invert());
  K.slabs.forEach(({mesh, mat, u}, i) => {
    mesh.matrix.copy(L.world[i]); mesh.matrixWorldNeedsUpdate = true;
    u.uInv.value.copy(inv[i]);
    u.uHalf.value.set(size.w / 2, size.t / 2, size.d / 2); u.uRc.value = size.rc;
    u.uPan.value.set(size.w / 2 - STACK.inset, size.d / 2 - STACK.inset, STACK.panelR);
    u.uIor.value = g.ior ?? 1.5; u.uAbs.value = g.absorb ?? 0.05; u.uPanA.value = g.panel ?? 0.93; u.uEdgeGlow.value = g.edgeGlow ?? 0.35; u.uRefl.value = g.reflect ?? 1;
    mat.roughness = g.roughness ?? 0.035;
    u.uLit.value = litOf(s, i) * glow;
    u.uHi.value = i === hiIdx ? 1 : 0; u.uDim.value = hiIdx >= 0 && i !== hiIdx ? 0.78 : 1;
    u.uKeyL.value.copy(key).transformDirection(inv[i]);
    const up = i + 1 < s.layers.length;
    u.uAbove.value = up ? 1 : 0;
    if (up) {
      u.uToA.value.copy(inv[i + 1]).multiply(L.world[i]);
      u.uATint.value.copy(K.slabs[i + 1].u.uTint.value); u.uALit.value = litOf(s, i + 1) * glow;
    }
  });
  K.shims.forEach((m, k) => {
    const p = L.shims[k];
    m.visible = !!p && p.k > 0.01;
    if (p) { m.matrix.copy(p.matrix); m.matrixWorldNeedsUpdate = true; }
  });
  return <primitive object={K.root} />;
};
