// S09 (409 design f): "So why can't anyone copy it?"
// The glass layer stack, centred | 'why can't anyone copy it?': the dark second iPhone (PhoneShot, screen off) slides in
// beside it, with a half-built stack of empty glass slabs | 'Copying one part isn't enough': a single chip slab slides into
// that stack and sits with a visible fit gap (offset, turned) | 'the chip, the system and the tools': on the real stack the
// chip, iOS and frameworks slabs light in turn | 'made by one company, for each other': the gaps close flush, the Apple
// logo plate on the left bracket | 'for years': a short pile of year plates builds behind the stack | 'the next frame done
// inside 8.3 milliseconds': the act's ActTimer (unchanged) drains while one frame passes up through the slabs, layer by
// layer, and stops with time to spare, tick in its readout. The dark phone and its half-empty stack fade out.
// One shared world and camera; two WebGL canvases (the stack, the dark phone + its slabs).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, PhoneShot, Stage3D, WaferStudio, camAt, stackView, xrayShell, type PoseKey, type StackLayer, type StackState} from '../../../src/kit/cine3d';
import {ActTimer} from './chip_timer';
import {Backdrop, CPU, Frame, GPU, GlassCard, IllTag, LOGO, Lens, Logo, MEM, Plate, Eyebrow, Title, cl, lerp, lit, moves, okey, out3, q5, seg, sm, wordAt, type O} from './finale_kit';

export const APPLE_STACK: StackLayer[] = [
  {id: 'chip', label: 'CHIP', tint: '#ADA4EE', logos: ['apple'], pattern: 'die'},
  {id: 'ios', label: 'iOS', tint: '#CFE2FF', logos: ['apple'], pattern: 'grid'},
  {id: 'fw', label: 'FRAMEWORKS', tint: '#62DCCB', logos: ['apple'], pattern: 'blocks'},
  {id: 'apps', label: 'APPS', tint: '#FFE7CC', logos: ['apple'], pattern: 'ui'},
];
const EMPTY: StackLayer[] = [
  {id: 'e1', tint: '#8FA3B8', pattern: 'none'}, {id: 'e2', tint: '#8FA3B8', pattern: 'none'}, {id: 'e3', tint: '#8FA3B8', pattern: 'none'},
];
const LONE: StackLayer[] = [{id: 'chip', tint: '#ADA4EE', pattern: 'die'}];

export const ST_X = 5, ST_SC = 0.9;
const DARK_X = -12.5, LONE_X = -4.2, LONE_SC = 0.62, GAP_L = 0.26;
const C0: O = {yaw: 24, pitch: 21, dist: 40, fov: 22, tgt: [ST_X, 2.9, 0]};
const C1: O = {yaw: 14, pitch: 16, dist: 54, fov: 22, tgt: [-2.2, 3.9, 0]};
export const C2: O = {yaw: 20, pitch: 19, dist: 44, fov: 22, tgt: [ST_X, 3.2, 0]};

export const S09: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tWhy = w('why', 14), tCopy = w('copy', 40), tCopying = w('copying', 76), tOne = w('one', 92), tIsnt = w('isn\'t', 105), tEnough = w('enough', 112);
  const tChip = w('chip', 152), tSystem = w('system', 173), tTools = w('tools', 198), tMade = w('made', 218), tOne2 = w('one', 230, 1), tCompany = w('company', 237);
  const tEach = w('each', 255), tYears = w('years', 278), tWhat = w('what', 309), tNext = w('next', 322), tFrame = w('frame', 328), tMs = w('milliseconds', 375);

  // camera: out to show the dark phone, then back onto the stack for the timer (two eased moves, never overlapping)
  const o = moves(t, C0, [[tWhy - 6, tCopy + 26, C1], [tYears + 14, tNext + 12, C2]]);
  const cam = okey(o);

  // the real stack
  const pulse = (at: number) => lit(t, at, 0, 3, 7) * 0.55;
  const fr0 = tFrame - 4;
  const litS = [
    0.14 + 0.62 * lit(t, tChip - 4, 0.65) + pulse(fr0),
    0.14 + 0.62 * lit(t, tSystem - 4, 0.65) + pulse(fr0 + 9),
    0.14 + 0.62 * lit(t, tTools - 4, 0.65) + pulse(fr0 + 18),
    0.14 + 0.3 * sm(seg(t, tEach - 6, tEach + 10)) + pulse(fr0 + 27),
  ].map((v) => cl(v));
  const merge = q5(seg(t, tMade - 6, tOne2 + 26));
  const stState: StackState = {layers: APPLE_STACK, lit: litS, merge, gap: 0.9, scale: ST_SC, pose: {yaw: 0, pitch: 0, roll: 0, pos: [ST_X, 0, 0]}};
  const sv = stackView({t, cam, W, H, state: stState});

  // the dark phone and its half-empty stack
  const slide = q5(seg(t, tWhy - 6, tCopy + 6)), gone = q5(seg(t, tWhat - 10, tWhat + 16));
  const darkA = sm(seg(t, tWhy - 6, tWhy + 12)) * (1 - gone);
  const darkPose: PoseKey[] = [{t: 0, yaw: 202, pitch: 0, pos: [lerp(DARK_X - 9, DARK_X, slide), 5.0, 1]}];
  const emptyIn = q5(seg(t, tCopy - 8, tCopy + 16));
  const chipIn = q5(seg(t, tOne - 10, tIsnt));
  const loneBaseY = 0.8 * LONE_SC + GAP_L;
  const emptyState: StackState = {layers: EMPTY, lit: [0, 0, 0], align: 0, misalign: {seed: 4, amount: 0.7}, gap: 0.3, scale: LONE_SC,
    pose: {yaw: 0, pitch: 0, roll: 0, pos: [LONE_X, loneBaseY + 1.6 * (1 - emptyIn), 0]}, glass: {reflect: emptyIn, panel: 0.6 * emptyIn}};
  const loneState: StackState = {layers: LONE, lit: [0.15 + 0.5 * sm(seg(t, tOne - 2, tOne + 10))], scale: LONE_SC,
    pose: {yaw: lerp(0, 6, chipIn), pitch: 0, roll: 0, pos: [LONE_X + 0.38, 0, lerp(7, 0.3, chipIn)]}, glass: {reflect: cl(chipIn * 1.5), panel: 0.93 * cl(chipIn * 1.4)}};
  const lv = stackView({t, cam, W, H, state: emptyState});
  const gapPt = lv.layer('e1').frontLeft;

  // 2D anchors
  const rightOf = (id: string) => sv.layer(id).right;
  const tagA = (at: number) => sm(seg(t, at - 6, at + 6)) * (1 - sm(seg(t, tYears + 4, tYears + 16)));
  const brk = sm(seg(t, tCompany - 8, tCompany + 8)) * (1 - sm(seg(t, tWhat - 6, tWhat + 6)));
  const bTop = sv.layer('apps').left, bBot = sv.layer('chip').left;
  const years = (i: number) => out3(seg(t, tYears - 10 + i * 4, tYears + 4 + i * 4));
  const timerA = sm(seg(t, tWhat - 2, tNext - 2));
  const prog = 0.62 * sm(seg(t, tNext - 2, tMs - 2)), done = sm(seg(t, tMs - 4, tMs + 8));
  const behind = sv.at('apps', [3.2, 0.4, -4]);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gx={lerp(56, 44, q5(seg(t, tWhy - 6, tCopy + 26))) + 12 * q5(seg(t, tYears + 14, tNext + 12))} gy={48} />
        {/* the year plates, behind the stack: solid blocks that pile up */}
        {[0, 1, 2, 3, 4].map((i) => {
          const k = years(i);
          if (k <= 0.003) return null;
          return <div key={i} style={{position: 'absolute', left: behind.x - 20, top: behind.y - 40 - i * 34 - 26 * (1 - k), width: 230, height: 28, borderRadius: 8, opacity: cl(k * 2) * (1 - sm(seg(t, tWhat - 6, tWhat + 8))),
                                      background: 'linear-gradient(160deg, rgba(40,54,82,0.95), rgba(14,19,30,0.95))', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 8px 18px rgba(0,0,0,0.4)'}} />;
        })}
      </Frame>
      {/* canvas 1: the dark second iPhone + its half-empty stack (fades as one) */}
      {darkA > 0.003 ? (
        <div style={{position: 'absolute', inset: 0, opacity: darkA}}>
          <PhoneShot t={t} W={W} H={H} cam={cam} pose={darkPose} shell={{...xrayShell(1, 0), frame: {glass: 0.8}, camera: {glass: 0.6}}} fx={{dof: false, exposure: 0.85}}
            screen={<div style={{position: 'absolute', inset: 0, background: '#000'}} />}>
            {emptyIn > 0 ? <LayerStack3D {...emptyState} /> : null}
            {chipIn > 0 ? <LayerStack3D {...loneState} /> : null}
          </PhoneShot>
        </div>
      ) : null}
      {/* canvas 2: the real stack */}
      <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 30, blur: 4}}}>
        <WaferStudio target={[ST_X, 2.9, 0]} radius={9} top={1} sky={0.3} skyYaw={o.yaw + 180} skyPitch={o.pitch + 4} skyDist={40} skySize={[40, 16]} skyRoll={0} skyFill={0.15} />
        <LayerStack3D {...stState} />
      </Stage3D>
      <Frame W={W}>
        {/* the question, then 'one part isn't enough' over the dark phone */}
        <Plate x={96} y={70} a={sm(seg(t, tWhy - 6, tWhy + 6)) * (1 - sm(seg(t, tCopying - 14, tCopying - 6)))} eyebrow="so" title="Why can't anyone copy it?" size={46} color={MEM} />
        <Plate x={96} y={70} a={sm(seg(t, tCopying - 4, tCopying + 8)) * (1 - sm(seg(t, tChip - 16, tChip - 8)))} eyebrow={t < tIsnt - 2 ? 'copying one part' : 'copying one part'} title={t < tIsnt - 2 ? 'One chip' : "Isn't enough"} size={46} color={MEM} />
        {/* fit gap callout at the lone stack */}
        <Plate x={gapPt.x - 120} y={gapPt.y + 70} ox={1} oy={0.5} ax={gapPt.x - 4} ay={gapPt.y + 4} a={sm(seg(t, tEnough - 2, tEnough + 10)) * (1 - sm(seg(t, tChip - 16, tChip - 8)))} eyebrow="one part alone" title="Fit gap" size={36} color={MEM} />
        {/* layer tags on the real stack, one per noun */}
        <Plate x={rightOf('chip').x + 72} y={rightOf('chip').y + 74} oy={0.5} ax={rightOf('chip').x + 6} ay={rightOf('chip').y} a={tagA(tChip)} eyebrow="the silicon" title="Chip" size={32} color="#ADA4EE" />
        <Plate x={rightOf('ios').x + 72} y={rightOf('ios').y} oy={0.5} ax={rightOf('ios').x + 6} ay={rightOf('ios').y} a={tagA(tSystem)} eyebrow="the system" title="iOS" size={32} color="#CFE2FF" />
        <Plate x={rightOf('fw').x + 72} y={rightOf('fw').y - 74} oy={0.5} ax={rightOf('fw').x + 6} ay={rightOf('fw').y} a={tagA(tTools)} eyebrow="the tools" title="Frameworks" size={32} color="#62DCCB" />
        {/* one company: the Apple logo plate on the stack's left bracket */}
        {brk > 0.003 ? (
          <div style={{position: 'absolute', left: Math.min(bTop.x, bBot.x) - 92, top: bTop.y - 30, width: 66, height: Math.max(80, bBot.y - bTop.y + 60), opacity: brk, transform: `translateX(${-16 * (1 - brk)}px)`,
                       borderRadius: 14, background: 'linear-gradient(160deg, rgba(26,34,54,0.94), rgba(6,9,16,0.94))', border: '1.5px solid rgba(255,255,255,0.2)', boxShadow: '0 12px 28px rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Logo src={LOGO('apple', true)} h={40} />
          </div>
        ) : null}
        <GlassCard x={96} y={70} a={sm(seg(t, tCompany - 4, tCompany + 8)) * (1 - sm(seg(t, tWhat - 10, tWhat)))} pad="14px 26px 16px">
          <Eyebrow text={t < tEach - 4 ? 'made by' : t < tYears - 6 ? 'for each other' : 'for years'} color={CPU} />
          <Title text="One company" size={46} />
        </GlassCard>
        {/* the act's 8.3 ms timer, above the stack */}
        <ActTimer x={960 - 310} y={78} w={620} appear={timerA} progress={prog} done={done} />
        <Plate x={960} y={236} ox={0.5} a={sm(seg(t, tFrame - 6, tFrame + 6)) * (1 - sm(seg(t, 398, 408)))} eyebrow="one frame" title={t < tMs - 4 ? 'Next frame' : 'Done, time to spare'} size={34} color={t < tMs - 4 ? CPU : GPU} />
        <IllTag a={1} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={91} />
    </div>
  );
};
