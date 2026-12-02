// S10 DICE -> TEST -> PACKAGE -> BOARD -> PHONE (design frames @30, 379 f). Hard cuts only between different pictures.
// A 0-~197  3D wafer from S09's last framing: one eased move to the saw, the blade runs a few streets while the streets
//           open; pull back as the rest of the streets open row by row; the tape stretches, 'hundreds per wafer';
//           test sweep (pass tint, a few grey fails stay); one good die lifts, the camera follows it
// B ~197-277 2D silicon kit: the module builds - substrate, die drops, memory drops beside it, 'wafer-level multi-chip module'
// C 277-379 3D internals board in the real iPhone 18 Pro: the package drops into place, its lid closes, the vapor chamber
//           slides over; the phone closes round the board (parts, frame, back glass) and turns to a 3/4 front view, feed on
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, PhoneShot, Stage3D, Wafer3D, camAt, poseAt, type InternalsState, type OrbitKey, type PoseKey, type V3, type WaferState} from '../../../src/kit/cine3d';
import {DieFloorplan, SI, SiPrism, SiScene, SiTop, siPoint, sweepAcross} from '../../../src/kit/explainer/silicon';
import {key, mixO, moves, type O} from './fab_cam';
import {FAB_DRIFT, FAB_END_CAM, FabStudio} from './fab_s09';
import {Backdrop, CPU, Feed, Frame, GPU, IllTag, Lens, MEM, MUTE, Plate, feedScroll, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';

// ---- A: the wafer --------------------------------------------------------------------------------------------------------
const BLADE: O = {yaw: 58, pitch: 34, dist: 19, fov: 26, tgt: [-0.1, 1.0, -0.3]};
const WIDE: O = {yaw: 24, pitch: 36, dist: 46, fov: 22, tgt: [0, -0.3, 0.6]};
const PICK = {col: 1, row: 2};
const NEAR: O = {yaw: 18, pitch: 29, dist: 7.2, fov: 22, tgt: [0.9, 0.75, 2.35]};

// ---- B: the module, 2D (mm plan, u px per mm) --------------------------------------------------------------------------------
const U = 52, TILT = 0.58, ORG: [number, number] = [960, 452];
const SUB = {x: -9.5, y: -4.6, w: 19, d: 9.2, h: 0.55};
const DIE = {x: -8.3, y: -3.3, w: 9.4, d: 6.6, h: 0.32};
const MM = {x: 2.2, y: -3.3, w: 6.1, d: 6.6, h: 0.42};

// ---- C: board -> phone ---------------------------------------------------------------------------------------------------
export const PHONE_END_CAM: O = {yaw: 58, pitch: 4, dist: 50, fov: 22, tgt: [0, -0.6, 0]};
export const PHONE_END_POSE = {pitch: -5, yaw: -106};
const flat = (p: V3): V3 => [p[0], p[2], -p[1]];
const BOARD: O = {yaw: 22, pitch: 40, dist: 8.6, fov: 26, tgt: flat([-0.1, 1.05, 0.2])};
const TOP: O = {yaw: 26, pitch: 58, dist: 30, fov: 22, tgt: [0, 0, 0]};
const OTHERS = ['chassis', 'display', 'coil', 'battery', 'cameras', 'taptic', 'speakerTop', 'speakerBottom', 'faceId', 'usbPort'] as const;

export const S10: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tDia = w('diamond', 14), tHund = w('hundreds', 66), tEach = w('each', 116), tTest = w('tested', 131), tGood = w('good', 178), tPack = w('packaged', 197);
  const tMem = w('memory', 220), tSide = w('side', 232), tSide2 = w('side', 246, 1), tOnto = w('onto', 277), tBoard = w('board', 298), tInside = w('inside', 314), tIph = w('iphone', 330);
  const CUT_B = tPack - 2, CUT_C = tOnto - 4;

  // ================= A =================
  if (t < CUT_B) {
    // the blade runs a few streets, stops, retracts straight up out of the frame (50-74); only then the streets open on
    const dice = t < 14 ? 0 : t < 72 ? lerp(13.3, 13.45, sm(seg(t, 26, 52))) / 58 : lerp(13.45 / 58, 1, sm(seg(t, 72, 102)));
    const raise = 260 * (1 - q5(seg(t, 14, 30))) + 260 * q5(seg(t, 50, 74));   // comes down onto a mid-wafer street, cuts, retracts
    const st: WaferState = {layers: 4, sheen: 1, ring: true, dice, blade: t >= 14 && t < 75, bladeRaise: raise, separate: sm(seg(t, tHund + 4, tHund + 34)), test: sm(seg(t, tEach - 2, tTest + 30)),
      highlightDie: {...PICK, amount: sm(seg(t, tGood - 8, tGood + 2))}, pick: t > tGood - 2 ? {...PICK, lift: sm(seg(t, tGood - 2, tPack - 6)), tilt: 20, height: 20} : undefined};
    const start: O = {...FAB_END_CAM, yaw: FAB_END_CAM.yaw - FAB_DRIFT * Math.min(t, 10)};
    const o = moves(t, start, [[8, 40, BLADE], [74, 102, WIDE], [tGood - 6, tPack + 4, NEAR]]);
    const cam = key(o);
    const dofR = lerp(t < 70 ? lerp(30, 9, sm(seg(t, 8, 40))) : lerp(9, 26, sm(seg(t, 74, 102))), 5, sm(seg(t, tGood, tPack)));
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}><Backdrop gx={50} gy={46} /></Frame>
        <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: dofR, blur: 6}}}>
          <FabStudio yawOff={t < 64 ? 54 * sm(seg(t, 8, 40)) : 54 * (1 - sm(seg(t, 74, 102)))} />
          <Wafer3D {...st} />
        </Stage3D>
        <Frame W={W}>
          <Plate x={96} y={88} a={sm(seg(t, tDia - 2, tDia + 8)) * (1 - sm(seg(t, tHund - 10, tHund - 4)))} eyebrow="diamond saw" title="Cut along the streets" size={44} color={MUTE} />
          <Plate x={96} y={88} a={sm(seg(t, tHund - 2, tHund + 8)) * (1 - sm(seg(t, tEach - 8, tEach - 2)))} eyebrow="dies" title="Hundreds per wafer" size={48} color={CPU} />
          <Plate x={96} y={88} a={sm(seg(t, tEach, tEach + 8)) * (1 - sm(seg(t, tGood - 4, tGood + 2)))} eyebrow="each one" title="Tested" size={48} color={GPU}>
            <div style={{display: 'flex', gap: 22, marginTop: 12, alignItems: 'center', fontFamily: 'inherit'}}>
              <div style={{width: 26, height: 26, borderRadius: 6, background: GPU, opacity: 0.85}} /><span style={{fontSize: 28, color: '#E6ECF6', fontWeight: 600}}>pass</span>
              <div style={{width: 26, height: 26, borderRadius: 6, background: '#6B7280', marginLeft: 10}} /><span style={{fontSize: 28, color: '#E6ECF6', fontWeight: 600}}>fail</span>
            </div>
          </Plate>
          <Plate x={96} y={88} a={sm(seg(t, tGood + 2, tGood + 10))} eyebrow="the good ones" title="One die lifts out" size={44} color={GPU} />
          <IllTag />
        </Frame>
        <Lens W={W} H={H} t={t} seed={101} />
      </div>
    );
  }

  // ================= B =================
  if (t < CUT_C) {
    const dz = 7 * (1 - out3(seg(t, CUT_B + 2, CUT_B + 16))), mz = 7 * (1 - out3(seg(t, tMem - 8, tMem + 6)));
    const dieA = sm(seg(t, CUT_B, CUT_B + 6)), memA = sm(seg(t, tMem - 8, tMem - 2));
    const p = (x: number, y: number, z: number) => siPoint(U, TILT, ORG, x, y, z);
    const dTop = p(DIE.x + DIE.w / 2, DIE.y + DIE.d / 2, SUB.h + DIE.h + dz), mTop = p(MM.x + MM.w / 2, MM.y + MM.d / 2, SUB.h + MM.h + mz);
    const subA = sm(seg(t, CUT_B - 2, CUT_B + 4));
    const sweep = sweepAcross(sm(seg(t, CUT_B, tSide2 + 20)), -10, -5, 10, 5);
    const k = seg(t, CUT_B, CUT_C);
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}>
          <Backdrop gx={50} gy={44} />
          <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.04 * k})`, transformOrigin: '50% 42%'}}>
            <SiScene id="fabS10pk" width={1920} height={1080} u={U} tilt={TILT} origin={ORG} sweep={sweep}>
              <g opacity={subA}>
                <SiPrism x={SUB.x} y={SUB.y} w={SUB.w} d={SUB.d} z={0} h={SUB.h} color={SI.substrateHi} edge={0.35} />
                <SiTop z={SUB.h}>
                  <rect x={SUB.x} y={SUB.y} width={SUB.w} height={SUB.d} rx={0.3} fill={SI.substrate} />
                  {Array.from({length: 34}, (_, i) => <rect key={i} x={SUB.x + 0.35 + i * 0.54} y={SUB.y + 0.25} width={0.3} height={0.3} rx={0.06} fill={SI.gold} opacity={0.8} />)}
                  {Array.from({length: 34}, (_, i) => <rect key={`b${i}`} x={SUB.x + 0.35 + i * 0.54} y={SUB.y + SUB.d - 0.55} width={0.3} height={0.3} rx={0.06} fill={SI.gold} opacity={0.8} />)}
                  <rect x={DIE.x - 0.15} y={DIE.y - 0.15} width={DIE.w + 0.3} height={DIE.d + 0.3} rx={0.1} fill="#0B0F14" opacity={0.55} />
                  <rect x={MM.x - 0.15} y={MM.y - 0.15} width={MM.w + 0.3} height={MM.d + 0.3} rx={0.1} fill="#0B0F14" opacity={0.55} />
                </SiTop>
              </g>
              <g opacity={dieA}>
                <SiPrism x={DIE.x} y={DIE.y} w={DIE.w} d={DIE.d} z={SUB.h + dz} h={DIE.h} color="#3A4660" front="#55668A" side="#1C2436" edge={0.6} />
                <SiTop z={SUB.h + DIE.h + dz}><DieFloorplan x={DIE.x} y={DIE.y} w={DIE.w} h={DIE.d} detail={2} id="fabS10die" shift={0.2 + 0.4 * k} /></SiTop>
              </g>
              <g opacity={memA}>
                <SiPrism x={MM.x} y={MM.y} w={MM.w} d={MM.d} z={SUB.h + mz} h={MM.h} color="#4A5868" front="#6A7A8E" side="#2A3340" edge={0.5} />
                <SiTop z={SUB.h + MM.h + mz}>
                  <rect x={MM.x} y={MM.y} width={MM.w} height={MM.d} rx={0.12} fill="#3B4757" />
                  {[0, 1, 2, 3].map((j) => <rect key={j} x={MM.x + 0.4} y={MM.y + 0.4 + j * 1.48} width={MM.w - 0.8} height={1.2} rx={0.08} fill={MEM} opacity={0.45} stroke="#C8D4E2" strokeOpacity={0.3} strokeWidth={0.04} />)}
                </SiTop>
              </g>
            </SiScene>
          </div>
          <Plate x={300} y={110} a={sm(seg(t, CUT_B + 8, CUT_B + 16))} eyebrow="the processor" title="A20 Pro die" size={44} color={CPU} ax={dTop[0]} ay={dTop[1]} />
          <Plate x={1330} y={110} a={sm(seg(t, tMem - 2, tMem + 6))} eyebrow="beside it" title="Memory" size={44} color={MEM} ax={mTop[0]} ay={mTop[1]} />
          <Plate x={960} y={770} ox={0.5} oy={1} a={sm(seg(t, tSide - 2, tSide + 8))} eyebrow={t < tSide2 - 2 ? 'side by side' : 'side by side, one package'} title="Wafer-level multi-chip module" size={44} color={CPU} />
          <IllTag top={800} />
        </Frame>
        <Lens W={W} H={H} t={t} seed={102} />
      </div>
    );
  }

  // ================= C =================
  const mv1 = q5(seg(t, tBoard + 2, tIph + 4)), mv2 = q5(seg(t, tIph + 2, 379));      // two long eased moves (>= 1 s each), no snap
  let o = mixO(BOARD, {...BOARD, dist: BOARD.dist * 0.94, yaw: BOARD.yaw - 3}, sm(seg(t, CUT_C, tInside)));
  o = mixO(o, TOP, mv1);
  o = mixO(o, PHONE_END_CAM, mv2);
  const cam: OrbitKey[] = key(o);
  const pose: PoseKey[] = [{t: 0, pitch: lerp(-90, PHONE_END_POSE.pitch, mv2), yaw: lerp(0, PHONE_END_POSE.yaw, mv2)}];
  const drop = out3(seg(t, CUT_C + 2, CUT_C + 18)), lid = sm(seg(t, tBoard - 10, tBoard + 2)), ch = q5(seg(t, tBoard - 2, tInside));
  const rest = sm(seg(t, tInside - 6, tInside + 12));           // ~0.6 s fade; the shell writes depth from the start (no pop)
  const parts: InternalsState['parts'] = {a20Pro: {lift: 1.6 * (1 - drop), highlight: 0.3 * (1 - lid)}, vaporChamber: {opacity: sm(seg(t, tBoard - 4, tBoard + 2))}};
  for (const id of OTHERS) (parts as Record<string, object>)[id] = rest < 0.01 ? {visible: false} : {opacity: rest};
  const state: InternalsState = {parts, lidGlass: 1 - lid, chamberLower: ch};
  const glassDown = q5(seg(t, tInside - 10, tIph + 4));        // straight down, parallel, done before the phone turns
  const shell = {backGlass: {opacity: sm(seg(t, tInside - 12, tInside - 2)), lift: 2.5 * (1 - glassDown)}, frame: {opacity: rest, depthAt: 0.02}, camera: {opacity: rest, depthAt: 0.02}, display: {opacity: rest, depthAt: 0.02}, inner: {opacity: 0}};
  const scroll = 300 + feedScroll(t - tIph);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={50} gy={45} /></Frame>
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={shell} fx={{dof: {range: lerp(3.4, 16, mv1), blur: 7}}} screen={<Feed scroll={scroll} />}>
        <PhoneInternals3D pose={poseAt(pose, t)} {...state} highlightColor="#CFE2FF" />
      </PhoneShot>
      <Frame W={W}>
        <Plate x={96} y={88} a={sm(seg(t, tBoard - 6, tBoard + 4)) * (1 - sm(seg(t, tInside - 4, tInside + 2)))} eyebrow="onto" title="The logic board" size={44} color={MUTE} />
        <Plate x={96} y={88} a={sm(seg(t, tIph - 2, tIph + 8))} eyebrow="inside" title="iPhone 18 Pro" size={48} color={CPU} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={103} />
    </div>
  );
};
