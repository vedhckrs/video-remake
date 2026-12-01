// Act 2 group "inside" (design frames @30):
// S01 Inside         - continues Act 1's push: dark interior -> grazing dolly -> parts wake one by one | CUT | top-down, labels
// S02 Layer by layer - top-down (= S01's last frame) -> one eased move to the exploded stack, a label per layer -> the
//                      stack closes, the phone stands up and its display shows a live feed
// S04 The logic board - lift out -> hinge open -> two boards / contact ring -> footprint saved -> A20 Pro on the outside
//                      face, vapor chamber lowers onto it
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, PhoneShot, Stage3D, Studio, explodeShell, innardsPoint, internalsView, orbitPos, phoneView, poseAt, type CamKey, type InternalsState, type OrbitKey, type PoseKey, type Px, type V3} from '../../../src/kit/cine3d';
import {SiLens} from '../../../src/kit/explainer/silicon';
import {FONT} from '../../../src/kit/explainer/stage';
import type {Beat} from '../../../src/kit/explainer/world';

// ---- small maths ---------------------------------------------------------------------------------------------------------
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const sm = (q: number) => { const c = cl(q); return c * c * (3 - 2 * c); };
const q5 = (q: number) => { const c = cl(q); return c * c * c * (c * (c * 6 - 15) + 10); };
const out3 = (q: number) => 1 - Math.pow(1 - cl(q), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bell = (t: number, at: number, up: number, down: number) => (t < at ? sm(seg(t, at - up, at)) : 1 - sm(seg(t, at, at + down)));
const clean = (s: string | undefined) => (s ?? '').toLowerCase().replace(/[^a-z0-9']/g, '');
/** design frame of the n-th occurrence of a spoken word (fallback: the planned frame) */
const wd = (beats: Beat[], word: string, d: number, n = 0) => beats.filter((b) => clean((b as {word?: string; w?: string}).word ?? (b as {w?: string}).w) === word)[n]?.t ?? d;
type Parts = NonNullable<InternalsState['parts']>;
const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
/** phone-space point -> world for the flat pose (back up, top of the phone away from the camera at yaw 0) */
const flat = (p: V3): V3 => [p[0], p[2], -p[1]];

/** orbit target moved in SCREEN space so the content lands where the layout wants it: fx > 0 moves the content left by
 *  fx x half the frame width, fy > 0 moves it up by fy x half the frame height (at the target's depth) */
const reframe = (yaw: number, pitch: number, dist: number, fov: number, tgt: V3, fx: number, fy: number, aspect = 16 / 9): V3 => {
  const D = Math.PI / 180, cp = Math.cos(pitch * D);
  const back: V3 = [Math.sin(yaw * D) * cp, Math.sin(pitch * D), Math.cos(yaw * D) * cp];          // target -> camera
  const fw: V3 = [-back[0], -back[1], -back[2]];
  let r: V3 = [fw[1] * 0 - fw[2] * 1, fw[2] * 0 - fw[0] * 0, fw[0] * 1 - fw[1] * 0];               // fw x up(0,1,0)
  const rl = Math.hypot(r[0], r[1], r[2]) || 1; r = [r[0] / rl, r[1] / rl, r[2] / rl];
  const up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]];
  const hh = dist * Math.tan((fov * D) / 2), hw = hh * aspect;
  return [tgt[0] + r[0] * fx * hw - up[0] * fy * hh, tgt[1] + r[1] * fx * hw - up[1] * fy * hh, tgt[2] + r[2] * fx * hw - up[2] * fy * hh];
};

// ---- the film's look: studio backdrop, lens, callout plate ----------------------------------------------------------------
const Backdrop: React.FC<{at?: [number, number]; level?: number}> = ({at = [50, 45], level = 1}) => (
  <AbsoluteFill style={{background: '#03050A'}}>
    <AbsoluteFill style={{opacity: level, background: `radial-gradient(ellipse 78% 74% at ${at[0]}% ${at[1]}%, #14264C 0%, #0A1328 40%, #04060C 80%)`}} />
  </AbsoluteFill>
);
const Lens: React.FC<{W: number; H: number; t: number; seed: number}> = ({W, H, t, seed}) => <SiLens W={W} H={H} t={t} blur={0} vignette={0.62} dust={0} tint="#6FA8FF" seed={seed} grain={0.45} />;
const CY = '#62E0FF';

/** dark glass plate: small tracked eyebrow + bold title. (x, y) = top-left in 1920 px; `a` 0..1 lands it */
const Plate: React.FC<{u: number; x: number; y: number; w?: number; eyebrow: string; title: string; a: number; on?: number; color?: string; from?: 'left' | 'right' | 'up' | 'down'}> = ({u, x, y, w, eyebrow, title, a, on = 1, color = CY, from = 'right'}) => {
  if (a <= 0.01) return null;
  const k = out3(a), d = (1 - k) * 26 * u, dx = from === 'right' ? d : from === 'left' ? -d : 0, dy = from === 'down' ? d : from === 'up' ? -d : 0;
  return (
    <div style={{position: 'absolute', left: x * u, top: y * u, width: w ? w * u : undefined, boxSizing: 'border-box', padding: `${11 * u}px ${20 * u}px ${12 * u}px`, borderRadius: 12 * u, opacity: cl(a * 1.6) * lerp(0.5, 1, on),
                 transform: `translate(${dx}px, ${dy}px)`, background: 'linear-gradient(160deg, rgba(22,30,46,0.9), rgba(7,10,17,0.9))', border: `${1.5 * u}px solid rgba(150,200,255,${lerp(0.22, 0.55, on)})`,
                 boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.5)`, fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{fontSize: 26 * u, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color, lineHeight: 1.2}}>{eyebrow}</div>
      <div style={{fontSize: 38 * u, fontWeight: 700, color: '#F3F6FB', lineHeight: 1.22}}>{title}</div>
    </div>
  );
};
/** short thin leader: anchor dot -> plate edge (one elbow) */
const Leader: React.FC<{u: number; from: {x: number; y: number}; to: [number, number]; a: number; color?: string; elbow?: 'h' | 'v'}> = ({u, from, to, a, color = CY, elbow = 'h'}) => {
  if (a <= 0.01) return null;
  const tx = to[0] * u, ty = to[1] * u, mid = elbow === 'h' ? `L${lerp(from.x, tx, 0.5)} ${from.y}L${lerp(from.x, tx, 0.5)} ${ty}` : `L${from.x} ${ty}`;
  return (
    <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', opacity: cl(a * 1.5)}}>
      <path d={`M${from.x} ${from.y}${mid}L${tx} ${ty}`} fill="none" stroke={color} strokeOpacity={0.75} strokeWidth={2 * u} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sm(a)} />
      <circle cx={from.x} cy={from.y} r={6 * u * cl(a * 2)} fill="#0A0F18" stroke={color} strokeWidth={2.5 * u} />
    </svg>
  );
};
const IllTag: React.FC<{u: number; a: number; text: string; x?: number; y?: number}> = ({u, a, text, x = 84, y = 62}) => (
  <div style={{position: 'absolute', left: x * u, top: y * u, opacity: a * 0.9, fontFamily: FONT, fontSize: 23 * u, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#9FB2CC', whiteSpace: 'nowrap',
               padding: `${6 * u}px ${14 * u}px`, borderRadius: 8 * u, border: `${1.5 * u}px solid rgba(150,200,255,0.28)`, background: 'rgba(7,10,17,0.7)'}}>
    <span style={{color: '#E6ECF6', fontWeight: 600}}>Illustration</span> &nbsp;·&nbsp; {text}
  </div>
);

// =========================================================================================================================
// S01
// =========================================================================================================================
const CHIP: V3 = innardsPoint('soc');
const END_P: V3 = [CHIP[0] + 0.12, CHIP[1] - 0.42, CHIP[2]];           // Act 1's last camera: orbit yaw 5, pitch 3, dist 5.1, fov 22
const C1A: CamKey[] = [
  {t: -16, pos: orbitPos(5, 3, 5.1, END_P), tgt: END_P, fov: 22},
  {t: 40, pos: [2.2, -3.0, 2.9], tgt: [-0.2, 0.1, -0.1], fov: 36},
  {t: 108, pos: [1.6, -2.3, 2.75], tgt: [-0.3, 0.7, -0.1], fov: 36},
  {t: 190, pos: [4.3, -8.8, 8.0], tgt: [0.15, -1.0, 0], fov: 36},
];
const CUT1 = 184;
/** the top-down framing S01 ends on and S02 starts from (flat pose, phone lying landscape) */
const topCam = (k: number): OrbitKey => { const d = 23.4 - 0.8 * k; return {t: 0, yaw: 90, pitch: 79, dist: d, fov: 22, tgt: reframe(90, 79, d, 22, [0.8, 0, 0], 0.02, 0.1)}; };
const LIGHT_FLAT = {main: 1.15, fill: 1.5, rim: 1.2, top: 1.2, radius: 9, target: [0, 1.5, 0] as V3};

export const S01: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const beats = spec.beats ?? [], u = W / 1920;
  if (t < CUT1) {
    const base = 0.17;
    const at = [wd(beats, 'parts', 116), wd(beats, 'wake', 124), wd(beats, 'one', 138), wd(beats, 'one', 150, 1), wd(beats, 'one', 150, 1) + 11, wd(beats, 'one', 150, 1) + 21];
    const dk = [wd(beats, 'dark', 58), wd(beats, 'packed', 70), wd(beats, 'tight', 80)], glint = (i: number) => (i < 3 ? 0.62 * bell(t, dk[i] + 2, 5, 16) : 0);
    const lit = (i: number) => base + (1 - base) * sm(seg(t, at[i] - 2, at[i] + 12)) + (i === 1 ? 0.3 * (1 - sm(seg(t, 0, 34))) : 0);
    const hi = (i: number) => Math.max(glint(i), 0.55 * bell(t, at[i] + 5, 7, 22));     // the part's own rim catches the light as it wakes
    const st = (i: number) => ({lit: lit(i), highlight: hi(i)});
    const parts: Parts = {coil: {visible: false}, vaporChamber: {visible: false}, display: {visible: false}, chassis: {lit: 0.2 + 0.8 * sm(seg(t, at[0], at[5] + 14))},
      battery: st(0), board: st(1), cameras: st(2), taptic: st(3), usbPort: {lit: lit(3)}, speakerBottom: st(4), speakerTop: st(5), faceId: st(5)};
    const wake = sm(seg(t, at[0], at[5] + 10));
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Backdrop level={0.35 + 0.65 * wake} />
        <PhoneShot t={t} W={W} H={H} cam={C1A} shell={{backGlass: {opacity: 0}, inner: {opacity: 0}}} fx={{bloom: false, dof: {range: lerp(3.2, 9, sm(seg(t, 112, 176))), blur: 9}, exposure: lerp(0.82, 1.05, wake)}}
          light={{main: lerp(0.3, 1.05, wake), fill: lerp(0.3, 1.2, wake), rim: lerp(0.1, 1.1, sm(seg(t, 30, 90))), env: lerp(0.5, 1, wake)}}>
          <PhoneInternals3D parts={parts} highlightColor="#CFE2FF" envIntensity={lerp(0.12, 1, sm(seg(t, 16, 70)))} />
        </PhoneShot>
        <Lens W={W} H={H} t={t} seed={41} />
      </AbsoluteFill>
    );
  }
  // ---- top-down: every part lit, fitted edge to edge; six labels land two at a time on every / part / job
  const k = sm(seg(t, CUT1, 300)), cam = [topCam(k)];
  const wasted = wd(beats, 'wasted', 210), lw = [wd(beats, 'every', 247), wd(beats, 'part', 256), wd(beats, 'job', 272)];
  // a highlight runs across the parts along the phone, bottom to top, on "wasted"
  const run = (y: number) => 0.68 * bell(t, wasted - 4 + (y + 5) * 2.2, 6, 14);
  const labHi = (i: number) => 0.4 * bell(t, lw[i] + 3, 5, 16);
  const state: InternalsState = {parts: {coil: {visible: false}, vaporChamber: {visible: false}, display: {visible: false},
    taptic: {highlight: Math.max(run(-4.2), labHi(0))}, speakerBottom: {highlight: 0.4 * Math.max(run(-4.2), labHi(2))}, battery: {highlight: Math.max(run(-1.8), labHi(0))},
    board: {highlight: Math.max(run(1), labHi(1))}, cameras: {highlight: Math.max(run(3.4), labHi(1))}, faceId: {highlight: Math.max(run(4.5), labHi(2))}, speakerTop: {highlight: run(4.7)}}};
  const v = internalsView({t, cam, pose: FLAT, W, H, state});
  // plates: top row above the part (y 56), bottom row below it (ends at y 812 < 77 %), Face ID to the right; leaders short
  type Lab = {at: Px; e: string; n: string; row: 0 | 1 | 2; dx: number; g: number};
  const L: Lab[] = [
    {at: v.point('taptic'), e: 'Taps you feel', n: 'Taptic Engine', row: 0, dx: -120, g: 0}, {at: v.on('battery', [1.55, -1.9, 0.045]), e: 'Power', n: 'Battery', row: 1, dx: -70, g: 0},
    {at: v.on('boardTop', [1.25, 0.75, -0.082]), e: 'Thinking', n: 'Logic board', row: 1, dx: -60, g: 1}, {at: v.point('camerasMain'), e: 'Seeing', n: 'Cameras', row: 0, dx: -70, g: 1},
    {at: v.point('speakerBottom'), e: 'Sound', n: 'Speaker', row: 1, dx: -70, g: 2}, {at: v.point('dotProjector'), e: 'Unlock', n: 'Face ID', row: 2, dx: 0, g: 2},
  ];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop at={[50, 42]} />
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={FLAT} shell={{backGlass: {opacity: 0}, inner: {opacity: 0}}} fx={{dof: {range: 16, blur: 5}, bloom: false}} light={LIGHT_FLAT}>
        <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} highlightColor="#CFE2FF" />
      </PhoneShot>
      <Lens W={W} H={H} t={t} seed={42} />
      {L.map((l, i) => {
        const a = seg(t, lw[l.g] + (i % 2) * 3, lw[l.g] + 9 + (i % 2) * 3), p = l.at, y = l.row === 0 ? 56 : l.row === 1 ? 712 : p.y / u - 50;
        const x = l.row === 2 ? Math.min(1600, p.x / u + 90) : p.x / u + l.dx;
        return (
          <React.Fragment key={i}>
            <Leader u={u} from={p} to={l.row === 2 ? [x, p.y / u] : [p.x / u, l.row === 0 ? y + 101 : y]} a={a} elbow="v" />
            <Plate u={u} x={x} y={y} eyebrow={l.e} title={l.n} a={a} from={l.row === 0 ? 'up' : l.row === 1 ? 'down' : 'right'} />
          </React.Fragment>
        );
      })}
      <IllTag u={u} a={sm(seg(t, CUT1 + 6, CUT1 + 20))} text="after teardown photos" x={84} y={818} />
    </AbsoluteFill>
  );
};

// =========================================================================================================================
// S02
// =========================================================================================================================
const Feed: React.FC<{t: number; scroll: number; touch: number; on: number}> = ({t, scroll, touch, on}) => {
  const cards = [['#FF7A59', '#B5179E'], ['#3A86FF', '#00D4C8'], ['#FFD166', '#EF476F'], ['#06D6A0', '#118AB2'], ['#9B5DE5', '#F15BB5'], ['#FF9F1C', '#E71D36'], ['#4CC9F0', '#4361EE']];
  const ty = 520, age = t - touch;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0B0D12', overflow: 'hidden', fontFamily: FONT, opacity: on}}>
      <div style={{position: 'absolute', left: 0, top: 96 - scroll, width: 402}}>
        {cards.map((c, i) => (
          <div key={i} style={{margin: '0 16px 18px', borderRadius: 22, background: '#171B24', overflow: 'hidden'}}>
            <div style={{height: 190, background: `linear-gradient(135deg, ${c[0]}, ${c[1]})`}} />
            <div style={{padding: '12px 16px 16px'}}>
              <div style={{height: 14, width: 150 + ((i * 53) % 120), borderRadius: 7, background: '#E8ECF3'}} />
              <div style={{height: 10, width: 220 + ((i * 37) % 90), borderRadius: 5, background: '#5B6577', marginTop: 10}} />
            </div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 402, height: 92, background: 'linear-gradient(#0B0D12 70%, rgba(11,13,18,0))'}} />
      <div style={{position: 'absolute', left: 22, top: 50, fontSize: 30, fontWeight: 700, color: '#fff'}}>For you</div>
      {age > -3 && age < 26 ? (
        <>
          <div style={{position: 'absolute', left: 250 - 30, top: ty - 30 - 150 * sm(seg(age, 3, 16)), width: 60, height: 60, borderRadius: 30, background: 'rgba(255,255,255,0.4)', border: '2px solid rgba(255,255,255,0.75)', opacity: sm(seg(age, -3, 0)) * (1 - sm(seg(age, 17, 24)))}} />
          {[0, 5].map((d) => { const r = 30 + (age - d) * 9, o = age > d ? 0.7 * (1 - seg(age - d, 0, 13)) : 0; return <div key={d} style={{position: 'absolute', left: 250 - r, top: ty - r, width: 2 * r, height: 2 * r, borderRadius: r, border: '3px solid #fff', opacity: o}} />; })}
        </>
      ) : null}
    </div>
  );
};

const YAW2 = 62, R2 = (YAW2 * Math.PI) / 180;
const STACK_T: V3 = [2.9 * Math.cos(R2), 0.4, -2.9 * Math.sin(R2)];     // stack left of centre, label column on the right
const UP_T: V3 = [3.3 * Math.cos(R2), -0.75, -3.3 * Math.sin(R2)];
const STACK_F: V3 = reframe(YAW2, 23, 30.5, 22, STACK_T, 0, 0.09);           // the stack inside y 8-76 %

export const S02: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const beats = spec.beats ?? [], u = W / 1920;
  const ws = [wd(beats, 'back', 98) - 3, wd(beats, 'coil', 124) - 3, wd(beats, 'battery', 201) - 3, wd(beats, 'logic', 264) - 3, wd(beats, 'cameras', 306) - 3, wd(beats, 'front', 351) + 6];
  const turnA = wd(beats, 'front', 351) - 14, f = q5(seg(t, turnA, turnA + 44));        // the stack closes, the phone stands up
  const m = q5(seg(t, 6, 66)), e = q5(seg(t, wd(beats, 'apart', 18) - 2, 70)) * (1 - f);
  const top = topCam(1), drift = sm(seg(t, 50, 350));
  const cam: OrbitKey[] = [{t: 0, yaw: lerp(lerp(top.yaw, YAW2, m) + 7 * drift, 58, f), pitch: lerp(lerp(top.pitch, 23, m) - 1.5 * drift, 4, f), dist: lerp(lerp(top.dist, 30.5, m) - 1.0 * drift, 38 - 1.2 * sm(seg(t, turnA + 30, 440)), f), fov: 22,
    tgt: lerp3(lerp3(top.tgt as V3, STACK_F, m), UP_T, f)}];
  const pose: PoseKey[] = [{t: 0, pitch: lerp(-90, -5, f), yaw: lerp(0, -106, f)}];
  const foc = (i: number) => (i < 5 ? sm(seg(t, ws[i], ws[i] + 9)) * (1 - sm(seg(t, ws[i + 1] - 7, ws[i + 1] + 2))) : sm(seg(t, ws[5], ws[5] + 9)));
  const any = Math.max(foc(0), foc(1), foc(2), foc(3), foc(4)), dim = (i: number) => 1 - 0.45 * any * (1 - foc(i));
  const built = wd(beats, 'built', 164), big = wd(beats, 'biggest', 218), topW = wd(beats, 'top', 328), disp = wd(beats, 'display', 374), touch = wd(beats, 'touch', 391);
  const ex = (1 - f);
  const state: InternalsState = {explode: e, parts: {
    coil: {opacity: sm(seg(t, 0, 10)), lit: dim(1), highlight: 0.45 * foc(1), lift: ex * (0.25 * foc(1) + 0.75 * sm(seg(t, built - 6, built + 8)) * (1 - sm(seg(t, ws[2] - 8, ws[2] + 4)))), active: t < ws[1] ? 0 : 0.001 + (t - ws[1]) / 60},
    battery: {lit: dim(2), highlight: 0.3 * foc(2) + 0.25 * bell(t, big + 4, 6, 18), lift: ex * (0.4 * foc(2) + 0.35 * bell(t, big + 4, 8, 24))},
    board: {lit: dim(3), highlight: 0.35 * foc(3), lift: [0, 0, ex * 0.45 * foc(3)]}, vaporChamber: {lit: dim(3) * 0.9, opacity: sm(seg(t, 0, 10))},
    cameras: {lit: dim(4), highlight: 0.35 * foc(4), lift: [0, 0, ex * 0.5 * foc(4)]}, cameraMain: {active: 0.6 * bell(t, topW, 7, 12)},
    chassis: {lit: 1 - 0.35 * any}, taptic: {lit: 1 - 0.4 * any}, speakerBottom: {lit: 1 - 0.4 * any}, speakerTop: {lit: 1 - 0.4 * any}, faceId: {lit: 1 - 0.4 * any}, usbPort: {lit: 1 - 0.4 * any},
  }};
  const sh = explodeShell(e);
  const shell = {...sh, backGlass: {...sh.backGlass, opacity: sm(seg(t, 1, 12)), lift: (sh.backGlass?.lift ?? 0) + ex * 0.45 * foc(0)}};
  const pv = phoneView({t, cam, pose, W, H}), iv = internalsView({t, cam, pose, W, H, state});
  const anchors: Px[] = [pv.point([0.9, 1.0, 0.13], shell.backGlass.lift), iv.on('coil', [0.9, 0.0, 0.09]), iv.on('battery', [1.2, 0.1, 0.045]), iv.point('board'), iv.point('camerasTele'), pv.point([-2.0, -1.9, -0.455])];
  const rows: [string, string][] = [['At the back', 'Back glass'], ['Built into the glass', 'Charging coil'], ['Biggest part inside', 'Battery'], ['Two boards', 'Logic board'], ['At the top', 'Cameras'], ['At the front', 'Display']];
  const colX = 1400, rowY = (i: number) => 84 + i * 116, scroll = 140 + Math.max(0, t - disp) * 1.2 + 420 * q5(seg(t, touch + 2, touch + 22));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop at={[lerp(50, 38, m), 42]} />
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={shell} fx={{dof: {range: 16, blur: 5}}} light={LIGHT_FLAT}
        screen={<Feed t={t} scroll={scroll} touch={touch} on={sm(seg(t, disp - 8, disp + 2))} />}>
        <PhoneInternals3D pose={poseAt(pose, t)} {...state} highlightColor="#CFE2FF" />
      </PhoneShot>
      <Lens W={W} H={H} t={t} seed={43} />
      {rows.map((r, i) => {
        const a = seg(t, ws[i] + 1, ws[i] + 10), on = foc(i), la = i < 5 ? on * (1 - f) : sm(seg(t, disp - 2, disp + 8));
        return (
          <React.Fragment key={i}>
            <Leader u={u} from={anchors[i]} to={[colX, rowY(i) + 48]} a={a * la} />
            <Plate u={u} x={colX} y={rowY(i)} w={420} eyebrow={r[0]} title={r[1]} a={a} on={on} />
          </React.Fragment>
        );
      })}
      <IllTag u={u} a={sm(seg(t, 70, 84)) * (1 - sm(seg(t, turnA, turnA + 12)))} text="layers simplified" x={1400} y={788} />
    </AbsoluteFill>
  );
};

// =========================================================================================================================
// S04
// =========================================================================================================================
const BL = 2.6;                                                          // BOARD_LIFT
export const S04: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const beats = spec.beats ?? [], u = W / 1920;
  const wLift = wd(beats, 'lift', 54), wOpen = wd(beats, 'opens', 88), wTwo = wd(beats, 'two', 140), wBoards = wd(beats, 'boards', 148), wStacked = wd(beats, 'stacked', 164), wJoin = wd(beats, 'joined', 191), wEdge = wd(beats, 'edge', 214);
  const wStacking = wd(beats, 'stacking', 252), wSaves = wd(beats, 'saves', 265), wSpace = wd(beats, 'space', 278), wYear = wd(beats, 'year', 324), wMain = wd(beats, 'main', 352), wMoved = wd(beats, 'moved', 366), wOut = wd(beats, 'outside', 380);
  const wRight = wd(beats, 'right', 430), wCool = wd(beats, 'cooling', 449);
  const lift = q5(seg(t, wLift - 4, wLift + 32));
  const open = q5(seg(t, wOpen - 4, wOpen + 36)) * (1 - 0.5 * q5(seg(t, wStacked - 4, wStacked + 20))) * (1 - q5(seg(t, wStacking - 16, wStacking + 12)));
  const mA = lift, mB = q5(seg(t, wStacking - 18, wStacking + 14)), mC = q5(seg(t, wYear - 26, wYear + 22));
  // one eased move per phrase, slow eased dollies between them (no linear ramps: they start and stop with a kick)
  const dA = sm(seg(t, 0, wLift + 4)), dB = sm(seg(t, wOpen, wStacking)), dC = sm(seg(t, wStacking, wYear)), dD = sm(seg(t, wYear + 16, 480));
  const yaw = lerp(lerp(lerp(30, 24, mA) - 9 * dB, 8, mB) - 3 * dC, -32 + 7 * dD, mC);
  const pitch = lerp(lerp(lerp(42, 36, mA), 50, mB), 21 + 3 * dD, mC);
  const dist = lerp(lerp(lerp(13.5 - 1.1 * dA, 9.0, mA) - 0.4 * dB, 9.6, mB), 6.7 - 0.5 * dD, mC);
  const TB = reframe(20, 36, 8.8, 26, flat([0, 1.25, 0.25 + BL]), 0.17, 0.16), TS = reframe(8, 50, 9.6, 26, flat([0, 1.75, BL - 0.1]), 0, 0.1), TC = reframe(-28, 22, 6.0, 26, flat([-0.1, 0.95, 0.22 + BL]), 0.02, 0.52);
  const tgtW = lerp3(lerp3(lerp3(flat([0, 0.5, 0]), TB, mA), TS, mB), TC, mC);
  const cam: OrbitKey[] = [{t: 0, yaw, pitch, dist, fov: 26, tgt: tgtW}];
  // the rest of the phone: dim context under the lifted board, gone before the open board is the subject
  const rest = 1 - sm(seg(t, wLift + 16, wOpen + 30)), others = {lit: lerp(lerp(1, 0.55, sm(seg(t, wd(beats, 'logic', 18) - 4, wd(beats, 'board', 28) + 4))), 0.15, lift), opacity: rest, visible: rest > 0.01};
  const chipUp = sm(seg(t, wMain - 10, wMain + 6)) * (1 - q5(seg(t, wMoved - 2, wOut + 2)));
  const chOn = sm(seg(t, wOut + 14, wOut + 30)), chLow = q5(seg(t, wRight - 14, wCool + 2)), contact = bell(t, wCool + 3, 5, 26);
  const ring = 0.5 * sm(seg(t, wJoin - 4, wJoin + 8)) * (1 - sm(seg(t, wStacking - 16, wStacking - 4))) * (0.75 + 0.25 * bell(t, wEdge, 6, 12));
  const state: InternalsState = {boardLift: lift, boardOpen: open, chamberLower: chLow, parts: {
    chassis: others, display: {visible: false}, coil: {visible: false}, battery: others, cameras: others, taptic: others, speakerTop: others, speakerBottom: others, faceId: others, usbPort: others,
    vaporChamber: {visible: chOn > 0.01, opacity: chOn, lift: 0.5 * (1 - chLow), highlight: 0.45 * contact, xray: 0.45 * sm(seg(t, wCool + 5, wCool + 20))},
    board: {highlight: 0.22 * sm(seg(t, wd(beats, 'logic', 18) - 4, wd(beats, 'board', 28) + 2)) * (1 - sm(seg(t, wOpen - 6, wOpen + 14)))}, interposer: {highlight: ring},
    boardTop: {highlight: 0.4 * bell(t, wTwo + 3, 5, 14)}, boardBottom: {highlight: 0.4 * bell(t, wBoards + 3, 5, 14)},
    a20Pro: {lift: 0.34 * chipUp, highlight: Math.max(0.32 * sm(seg(t, wMain - 8, wMain + 4)) * (1 - 0.6 * sm(seg(t, wOut + 6, wOut + 22))), 0.5 * contact)},
  }};
  const v = internalsView({t, cam, pose: FLAT, W, H, state});
  // labels
  const outA = 1 - sm(seg(t, wStacking - 20, wStacking - 10));
  const pTop = v.point('sandwichTop'), pBot = v.point('sandwichBottom'), pRing = v.on('interposer', [1.9, 0.36, -0.128]), pChip = v.point('a20Pro'), pCh = v.point('vaporChamber');
  // "stacking saves space": where the second board would lie if the two sat side by side (the top board unfolded flat)
  const gA = sm(seg(t, wStacking - 2, wStacking + 10)) * (1 - sm(seg(t, wYear - 30, wYear - 18)));
  const gq = ([[-2.06, 1.74], [2.06, 1.74], [2.06, 3.08], [-2.06, 3.08]] as [number, number][]).map(([x, y]) => v.on('boardBottom', [x, y, -0.25]));
  const gFill = sm(seg(t, wSaves - 2, wSaves + 10));
  const tagA = sm(seg(t, wOpen + 6, wOpen + 18));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop at={[50, 45]} />
      {rest > 0.01 ? (
        <PhoneShot t={t} W={W} H={H} cam={cam} pose={FLAT} shell={{backGlass: {opacity: 0}, inner: {opacity: 0}, display: {opacity: 0}, frame: {opacity: rest}, camera: {opacity: rest}}} fx={{dof: {range: lerp(6, 2.6, mA), blur: 12}}}
          light={{radius: lerp(8, 4, mA), main: 1.1, fill: 1.0, target: flat([0, 1, BL * lift]), keyFrom: [-0.9, 0.8, -0.25]}}>
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} highlightColor="#EEF3FA" />
        </PhoneShot>
      ) : (
        <Stage3D t={t} W={W} H={H} cam={v.cam} fx={{dof: {range: lerp(3.6, 2.1, mC), blur: 9}}}>
          <Studio radius={4} main={1.1} fill={lerp(1.0, 1.5, mC)} target={flat([0, 1, BL * lift])} keyFrom={[-0.9, 0.8, -0.25]} />
          <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} highlightColor="#EEF3FA" />
        </Stage3D>
      )}
      {gA > 0.01 ? (
        <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: gA}}>
          <defs><pattern id="s04-hatch" width={14 * u} height={14 * u} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width={14 * u} height={2 * u} fill="#8FC2FF" opacity={0.3} /></pattern></defs>
          <polygon points={gq.map((p) => `${p.x},${p.y}`).join(' ')} fill="url(#s04-hatch)" opacity={0.75 * gFill} />
          <polygon points={gq.map((p) => `${p.x},${p.y}`).join(' ')} fill="rgba(143,194,255,0.07)" stroke="#BFD9FF" strokeWidth={2.5 * u} strokeDasharray={`${12 * u} ${9 * u}`} strokeLinejoin="round" />
        </svg>
      ) : null}
      <Lens W={W} H={H} t={t} seed={44} />
      {/* two boards */}
      <Leader u={u} from={pTop} to={[1440, 196]} a={seg(t, wTwo - 1, wTwo + 8) * outA} />
      <Plate u={u} x={1440} y={148} eyebrow="Board 1" title="Top board" a={seg(t, wTwo - 1, wTwo + 8) * outA} />
      <Leader u={u} from={pBot} to={[1440, 640]} a={seg(t, wBoards - 1, wBoards + 8) * outA} />
      <Plate u={u} x={1440} y={592} eyebrow="Board 2" title="Bottom board" a={seg(t, wBoards - 1, wBoards + 8) * outA} />
      <Leader u={u} from={pRing} to={[1440, 770]} a={seg(t, wEdge - 8, wEdge + 2) * outA} />
      <Plate u={u} x={1440} y={722} eyebrow="Joined at the edge" title="Contact ring" a={seg(t, wEdge - 8, wEdge + 2) * outA} />
      {/* footprint */}
      <Plate u={u} x={(gq[0].x + gq[1].x + gq[2].x + gq[3].x) / 4 / u - 150} y={(gq[0].y + gq[2].y) / 2 / u - 48} eyebrow="Stacked" title="Space saved" a={seg(t, wSpace - 3, wSpace + 7) * gA} from="up" />
      {/* the chip on the outside, the cooling */}
      <Leader u={u} from={pChip} to={[1180, 612]} a={seg(t, wMain - 2, wMain + 8)} />
      <Plate u={u} x={1180} y={560} eyebrow="The main chip" title="A20 Pro" a={seg(t, wMain - 2, wMain + 8)} color="#FFD27A" />
      <Plate u={u} x={1180} y={682} eyebrow="This year" title="Outside the sandwich" a={seg(t, wOut - 2, wOut + 8)} />
      <Leader u={u} from={pCh} to={[1440, 160]} a={seg(t, wCool - 8, wCool + 2)} elbow="v" />
      <Plate u={u} x={1440} y={58} eyebrow="Cooling" title="Vapor chamber" a={seg(t, wCool - 8, wCool + 2)} from="up" />
      <IllTag u={u} a={tagA} text="layout after teardown photos" />
    </AbsoluteFill>
  );
};
