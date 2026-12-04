// kit/cine3d/phone2d.tsx - the REAL iPhone 18 Pro (cine3d GLB) placed like a 2D prop inside an SVG/World scene.
// Added 29 Nov 2026 from the Face ID reel (Ved rejected code-drawn phones: "use my real iPhone 18 Pro ... real interface of display").
// <Phone uid pose={{x, y, rx, ry, rz, s}} scr={{on, open, slide, green, fire, glare, label?}} t view? res? />
//   pose: centre in the parent's px, tilt/turn/roll in degrees, s = scale of a 640x1320 px phone box (PW x PH).
//   One small three.js canvas per phone (sized to the projected body, cut to `view` when zoomed; `res` = canvas px per px).
//   phonePoint(pose, lx, ly, depth?) / notchOf(pose) give screen points (the Dynamic Island) for beams and dots.
//   The display shows the model's own wallpaper; ios.tsx draws the iOS UI on top, driven by `scr`.
// Needs "gl": "angle" in script.json (GPU). Never copy the GLB anywhere (public/models only, git-ignored).
// face_phone - the REAL iPhone 18 Pro (Apple's own AR model via the cine3d kit) placed in the 2D world with the same
// Pose the old code-drawn slab used, so every scene keeps its choreography.
//
// Pose mapping. The old slab was CSS: world = T(x,y) . Persp(2600) . Rz . Rx . Ry . S(s) . local, local in px of a
// 640 x 1320 box (y down, z toward the viewer). That is an on-axis pinhole camera 2600 px in front of the phone
// centre. Here the model (10 units tall = 1320 px, so u = 132 px/unit) is rendered by a three.js camera 2600/(u.s)
// units in front of it on +z, vertical fov = 2.atan(halfH/2600) for a canvas of half-height halfH px centred on
// (pose.x, pose.y). The CSS rotation R = Rz.Rx.Ry maps to the model as C.R.C^-1.Y180 with C = diag(1,-1,1)
// (CSS y-down -> three y-up) and Y180 turning the screen (model -z) to the camera. phonePoint() is the same CSS maths
// (now with depth), so dots and beams land exactly on the real glass and the real Dynamic Island.
import React from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {DEG, PHONE, PhoneModel, quadMatrix3d, Stage3D, Studio, type Cam} from './index';
import {IOSScreen, SH as IH, SW as IW} from './ios';
// local helpers (kept here so the kit part has no project imports)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const RED = '#FF2E4D';


export const PW = 640, PH = 1320;
const U = PH / PHONE.h;                       // px per model unit at s = 1
export type Pose = {x: number; y: number; rx: number; ry: number; rz: number; s: number};
export const mixPose = (a: Pose, b: Pose, p: number): Pose => ({x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), rx: lerp(a.rx, b.rx, p), ry: lerp(a.ry, b.ry, p), rz: lerp(a.rz, b.rz, p), s: lerp(a.s, b.s, p)});
type M = number[];   // 4x4 row-major
const mul = (a: M, b: M): M => { const o = new Array<number>(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[r * 4 + c] += a[r * 4 + k] * b[k * 4 + c]; return o; };
const PERSP = 2600;
const rotM = (p: Pose): M => {
  const cx = Math.cos(p.rx * DEG), sx = Math.sin(p.rx * DEG), cy = Math.cos(p.ry * DEG), sy = Math.sin(p.ry * DEG), cz = Math.cos(p.rz * DEG), sz = Math.sin(p.rz * DEG);
  const Rz: M = [cz, -sz, 0, 0, sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], Rx: M = [1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0, 0, 0, 0, 1];
  const Ry: M = [cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0, 0, 0, 0, 1];
  return mul(Rz, mul(Rx, Ry));
};
const poseM = (p: Pose): M => {
  const T: M = [1, 0, 0, p.x, 0, 1, 0, p.y, 0, 0, 1, 0, 0, 0, 0, 1], Pm: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1 / PERSP, 1];
  const S: M = [p.s, 0, 0, 0, 0, p.s, 0, 0, 0, 0, p.s, 0, 0, 0, 0, 1];
  return mul(T, mul(Pm, mul(rotM(p), S)));
};
/** depth (px, toward the viewer) of the screen glass in the phone box */
export const GLASS_Z = -PHONE.zScreen * U;
/** world px of a point on the phone; (lx, ly) px from the phone centre (y down), lz px toward the viewer (default:
 *  on the screen glass) */
export const phonePoint = (p: Pose, lx: number, ly: number, lz = GLASS_Z): [number, number] => {
  const m = poseM(p), w = m[12] * lx + m[13] * ly + m[14] * lz + m[15];
  return [(m[0] * lx + m[1] * ly + m[2] * lz + m[3]) / w, (m[4] * lx + m[5] * ly + m[6] * lz + m[7]) / w];
};
/** the IR dot projector: right half of the real Dynamic Island (model y 4.467) */
export const NOTCH: [number, number] = [28, -4.467 * U];
export const notchOf = (p: Pose) => phonePoint(p, NOTCH[0], NOTCH[1]);

export type Screen = {on: number; open: number; slide: number; green: number; fire: number; glare: number; label?: string};

// ---------------------------------------------------------------------------------------------- 3D helpers
const C = new THREE.Matrix4().makeScale(1, -1, 1);
const Y180 = new THREE.Matrix4().makeRotationY(Math.PI);
const modelPose = (p: Pose) => {
  const r = rotM(p);
  const R = new THREE.Matrix4().set(r[0], r[1], r[2], 0, r[4], r[5], r[6], 0, r[8], r[9], r[10], 0, 0, 0, 0, 1);
  const Mx = new THREE.Matrix4().multiplyMatrices(C, R).multiply(C).multiply(Y180);
  const e = new THREE.Euler().setFromRotationMatrix(Mx, 'YXZ');
  return {pitch: e.x / DEG, yaw: e.y / DEG, roll: e.z / DEG, pos: [0, 0, 0] as [number, number, number]};
};
/** sets the off-centre window of the full (phone-centred) frustum: lets the canvas cover only what is on screen */
const ViewOffset: React.FC<{full: [number, number]; off: [number, number, number, number]}> = ({full, off}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera & {manual?: boolean};
  c.manual = true;   // r3f must not reset the aspect on a canvas resize (that would shift the 3D layer against the 2D)
  const ref = React.useRef({full, off});
  ref.current = {full, off};
  const apply = () => {
    const {full: f, off: o} = ref.current;
    c.aspect = f[0] / f[1];
    c.setViewOffset(f[0], f[1], o[0], o[1], o[2], o[3]);
  };
  apply();
  useFrame(apply, 0.5);   // again right before the effects pipeline renders (priority 1)
  return null;
};

/** body corners in box px (for the canvas bounds) */
const CORNERS: [number, number, number][] = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-0.47, 0.47]) CORNERS.push([x * (PHONE.w / 2) * U, y * (PHONE.h / 2) * U, z * U]);
const SCR = {w: PHONE.screenW * U, h: PHONE.screenH * U};
const SS = 3;   // supersampling of the DOM screen

export type PhoneView = {x0: number; y0: number; x1: number; y1: number};
/** `view`: optional world-px rect that is actually visible (the canvas is cut to it); `res`: canvas px per world px */
export const Phone: React.FC<{uid: string; pose: Pose; scr: Screen; t: number; view?: PhoneView; res?: number}> = ({uid, pose, scr, t, view, res = 1}) => {
  // canvas: a box centred on the phone (the perspective centre), cut to the visible rect
  let hx = 0, hy = 0;
  for (const c of CORNERS) { const q = phonePoint(pose, c[0], c[1], c[2]); hx = Math.max(hx, Math.abs(q[0] - pose.x)); hy = Math.max(hy, Math.abs(q[1] - pose.y)); }
  const pad = 30 * pose.s + 12;
  hx = Math.ceil((hx + pad) / 8) * 8; hy = Math.ceil((hy + pad) / 8) * 8;
  let x0 = pose.x - hx, y0 = pose.y - hy, x1 = pose.x + hx, y1 = pose.y + hy;
  if (view) { x0 = Math.max(x0, Math.floor(view.x0)); y0 = Math.max(y0, Math.floor(view.y0)); x1 = Math.min(x1, Math.ceil(view.x1)); y1 = Math.min(y1, Math.ceil(view.y1)); }
  const k = res, cw = Math.max(8, Math.round((x1 - x0) * k)), ch = Math.max(8, Math.round((y1 - y0) * k));
  const fov = (2 * Math.atan(hy / PERSP)) / DEG;
  const dist = PERSP / (U * pose.s);
  const cam: Cam = {pos: [0, 0, dist], tgt: [0, 0, 0], fov, focus: [0, 0, 0], roll: 0, focusDist: dist};
  const visible = x1 > x0 + 2 && y1 > y0 + 2;
  // the live display: the 402 x 874 iOS box mapped onto the real glass
  const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => { const r = phonePoint(pose, (sx * SCR.w) / 2, (sy * SCR.h) / 2); return {x: r[0], y: r[1]}; });
  const sm = quadMatrix3d(IW * SS, IH * SS, q);
  const n = notchOf(pose), fire = clamp01(scr.fire), on = clamp01(scr.on);
  const gx = ((scr.glare % 1.6) + 1.6) % 1.6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0}}>
      {visible ? (
        <div style={{position: 'absolute', left: x0, top: y0, width: cw, height: ch, transformOrigin: '0 0', transform: k !== 1 ? `scale(${(1 / k).toFixed(5)})` : undefined}}>
          <Stage3D t={t} W={cw} H={ch} cam={cam} fx={{dof: false, bloom: {threshold: 0.92, intensity: 0.25}}}>
            <ViewOffset full={[2 * hx * k, 2 * hy * k]} off={[(x0 - (pose.x - hx)) * k, (y0 - (pose.y - hy)) * k, cw, ch]} />
            <Studio radius={7} />
            <PhoneModel pose={modelPose(pose)} />
          </Stage3D>
        </div>
      ) : null}
      {/* the iOS UI, over the model's own display (Apple's wallpaper shows through) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: IW * SS, height: IH * SS, transformOrigin: '0 0', transform: sm, overflow: 'hidden', borderRadius: IW * SS * 0.135}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: IW, height: IH, transformOrigin: '0 0', transform: `scale(${SS})`}}>
          <IOSScreen s={scr} t={t} />
          {/* glass reflection drifting with `glare` (stronger on a dark screen) */}
          <div style={{position: 'absolute', left: -300 + gx * 700, top: -200, width: 150, height: 1300, transform: 'rotate(24deg)', opacity: 0.1 + 0.22 * (1 - on),
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 35%)'}} />
        </div>
      </div>
      {/* infrared glow at the cut-out: on the glass, over everything */}
      {fire > 0.01 ? (
        <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen'}}>
          <defs><radialGradient id={`${uid}-ir`}><stop offset="0" stopColor="#FFE3E8" /><stop offset="0.22" stopColor={RED} stopOpacity={0.85} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient></defs>
          <circle cx={n[0]} cy={n[1]} r={(16 + 34 * fire) * pose.s} fill={`url(#${uid}-ir)`} opacity={0.85 * fire} />
        </svg>
      ) : null}
    </div>
  );
};
