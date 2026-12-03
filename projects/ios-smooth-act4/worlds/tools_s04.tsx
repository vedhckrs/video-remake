// S04 "a smaller job" (design frames @30, 614 f). Opens on a hard cut from S03's last framing: the two glass stacks side
// by side (Apple left, Android right with four maker chip plates under its system slab).
// A 0-262   Android has to fit many different chips: the plates light in turn, small fit gaps open (uneven heights and
//           turns of the plates - dark slivers, no red). Google's Tensor plate lifts, the real Tensor G5 photo as a framed
//           print ('Pixel - Tensor G5', Image: Google), it settles back; Android's light runs across all four plates.
// B 262-614 one eased move onto the Apple stack (its gaps open, Android slides off right): iOS 27 icon, 34 identical
//           iPhone chips fill (no names), counter rolls to 30+, each chip takes a tiny Apple mark in one sweep; the grid clears, the iOS slab
//           lowers onto the chip slab until the gap is gone: 'tuned for Apple chips'.
import React from 'react';
import {Img, staticFile} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, Stage3D, camAt, stackView, type StackLayer, type StackState} from '../../../src/kit/cine3d';
import {Backdrop, CYAN, FONT, Frame, IllTag, INK, Lens, MONO, Plate, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';
import {AppleDot, Print, SourceLine, key, moves, type O} from './tools_kit';
import {Eyebrow, ExynosPlate, Glass, Logo, StackLight, Sub, Tiny, Title, tgtShift} from './tools_s03kit';

// ---- the S03 seam: group "stack"'s S03 end set-up, copied exactly (sbx-act4-a worlds/stack.tsx, read-only) ---------------
// camera S03_WIDE, Apple stack merged at x AX, scale SC, lit 0.62, 2D Apple marks; Android side as separate one-layer
// stacks round x BX with the UP_FIT / FIT offsets; four narrow chip slabs with etched maker marks.
const S03_WIDE: O = {yaw: 18, pitch: 22, dist: 38, fov: 22, tgt: [0, -1.2, 0]};
export const AX = -6.1;
const BX = 6.1, SC = 0.74, LIT_REST = 0.62;
const T_S = 0.8, GAP_A = 0.24, PLATE_W = 212;
export const APPLE_CHIP: StackLayer[] = [{id: 'chip', label: 'chip', tint: '#ADA4EE', pattern: 'die'}];
export const APPLE_UP: StackLayer[] = [
  {id: 'ios', label: 'iOS', tint: '#CFE2FF', pattern: 'grid'},
  {id: 'fw', label: 'frameworks + tools', tint: '#62DCCB', pattern: 'blocks'},
  {id: 'apps', label: 'apps', tint: '#FFE7CC', pattern: 'ui'},
];
const APPLE4: StackLayer[] = [...APPLE_CHIP, ...APPLE_UP];
const ANDROID_OS: StackLayer[] = [{id: 'os', tint: '#B5CDBE', pattern: 'grid'}];
const ANDROID_FW: StackLayer[] = [{id: 'fw', tint: '#62DCCB', pattern: 'blocks'}];
const ANDROID_APPS: StackLayer[] = [{id: 'apps', tint: '#FFE7CC', pattern: 'ui'}];
const CHIP_SIZE = {w: 1.84, d: 8, rc: 0.42, rb: 0.12};
const MAKERS: StackLayer[][] = [
  [{id: 'qc', tint: '#B9BDC8', pattern: 'die', logos: ['qualcomm']}],
  [{id: 'mt', tint: '#BDBAC6', pattern: 'die', logos: ['mediatek']}],
  [{id: 'ex', tint: '#B6BCC6', pattern: 'die', logos: ['samsung']}],
  [{id: 'tn', tint: '#BCBDC4', pattern: 'die', logos: ['google']}],
];
const FIT = [{dx: 0.05, dz: 0.18, yaw: 1.6}, {dx: -0.06, dz: -0.12, yaw: -1.2}, {dx: 0.04, dz: 0.22, yaw: 2.1}, {dx: -0.03, dz: -0.2, yaw: -1.7}];
const UP_FIT = [{dx: 0.22, dz: -0.18, yaw: 2.4}, {dx: -0.28, dz: 0.2, yaw: -2.8}, {dx: 0.18, dz: 0.26, yaw: 1.9}];
const chipX = (i: number) => (i - 1.5) * 2.0;
const yOs = T_S + GAP_A, yFw = yOs + T_S + GAP_A, yApps = yFw + T_S + GAP_A;
/** S04's own 'fit' beat on top of S03's seating: each plate's gap grows a little more uneven (no red, no marks) */
const FIT_DY = [0, -0.14, 0.09, -0.18];
const GAP = 0.9;
type Pt = {x: number; y: number};
const AppleMarks: React.FC<{fronts: Pt[]; h: number; o?: number}> = ({fronts, h, o = 1}) => (
  <>{fronts.map((q, i) => <div key={i} style={{position: 'absolute', left: q.x - (h * 19.55) / 24 / 2, top: q.y - h / 2, opacity: 0.92 * o}}><Logo name="apple" h={h} /></div>)}</>
);

// ---- 34 identical iPhone chips (Apple lists 34 iPhone models for iOS 27; no names shown) -----------------------------------
const N_PHONES = 34, GX = 980, GY = 236, CW = 116, CH = 48, CG = 8, RG = 10, COLS = 7;

const DRIFT: O = {yaw: 15, pitch: 22, dist: 36, fov: 22, tgt: tgtShift(15, [0, -1.2, 0], 1.0)};
const APPLE_CAM: O = {yaw: 24, pitch: 22, dist: 32, fov: 22, tgt: [AX + 4.7, 2.15, 0]};
const TUNED_CAM: O = {yaw: 28, pitch: 17, dist: 23.5, fov: 22, tgt: [AX + 2.4, 1.4, 0]};

export const S04: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tFit = w('fit', 54), tMany = w('many', 62), tDiff = w('different', 70), tChips = w('chips', 80), tGoogle = w('google', 122), tTensor = w('tensor', 160), tPixel = w('pixel', 182);
  const tBuilds = w('builds', 214), tEvery = w("everyone's", 240), tIos = w('ios', 280), tSmall = w('smaller', 302), tIos27 = w('ios', 339, 1), t27 = w('27', 350), tRuns = w('runs', 366);
  const t30 = w('30', 389), tModels = w('models', 412), tEvery1 = w('every', 446), tApple = w('apple', 466), tInside = w('inside', 482), tEach = w('each', 520), tTuned = w('tuned', 544), tItself = w('itself', 588);

  // ---- camera: frame 0 = S03_WIDE; a slow push toward the Android stack, one eased move onto the Apple stack, one push onto the seam
  const o = moves(t, S03_WIDE, [[4, tIos - 14, DRIFT], [tIos - 12, tIos + 44, APPLE_CAM], [tEach - 4, 612, TUNED_CAM]]);
  const cam = key(o);

  // ---- Android side (S03's end state, then S04's beats)
  const fit = sm(seg(t, tFit - 2, tChips + 8));
  const lift = q5(seg(t, tGoogle - 4, tTensor + 4)) * (1 - q5(seg(t, tBuilds - 4, tEvery - 4)));
  const away = q5(seg(t, tIos - 14, tIos + 40));
  const bx = BX + 26 * away;
  const slab = (x: number, y: number, z: number, yaw: number): StackState['pose'] => ({yaw, pitch: 0, roll: 0, pos: [bx + SC * x, SC * y, SC * z]});
  const dimA = 1 - 0.8 * away;
  const chipLit = (i: number) => {
    const on = sm(seg(t, tMany - 6 + i * 6, tMany + 6 + i * 6)) * (1 - 0.6 * sm(seg(t, tChips + 14, tChips + 40)));
    const copy = sm(seg(t, tEvery - 8 + i * 5, tEvery - 2 + i * 5)) * (1 - 0.6 * sm(seg(t, tEvery + 20 + i * 5, tEvery + 40 + i * 5)));
    return (0.6 + 0.25 * on + 0.25 * copy + (i === 3 ? 0.25 * lift : 0)) * dimA;
  };
  const osLit = (0.65 + 0.2 * sm(seg(t, tFit - 4, tFit + 8)) * (1 - sm(seg(t, tChips + 10, tChips + 30)))) * dimA;
  const andStates: StackState[] = [
    {layers: ANDROID_OS, lit: [osLit], scale: SC, pose: slab(UP_FIT[0].dx, yOs, UP_FIT[0].dz, UP_FIT[0].yaw)},
    {layers: ANDROID_FW, lit: [0.55 * dimA], scale: SC, pose: slab(UP_FIT[1].dx, yFw, UP_FIT[1].dz, UP_FIT[1].yaw)},
    {layers: ANDROID_APPS, lit: [0.55 * dimA], scale: SC, pose: slab(UP_FIT[2].dx, yApps, UP_FIT[2].dz, UP_FIT[2].yaw)},
  ];
  const mk: StackState[] = MAKERS.map((layers, i) => ({layers, size: CHIP_SIZE, lit: [chipLit(i)], scale: SC,
    pose: slab(chipX(i) + FIT[i].dx, FIT_DY[i] * fit + (i === 3 ? 0.95 * lift : 0), FIT[i].dz, FIT[i].yaw * (1 + 0.5 * fit))}));

  // ---- Apple side: merged as S03 left it; the gaps open in one eased move while the camera comes over, then (split into
  // chip + the rest, identical geometry) the iOS slab lowers back onto the chip at the end
  const open = q5(seg(t, tIos - 10, tIos + 30));
  const split = t >= tIos + 30;
  const seam = q5(seg(t, tEach + 6, tItself));
  const chipL = LIT_REST + 0.3 * sm(seg(t, tApple - 4, tInside)) * (1 - 0.5 * sm(seg(t, tInside + 30, tInside + 60))) + 0.15 * seam;
  const iosL = LIT_REST + 0.25 * sm(seg(t, tIos - 4, tIos + 8)) * (1 - sm(seg(t, tRuns, tRuns + 20))) + 0.2 * seam;
  const apose = (y: number): StackState['pose'] => ({yaw: 0, pitch: 0, roll: 0, pos: [AX, y, 0]});
  const aOne: StackState = {layers: APPLE4, gap: GAP, merge: 1 - open, lit: [chipL, iosL, LIT_REST, LIT_REST], scale: SC, pose: apose(0)};
  const gapCI = lerp(GAP, 0.012, seam);
  const aChip: StackState = {layers: APPLE_CHIP, lit: [chipL], scale: SC, pose: apose(0)};
  const aUp: StackState = {layers: APPLE_UP, gap: GAP, lit: [iosL, LIT_REST, LIT_REST], scale: SC, pose: apose(SC * (T_S + gapCI))};

  const vOne = stackView({t, cam, W: 1920, H: 1080, state: aOne});
  const vAC = stackView({t, cam, W: 1920, H: 1080, state: aChip});
  const vAU = stackView({t, cam, W: 1920, H: 1080, state: aUp});
  const fronts = split ? [vAC.layer('chip').front, vAU.layer('ios').front, vAU.layer('fw').front] : ['chip', 'ios', 'fw'].map((id) => vOne.layer(id).front);
  const markH = 24 * (S03_WIDE.dist / o.dist);
  const osV = stackView({t, cam, W: 1920, H: 1080, state: andStates[0]});
  const topV = stackView({t, cam, W: 1920, H: 1080, state: {layers: ANDROID_APPS, scale: SC, pose: slab(0, yApps, 0, 0)}});
  const osFront = osV.layer(0).front, aTop = vOne.top, bTop = topV.top;
  const capY = Math.min(aTop.y, bTop.y) - 36;
  const rowCx = stackView({t, cam, W: 1920, H: 1080, state: {layers: MAKERS[0], size: CHIP_SIZE, scale: SC, pose: slab(0, 0, 0, 0)}}).layer(0).front.x;
  const rowY = Math.min(Math.max(...[0, 3].map((i) => stackView({t, cam, W: 1920, H: 1080, state: {layers: MAKERS[i], size: CHIP_SIZE, scale: SC, pose: slab(chipX(i), -0.55, 0, 0)}}).layer(0).front.y)) + 44, 692);

  // ---- overlays
  const andA = 1 - sm(seg(t, tIos - 16, tIos + 4));
  const capOut = 1 - sm(seg(t, 10, 26));                                      // S03's captions carry over the cut, then go
  const rowA = andA;
  const fitA = sm(seg(t, tFit - 6, tFit + 12)) * (1 - sm(seg(t, tGoogle - 12, tGoogle - 4)));
  const printA = sm(seg(t, tTensor - 14, tTensor + 6)) * (1 - sm(seg(t, tEvery - 2, tEvery + 10)));
  const pixA = sm(seg(t, tPixel - 10, tPixel + 8)) * (1 - sm(seg(t, tEvery - 2, tEvery + 10)));
  const everyA = sm(seg(t, tEvery - 8, tEvery + 10)) * andA;
  const clear = 1 - sm(seg(t, tEach - 6, tEach + 10));
  const smallA = sm(seg(t, tSmall - 8, tSmall + 10)) * clear;
  const headA = sm(seg(t, tIos27 - 10, tIos27 + 8)) * clear;
  const count = Math.round(30 * out3(seg(t, tRuns + 2, t30 + 4)));
  const plus = sm(seg(t, t30 + 6, t30 + 12));
  const modelsA = sm(seg(t, tModels - 10, tModels + 6));
  const tunedA = sm(seg(t, tTuned - 4, tTuned + 14));
  const seamPx = vAC.at('chip', [4, 0.4, 0]);
  const plate = (i: number) => {
    const x = Math.min(1840 - PLATE_W * 2 - 14 * 1.5, rowCx) + (i - 1.5) * (PLATE_W + 14);
    const top = [
      <><Logo name="qualcomm" h={30} /><Img src={staticFile('ios-smooth-act4/dl/snapdragon_8_elite_badge.png')} style={{width: 50, height: 50, borderRadius: 6}} /></>,
      <><Logo name="mediatek" w={104} /><Img src={staticFile('ios-smooth-act4/dl/dimensity_9500.png')} style={{height: 80, width: (80 * 387) / 601, margin: '-15px -6px'}} /></>,
      <ExynosPlate h={32} />,
      <Logo name="google" h={34} white={false} />,
    ][i];
    const name = ['Snapdragon', 'Dimensity', 'Exynos', 'Tensor'][i];
    const credit = ['Image: Qualcomm', 'Image: MediaTek', 'Logo: Samsung', 'Logo: Google'][i];
    const hl = i === 3 ? lift : 0;
    return (
      <Glass key={i} x={x} y={rowY} ox={0.5} a={rowA} pad="10px 12px 10px" style={{width: PLATE_W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                                                                             boxShadow: `0 16px 36px rgba(0,0,0,0.45), inset 0 0 0 ${1.5 * hl}px rgba(220,228,240,${0.6 * hl})`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, height: 54}}>{top}</div>
        <Title size={26}>{name}</Title>
        <Tiny>{credit}</Tiny>
      </Glass>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(50, 34, away)} gy={44} /></Frame>
      <div style={{position: 'absolute', inset: 0}}>
        <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 40, blur: 4}}}>
          <StackLight yaw={o.yaw} pitch={o.pitch} target={[lerp(0, AX, away), 1, 0]} radius={14} />
          {split ? <><LayerStack3D {...aChip} /><LayerStack3D {...aUp} /></> : <LayerStack3D {...aOne} />}
        </Stage3D>
      </div>
      {away < 0.999 ? (
        <div style={{position: 'absolute', inset: 0, opacity: andA}}>
          <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 40, blur: 4}}}>
            <StackLight yaw={o.yaw} pitch={o.pitch} target={[0, 1, 0]} radius={14} />
            {andStates.map((st, i) => <LayerStack3D key={`a${i}`} {...st} />)}
            {mk.map((st, i) => <LayerStack3D key={`m${i}`} {...st} />)}
          </Stage3D>
        </div>
      ) : null}
      <Frame W={W}>
        <AppleMarks fronts={fronts} h={markH} />
        {andA > 0.003 ? <div style={{position: 'absolute', left: osFront.x - 26, top: osFront.y - 15, opacity: andA}}><Logo name="android" h={30} white={false} /></div> : null}
        {/* S03's closing captions, carried over the cut */}
        <Glass x={aTop.x} y={capY} ox={0.5} oy={1} a={capOut}>
          <Eyebrow color="#CFE2FF">Apple</Eyebrow><Title size={34} style={{marginTop: 2}}>one maker</Title>
        </Glass>
        <Glass x={bTop.x} y={capY} ox={0.5} oy={1} a={capOut}>
          <Eyebrow color="#3DDC84">Android</Eyebrow><Title size={34} style={{marginTop: 2}}>many makers</Title>
          <div style={{marginTop: 8, padding: '4px 12px 6px', borderRadius: 9, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.18)'}}>
            <Sub size={26} style={{color: INK}}>built for choice</Sub>
          </div>
        </Glass>
        {rowA > 0.003 ? [0, 1, 2, 3].map(plate) : null}
        <Plate x={bTop.x} y={74} ox={0.5} a={fitA} eyebrow="Android" title="Fits many different chips" size={42} color="#A9E2B8" />
        <Print x={1400} y={86} w={430} aspect={2000 / 1127} src="ios-smooth-act4/dl/tensor_g5.webp" credit="Image: Google" a={printA} push={seg(t, tTensor, tEvery)} />
        <Plate x={1400} y={402} a={pixA} eyebrow="Google" title="Pixel - Tensor G5" size={36} color="#A9E2B8" />
        <Plate x={bTop.x} y={74} ox={0.5} a={everyA} eyebrow="Google builds Android" title="For every maker's chips" size={42} color="#A9E2B8" />
        {/* the Apple side */}
        <Plate x={96} y={74} a={smallA} eyebrow="iOS" title="A smaller job" size={42} color={CYAN} />
        {headA > 0.003 ? (
          <div style={{position: 'absolute', left: GX, top: 70, opacity: headA, transform: `translateY(${(1 - out3(headA)) * 12}px)`, display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{width: 120, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <Img src={staticFile('ios-smooth-act4/dl/ios27.png')} style={{width: 108, height: 108, objectFit: 'contain', display: 'block'}} />
              <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 18, letterSpacing: '0.04em', color: '#C9D3E2', marginTop: 4, whiteSpace: 'nowrap'}}>Image: Apple</div>
            </div>
            <div style={{padding: '12px 26px 14px', borderRadius: 14, background: 'rgba(10,13,20,0.80)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
              <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: CYAN}}>iOS 27 RUNS ON</div>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 2}}>
                <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: '72px', color: INK, fontVariantNumeric: 'tabular-nums', minWidth: 120}}>{t < tRuns ? '' : count}{plus > 0.01 ? <span style={{opacity: plus}}>+</span> : null}</div>
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK, opacity: modelsA}}>iPhone models</div>
              </div>
            </div>
          </div>
        ) : null}
        {clear > 0.003 && t > tRuns - 6 ? Array.from({length: N_PHONES}, (_, i) => {
          const c = i % COLS, r = Math.floor(i / COLS);
          const a = sm(seg(t, tRuns - 4 + i * 1.2, tRuns + 8 + i * 1.2)) * clear;
          const dot = sm(seg(t, tEvery1 + i * 1.0, tEvery1 + 6 + i * 1.0));
          if (a <= 0.003) return null;
          return (
            <div key={i} style={{position: 'absolute', left: GX + c * (CW + CG), top: GY + r * (CH + RG), width: CW, height: CH, boxSizing: 'border-box', opacity: a, transform: `translateY(${(1 - out3(a)) * 10}px)`,
                                 borderRadius: 10, background: 'rgba(14,18,28,0.86)', border: `1.5px solid rgba(207,226,255,${0.16 + 0.2 * dot})`, display: 'flex', alignItems: 'center', gap: 7, padding: '0 10px'}}>
              <div style={{width: 20, height: 20, borderRadius: 10, background: `rgba(207,226,255,${0.1 * (1 - dot)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><AppleDot s={18} a={dot} /></div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 22, color: '#E7ECF4', whiteSpace: 'nowrap'}}>iPhone</div>
            </div>
          );
        }) : null}
        <SourceLine text="iOS 27 compatible iPhones - apple.com/ios" a={sm(seg(t, tModels - 4, tModels + 12)) * clear} x={80} y={540} />
        {tunedA > 0.003 ? (
          <>
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: tunedA}}>
              <line x1={seamPx.x + 14} y1={seamPx.y} x2={seamPx.x + 14 + 90 * out3(tunedA)} y2={seamPx.y} stroke="rgba(255,255,255,0.75)" strokeWidth={2.2} strokeLinecap="round" />
              <circle cx={seamPx.x + 14} cy={seamPx.y} r={6} fill="#CFE2FF" stroke="#03050A" strokeWidth={2} />
            </svg>
            <Plate x={seamPx.x + 104} y={seamPx.y} oy={0.5} a={tunedA} eyebrow="each release" title="Tuned for Apple chips" size={42} color={CYAN} from="left" />
          </>
        ) : null}
        {andA > 0.003 ? <div style={{position: 'absolute', left: 84, top: 758, opacity: 0.8 * andA, fontFamily: MONO, fontSize: 18, letterSpacing: '0.06em', color: '#AEB9CA'}}>Android robot: Google, CC BY 3.0</div> : null}
        <IllTag top={800} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={403} />
    </div>
  );
};
