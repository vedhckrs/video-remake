// Act 2 "parts" group: S03 modules, S06 C2 modem, S07 N1 wireless, S08 support chips, S10 handoff.
// Design frames @30 (fractional at 60). Every 3D part is the approved code-built internals kit (PhoneInternals3D);
// the die is the silicon kit DieFloorplan. One eased camera move per phrase, slow eased dolly between, hard cuts only
// between clearly different pictures. Pure functions of t.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import type {SceneProps} from '../../../src/kit/types';
import {INTERNAL_POINTS, PartsFloor, PhoneInternals3D, Stage3D, Studio, camAt, internalsView, makeCamera, poseAt, poseMatrix, quadMatrix3d, type InternalAnchor, type InternalsState, type OrbitKey, type PoseKey, type V3} from '../../../src/kit/cine3d';
import {DieFloorplan, SiLens, dieBlockCentre} from '../../../src/kit/explainer/silicon';
import {FONT, MONO} from '../../../src/kit/explainer/stage';

export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const sm = (q: number) => { const c = cl(q); return c * c * (3 - 2 * c); };
export const q5 = (q: number) => { const c = cl(q); return c * c * c * (c * (6 * c - 15) + 10); };
export const io = (q: number) => { const c = cl(q); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const out3 = (q: number) => 1 - Math.pow(1 - cl(q), 3);
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
/** 0 -> 1 at `a` (over `d` frames) and back to 0 at `b` */
export const win = (t: number, a: number, b: number, d = 8) => sm((t - a) / d) * (1 - sm((t - b) / d));
/** a damped jolt (a felt tap): 0 before `at` */
export const jolt = (t: number, at: number, f = 1.7, tau = 4.5) => (t < at ? 0 : Math.sin((t - at) * f) * Math.exp(-(t - at) / tau));

export const GOLD = '#F2C25B', GREEN = '#35E08A', CYAN = '#62E0FF', INK = '#F4F7FB', MUTE = '#A9B8D0';

export const Frame: React.FC<{W: number; children: React.ReactNode}> = ({W, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${W / 1920})`, transformOrigin: '0 0', overflow: 'hidden'}}>{children}</div>
);

/** the studio: near-black navy, a soft key from the top left, a cool pool behind the subject (no dust, no blobs) */
export const Backdrop: React.FC<{gx?: number; gy?: number; tint?: string; a?: number}> = ({gx = 50, gy = 46, tint = '40,80,160', a = 0.32}) => (
  <div style={{position: 'absolute', inset: 0, background: '#03050A'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 72% 66% at ${gx}% ${gy}%, rgba(${tint},${a}) 0%, rgba(${tint},0) 72%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 110% 90% at 18% -12%, rgba(120,160,255,0.13) 0%, transparent 55%)'}} />
  </div>
);

export const Lens: React.FC<{W: number; H: number; t: number; seed?: number}> = ({W, H, t, seed = 5}) => (
  <SiLens W={W} H={H} t={t} blur={0} vignette={0.6} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />
);

/** the film's callout: dark glass plate, small tracked eyebrow + bold title, thin border. (x, y) is the attach point;
 *  `ox`/`oy` = where that point sits on the plate (0 = left/top, 1 = right/bottom). Optional short leader to (ax, ay). */
export const Plate: React.FC<{
  x: number; y: number; a: number; title: string; eyebrow?: string; sub?: string; color?: string; size?: number;
  ox?: number; oy?: number; ax?: number; ay?: number; dim?: number; children?: React.ReactNode; minW?: number; lead?: number;
}> = ({x, y, a, title, eyebrow, sub, color = CYAN, size = 46, ox = 0.5, oy = 1, ax, ay, dim = 0, children, minW, lead: leadA}) => {
  if (a <= 0.003) return null;
  const k = out3(a), lead = ax !== undefined && ay !== undefined;
  const len = lead ? Math.hypot(ax! - x, ay! - y) : 0, dr = sm(a * 1.6) * (leadA ?? 1);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: (0.25 + 0.75 * k) * (1 - 0.55 * dim) * Math.min(1, a * 2.5), pointerEvents: 'none'}}>
      {lead ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(1, (leadA ?? 1) * 3)}}>
          <line x1={ax} y1={ay} x2={lerp(ax!, x, dr)} y2={lerp(ay!, y, dr)} stroke="rgba(255,255,255,0.72)" strokeWidth={2.2} strokeLinecap="round" strokeDasharray={len} />
          <circle cx={ax} cy={ay} r={6.5 * Math.min(1, a * 3)} fill={color} stroke="#03050A" strokeWidth={2} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(${-ox * 100}%, ${-oy * 100}%) translateY(${(1 - k) * 12}px)`, minWidth: minW,
                   padding: `${size * 0.32}px ${size * 0.52}px ${size * 0.36}px`, borderRadius: 14, background: 'rgba(10,13,20,0.80)', border: '1.5px solid rgba(255,255,255,0.14)',
                   boxShadow: '0 18px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
        {eyebrow ? <div style={{fontFamily: MONO, fontWeight: 600, fontSize: Math.max(22, size * 0.5), letterSpacing: '0.16em', textTransform: 'uppercase', color, marginBottom: size * 0.08}}>{eyebrow}</div> : null}
        {title ? <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: INK}}>{title}</div> : null}
        {sub ? <div style={{fontFamily: FONT, fontWeight: 500, fontSize: Math.max(26, size * 0.58), color: MUTE, marginTop: size * 0.1}}>{sub}</div> : null}
        {children}
      </div>
    </div>
  );
};

/** small "illustration" tag, bottom-left above the caption band */
export const IllTag: React.FC<{a?: number; text?: string; right?: boolean; top?: number}> = ({a = 1, text = 'illustration', right = false, top = 790}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', ...(right ? {right: 84} : {left: 84}), top, opacity: 0.85 * a, whiteSpace: 'nowrap', fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8C99AE',
               padding: '6px 14px', border: '1px solid rgba(160,180,210,0.28)', borderRadius: 8, background: 'rgba(6,9,15,0.6)'}}>{text}</div>
);

// ---- camera track ----------------------------------------------------------------------------------------------
export type Ob = {yaw: number; pitch: number; dist: number; tgt: V3; fov?: number; roll?: number};
/** a stop: arrive at `k` at t0, slow eased dolly to `d` (default: 4 % closer, 1.2 deg round) until t1, then one eased move to the next stop */
export type Stop = {t0: number; t1: number; k: Ob; d?: Partial<Ob>};
export const mixOb = (a: Ob, b: Ob, p: number): Ob => ({
  yaw: lerp(a.yaw, b.yaw, p), pitch: lerp(a.pitch, b.pitch, p), dist: a.dist * Math.pow(b.dist / a.dist, p),
  tgt: [lerp(a.tgt[0], b.tgt[0], p), lerp(a.tgt[1], b.tgt[1], p), lerp(a.tgt[2], b.tgt[2], p)], fov: lerp(a.fov ?? 26, b.fov ?? 26, p), roll: lerp(a.roll ?? 0, b.roll ?? 0, p),
});
const endOf = (s: Stop): Ob => ({...s.k, dist: s.k.dist * 0.96, yaw: s.k.yaw - 1.2, ...s.d});
export const obAt = (t: number, stops: Stop[]): Ob => {
  if (t <= stops[0].t0) return stops[0].k;
  for (let i = 0; i < stops.length; i++) {
    const s = stops[i], n = stops[i + 1];
    if (t <= s.t1) return mixOb(s.k, endOf(s), sm((t - s.t0) / (s.t1 - s.t0)));
    if (n && t < n.t0) return mixOb(endOf(s), n.k, q5((t - s.t1) / (n.t0 - s.t1)));
  }
  return endOf(stops[stops.length - 1]);
};
export const track = (t: number, stops: Stop[]): OrbitKey[] => {
  const o = obAt(t, stops);
  return [{t: 0, yaw: o.yaw, pitch: o.pitch, dist: o.dist, tgt: o.tgt, fov: o.fov ?? 26, roll: o.roll ?? 0, focus: o.tgt}];
};

// ---- internals helpers -----------------------------------------------------------------------------------------
export const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
/** phone-space point -> world for the flat pose (back up, top of the phone away from the camera) */
export const flat = (p: V3): V3 => [p[0], p[2], -p[1]];
export const worldOf = (pose: PoseKey[], p: V3): V3 => { const v = new THREE.Vector3(...p).applyMatrix4(poseMatrix(poseAt(pose, 0))); return [v.x, v.y, v.z]; };
export type Parts = NonNullable<InternalsState['parts']>;
export const only = (ids: string[], extra: Parts = {}): Parts => {
  const all = ['chassis', 'display', 'coil', 'battery', 'vaporChamber', 'board', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId', 'usbPort'];
  const o: Record<string, object> = {};
  for (const id of all) if (!ids.includes(id)) o[id] = {visible: false};
  return {...o, ...extra} as Parts;
};

/** a travelling radio packet: three short arcs moving together from a to b (one signal, no rings) */
export const Packet: React.FC<{a: [number, number]; b: [number, number]; p: number; color: string; size?: number}> = ({a, b, p, color, size = 34}) => {
  if (p <= 0 || p >= 1) return null;
  const e = io(p), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const op = sm(p / 0.15) * (1 - sm((p - 0.85) / 0.15));
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: op}}>
      <g transform={`translate(${x} ${y}) rotate(${ang})`}>
        {[0, 1, 2].map((i) => {
          const r = size * (0.45 + i * 0.32);
          return <path key={i} d={`M${-size * 0.3 + Math.cos(-0.75) * r} ${Math.sin(-0.75) * r}A${r} ${r} 0 0 1 ${-size * 0.3 + Math.cos(0.75) * r} ${Math.sin(0.75) * r}`} fill="none" stroke={color} strokeWidth={5 - i * 0.8} strokeLinecap="round" opacity={1 - i * 0.22} />;
        })}
      </g>
    </svg>
  );
};

// =================================================================================================================
// S03 THE MODULES - the approved "modules on the studio floor" layout (two rows); the camera opens on all of them,
// then makes one eased move to each hero: battery -> Taptic Engine -> speakers -> cameras -> Face ID module
const TILT: PoseKey[] = [{t: 0, pitch: -58}];
const tw = (x: number, y: number, z = 0) => worldOf(TILT, [x, y, z]);
const S03_LAY: Parts = {
  battery: {lift: [-3.4, 2.77, 0]}, cameras: {lift: [1.5, -2.2, 0]}, taptic: {lift: [-2.96, 2.01, 0]}, speakerBottom: {lift: [-3.45, 2.01, 0]},
  speakerTop: {lift: [-0.9, -6.94, 0.04]}, dotProjector: {lift: [0.9, -6.77, 0.2], turn: 180}, irCamera: {lift: [1.3, -6.86, 0.2], turn: 180},
};
const S03_REST = internalsView({t: 0, cam: [{t: 0, yaw: 0, pitch: 0, dist: 10}], pose: TILT, W: 1920, H: 1080, state: {parts: S03_LAY}});
const w3 = (a: InternalAnchor): V3 => { const v = S03_REST.world(a); return [v.x, v.y, v.z]; };
const mid = (...p: V3[]): V3 => [0, 1, 2].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length) as V3;
const S03_T0 = tw(-1.0, -1.35);
const S03_STOPS: Stop[] = [
  {t0: -1, t1: 48, k: {yaw: 15, pitch: 0, dist: 12.6, tgt: S03_T0}, d: {dist: 11.9, yaw: 11}},
  {t0: 72, t1: 102, k: {yaw: 12, pitch: 3, dist: 10.4, tgt: mid(w3('battery'), tw(-2.6, 0.6))}},
  {t0: 130, t1: 190, k: {yaw: 9, pitch: 6, dist: 4.9, tgt: w3('taptic')}},
  {t0: 220, t1: 246, k: {yaw: 6, pitch: 6, dist: 5.6, tgt: mid(w3('speakerBottom'), w3('speakerTop'))}},
  {t0: 276, t1: 350, k: {yaw: 3, pitch: 4, dist: 7.4, tgt: mid(w3('camerasMain'), w3('camerasUltra'), w3('camerasTele'))}},
  {t0: 384, t1: 446, k: {yaw: -3, pitch: 7, dist: 3.9, tgt: ((m: V3): V3 => [m[0], m[1] - 0.22, m[2]])(mid(w3('dotProjector'), w3('irCamera')))}, d: {dist: 3.6, yaw: -5}},
];
const s03State = (t: number): InternalsState => {
  const intro = (i: number) => 0.25 + 0.75 * sm((t - 2 - i * 5) / 9);
  const base = lerp(1, 0.4, sm((t - 50) / 18));
  const lit = (i: number, h: number) => intro(i) * lerp(base, 1, h);
  const hb = win(t, 58, 114, 10), ht = win(t, 112, 202, 10), hs = win(t, 198, 258, 10), hc = win(t, 252, 366, 10), hf = sm((t - 362) / 12);
  const J = jolt(t, 152) + jolt(t, 169) + 0.6 * jolt(t, 182);
  const cone = (at: number) => (t < at ? 0 : Math.sin((t - at) * 1.3) * Math.exp(-(t - at) / 9));
  const step = (at: number) => 0.3 * sm((t - at + 3) / 10);
  const pop = (at: number) => 0.5 * win(t, at - 3, at + 8, 5);
  const L = S03_LAY as Record<string, {lift: V3; turn?: number}>;
  return {parts: only(['battery', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId'], {
    battery: {...L.battery, active: 0.1 + 0.9 * sm((t - 76) / 42), highlight: 0.3 * hb + pop(32), lit: lit(0, hb)},
    taptic: {lift: [L.taptic.lift[0] + 0.014 * J, L.taptic.lift[1], 0], active: J, xray: 0.6 * win(t, 126, 200, 14), highlight: 0.3 * ht + pop(12), lit: lit(1, ht)},
    speakerBottom: {...L.speakerBottom, active: cone(222) + cone(240), highlight: 0.3 * hs + pop(16) + 0.4 * win(t, 222, 232, 5), lit: lit(2, hs)},
    speakerTop: {...L.speakerTop, active: cone(232) + cone(246), highlight: 0.3 * hs + pop(20) + 0.4 * win(t, 232, 244, 5), lit: lit(3, hs)},
    cameras: {...L.cameras, highlight: 0.25 * hc + pop(24), lit: lit(4, hc)},
    cameraMain: {lift: [0, 0, step(266)], active: 0.75 * win(t, 336, 350, 8), highlight: 0.25 * hc + 0.4 * win(t, 307, 316, 5)},
    cameraUltra: {lift: [0, 0, step(278)], highlight: 0.25 * hc + 0.4 * win(t, 316, 326, 5)},
    cameraTele: {lift: [0, 0, step(290)], highlight: 0.25 * hc + 0.4 * win(t, 328, 340, 5)},
    faceId: {lit: lit(5, hf)}, frontCamera: {visible: false},
    dotProjector: {...L.dotProjector, highlight: hf * (0.15 + 0.3 * win(t, 387, 398, 6) + 0.45 * sm((t - 417) / 8))},
    irCamera: {...L.irCamera, highlight: hf * (0.12 + 0.3 * win(t, 399, 412, 6))},
  })};
};
export const S03: React.FC<SceneProps> = ({t, W, H}) => {
  const cam = track(t, S03_STOPS), state = s03State(t);
  const v = internalsView({t, cam, pose: TILT, W: 1920, H: 1080, state});
  const p = (a: Parameters<typeof v.point>[0]) => v.point(a);
  const bat = p('battery'), tap = p('taptic'), sb = p('speakerBottom'), st = p('speakerTop'), cm = p('camerasMain'), cu = p('camerasUltra'), ct = p('camerasTele'), dp = p('dotProjector'), ir = p('irCamera');
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gy={44} />
        <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, t)} fx={{dof: {range: 4.5, blur: 7}, bloom: false}}>
          <Studio radius={8} main={1.2} fill={1.0} rim={1.2} top={1.5} target={S03_T0} />
          <PartsFloor pose={poseAt(TILT, t)} at={[-1, 0]} radius={9.5} />
          <PhoneInternals3D pose={poseAt(TILT, t)} {...state} />
        </Stage3D>
        <Lens W={1920} H={1080} t={t} seed={33} />
        <Plate x={1836} y={84} ox={1} oy={0} a={win(t, 30, 60, 7)} eyebrow="each module" title="One job" />
        <Plate x={1300} y={330} ox={0} oy={0.5} ax={bat.x + 250} ay={bat.y - 60} a={win(t, 68, 114, 7)} eyebrow="battery" title="Stores the power" color={GREEN} />
        <Plate x={tap.x} y={tap.y - 230} ax={tap.x} ay={tap.y - 60} a={win(t, 120, 202, 7)} eyebrow="Taptic Engine" title="Taps and clicks you feel" />
        <Plate x={960} y={84} oy={0} a={win(t, 209, 250, 6)} eyebrow="speakers" title="Stereo" />
        <Plate x={sb.x} y={sb.y - 190} ax={sb.x} ay={sb.y - 40} a={win(t, 224, 250, 6)} eyebrow="speaker" title="Left" size={40} />
        <Plate x={st.x} y={st.y - 190} ax={st.x} ay={st.y - 30} a={win(t, 233, 250, 6)} eyebrow="speaker" title="Right" size={40} />
        <Plate x={960} y={70} oy={0} a={win(t, 262, 362, 7)} eyebrow="three cameras" title="Look out the back" />
        <Plate x={cm.x - 250} y={cm.y - 30} ox={1} oy={0.5} ax={cm.x} ay={cm.y} a={win(t, 307, 362, 7)} eyebrow="main" title="48 MP" size={40} />
        <Plate x={cu.x - 250} y={cu.y + 60} ox={1} oy={0.5} ax={cu.x} ay={cu.y} a={win(t, 316, 362, 7)} eyebrow="ultra wide" title="48 MP" size={40} />
        <Plate x={ct.x + 300} y={ct.y - 150} ox={0} oy={0.5} ax={ct.x} ay={ct.y} a={win(t, 328, 362, 7)} eyebrow="telephoto" title="48 MP" size={40} />
        <Plate x={960} y={84} oy={0} a={sm((t - 370) / 8)} eyebrow="Face ID module" title="Waits for your face" />
        <Plate x={dp.x - 40} y={dp.y + 250} oy={0} ax={dp.x} ay={dp.y + 110} a={sm((t - 387) / 7)} title="Dot projector" size={36} />
        <Plate x={ir.x + 40} y={ir.y + 250} oy={0} ax={ir.x} ay={ir.y + 110} a={sm((t - 399) / 7)} title="Infrared camera" size={36} />
        <IllTag a={win(t, 372, 500, 10)} right top={84} text="illustration - parts after teardown" />
      </Frame>
    </AbsoluteFill>
  );
};

// =================================================================================================================
// S06 C2 MODEM - the C2 on the board -> one signal to a tower -> C1X vs C2 bars -> cut: US Pro Max, Qualcomm package
const S06_A: Stop[] = [
  {t0: -1, t1: 8, k: {yaw: 24, pitch: 40, dist: 7.4, tgt: flat([0.3, 0.85, -0.1])}},
  {t0: 34, t1: 98, k: {yaw: 14, pitch: 44, dist: 4.4, tgt: flat([1.2, 1.12, -0.04])}},
  {t0: 126, t1: 272, k: {yaw: 10, pitch: 46, dist: 5.0, tgt: flat([2.25, 1.0, -0.04])}},
];
const S06_B: Stop[] = [{t0: 272, t1: 412, k: {yaw: -30, pitch: 26, dist: 3.1, tgt: flat([1.3, 1.15, -0.04])}, d: {dist: 2.8, yaw: -24}}];
const CUT6 = 272;
/** a plain, unmarked package (box) riding on the flat board: phone-space centre, size */
const PlainPkg: React.FC<{t: number; c: V3; s: V3; opacity: number}> = ({t, c, s, opacity}) => {
  const mesh = useMemo(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({color: '#16181D', roughness: 0.46, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.4, transparent: true}));
    m.matrixAutoUpdate = false; m.castShadow = true; m.receiveShadow = true;
    return m;
  }, []);
  mesh.matrix.copy(poseMatrix(poseAt(FLAT, t))).multiply(new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(...s)));
  mesh.matrixWorldNeedsUpdate = true;
  (mesh.material as THREE.MeshPhysicalMaterial).opacity = opacity;
  mesh.visible = opacity > 0.01;
  return <primitive object={mesh} />;
};
const Tower: React.FC<{x: number; y: number; a: number; lit: number}> = ({x, y, a, lit}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: a}}>
    <defs><linearGradient id="s06-tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8E9AAE" /><stop offset="1" stopColor="#4A5466" /></linearGradient></defs>
    <g transform={`translate(${x} ${y + (1 - out3(a)) * 30})`}>
      <path d="M-46 250L-8 0H8L46 250Z" fill="none" stroke="url(#s06-tw)" strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((i) => { const y0 = 40 + i * 44, w0 = 8 + (y0 / 250) * 38, y1 = y0 + 44, w1 = 8 + (y1 / 250) * 38; return <path key={i} d={`M${-w0} ${y0}L${w1} ${y1}M${w0} ${y0}L${-w1} ${y1}`} stroke="#5D6879" strokeWidth={3} />; })}
      {[-1, 0, 1].map((k) => <rect key={k} x={k * 24 - 7} y={-6 + Math.abs(k) * 8} width={14} height={58} rx={4} fill={k === 0 ? '#C3CCDA' : '#9AA5B8'} transform={`rotate(${k * 14} ${k * 24} 20)`} />)}
      <circle cx={0} cy={-18} r={6} fill={lit > 0.5 ? CYAN : '#3A4558'} />
    </g>
    <text x={x} y={y + 300} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={26} letterSpacing="0.14em" fill={MUTE}>CELL TOWER</text>
  </svg>
);
const Bar: React.FC<{y: number; label: string; len: number; color: string; a: number; children?: React.ReactNode}> = ({y, label, len, color, a, children}) => (
  <div style={{position: 'absolute', left: 0, top: y, opacity: a, display: 'flex', alignItems: 'center'}}>
    <div style={{width: 92, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: label === 'C2' ? INK : '#9AA4B4'}}>{label}</div>
    <div style={{width: len, height: 34, borderRadius: 8, background: `linear-gradient(180deg, ${color}, ${color}AA)`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)'}} />
    {children}
  </div>
);
const ChipTile: React.FC<{name: string; note: string; a: number; hot?: boolean}> = ({name, note, a, hot}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: a, transform: `translateY(${(1 - out3(a)) * 14}px)`}}>
    <div style={{width: 92, height: 92, borderRadius: 12, background: hot ? 'linear-gradient(150deg, #2A3A52, #121A28)' : 'linear-gradient(150deg, #2B2F37, #15181E)', border: `2px solid ${hot ? CYAN : 'rgba(255,255,255,0.22)'}`,
                 display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: hot ? INK : '#AEB7C6', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)'}}>{name}</div>
    <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 28, color: hot ? INK : MUTE, whiteSpace: 'nowrap'}}>{note}</div>
  </div>
);
const ComparePanel: React.FC<{t: number}> = ({t}) => {
  const a = win(t, 104, 258, 10), L = 470;
  if (a <= 0.003) return null;
  const up1 = out3(seg(t, 166, 206)) * 0.56, up2 = out3(seg(t, 166, 188)), en1 = out3(seg(t, 200, 214)), en2 = out3(seg(t, 206, 226)) * 0.85;
  const pct = Math.round(15 * out3(seg(t, 212, 236)));
  const rowA = (at: number) => sm((t - at) / 8);
  return (
    <div style={{position: 'absolute', left: 1030, top: 120, width: 806, height: 660, opacity: Math.min(1, a * 1.4), transform: `translateX(${(1 - out3(a)) * 40}px)`,
                 borderRadius: 18, background: 'rgba(9,12,19,0.94)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: CYAN}}>COMPARED WITH LAST YEAR</div>
      <div style={{position: 'absolute', left: 40, top: 84, display: 'flex', gap: 56}}>
        <ChipTile name="C1X" note="last year" a={rowA(120)} />
        <ChipTile name="C2" note="this year" a={rowA(140)} hot />
      </div>
      <div style={{position: 'absolute', left: 40, top: 226, width: 726, height: 1, background: 'rgba(255,255,255,0.12)', opacity: rowA(160)}} />
      <div style={{position: 'absolute', left: 40, top: 250, width: 726}}>
        <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: MUTE, opacity: rowA(162)}}>UPLOADS</div>
        <Bar y={46} label="C1X" len={L * up1} color="#6D7787" a={rowA(164)} />
        <Bar y={98} label="C2" len={L * up2} color={CYAN} a={rowA(164)}>
          <div style={{marginLeft: 16, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: CYAN, opacity: sm((t - 180) / 8), whiteSpace: 'nowrap'}}>faster</div>
        </Bar>
      </div>
      <div style={{position: 'absolute', left: 40, top: 432, width: 726}}>
        <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: MUTE, opacity: rowA(198)}}>ENERGY USED</div>
        <Bar y={46} label="C1X" len={L * en1} color="#6D7787" a={rowA(200)} />
        <Bar y={98} label="C2" len={L * en2} color={GREEN} a={rowA(204)}>
          <div style={{marginLeft: 16, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: GREEN, opacity: sm((t - 212) / 6), fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>&#8722;{pct} %</div>
        </Bar>
        <div style={{position: 'absolute', left: 92, top: 152, whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 500, fontSize: 28, color: MUTE, opacity: sm((t - 240) / 8)}}>less energy</div>
      </div>
    </div>
  );
};
export const S06: React.FC<SceneProps> = ({t, W, H}) => {
  const B = t >= CUT6;
  const cam = track(t, B ? S06_B : S06_A);
  const c2h = B ? 0.3 * (1 - sm((t - 276) / 10)) : 0.55 * sm((t - 20) / 10);
  const swapUp = io(seg(t, 340, 354)), swapOut = io(seg(t, 348, 368)), swapIn = out3(seg(t, 357, 375));
  const state: InternalsState = {parts: only(['board'], {c2: {highlight: c2h, lift: B ? [3.4 * swapOut, 0, 0.5 * swapUp] : 0.06 * io(seg(t, 18, 34)), opacity: B ? 1 - sm((t - 362) / 6) : 1}, a20Pro: {lit: 0.8}})};
  const v = internalsView({t, cam, pose: FLAT, W: 1920, H: 1080, state});
  const c2 = v.point('c2'), pkg = v.on('boardTop', [1.2, 1.12, -0.04]);
  const sig = seg(t, 66, 92);
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gy={48} />
        <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, t)} fx={{dof: {range: B ? 1.6 : 3.0, blur: 8}}}>
          <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} />
          {B ? <PlainPkg t={t} c={[1.2, 1.12, -0.06 + 0.8 * (1 - swapIn)]} s={[0.62, 0.62, 0.044]} opacity={sm((t - 357) / 6)} /> : null}
          {B ? <PlainPkg t={t} c={[1.74, 1.22, -0.064 + 0.8 * (1 - swapIn)]} s={[0.34, 0.34, 0.036]} opacity={sm((t - 357) / 6)} /> : null}
        </Stage3D>
        <Lens W={1920} H={1080} t={t} seed={36} />
        {!B ? (
          <>
            <Tower x={1560} y={150} a={win(t, 56, 104, 10)} lit={sm((t - 90) / 4)} />
            <Packet a={[c2.x + 40, c2.y - 30]} b={[1520, 200]} p={sig} color={CYAN} />
            <Plate x={c2.x} y={c2.y - 150} ax={c2.x} ay={c2.y} a={win(t, 22, 272, 8)} eyebrow={t < 40 ? 'modem' : "Apple's own 5G modem"} title="C2" />
          </>
        ) : (
          <>
            <Plate x={110} y={84} ox={0} oy={0} a={sm((t - 275) / 8)} title="One exception" size={40} color={GOLD} />
            <Plate x={110} y={196} ox={0} oy={0} a={sm((t - 312) / 8)} eyebrow="in the" title="United States" color={GOLD}>
              <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 32, color: MUTE, marginTop: 6, opacity: sm((t - 338) / 8)}}>iPhone 18 Pro Max</div>
            </Plate>
            <Plate x={pkg.x} y={pkg.y - 170} ax={pkg.x} ay={pkg.y} a={sm((t - 374) / 7)} eyebrow="modem" title="Qualcomm" color="#C9D3E4" />
          </>
        )}
        <ComparePanel t={t} />
        <IllTag right top={B ? 84 : 800} a={B ? sm((t - 276) / 8) : win(t, 112, 256, 8)} text="illustration - packages drawn generic" />
      </Frame>
    </AbsoluteFill>
  );
};

// =================================================================================================================
// S07 N1 WIRELESS - the N1 module, then ONE signal at a time to a router, earbuds, a smart-home hub (one tidy column)
const S07_STOPS: Stop[] = [
  {t0: -1, t1: 6, k: {yaw: -20, pitch: 42, dist: 7.6, tgt: flat([0, 0.7, -0.1])}},
  {t0: 32, t1: 88, k: {yaw: -8, pitch: 46, dist: 3.5, tgt: flat([-1.3, -0.2, -0.16])}},
  {t0: 110, t1: 308, k: {yaw: -3, pitch: 50, dist: 4.1, tgt: flat([-0.55, -0.42, -0.16])}, d: {dist: 3.9, yaw: -1}},
];
export const S07_END: Ob = obAt(9999, S07_STOPS);
const Router: React.FC<{lit: number}> = ({lit}) => (
  <g>
    <defs><linearGradient id="s07-rt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8D97A8" /><stop offset="1" stopColor="#4A5262" /></linearGradient></defs>
    <rect x={-48} y={-70} width={12} height={74} rx={6} fill="#6B7586" transform="rotate(-10 -42 4)" />
    <rect x={36} y={-70} width={12} height={74} rx={6} fill="#6B7586" transform="rotate(10 42 4)" />
    <rect x={-80} y={0} width={160} height={46} rx={12} fill="url(#s07-rt)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
    <rect x={-74} y={3} width={148} height={6} rx={3} fill="rgba(255,255,255,0.12)" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-42 + i * 20} cy={28} r={4.5} fill={lit > (i + 1) / 5 ? '#5CC8FF' : '#2A303B'} />)}
  </g>
);
const Buds: React.FC<{lit: number}> = ({lit}) => (
  <g>
    <defs><linearGradient id="s07-bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F2F5F9" /><stop offset="1" stopColor="#9AA3B1" /></linearGradient></defs>
    <rect x={-62} y={-48} width={124} height={96} rx={40} fill="url(#s07-bd)" />
    <path d="M-60 -12H60" stroke="rgba(40,48,60,0.45)" strokeWidth={2} />
    <rect x={-12} y={-46} width={24} height={4} rx={2} fill="rgba(255,255,255,0.7)" />
    <circle cx={0} cy={14} r={4.5} fill={lit > 0.5 ? '#9C8CFF' : '#6B7280'} />
  </g>
);
const Hub: React.FC<{lit: number}> = ({lit}) => (
  <g>
    <defs><linearGradient id="s07-hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9099AA" /><stop offset="1" stopColor="#4A5262" /></linearGradient></defs>
    <path d="M-56 -20C-56 -52 56 -52 56 -20V30C56 46 -56 46 -56 30Z" fill="url(#s07-hb)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.5} />
    <ellipse cx={0} cy={-26} rx={50} ry={12} fill="#596273" stroke={lit > 0.5 ? '#4FE0A8' : '#C3CCDA'} strokeWidth={4} />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={-40 + (i % 9) * 10} cy={4 + Math.floor(i / 9) * 12} r={2.2} fill="rgba(0,0,0,0.45)" />)}
  </g>
);
const RADIOS = [
  {start: 104, arrive: 147, end: 172, eyebrow: 'for your router', title: 'Wi-Fi 7', color: '#5CC8FF', Icon: Router},
  {start: 174, arrive: 206, end: 249, eyebrow: 'for your earbuds', title: 'Bluetooth 6', color: '#9C8CFF', Icon: Buds},
  {start: 251, arrive: 289, end: 999, eyebrow: 'for your smart home', title: 'Thread', color: '#4FE0A8', Icon: Hub},
];
const ROW_X = 1150, ROW_Y = 352, ROW_H = 150, ROW_GAP = 14;
export const S07: React.FC<SceneProps> = ({t, W, H}) => {
  const cam = track(t, S07_STOPS);
  const pulse = RADIOS.reduce((s, r) => s + win(t, r.start + 2, r.start + 14, 5), 0);
  const state: InternalsState = {parts: only(['board'], {n1: {highlight: 0.5 * sm((t - 18) / 10) + 0.4 * pulse}, a20Pro: {lit: 0.8}})};
  const v = internalsView({t, cam, pose: FLAT, W: 1920, H: 1080, state});
  const n1 = v.point('n1'), edge = v.on('n1', [-1.54 + 0.42, -0.06, -0.16]);
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gy={48} />
        <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, t)} fx={{dof: {range: 3.0, blur: 8}, bloom: false}}>
          <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} />
        </Stage3D>
        <Lens W={1920} H={1080} t={t} seed={37} />
        <Plate x={n1.x} y={n1.y + 230} oy={0} ax={n1.x} ay={n1.y + 40} a={sm((t - 20) / 8)} eyebrow={t < 41 ? 'wireless' : "Apple's own wireless chip"} title="N1" />
        {RADIOS.map((r, i) => {
          const a = sm((t - r.start) / 8), lit = sm((t - r.arrive) / 6), dim = sm((t - r.end) / 10), y = ROW_Y + i * (ROW_H + ROW_GAP), Icon = r.Icon;
          if (a <= 0.003) return null;
          return (
            <React.Fragment key={i}>
              <Packet a={[edge.x + 30, edge.y - 10]} b={[ROW_X - 36, y + ROW_H / 2]} p={seg(t, r.start + 8, r.arrive)} color={r.color} />
              <div style={{position: 'absolute', left: ROW_X, top: y, width: 686, height: ROW_H, opacity: a * (1 - 0.5 * dim), transform: `translateX(${(1 - out3(a)) * 30}px)`,
                           borderRadius: 18, background: 'rgba(9,12,19,0.94)', border: `1.5px solid ${lit > 0.5 && dim < 0.5 ? r.color + 'AA' : 'rgba(255,255,255,0.14)'}`, boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
                <svg width={200} height={ROW_H} style={{position: 'absolute', left: 8, top: 0}}><g transform={`translate(100 ${ROW_H / 2 + 6}) scale(0.82)`}><Icon lit={lit} /></g></svg>
                <div style={{position: 'absolute', left: 214, top: 24, fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', textTransform: 'uppercase', color: r.color, whiteSpace: 'nowrap'}}>{r.eyebrow}</div>
                <div style={{position: 'absolute', left: 212, top: 58, fontFamily: FONT, fontWeight: 700, fontSize: 56, color: INK, whiteSpace: 'nowrap'}}>{r.title}</div>
              </div>
            </React.Fragment>
          );
        })}
      </Frame>
    </AbsoluteFill>
  );
};


// =================================================================================================================
// S08 SUPPORT CHIPS - helpers light -> PMIC: one battery into voltage bars -> sandwich opens, storage fills ->
// push onto the A20 Pro lid, lid to glass -> cut: the 2D die, the Secure Enclave walled off with a lock -> pull back
const S08_STOPS: Stop[] = [
  {t0: -1, t1: 4, k: S07_END, d: S07_END},
  {t0: 38, t1: 80, k: {yaw: 12, pitch: 44, dist: 6.8, tgt: flat([0.1, 0.8, -0.1])}},
  {t0: 102, t1: 210, k: {yaw: 14, pitch: 46, dist: 3.9, tgt: flat([-0.7, 1.1, -0.05])}},
  {t0: 240, t1: 360, k: {yaw: 22, pitch: 34, dist: 7.0, tgt: flat([-1.0, 1.45, 0.3])}},
  {t0: 426, t1: 452, k: {yaw: 8, pitch: 62, dist: 2.4, tgt: flat([-0.16, 0.94, -0.02])}},
];
const CUT8 = 450;
const PHOTO = [['#FF7A3D', '#FFD36B'], ['#1B2B7A', '#37C8FF'], ['#0FB6A8', '#B8FFEA'], ['#FF4F8B', '#FFC2A8'], ['#6C5BFF', '#C8D4FF'], ['#FFB020', '#FFF0A8']];
const VoltPanel: React.FC<{t: number}> = ({t}) => {
  const a = win(t, 100, 214, 10);
  if (a <= 0.003) return null;
  const chg = sm((t - 112) / 16), H0 = [0.92, 0.64, 0.44, 0.78], AT = [162, 176, 184, 192], LB = ['CPU', 'GPU', 'Memory', 'Radios'];
  return (
    <div style={{position: 'absolute', left: 1060, top: 130, width: 760, height: 590, opacity: Math.min(1, a * 1.4), transform: `translateX(${(1 - out3(a)) * 40}px)`,
                 borderRadius: 18, background: 'rgba(9,12,19,0.95)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: CYAN}}>POWER CHIPS</div>
      <div style={{position: 'absolute', left: 40, top: 66, fontFamily: FONT, fontWeight: 700, fontSize: 42, color: INK, whiteSpace: 'nowrap'}}>One battery, exact voltages</div>
      <svg width={760} height={460} style={{position: 'absolute', left: 0, top: 130}}>
        <g opacity={sm((t - 110) / 8)}>
          <rect x={40} y={110} width={110} height={220} rx={18} fill="none" stroke="#C9D3E4" strokeWidth={5} />
          <rect x={75} y={96} width={40} height={14} rx={4} fill="#C9D3E4" />
          <rect x={52} y={122 + 196 * (1 - chg)} width={86} height={196 * chg} rx={10} fill={GREEN} />
          <text x={95} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} fill={INK}>1 battery</text>
          <path d="M188 200l26 20-26 20" fill="none" stroke={MUTE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={sm((t - 148) / 8)} />
        </g>
        {H0.map((h, i) => {
          const g = out3(seg(t, AT[i] - 4, AT[i] + 10)), x = 250 + i * 126, hh = 230 * h * g;
          return (
            <g key={i} opacity={sm((t - AT[i] + 6) / 6)}>
              <rect x={x} y={330 - hh} width={80} height={hh} rx={8} fill={i % 2 ? '#3FA8E8' : CYAN} />
              <rect x={x} y={330 - hh} width={80} height={6} rx={3} fill="rgba(255,255,255,0.55)" />
              <text x={x + 40} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={26} fill={INK}>{LB[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
const Tiles: React.FC<{t: number}> = ({t}) => (
  <div style={{marginTop: 14}}>
    {[0, 1].map((row) => (
      <div key={row} style={{display: 'flex', alignItems: 'center', gap: 9, marginTop: 10}}>
        <div style={{width: 112, fontFamily: FONT, fontWeight: 600, fontSize: 28, color: INK, opacity: sm((t - (row ? 330 : 308)) / 6)}}>{row ? 'Apps' : 'Photos'}</div>
        {Array.from({length: 5}).map((_, k) => {
          const i = row * 6 + k, at = (row ? 332 : 310) + k * 3.5, a = sm((t - at) / 6), ph = !row, c = PHOTO[i % 6];
          return (
            <div key={k} style={{width: 58, height: 58, borderRadius: ph ? 8 : 16, opacity: a, transform: `translateY(${(1 - out3(a)) * -18}px)`, position: 'relative', overflow: 'hidden', flex: 'none',
                                 background: ph ? `linear-gradient(150deg, ${c[0]}, ${c[1]})` : `linear-gradient(160deg, ${c[1]}, ${c[0]})`, border: '1px solid rgba(255,255,255,0.2)'}}>
              {ph ? <div style={{position: 'absolute', left: -6, right: -6, bottom: -10, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.3)'}} />
                  : <div style={{position: 'absolute', left: 17, top: 17, width: 24, height: 24, borderRadius: k % 2 ? 12 : 5, border: '4px solid rgba(255,255,255,0.9)'}} />}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);
const KeyGlyph: React.FC = () => (
  <svg width={90} height={40} style={{display: 'block', marginTop: 10}}><circle cx={20} cy={20} r={14} fill="none" stroke={GOLD} strokeWidth={6} /><path d="M34 20H84M70 20v12M80 20v9" stroke={GOLD} strokeWidth={6} strokeLinecap="round" /></svg>
);
const DieShot: React.FC<{t: number}> = ({t}) => {
  const p = io(seg(t, 492, 534)), Z = lerp(1.75, 0.62, p) * (1 + 0.03 * sm(seg(t, 450, 492))) * (1 - 0.02 * sm(seg(t, 534, 556)));
  const cx = lerp(1139, 1060, p), cy = lerp(915, 540, p);
  const S = (x: number, y: number) => [960 + (x - cx) * Z, 470 + (y - cy) * Z];
  const va = sm((t - 450) / 12), lock = io(seg(t, 482, 492)), r = out3(seg(t, 452, 468));
  const B = {x: 160 + 886, y: 40 + 820, w: 186, h: 110};
  const [sx, sy] = S(B.x + B.w / 2, B.y - 14);
  return (
    <>
      <Backdrop gy={46} a={0.22} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="s08-sub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1C2A26" /><stop offset="1" stopColor="#0C1412" /></linearGradient></defs>
        <g transform={`translate(960 470) scale(${Z}) translate(${-cx} ${-cy})`}>
          <rect x={90} y={-30} width={1740} height={1140} rx={40} fill="url(#s08-sub)" stroke="rgba(200,220,210,0.25)" strokeWidth={4} />
          <DieFloorplan id="s08die" x={160} y={40} w={1600} h={1000} detail={2} />
          <path fillRule="evenodd" fill="#03050A" opacity={0.55 * va} d={`M160 40h1600v1000h-1600Z M${B.x} ${B.y}h${B.w}v${B.h}h${-B.w}Z`} />
          <g transform={`translate(${-5 * r} ${-9 * r})`}>
            <rect x={B.x + 6} y={B.y + 12} width={B.w} height={B.h} rx={6} fill="#000" opacity={0.5 * r} />
            <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={6} fill="none" stroke="#D7DEE8" strokeWidth={9} opacity={va} />
            <rect x={B.x + 10} y={B.y + 10} width={B.w - 20} height={B.h - 20} rx={3} fill="none" stroke="#5E6878" strokeWidth={3} opacity={va} />
            <g transform={`translate(${B.x + B.w / 2} ${B.y + B.h / 2 + 4}) scale(${Math.pow(1.75 / Z, 0.55)})`} opacity={va}>
              <path d={`M-13 ${-8 - 12 * (1 - lock)}v-10a13 13 0 0 1 26 0v${10 + 12 * (1 - lock) * 0}`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
              <rect x={-20} y={-10} width={40} height={30} rx={5} fill={GOLD} />
              <circle cx={0} cy={4} r={4} fill="#3A2A08" />
            </g>
          </g>
        </g>
      </svg>
      <Plate x={lerp(sx, 1466, p)} y={lerp(sy - 24 * Z, S(B.x, B.y + B.h / 2)[1], p)} ox={lerp(0.5, 0, p)} oy={lerp(1, 0.5, p)} ax={lerp(sx, S(B.x + B.w, 0)[0] + 6, p)} ay={lerp(sy + 6, S(0, B.y + B.h / 2)[1], p)}
             a={sm((t - 452) / 8)} eyebrow="a vault in the chip" title="Secure Enclave" color={GOLD} size={lerp(46, 40, p)} />
      <Plate x={1466} y={150} ox={0} oy={0} a={sm((t - 508) / 8)} eyebrow="inside the" title="A20 Pro" color={GOLD} />
    </>
  );
};
export const S08: React.FC<SceneProps> = ({t, W, H}) => {
  const B = t >= CUT8;
  const cam = track(Math.min(t, CUT8 - 0.01), S08_STOPS);
  const hp = (at: number) => 0.4 * sm((t - at) / 8) * (1 - sm((t - 84) / 12));
  const open = 0.78 * io(seg(t, 232, 290)) * (1 - io(seg(t, 354, 404)));
  const state: InternalsState = {boardOpen: open, lidGlass: io(seg(t, 430, 449)), parts: only(['board'], {
    pmic: {highlight: Math.max(hp(40), 0.6 * win(t, 86, 214, 8))}, c2: {highlight: hp(45)}, n1: {highlight: hp(50)},
    storage: {highlight: 0.6 * win(t, 262, 360, 10) + 0.3 * win(t, 306, 318, 5) + 0.3 * win(t, 330, 342, 5)}, a20Pro: {lit: lerp(1, 0.65, win(t, 30, 380, 12)), highlight: 0.3 * sm((t - 400) / 20)},
  })};
  const v = internalsView({t, cam, pose: FLAT, W: 1920, H: 1080, state});
  const pm = v.point('pmic'), sto = v.point('storage');
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        {B ? <DieShot t={t} /> : (
          <>
            <Backdrop gy={48} />
            <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, t)} fx={{dof: {range: t > 400 ? 1.4 : 3.0, blur: 8}}}>
              <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
              <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} />
            </Stage3D>
            <Plate x={110} y={96} ox={0} oy={0} a={win(t, 44, 84, 8)} eyebrow="around them" title="The quiet helpers" />
            <Plate x={pm.x} y={pm.y - 140} ax={pm.x} ay={pm.y} a={win(t, 88, 214, 8)} eyebrow="power chips" title="PMIC" size={38} />
            <VoltPanel t={t} />
            <Plate x={84} y={84} ox={0} oy={0} a={win(t, 228, 356, 8)} eyebrow="storage chip" title="Inside the sandwich" color={CYAN} size={40} minW={440}>
              <div style={{height: 150 * io(seg(t, 298, 312)), overflow: 'hidden'}}><Tiles t={t} /></div>
            </Plate>
            <Plate x={110} y={96} ox={0} oy={0} a={win(t, 396, 450, 6)} eyebrow="your most private" title="Keys" color={GOLD}><KeyGlyph /></Plate>
          </>
        )}
        <Lens W={1920} H={1080} t={t} seed={38} />
        <IllTag right={!B} top={B ? 56 : 800} a={B ? sm((t - 530) / 10) : win(t, 10, 92, 8)} text="illustration - positions not to scale" />
      </Frame>
    </AbsoluteFill>
  );
};

// =================================================================================================================
// S10 HANDOFF - five heroes in a row (one per word) -> cut: the board, everything serves the A20 Pro, ON TIME plate ->
// one continuous eased push into the A20 Pro until the 2D die fills the frame (Act 3 opens on the die)
// roll call: the open phone seen from above; on each word the named part rises out of its seat to the camera (so even
// a 9 mm chip is a full-size hero), holds, and sinks back as the next one rises. One slow dolly, no cuts.
const RC_CAM: Ob = {yaw: 90, pitch: 58, dist: 17, tgt: flat([0, -0.3, 0])};
const RC_END: Ob = {...RC_CAM, yaw: 86, dist: 16.2};
const RC_PINV = poseMatrix(poseAt(FLAT, 0)).invert();
const P = INTERNAL_POINTS;
const RC: {name: string; at: number; c: V3; d: number; up?: number}[] = [
  {name: 'Battery', at: 4, c: [0, -1.77, 0], d: 14.4},
  {name: 'Modem', at: 21, c: [1.38, 1.14, P.c2[2]], d: 3.3},
  {name: 'Radios', at: 36, c: P.n1, d: 2.7},
  {name: 'Cameras', at: 53, c: mid(P.camerasMain, P.camerasUltra, P.camerasTele), d: 13.5, up: 0.09},
  {name: 'Vault', at: 70, c: P.a20Pro, d: 3.7},
];
const rcW = (i: number, t: number) => { const n = RC[i + 1]; return io(seg(t, RC[i].at - 8, RC[i].at + 3)) * (n ? 1 - io(seg(t, n.at - 8, n.at + 3)) : 1); };
const DIEC: V3 = [-0.374, 0.94, -0.036];
const S10_BOARD: Stop[] = [
  {t0: 92, t1: 258, k: {yaw: 18, pitch: 42, dist: 7.0, tgt: flat([0.15, 0.8, -0.1])}, d: {yaw: 12, dist: 6.3}},
  {t0: 404, t1: 436, k: {yaw: 90, pitch: 89.4, dist: 1.0, tgt: flat(DIEC)}, d: {yaw: 90, dist: 0.92}},
];
const CUT10 = 92;
const FrameCard: React.FC<{a: number}> = ({a}) => (
  <div style={{width: 150, height: 96, borderRadius: 12, overflow: 'hidden', opacity: a, transform: `translateX(${(1 - out3(a)) * -40}px)`, background: 'linear-gradient(150deg, #1B2B7A, #37C8FF)', border: '2px solid rgba(255,255,255,0.35)', position: 'relative', flex: 'none'}}>
    <div style={{position: 'absolute', left: 12, top: 12, width: 70, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.85)'}} />
    <div style={{position: 'absolute', left: 12, top: 30, width: 46, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.5)'}} />
    <div style={{position: 'absolute', left: -10, right: -10, bottom: -18, height: 50, borderRadius: '50%', background: 'rgba(5,10,40,0.45)'}} />
  </div>
);
export const S10: React.FC<SceneProps> = ({t, W, H}) => {
  const A = t < CUT10;
  if (A) {
    const o = mixOb(RC_CAM, RC_END, sm(seg(t, 0, CUT10)));
    const key: OrbitKey = {t: 0, yaw: o.yaw, pitch: o.pitch, dist: o.dist, tgt: o.tgt, fov: 26, roll: 0};
    const camera = makeCamera(camAt([key], 0), 16 / 9);
    camera.updateMatrixWorld(true);
    const w = RC.map((_, i) => rcW(i, t));
    const heroW = RC.map((r) => new THREE.Vector3(0, (r.up ?? 0.02) * r.d, -r.d).applyMatrix4(camera.matrixWorld));
    const lifts = RC.map((r, i): V3 => { const h = heroW[i].clone().applyMatrix4(RC_PINV); return [(h.x - r.c[0]) * w[i], (h.y - r.c[1]) * w[i], (h.z - r.c[2]) * w[i]]; });
    const sw = w.reduce((s, x) => s + x, 0), rest = Math.max(0, 1 - sw), den = sw + rest;
    const focus = [0, 1, 2].map((ax) => (RC.reduce((s, r, i) => s + w[i] * (lerp(o.tgt[ax], heroW[i].getComponent(ax), 1)), 0) + rest * o.tgt[ax]) / den) as V3;
    const cam: OrbitKey[] = [{...key, focus}];
    const st = (i: number) => ({lift: lifts[i], highlight: 0.3 * w[i], lit: 0.5 + 0.5 * w[i]});
    const state: InternalsState = {parts: only(['chassis', 'battery', 'board', 'cameras', 'taptic', 'speakerBottom', 'speakerTop'], {
      chassis: {lit: 0.55}, taptic: {lit: 0.5}, speakerBottom: {lit: 0.5}, speakerTop: {lit: 0.5},
      boardTop: {lit: 0.5}, boardBottom: {lit: 0.5}, interposer: {lit: 0.5}, pmic: {lit: 0.5}, storage: {lit: 0.5},
      battery: {...st(0), active: 0.85}, c2: st(1), n1: st(2), cameras: st(3), a20Pro: st(4),
    })};
    return (
      <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
        <Frame W={W}>
          <Backdrop gy={46} />
          <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, 0)} fx={{dof: {range: 2.4, blur: 7}, bloom: false}}>
            <Studio radius={7} main={1.2} fill={1.2} rim={1.0} top={1.2} target={flat([0, 0, 0])} />
            <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} highlightColor="#BFD6FF" />
          </Stage3D>
          <Lens W={1920} H={1080} t={t} seed={40} />
          {RC.map((r, i) => {
            const a = sm((t - r.at + 3) / 6);
            if (a <= 0.003) return null;
            return (
              <div key={r.name} style={{position: 'absolute', left: 960 + (i - 2) * 300, top: 62, transform: `translateX(-50%) translateY(${(1 - out3(a)) * -10}px)`, opacity: a * (0.55 + 0.45 * Math.max(w[i], i === 4 ? 1 : 0)),
                                        padding: '10px 24px 12px', borderRadius: 12, background: 'rgba(9,12,19,0.9)', border: `1.5px solid ${w[i] > 0.5 ? GOLD : 'rgba(255,255,255,0.14)'}`,
                                        fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>{r.name}</div>
            );
          })}
        </Frame>
      </AbsoluteFill>
    );
  }
  const cam = track(t, S10_BOARD);
  const push = q5(seg(t, 258, 404));
  const hp = (at: number) => 0.45 * sm((t - at) / 6) * (1 - sm((t - 128) / 10));
  const dimO = sm((t - 128) / 14);
  const state: InternalsState = {lidGlass: io(seg(t, 263, 305)), parts: only(['board'], {
    c2: {highlight: hp(100), lit: 1 - 0.65 * dimO}, n1: {highlight: hp(106), lit: 1 - 0.65 * dimO}, pmic: {highlight: hp(112), lit: 1 - 0.65 * dimO},
    boardTop: {lit: 1 - 0.55 * dimO}, boardBottom: {lit: 1 - 0.55 * dimO}, interposer: {lit: 1 - 0.55 * dimO},
    a20Pro: {highlight: 0.5 * sm((t - 140) / 10) * (1 - sm((t - 244) / 18))},
  })};
  const v = internalsView({t, cam, pose: FLAT, W: 1920, H: 1080, state});
  const a20 = v.point('a20Pro');
  const x0 = DIEC[0] - 0.2665, x1 = DIEC[0] + 0.2665, y0 = DIEC[1] - 0.41, y1 = DIEC[1] + 0.41;
  const q = [v.on('a20Pro', [x0, y0, -0.035]), v.on('a20Pro', [x0, y1, -0.035]), v.on('a20Pro', [x1, y1, -0.035]), v.on('a20Pro', [x1, y0, -0.035])];
  const dieA = sm((t - 296) / 36);
  const pa = win(t, 172, 252, 8);
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gy={48} />
        <Stage3D t={t} W={1920} H={1080} cam={camAt(cam, t)} fx={{dof: push > 0.15 ? false : {range: 3.0, blur: 8}, bloom: false}}>
          <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} highlightColor={GOLD} />
        </Stage3D>
        {dieA > 0.003 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transformOrigin: '0 0', transform: quadMatrix3d(1600, 1000, q), opacity: dieA}}>
            <svg width={1600} height={1000}><DieFloorplan id="s10die" x={0} y={0} w={1600} h={1000} detail={2} shift={0.3 + 0.55 * seg(t, 330, 432)} /></svg>
          </div>
        ) : null}
        <Lens W={1920} H={1080} t={t} seed={41} />
        <Plate x={a20.x} y={a20.y - 160} ax={a20.x} ay={a20.y} a={win(t, 141, 252, 8)} eyebrow="every part serves" title="One chip" color={GOLD} />
        <Plate x={1240} y={130} ox={0} oy={0} a={pa} eyebrow="your next frame" title="" color={GREEN}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 8}}>
            <FrameCard a={sm((t - 203) / 8)} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: GREEN, opacity: sm((t - 227) / 6), transform: `translateY(${(1 - out3(seg(t, 227, 235))) * 10}px)`}}>ON TIME</div>
          </div>
        </Plate>
      </Frame>
    </AbsoluteFill>
  );
};

