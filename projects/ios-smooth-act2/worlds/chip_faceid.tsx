// Act 2 group "chip": S09 Face ID. Design frames @30. Six pictures joined by clean hard cuts; one eased camera move per phrase.
//   1 (0-180)    the real phone front -> ghost glass: the dot projector (kit part) throws dots onto an abstract relief
//   2 (180-284)  the corner of the display in x-ray: the infrared camera (kit part) under the screen; what it reads
//   3 (284-412)  the relief becomes a colour-graded depth map (2D code, projected with a cine3d camera), one orbit on "3D"
//   4 (412-628)  2D die: the Secure Enclave walled off inside the Neural Engine; the map becomes numbers; MATCH
//   5 (628-end)  the real phone, back to normal: the face data stays inside it
// No eyes, no head, no face features anywhere: the "face" is a smooth mound on a square sheet of dots.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, PhoneShot, camAt, internalsView, makeCamera, poseAt, projectPoint, type InternalsState, type OrbitKey, type PoseKey, type V3} from '../../../src/kit/cine3d';
import {DieFloorplan} from '../../../src/kit/explainer/silicon';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {A20_BLOCKS, BLUE, Backdrop, Frame, GREEN, IR, IlloTag, Lens, NPU, Padlock, Plate, VIOLET, cl, grade, hash, hex2, lerp, lit, mixHex, mixO, only, q5, relief, seg, sm, type O} from './chip_kit';

const TURN: PoseKey[] = [{t: 0, yaw: 180}];
/** picture 1 opens with the phone easing the last few degrees to face us (real reflections travel across the glass) */
const TURN1: PoseKey[] = [{t: 0, yaw: 180}];
/** phone space -> world for the turned phone (screen towards +z) */
const tw = (p: V3): V3 => [-p[0], p[1], -p[2]];
const keyF = (t: number, o: O, focus: V3, dYaw = 0, dDist = 0): OrbitKey[] => [{t, yaw: o.yaw + dYaw, pitch: o.pitch, dist: o.dist * (1 + dDist), tgt: o.tgt, fov: o.fov, focus}];
const CUT2 = 180, CUT3 = 284, CUT4 = 412, CUT5 = 628;

// ---- the abstract relief and its dots ------------------------------------------------------------------------------------
const NG = 40;
type Dot = {u: number; v: number; h: number; launch: number; s: number};
const DOTS: Dot[] = Array.from({length: NG * NG}, (_, i) => {
  const gx = i % NG, gy = Math.floor(i / NG);
  const u = ((gx + 0.5 + (hash(i * 1.7) - 0.5) * 0.8) / NG) * 2 - 1, v = ((gy + 0.5 + (hash(i * 2.9 + 5) - 0.5) * 0.8) / NG) * 2 - 1;
  return {u, v, h: relief(u, v), launch: 92 + 46 * hash(i * 0.77 + 3), s: 0.75 + 0.5 * hash(i * 4.1 + 9)};
});
const GRAD = 'linear-gradient(90deg, #FFC25A 0%, #E0529C 50%, #2438A8 100%)';
const DepthTile: React.FC<{size: number; n?: number; radius?: number}> = ({size, n = 12, radius = 10}) => (
  <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} style={{display: 'block', borderRadius: radius}}>
    <rect width={n} height={n} fill="#0A0D18" />
    {Array.from({length: n * n}, (_, i) => { const x = i % n, y = Math.floor(i / n); return <rect key={i} x={x + 0.04} y={y + 0.04} width={0.92} height={0.92} rx={0.12} fill={grade(relief(((x + 0.5) / n) * 2 - 1, 1 - ((y + 0.5) / n) * 2))} />; })}
  </svg>
);

// ================= picture 1: the dot projector throws its dots =================
const B0: O = {yaw: -16, pitch: 4, dist: 31, fov: 22, tgt: [1.6, 0.3, 0]};
const B1: O = {yaw: -158, pitch: 26, dist: 15, fov: 30, tgt: [-0.9, 4.25, 3.6]};
const RC: V3 = [-0.3, 4.5, 6.8], RS = 2.5, RH = 1.6;
const LAM = (u: number, v: number) => { const e = 0.01, nx = -(RH * (relief(u + e, v) - relief(u - e, v))) / (2 * e * RS), ny = -(RH * (relief(u, v + e) - relief(u, v - e))) / (2 * e * RS); return Math.max(0, (nx * 0.5 + ny * 0.5 + 0.7) / Math.hypot(nx, ny, 1)); };
const SRC = tw([0.3, 4.467, -0.47]);
const cam1 = (t0: number) => { const t = Math.max(0, t0); return keyF(t, mixO(B0, B1, q5(seg(t, 40, 92))), tw([0.3, 4.467, -0.4]), -0.012 * t, -0.00012 * t); };
const st1 = (t: number): InternalsState => {
  const x = sm(seg(t, 52, 78));
  return {parts: only(['faceId', 'speakerTop'], {dotProjector: {highlight: 0.6 * lit(t, 68, 0.45) + 0.3 * lit(t, 92, 0.2)}, speakerTop: {xray: x, opacity: 1 - 0.5 * x}}), highlightColor: '#D9C2FF'};
};
const Shot1: React.FC<{t: number; W: number; H: number}> = ({t, W, H}) => {
  const x = sm(seg(t, 52, 78)), cam = cam1(t), state = st1(t);
  const v = internalsView({t, cam, pose: TURN1, W: 1920, H: 1080, state});
  const vEnd = internalsView({t: 110, cam: cam1(110), pose: TURN1, W: 1920, H: 1080, state});
  const dp = v.point('dotProjector'), dpE = vEnd.point('dotProjector');
  const rcE = projectPoint(vEnd.camera, RC, 1920, 1080);
  const dots: React.ReactNode[] = [];
  if (t >= 92) {
    for (let i = 0; i < DOTS.length; i++) {
      const d = DOTS[i];
      if (t < d.launch) continue;
      const k = sm((t - d.launch) / 15);
      const P: V3 = [RC[0] + RS * d.u, RC[1] + RS * d.v, RC[2] - RH * d.h];
      const q = projectPoint(v.camera, [lerp(SRC[0], P[0], k), lerp(SRC[1], P[1], k), lerp(SRC[2], P[2], k)], 1920, 1080);
      const landed = k >= 1, r = Math.max(1.3, (landed ? 56 * (1 + 0.45 * d.h) : 40) * d.s / q.depth);
      const pulse = landed ? 0.55 + 0.45 * Math.exp(-(t - d.launch - 15) / 9) + 0.3 * lit(t, 151 - d.h * 6, 0, 3, 8) : 0.75;
      dots.push(<circle key={i} cx={q.x.toFixed(1)} cy={q.y.toFixed(1)} r={r.toFixed(2)} fill={landed ? mixHex('#5A3FA8', '#F7ECFF', cl(0.12 + d.h * 0.62 + 0.3 * (LAM(d.u, d.v) - 0.7))) : IR} opacity={Math.min(1, pulse).toFixed(2)} />);
    }
  }
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={TURN1} screen={<DarkLock />} shell={{display: {glass: x, opacity: 1 - 0.5 * x}, frame: {glass: x * 0.92}, camera: {glass: x, opacity: 1 - 0.93 * x}, backGlass: {glass: x, opacity: 1 - 0.85 * x}, inner: {opacity: x > 0.02 ? 0 : 1}}} fx={{dof: {range: 9, blur: 5}}} light={{main: 1, fill: 1.4}}>
        <PhoneInternals3D pose={poseAt(TURN1, t)} {...state} />
      </PhoneShot>
      <Frame W={W}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{dots}</svg>
        <Plate t={t} at={8} out={42} x={1150} y={400} w={420} eyebrow="watch it work" title="Face ID" titleAt={32} size={64} />
        <Plate t={t} at={70} out={174} x={Math.max(90, dpE.x - 560)} y={Math.max(70, dpE.y - 330)} w={420} eyebrow="in the island" title="Dot projector" titleAt={68} color={IR} leader={[dp.x, dp.y]} />
        <Plate t={t} at={100} out={174} x={1390} y={Math.max(120, rcE.y - 40)} w={440} eyebrow="thousands of" title="Invisible dots" titleAt={116} color={IR} />
      </Frame>
    </div>
  );
};

// ================= picture 2: the infrared camera under the screen =================
const IRW = tw([1.62, 4.56, -0.32]);
const C0: O = {yaw: -26, pitch: 6, dist: 4.2, fov: 26, tgt: [-1.1, 4.3, 0.3]};
const C1: O = {yaw: -12, pitch: 11, dist: 2.35, fov: 26, tgt: [-1.36, 4.36, 0.3]};
const cam2 = (t: number) => keyF(t, mixO(C0, C1, q5(seg(t, 186, 228))), IRW, 0.02 * (t - CUT2), -0.0003 * (t - CUT2));
const st2 = (t: number): InternalsState => {
  const x = sm(seg(t, 184, 204));
  return {parts: only(['faceId', 'speakerTop'], {irCamera: {highlight: 0.55 * lit(t, 188, 0.4) + 0.4 * lit(t, 254, 0.3)}, speakerTop: {xray: x, opacity: 1 - 0.5 * x}}), highlightColor: '#D9C2FF'};
};
const Shot2: React.FC<{t: number; W: number; H: number}> = ({t, W, H}) => {
  const x = sm(seg(t, 184, 204)), back = 0.3 * sm(seg(t, 222, 240)), cam = cam2(t), state = st2(t);
  const v = internalsView({t, cam, pose: TURN, W: 1920, H: 1080, state});
  const ir = v.point('irCamera');
  const NX = 22, NY = 13;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={TURN} shell={{display: {glass: x - back, opacity: 1 - 0.5 * (x - back)}, frame: {glass: x * 0.92}, camera: {glass: x, opacity: 1 - 0.93 * x}, backGlass: {glass: x, opacity: 1 - 0.85 * x}, inner: {opacity: 0}}} fx={{dof: {range: 1.6, blur: 9}}} light={{main: 1, fill: 1.4}}>
        <PhoneInternals3D pose={poseAt(TURN, t)} {...state} />
      </PhoneShot>
      <Frame W={W}>
        <Plate t={t} at={186} x={1150} y={130} w={470} eyebrow="reads the dots" title="Infrared camera" titleAt={188} color={IR} leader={[ir.x, ir.y]} />
        <Plate t={t} at={216} x={1150} y={300} w={470} eyebrow="now hidden" title="Under the screen" titleAt={230} color={BLUE} />
        <Plate t={t} at={250} x={1150} y={470} w={540} eyebrow="what it reads" color={IR}>
          <svg width={488} height={250} viewBox="0 0 418 214" style={{display: 'block', marginTop: 8, borderRadius: 10, background: '#0A0C16'}}>
            {Array.from({length: NX * NY}, (_, i) => {
              const gx = i % NX, gy = Math.floor(i / NX), u = ((gx + 0.5) / NX) * 2 - 1, w = 1 - ((gy + 0.5) / NY) * 2, h = relief(u * 1.5, w * 1.2);
              const on = sm(seg(t, 254 + gy * 1.5, 258 + gy * 1.5));
              return <circle key={i} cx={(gx + 0.5) * 19 + h * 7} cy={(gy + 0.5) * 16.4 + 0.4} r={2.6 + h * 1.5} fill={mixHex('#6A4BB8', '#F1DCFF', on * (0.45 + 0.55 * cl(h)))} opacity={0.35 + 0.65 * on} />;
            })}
          </svg>
        </Plate>
        <IlloTag t={t} at={196} x={92} y={770} />
      </Frame>
    </div>
  );
};

// ================= picture 3: the depth map =================
const D0: O = {yaw: -24, pitch: 24, dist: 12.4, fov: 30, tgt: [0, -0.2, 0.5]};
const D1: O = {yaw: 24, pitch: 32, dist: 12.0, fov: 30, tgt: [0, -0.2, 0.5]};
const cam3 = (t: number) => keyF(t, mixO(D0, D1, q5(seg(t, 349, 392))), [0, 0, 0.6], 0.03 * (t - CUT3), -0.0002 * (t - CUT3));
const S3 = 2.7, H3 = 2.1;
const LIGHT: V3 = [-0.42, 0.55, 0.72];
type Quad = {c: V3[]; h: number; r: number; lam: number};
const QUADS: Quad[] = (() => {
  const out: Quad[] = [], f = (u: number, v: number): V3 => [S3 * u, S3 * v, H3 * relief(u, v)];
  for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
    const u0 = (i / NG) * 2 - 1, u1 = ((i + 1) / NG) * 2 - 1, v0 = (j / NG) * 2 - 1, v1 = ((j + 1) / NG) * 2 - 1, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, e = 0.01;
    const nx = -(H3 * (relief(um + e, vm) - relief(um - e, vm))) / (2 * e * S3), ny = -(H3 * (relief(um, vm + e) - relief(um, vm - e))) / (2 * e * S3), nl = Math.hypot(nx, ny, 1);
    out.push({c: [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)], h: relief(um, vm), r: Math.hypot(um, vm), lam: Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / nl)});
  }
  return out;
})();
const Shot3: React.FC<{t: number; W: number; H: number}> = ({t, W}) => {
  const camera = makeCamera(camAt(cam3(t), t), 16 / 9);
  const pr = (p: V3) => projectPoint(camera, p, 1920, 1080);
  const build = 1.6 * q5(seg(t, 306, 330)), dotA = 1 - 0.85 * sm(seg(t, 312, 336));
  const quads = QUADS.map((q) => {
    const a = sm((build - q.r) / 0.12);
    if (a <= 0.01) return null;
    const p = q.c.map(pr), depth = (p[0].depth + p[2].depth) / 2;
    const sh = 0.3 + 0.7 * q.lam, near = 1 - cl(q.h / 1.25);
    const g = sm(seg(t, 320 + near * 16, 327 + near * 16));
    const col = mixHex(mixHex('#0E1424', '#6D80AE', sh), mixHex('#0A0D18', grade(q.h), 0.38 + 0.62 * sh), g);
    return {depth, el: <path key={`${q.c[0][0]}_${q.c[0][1]}`} d={`M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}L${p[1].x.toFixed(1)} ${p[1].y.toFixed(1)}L${p[2].x.toFixed(1)} ${p[2].y.toFixed(1)}L${p[3].x.toFixed(1)} ${p[3].y.toFixed(1)}Z`} fill={col} stroke={col} strokeWidth={0.7} opacity={a.toFixed(2)} />};
  }).filter((q): q is {depth: number; el: React.JSX.Element} => q !== null).sort((a, b) => b.depth - a.depth);
  const sheet = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => pr([S3 * u * 1.04, S3 * v * 1.04, -0.04]));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Frame W={W}>
        <svg width={1920} height={1080} style={{position: 'absolute', left: 330, top: 0, overflow: 'visible'}}>
          <polygon points={sheet.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="#070A14" stroke="rgba(160,180,230,0.28)" strokeWidth={2} />
          {quads.map((q) => q.el)}
          {dotA > 0.16 || t < 340 ? DOTS.map((d, i) => {
            const q = pr([S3 * d.u, S3 * d.v, H3 * d.h + 0.02]);
            const pulse = 0.62 + 0.38 * lit(t, 290 + d.h * 5, 0, 3, 9);
            return <circle key={i} cx={q.x.toFixed(1)} cy={q.y.toFixed(1)} r={Math.max(1.2, (44 * d.s) / q.depth).toFixed(2)} fill={mixHex('#8E6BE0', '#F1DCFF', cl(d.h / 1.2))} opacity={(dotA * pulse).toFixed(2)} />;
          }) : null}
        </svg>
        <Plate t={t} at={288} x={90} y={150} w={520} eyebrow="dots + infrared camera" title="Depth map" titleAt={320} size={56} color={IR} />
        <Plate t={t} at={329} x={90} y={340} w={520} eyebrow="distance from the phone" color={BLUE}>
          <div style={{marginTop: 10, height: 30, borderRadius: 15, background: GRAD, width: 468 * sm(seg(t, 331, 345))}} />
          <div style={{display: 'flex', justifyContent: 'space-between', width: 468, marginTop: 8, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#F4F6FA'}}><span>near</span><span style={{opacity: sm(seg(t, 340, 347))}}>far</span></div>
        </Plate>
        <Plate t={t} at={351} x={90} y={560} w={520} eyebrow="the 3D shape" title="of your face" titleAt={378} color={BLUE} />
        <IlloTag t={t} at={300} x={92} y={770} />
      </Frame>
    </div>
  );
};

// ================= picture 4: the vault inside the A20 Pro; math; match =================
const VX = 1340, VY = 581, VW = 176, VH = 171;
const Shot4: React.FC<{t: number; W: number; H: number}> = ({t, W}) => {
  const z = q5(seg(t, 428, 470)), s = Math.exp(lerp(Math.log(0.66), Math.log(1.55), z)) * (1 + 0.00014 * (t - CUT4));
  const F = [1262, 638], fx = lerp(100 + 0.66 * F[0], 560, z), fy = lerp(150 + 0.66 * F[1], 470, z), tx = fx - s * F[0], ty = fy - s * F[1];
  const S = (x: number, y: number): [number, number] => [tx + s * x, ty + s * y];
  const neA = sm(seg(t, 417, 427)), floorA = sm(seg(t, 435, 447)), matched = sm(seg(t, 599, 605));
  const wallC = mixHex('#C4CEDF', '#35E08A', matched);
  const sides: [number, number, number, number][] = [[VX, VY, VX + VW, VY], [VX + VW, VY, VX + VW, VY + VH], [VX + VW, VY + VH, VX, VY + VH], [VX, VY + VH, VX, VY]];
  const vc = S(VX + VW / 2, VY + VH / 2), vTop = S(VX + VW, VY), vMid = S(VX + VW, VY + VH * 0.7), neP = S(1524, 536);
  // the depth map: from its plate into the vault
  const mv = q5(seg(t, 516, 540)), tileS = lerp(250, 110, mv), tcx = lerp(1300 + 180, vc[0], mv), tcy = lerp(470 + 70 + 125, vc[1], mv), tileA = sm(seg(t, 414, 420)) * (1 - sm(seg(t, 536, 546)));
  const pair = (i: number) => hex2(i * 3.1 + 17);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Frame W={W}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transformOrigin: '0 0', transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(5)})`}}>
          <div style={{position: 'absolute', left: -46, top: -46, width: 1692, height: 1092, borderRadius: 26, background: 'linear-gradient(150deg, #1A2233, #0C111C)', border: '2px solid #33405A', boxShadow: '0 50px 90px rgba(0,0,0,0.55)'}} />
          <svg width={1600} height={1000} viewBox="0 0 1600 1000" style={{position: 'absolute', left: 0, top: 0}}>
            <DieFloorplan w={1600} blocks={A20_BLOCKS} id="chipS09die" active={{npu0: neA * (0.55 + 0.45 * lit(t, 504, 0.3)), npu1: neA * (0.55 + 0.45 * lit(t, 509, 0.3))}} dim={0.55 * neA} shift={0.25 + (t - CUT4) / 700} />
            {NPU.map((b, k) => Array.from({length: 16}, (_, c) => {
              const cw = (b.w - 28) / 4, ch = (b.h - 28) / 4, on = lit(t, 502 + k * 6 + c * 0.9, 0.35, 3, 10);
              return on > 0.01 ? <rect key={`${k}-${c}`} x={b.x + 17 + (c % 4) * cw} y={b.y + 17 + Math.floor(c / 4) * ch} width={cw - 6} height={ch - 6} rx={5} fill={VIOLET} opacity={0.75 * on} /> : null;
            }))}
            <rect x={VX} y={VY} width={VW} height={VH} fill="#070B14" opacity={0.9 * floorA} />
            {sides.map(([x1, y1, x2, y2], k) => { const d = sm(seg(t, 474 + k * 5, 480 + k * 5)); return d > 0 ? <line key={k} x1={x1} y1={y1} x2={lerp(x1, x2, d)} y2={lerp(y1, y2, d)} stroke={wallC} strokeWidth={15} strokeLinecap="square" /> : null; })}
            {floorA > 0.01 ? (
              <g transform={`translate(${VX + VW / 2 - 29} ${VY + VH / 2 - 40}) scale(0.9)`} opacity={floorA * (1 - 0.75 * sm(seg(t, 532, 542)) * (1 - sm(seg(t, 548, 558))))}>
                <Padlock open={1 - sm(seg(t, 446, 454))} color={mixHex('#C4CEDF', '#35E08A', matched)} />
              </g>
            ) : null}
          </svg>
        </div>
        <Plate t={t} at={435} out={590} x={1080} y={90} w={560} eyebrow="inside the A20 Pro" title="Secure Enclave" titleAt={437} size={46} color={GREEN} leader={vTop} />
        <Plate t={t} at={474} out={590} x={1080} y={270} w={560} eyebrow="a walled-off part of the" title="Neural Engine" titleAt={504} color={VIOLET} leader={neP} />
        <Plate t={t} at={414} out={518} x={1300} y={470} w={360} eyebrow="depth map" color={IR}><div style={{height: 258}} /></Plate>
        {tileA > 0.001 ? <div style={{position: 'absolute', left: tcx - tileS / 2, top: tcy - tileS / 2, opacity: tileA}}><DepthTile size={tileS} /></div> : null}
        <Plate t={t} at={541} x={1080} y={450} w={640} eyebrow="inside the Secure Enclave" title="Turned into math" titleAt={543} color={GREEN} leader={vMid}>
          {[0, 1].map((row) => {
            const rowA = row === 0 ? 1 : sm(seg(t, 582, 588));
            return (
              <div key={row} style={{opacity: rowA, marginTop: 8}}>
                <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9AA6BC', lineHeight: '34px'}}>{row === 0 ? 'this scan' : 'enrolled'}</div>
                <div style={{display: 'flex', gap: 14}}>
                  {Array.from({length: 8}, (_, i) => {
                    const on = row === 0 ? sm(seg(t, 545 + i * 2.6, 548 + i * 2.6)) : 1, ok = sm(seg(t, 586 + i * 1.5, 589 + i * 1.5));
                    return <div key={i} style={{width: 60, height: 46, borderRadius: 8, background: `rgba(53,224,138,${(0.18 * ok).toFixed(3)})`, border: `1.5px solid ${mixHex('#3A465E', '#35E08A', ok)}`, fontFamily: MONO, fontWeight: 600, fontSize: 30, lineHeight: '46px', textAlign: 'center', color: mixHex('#F4F6FA', '#8CF5BF', ok), opacity: on}}>{pair(i)}</div>;
                  })}
                </div>
              </div>
            );
          })}
        </Plate>
        <Plate t={t} at={597} x={1080} y={150} w={640} eyebrow="checked inside the vault" color={GREEN}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 8}}>
            <svg width={92} height={92} viewBox="0 0 92 92"><circle cx={46} cy={46} r={44} fill={GREEN} /><path d="M26 47l14 14 27-29" fill="none" stroke="#04140B" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={62} strokeDashoffset={62 * (1 - sm(seg(t, 599, 606)))} /></svg>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 92, letterSpacing: '0.04em', color: '#F4F6FA', lineHeight: '100px'}}>MATCH</div>
          </div>
        </Plate>
        <IlloTag t={t} at={420} x={1082} y={790} />
      </Frame>
    </div>
  );
};

// ================= picture 5: it never leaves the phone =================
const E0: O = {yaw: -13, pitch: 3, dist: 32.5, fov: 22, tgt: [2.8, -0.45, 0]};
const cam5 = (t: number) => keyF(t, E0, [0, 0, 0.45], 0.05 * (t - CUT5), -0.0007 * (t - CUT5));
// Ved's rule: no glowing curved lines - Apple's own wallpaper has them, so the locked phone shows a plain dark lock screen
const DarkLock: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0C1326 0%, #070A14 60%, #05070D 100%)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}><Padlock open={0} color="#C9D3E6" s={0.9} /></div>
    <div style={{position: 'absolute', left: 131, bottom: 16, width: 140, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.6)'}} />
  </div>
);

const LockScreen: React.FC<{t: number}> = ({t}) => {
  const open = sm(seg(t, 632, 642)), ring = q5(seg(t, 657, 672)), nudge = 16 * Math.sin(Math.PI * seg(t, 666, 678)), per = 4 * 300;
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0C1326 0%, #070A14 60%, #05070D 100%)', fontFamily: FONT, color: '#F4F6FA'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}><Padlock open={open} color={mixHex('#C9D3E6', '#35E08A', open)} s={0.9} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontWeight: 700, fontSize: 30, opacity: open}}>Unlocked</div>
      <div style={{position: 'absolute', left: 51 + nudge, top: 292, width: 300, height: 340, borderRadius: 40, background: 'rgba(255,255,255,0.07)', boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 40, top: 34}}><DepthTile size={220} radius={22} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', fontWeight: 700, fontSize: 32}}>Face data</div>
        <svg width={300} height={340} style={{position: 'absolute', inset: 0}}><rect x={4} y={4} width={292} height={332} rx={37} fill="none" stroke={GREEN} strokeWidth={8} strokeDasharray={per} strokeDashoffset={per * (1 - ring)} /></svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 668, textAlign: 'center', fontWeight: 700, fontSize: 30, color: '#8CF5BF', opacity: sm(seg(t, 676, 684))}}>Stays on this iPhone</div>
      <div style={{position: 'absolute', left: 131, bottom: 16, width: 140, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.6)'}} />
    </div>
  );
};
const Shot5: React.FC<{t: number; W: number; H: number}> = ({t, W, H}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <PhoneShot t={t} W={W} H={H} cam={cam5(t)} pose={TURN} screen={<LockScreen t={t} />} screenGloss={0.35} fx={{dof: {range: 12, blur: 4}}} light={{main: 1.05, fill: 1.3}} />
    <Frame W={W}>
      <Plate t={t} at={638} x={1040} y={360} w={700} eyebrow="your face data" title="Never leaves the phone" titleAt={657} size={48} color={GREEN} />
    </Frame>
  </div>
);

export const S09: React.FC<SceneProps> = ({t, W, H}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Backdrop gx={t >= CUT3 && t < CUT4 ? 60 : 50} />
    {t < CUT2 ? <Shot1 t={t} W={W} H={H} /> : t < CUT3 ? <Shot2 t={t} W={W} H={H} /> : t < CUT4 ? <Shot3 t={t} W={W} H={H} /> : t < CUT5 ? <Shot4 t={t} W={W} H={H} /> : <Shot5 t={t} W={W} H={H} />}
    <Lens W={W} H={H} t={t} seed={91} />
  </div>
);
