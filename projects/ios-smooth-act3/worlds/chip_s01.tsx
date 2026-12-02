// S01 "Into the chip": hard cut from Act 2's die to the A20 Pro package (the 3D internals kit, Act 2's macro look),
// the camera still pushing. The metal lid turns to glass in ONE soft wipe from its top edge (two renders of the same
// shot, the metal one masked away behind a moving soft edge - no glow). The die (violet-grey silicon, the act's
// DieFloorplan) and its memory beside it show; labels, solid dimension bars, the nano-SIM at the same scale; then one
// slow push (turning to the die's landscape reading) onto the die while its blocks light in a short sweep. Its last
// framing is the first framing of S02 (`S01_END`).
import React, {useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, Stage3D, Studio, camAt, internalsView, poseAt, quadMatrix3d, type InternalsState, type PoseKey, type V3} from '../../../src/kit/cine3d';
import {DieMap} from './chip_die';
import {A20_BLOCKS, Backdrop, DIE_TOTAL_H, FONT, Frame, IlloTag, INK, Lens, MEM, MUTE, Plate, flat, key, lerp, moves, only, out3, pulse, q5, seg, sm, win, type O} from './chip_kit';

const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
// phone-space geometry of the package (internals kit): die 0.533 x 0.82 units = 8.0 x 12.3 mm
const A20C: V3 = [-0.159, 0.94, -0.02];
const X0 = -0.374 - 0.2665, Y0 = 0.94 - 0.41, ZD = -0.035;
const U = 0.533 / 1000;                 // phone units per die unit (both axes)
/** die units (u along the long side 0..1600, w across 0..1000 = die, 1072..1822 = memory) -> phone space */
export const dieP = (u: number, w: number, z = ZD): V3 => [X0 + w * U, Y0 + u * U, z];
const DIEC = dieP(800, 500);

const C0: O = {yaw: 62, pitch: 38, dist: 3.05, fov: 28, tgt: flat(A20C)};
const C1: O = {yaw: 66, pitch: 44, dist: 2.5, fov: 28, tgt: flat(A20C)};
/** solve a camera's distance and target so die point `a` lands on screen `at` and the die's 12.3 mm side is `size` px */
const solve = (o0: O, a: [number, number], at: [number, number], size: number): O => {
  let o = o0;
  const meas = (oo: O) => {
    const v = internalsView({t: 0, cam: key(0, oo), pose: FLAT, W: 1920, H: 1080});
    const p = v.on('a20Pro', dieP(a[0], a[1]));
    const e0 = v.on('a20Pro', dieP(0, 500)), e1 = v.on('a20Pro', dieP(1600, 500));
    return {p, s: Math.hypot(e1.x - e0.x, e1.y - e0.y)};
  };
  for (let i = 0; i < 6; i++) {
    const m = meas(o);
    o = {...o, dist: o.dist * (m.s / size)};
    const m0 = meas(o), h = 0.01;
    const mx = meas({...o, tgt: [o.tgt[0] + h, o.tgt[1], o.tgt[2]]}), mz = meas({...o, tgt: [o.tgt[0], o.tgt[1], o.tgt[2] + h]});
    const j11 = (mx.p.x - m0.p.x) / h, j21 = (mx.p.y - m0.p.y) / h, j12 = (mz.p.x - m0.p.x) / h, j22 = (mz.p.y - m0.p.y) / h;
    const ex = at[0] - m0.p.x, ey = at[1] - m0.p.y, det = j11 * j22 - j12 * j21;
    const dx = (ex * j22 - ey * j12) / det, dz = (j11 * ey - j21 * ex) / det;
    o = {...o, tgt: [o.tgt[0] + dx, o.tgt[1], o.tgt[2] + dz]};
  }
  return o;
};
const C2: O = solve({yaw: 4, pitch: 58, dist: 3.5, fov: 28, tgt: flat(dieP(800, 420))}, [800, 900], [930, 480], 500);
const C3: O = solve({yaw: 2, pitch: 64, dist: 3.5, fov: 28, tgt: flat(dieP(800, 300))}, [800, 500], [900, 470], 520);
const C4: O = solve({yaw: 0, pitch: 66, dist: 3.5, fov: 28, tgt: flat(dieP(800, 0))}, [800, 500], [1010, 440], 480);
/** the final top-down framing: die landscape, die + memory below it inside y 54..832 (5-77 %): 1600 x 1823 units at 0.427 px/unit */
const C5: O = solve({yaw: 90, pitch: 89.9, dist: 2.4, fov: 28, tgt: flat(DIEC)}, [800, 500], [960, 443 - (1823 / 2 - 500) * (778 / 1823)], 1600 * (778 / 1823));
export const S01_END_O = C5;

const PUSH: [number, number] = [262, 316];
const camO = (t: number) => moves(t, C0, [[-30, 26, C1], [54, 100, C2], [140, 176, C3], [200, 236, C4], [PUSH[0], PUSH[1], C5]]);
/** a slow drift (yaw rate 0.02 deg/frame, then 0.008 from t 54; dist -0.02 %/frame), integrated so it never jumps, and
 *  eased out across the push (q5: zero slope at both ends), so position and velocity stay continuous into C5 */
const driftOut = (t: number) => 1 - q5(seg(t, PUSH[0], PUSH[1]));
const cam = (t: number) => key(t, camO(t), (0.02 * Math.min(Math.max(0, t), 54) + 0.008 * Math.max(0, t - 54)) * driftOut(t), -0.0002 * t * driftOut(t));
const WIPE: [number, number] = [11, 40];
const state = (g: number, t: number): InternalsState => ({
  parts: only(['board'], {a20Pro: {highlight: 0.22 * pulse(t, 2, 4, 20)}, boardTop: {lit: 1 - 0.45 * sm(seg(t, 50, 90))}, boardBottom: {lit: 0.6}, c2: {lit: 1 - 0.5 * sm(seg(t, 50, 90))}, pmic: {lit: 1 - 0.5 * sm(seg(t, 50, 90))}}),
  lidGlass: g,
});

/** the sweep of blocks lighting one at a time during the final push (left to right) */
const SWEEP = [...A20_BLOCKS].sort((a, b) => a.x + a.y * 0.3 - (b.x + b.y * 0.3)).map((b) => b.id);

export const dieQuad = (v: ReturnType<typeof internalsView>) => [v.on('a20Pro', dieP(0, 0)), v.on('a20Pro', dieP(1600, 0)), v.on('a20Pro', dieP(1600, DIE_TOTAL_H)), v.on('a20Pro', dieP(0, DIE_TOTAL_H))];

/** nano-SIM card (ETSI 12.3 x 8.8 mm), drawn in die units: 1600 x 1100 (u along 12.3, w along 8.8) */
const NanoSim: React.FC<{id: string}> = ({id}) => {
  const W = 1600, Hh = 1100, cut = 170;
  return (
    <svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E9ECF1" /><stop offset="1" stopColor="#AEB5C0" /></linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3D58A" /><stop offset="0.5" stopColor="#D2A851" /><stop offset="1" stopColor="#A87C2E" /></linearGradient>
      </defs>
      <path d={`M0 0H${W - cut}L${W} ${cut}V${Hh}H0Z`} fill={`url(#${id}-body)`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={10} strokeLinejoin="round" />
      <rect x={250} y={170} width={1100} height={760} rx={70} fill={`url(#${id}-gold)`} />
      <g stroke="#7A5A1E" strokeWidth={16} fill="none" opacity={0.85}>
        <path d="M800 170V930" /><path d="M250 420H800M250 680H800M800 420H1350M800 680H1350" />
      </g>
    </svg>
  );
};

export const S01: React.FC<SceneProps> = ({t, W, H}) => {
  const cA = camAt(cam(t), t);
  const v = internalsView({t, cam: cam(t), pose: FLAT, W: 1920, H: 1080, state: state(1, t)});
  const q = dieQuad(v);
  // the wipe: the kit lid is glass from the first frame of the wipe; four clipped copies of the metal lid (and its logo)
  // ride over it, their clip planes sweeping from the lid's top (far) edge to its near edge - a soft moving front
  const lidPh: V3[] = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => [A20C[0] + a * 0.53, A20C[1] + b * 0.47, -0.02] as V3);
  const vW = internalsView({t: WIPE[0], cam: cam(WIPE[0]), pose: FLAT, W: 1920, H: 1080});
  const mids = [0, 1, 2, 3].map((i) => { const p = lidPh[i], n = lidPh[(i + 1) % 4]; return [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2, -0.02] as V3; });
  const sy = mids.map((m) => vW.on('a20Pro', m).y);
  const iTop = sy.indexOf(Math.min(...sy)), iBot = (iTop + 2) % 4;
  const dv = [mids[iBot][0] - mids[iTop][0], mids[iBot][1] - mids[iTop][1]], dl = Math.hypot(dv[0], dv[1]);
  const dir: V3 = [dv[0] / dl, dv[1] / dl, 0];
  const band = 0.07, g = q5(seg(t, WIPE[0], WIPE[1]));
  const fr = lerp(-4 * band, dl + 0.02, g);
  const front: V3 = [mids[iTop][0] + dir[0] * fr, mids[iTop][1] + dir[1] * fr, -0.02];
  const wiping = t >= WIPE[0] && t < WIPE[1];
  const glass = t >= WIPE[0] ? 1 : 0;
  const dofBlur = lerp(6, 0, sm(seg(t, PUSH[0], PUSH[0] + 30)));
  const fx = {dof: dofBlur > 0.3 ? {range: 2.4, blur: dofBlur} : (false as const), bloom: false as const};
  // the die and memory overlays
  const dieA = sm(seg(t, 56, 76));
  const memF = sm(seg(t, 98, 112));
  const hot: Record<string, number> = {};
  SWEEP.forEach((id, i) => { hot[id] = 0.85 * pulse(t, 266 + i * 1.6, 3, 9); });
  const dimHint = 0.15 * win(t, 264, 300, 10);
  // labels: one per word, above the parts
  const pDie = v.on('a20Pro', dieP(800, 500)), pMem = v.on('a20Pro', dieP(800, 1447));
  const v2 = internalsView({t: 100, cam: cam(100), pose: FLAT, W: 1920, H: 1080});
  const up2 = v2.on('a20Pro', dieP(0, 500)).y < v2.on('a20Pro', dieP(1600, 500)).y ? 0 : 1600;
  const pd2 = v2.on('a20Pro', dieP(up2, 500)), pm2 = v2.on('a20Pro', dieP(up2, 1447));
  // dimension bars (solid): along the die's two edges, in screen space from the projected corners
  const P = (u: number, w: number) => v.on('a20Pro', dieP(u, w));
  const bw = sm(seg(t, 155, 166)), bh = sm(seg(t, 166, 178));
  const barOut = 1 - sm(seg(t, 204, 214));
  // the 8.0 mm edge (across: w 0..1000) on the die's top side (u = 0 or 1600, whichever is up on screen)
  const uTop = P(0, 500).y < P(1600, 500).y ? -90 : 1690;
  const a8 = P(uTop, 0), b8 = P(uTop, lerp(0, 1000, out3(bw)));
  // the 12.3 mm edge (along: u 0..1600) on the side away from the memory (w = -90)
  const a12 = P(0, -90), b12 = P(lerp(0, 1600, out3(bh)), -90);
  const r8 = 8.0 * out3(seg(t, 157, 172)), r12 = 12.3 * out3(seg(t, 168, 183));
  const m8 = P(uTop, 500), m12 = P(800, -90);
  // nano-SIM: slides in from the left along the die's 12.3 mm side, settles with a 90-unit gap; outlines line up
  const simIn = out3(seg(t, 208, 238));
  const simW0 = lerp(-1190 - 1500, -1190, simIn);
  const simQ = [v.on('a20Pro', dieP(0, simW0, -0.02)), v.on('a20Pro', dieP(1600, simW0, -0.02)), v.on('a20Pro', dieP(1600, simW0 + 1100, -0.02)), v.on('a20Pro', dieP(0, simW0 + 1100, -0.02))];
  // simQ in svg space: x along u, y along w -> the svg box (1600 x 1100) maps x->u, y->w
  const simA = sm(seg(t, 208, 214)) * (1 - sm(seg(t, 262, 280)));
  const align = win(t, 236, 262, 6);
  const simTop = v.on('a20Pro', dieP(uTop < 0 ? 0 : 1600, -640, -0.02));
  const tagP = P(800, 1823);
  const lab = (p: {x: number; y: number}, w: number) => [Math.max(80, Math.min(1840 - w, p.x - w / 2)), Math.max(56, p.y - 140)] as [number, number];
  const [ldx, ldy] = lab(pd2, 330), [lmx, lmy] = lab(pm2, 280);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gy={46} />
        <Stage3D t={t} W={1920} H={1080} cam={cA} fx={fx} clipping>
          <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state(glass, t)} />
          <LidWipe on={wiping} front={front} dir={dir} band={band} />
        </Stage3D>
        {dieA > 0.002 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: DIE_TOTAL_H, transformOrigin: '0 0', transform: quadMatrix3d(1600, DIE_TOTAL_H, q)}}>
            <svg width={1600} height={DIE_TOTAL_H} viewBox={`0 0 1600 ${DIE_TOTAL_H}`}>
              <g opacity={dieA}><DieMap id="s01m" hot={hot} hotNeutral dim={dimHint} mem={memF} memFill={memF} violet={1} shift={0.2 + t / 900} /></g>
            </svg>
          </div>
        ) : null}
        {simA > 0.002 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1100, transformOrigin: '0 0', transform: quadMatrix3d(1600, 1100, simQ), opacity: simA}}>
            <NanoSim id="s01sim" />
          </div>
        ) : null}
        {/* dimension bars: solid, with end caps, and their rolling readouts */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: barOut}}>
          {bw > 0.002 ? (
            <g stroke="#E8EEF8" strokeWidth={7} strokeLinecap="round" opacity={bw}>
              <line x1={a8.x} y1={a8.y} x2={b8.x} y2={b8.y} />
              <line x1={P(uTop + (uTop < 0 ? 40 : -40), 0).x} y1={P(uTop + (uTop < 0 ? 40 : -40), 0).y} x2={P(uTop - (uTop < 0 ? 40 : -40), 0).x} y2={P(uTop - (uTop < 0 ? 40 : -40), 0).y} />
              {bw > 0.98 ? <line x1={P(uTop + (uTop < 0 ? 40 : -40), 1000).x} y1={P(uTop + (uTop < 0 ? 40 : -40), 1000).y} x2={P(uTop - (uTop < 0 ? 40 : -40), 1000).x} y2={P(uTop - (uTop < 0 ? 40 : -40), 1000).y} /> : null}
            </g>
          ) : null}
          {bh > 0.002 ? (
            <g stroke="#E8EEF8" strokeWidth={7} strokeLinecap="round" opacity={bh}>
              <line x1={a12.x} y1={a12.y} x2={b12.x} y2={b12.y} />
              <line x1={P(0, -50).x} y1={P(0, -50).y} x2={P(0, -130).x} y2={P(0, -130).y} />
              {bh > 0.98 ? <line x1={P(1600, -50).x} y1={P(1600, -50).y} x2={P(1600, -130).x} y2={P(1600, -130).y} /> : null}
            </g>
          ) : null}
        </svg>
        {bw > 0.01 ? <Readout x={m8.x} y={m8.y - 96} v={r8} a={bw * barOut} anchor="center" /> : null}
        {bh > 0.01 ? <Readout x={m12.x - 36} y={m12.y - 34} v={r12} a={bh * barOut} anchor="right" /> : null}
        <Plate t={t} at={79} out={148} x={ldx} y={ldy} w={330} eyebrow="the processor" title="A20 Pro die" color="#C9BEF0" leader={[pDie.x, pDie.y]} />
        <Plate t={t} at={110} out={148} x={lmx} y={lmy} w={280} eyebrow="beside it" title="Memory" color={MEM} leader={[pMem.x, pMem.y]} />
        {/* the area: a small plate right of the memory die */}
        <Plate t={t} at={180} out={256} x={Math.min(1440, tagP.x + 34)} y={Math.max(60, tagP.y - 60)} w={400} eyebrow="TechInsights estimate" title="about 98 mm²" titleAt={182} size={40} color={MUTE} />
        <Plate t={t} at={222} out={262} x={Math.max(80, simTop.x - 170)} y={Math.max(56, simTop.y - 150)} w={340} eyebrow="12.3 × 8.8 mm" title="nano-SIM card" titleAt={224} color="#E6C36F" />
        {/* outlines line up: one short solid bar along both 12.3 mm edges */}
        {align > 0.01 ? (
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: align}}>
            {(() => { const a = v.on('a20Pro', dieP(-60, -1190, -0.02)), b = v.on('a20Pro', dieP(-60, 1000)); return <line x1={a.x} y1={a.y} x2={lerp(a.x, b.x, out3(seg(t, 236, 250)))} y2={lerp(a.y, b.y, out3(seg(t, 236, 250)))} stroke="#E6C36F" strokeWidth={6} strokeLinecap="round" />; })()}
            {(() => { const a = v.on('a20Pro', dieP(1660, -1190, -0.02)), b = v.on('a20Pro', dieP(1660, 1000)); return <line x1={a.x} y1={a.y} x2={lerp(a.x, b.x, out3(seg(t, 238, 252)))} y2={lerp(a.y, b.y, out3(seg(t, 238, 252)))} stroke="#E6C36F" strokeWidth={6} strokeLinecap="round" />; })()}
          </svg>
        ) : null}
        <Plate t={t} at={268} out={304} x={78} y={360} w={282} eyebrow="every frame" title="Made here" titleAt={280} color={MUTE} />
        <IlloTag t={t} at={60} out={258} text="illustration" />
      </Frame>
      <Lens W={W} H={H} t={t} seed={61} />
    </div>
  );
};

const Readout: React.FC<{x: number; y: number; v: number; a: number; anchor: 'center' | 'right'}> = ({x, y, v, a, anchor}) => (
  <div style={{position: 'absolute', left: anchor === 'center' ? x - 130 : x - 260, top: y, width: 260, textAlign: anchor === 'center' ? 'center' : 'right', opacity: a,
               fontFamily: FONT, fontWeight: 800, fontSize: 52, color: INK, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', lineHeight: '64px'}}>
    <span style={{padding: '2px 16px', borderRadius: 12, background: 'rgba(8,11,18,0.82)', border: '1.5px solid rgba(255,255,255,0.17)'}}>{v.toFixed(1)}<span style={{fontSize: 30, fontWeight: 600, color: MUTE}}> mm</span></span>
  </div>
);

/** Clipped copies of the kit's metal lid + logo over the glass lid, for a soft wipe (found in the scene each frame). */
const LidWipe: React.FC<{on: boolean; front: V3; dir: V3; band: number}> = (props) => {
  const ref = useRef(props);
  ref.current = props;
  const rig = useMemo(() => {
    const group = new THREE.Group();
    const planes = [0, 1, 2, 3].map(() => new THREE.Plane());
    return {group, planes, lid: [] as THREE.Mesh[], logo: [] as THREE.Mesh[], src: null as THREE.Mesh | null};
  }, []);
  useFrame(({scene}) => {
    const {on, front, dir, band} = ref.current;
    rig.group.visible = on;
    if (!on) return;
    if (!rig.src) {
      let lid: THREE.Mesh | null = null;
      scene.traverse((o) => { const m = o as THREE.Mesh; if (!lid && m.isMesh && m.renderOrder === 5 && (m.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial && (m.material as THREE.MeshPhysicalMaterial).map) lid = m; });
      if (!lid) return;
      const L = lid as THREE.Mesh;
      const logo = L.parent?.children.find((c) => (c as THREE.Mesh).isMesh && c.renderOrder === 7) as THREE.Mesh | undefined;
      rig.src = L;
      rig.planes.forEach((pl, k) => {
        const m = (L.material as THREE.MeshPhysicalMaterial).clone();
        m.color.set('#C9BCA6'); m.metalness = 1; m.roughness = 0.3; m.transparent = true; m.opacity = k === 3 ? 1 : 0.5; m.depthWrite = k === 3; m.clippingPlanes = [pl];
        const mesh = new THREE.Mesh(L.geometry, m);
        mesh.matrixAutoUpdate = false; mesh.renderOrder = 8 + k; rig.lid.push(mesh); rig.group.add(mesh);
        if (logo) {
          const lm = (logo.material as THREE.MeshPhysicalMaterial).clone();
          lm.opacity = k === 3 ? 1 : 0.5; lm.clippingPlanes = [pl];
          const gm = new THREE.Mesh(logo.geometry, lm);
          gm.matrixAutoUpdate = false; gm.renderOrder = 12 + k; rig.logo.push(gm); rig.group.add(gm);
        }
      });
    }
    const L = rig.src;
    L.updateWorldMatrix(true, false);
    const M = L.matrixWorld, src = L.material as THREE.MeshPhysicalMaterial;
    const logoSrc = L.parent?.children.find((c) => (c as THREE.Mesh).isMesh && c.renderOrder === 7);
    logoSrc?.updateWorldMatrix(false, false);
    const nW = new THREE.Vector3(dir[0], dir[1], dir[2]).transformDirection(M);
    rig.planes.forEach((pl, k) => {
      const p = new THREE.Vector3(front[0] + dir[0] * band * k, front[1] + dir[1] * band * k, front[2]).applyMatrix4(M);
      pl.setFromNormalAndCoplanarPoint(nW, p);
    });
    rig.lid.forEach((m) => { m.matrix.copy(M); (m.material as THREE.MeshPhysicalMaterial).envMapIntensity = src.envMapIntensity / 0.3; m.matrixWorldNeedsUpdate = true; });
    if (logoSrc) rig.logo.forEach((m) => { m.matrix.copy(logoSrc.matrixWorld); m.matrixWorldNeedsUpdate = true; });
  });
  return <primitive object={rig.group} />;
};
