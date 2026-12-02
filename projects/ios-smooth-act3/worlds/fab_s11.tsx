// S11 THE ACT'S END (design frames @30, 452 f). One continuous shot of the real iPhone 18 Pro (burgundy), scroll running.
// 'a fast chip alone': the phone turns to its back, x-ray, the A20 Pro lit; card 'chip' alone on the left |
// 'iOS together': the phone turns back to its screen, card 'iOS' slides in from the right, the two meet above the phone and
// lock into 'Designed together' | 'next frame, on time': the scroll ticks one frame, the 8.3 ms bar above the phone
// completes with a tick | 'recipe': the phone pans right, three tiles (blueprint, wafer, package) in a row |
// 'why can't anyone copy it?': a second real iPhone slides out beside it as dark empty glass (screen off, nothing inside);
// one eased push back onto the real phone. Act 4 starts on a cut.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, PhoneShot, poseAt, xrayShell, type OrbitKey, type PoseKey} from '../../../src/kit/cine3d';
import {DieFloorplan} from '../../../src/kit/explainer/silicon';
import {Blueprint} from './fab_blueprint';
import {key, type O} from './fab_cam';
import {PHONE_END_CAM, PHONE_END_POSE} from './fab_s10';
import {ActTimer} from './chip_timer';
import {Backdrop, CPU, CYAN, Feed, FONT, Frame, GPU, INK, Lens, MEM, MONO, Plate, feedScroll, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';

const Tile: React.FC<{x: number; y: number; a: number; n: string; title: string; children: React.ReactNode}> = ({x, y, a, n, title, children}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: 262, height: 296, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(10,13,20,0.84)', border: '1.5px solid rgba(255,255,255,0.14)',
               boxShadow: '0 18px 40px rgba(0,0,0,0.45)', opacity: Math.min(1, a * 2), transform: `translateY(${(1 - out3(a)) * 16}px)`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 16, top: 16, width: 230, height: 180}}>{children}</div>
    <div style={{position: 'absolute', left: 20, top: 208, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: CYAN}}>{n}</div>
    <div style={{position: 'absolute', left: 20, top: 238, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: INK}}>{title}</div>
  </div>
);
const WaferArt: React.FC = () => (
  <svg width={230} height={180} viewBox="0 0 230 180">
    <defs>
      <clipPath id="fabS11wc"><circle cx={115} cy={90} r={80} /></clipPath>
      <linearGradient id="fabS11rb" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0.15" stopColor="#FF4FA3" stopOpacity={0.0} /><stop offset="0.3" stopColor="#FF4FA3" stopOpacity={0.5} /><stop offset="0.42" stopColor="#FFD166" stopOpacity={0.5} /><stop offset="0.54" stopColor="#35E08A" stopOpacity={0.5} /><stop offset="0.66" stopColor="#4CC9F0" stopOpacity={0.5} /><stop offset="0.78" stopColor="#7A5CFF" stopOpacity={0.5} /><stop offset="0.9" stopColor="#7A5CFF" stopOpacity={0} /></linearGradient>
    </defs>
    <circle cx={115} cy={90} r={86} fill="#B8C0CC" opacity={0.25} />
    <circle cx={115} cy={90} r={80} fill="#1A2233" />
    <g clipPath="url(#fabS11wc)">
      {Array.from({length: 18 * 14}, (_, i) => { const c = i % 18, r = Math.floor(i / 18); return <rect key={i} x={35 + c * 9} y={20 + r * 10.5} width={7.6} height={9.2} fill="#3A4A66" />; })}
      <rect x={0} y={0} width={230} height={180} fill="url(#fabS11rb)" />
    </g>
  </svg>
);
const PackArt: React.FC = () => (
  <svg width={230} height={180} viewBox="0 0 230 180">
    <rect x={8} y={36} width={214} height={108} rx={8} fill="#1D3B33" stroke="#3E6B5C" strokeWidth={2} />
    <g transform="translate(20 50)"><DieFloorplan w={112} h={80} detail={0} id="fabS11die" /></g>
    <rect x={142} y={50} width={68} height={80} rx={4} fill="#3B4757" />
    {[0, 1, 2, 3].map((j) => <rect key={j} x={148} y={56 + j * 18.5} width={56} height={14} rx={2} fill={MEM} opacity={0.5} />)}
  </svg>
);

export const S11: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tFast = w('fast', 18), tAlone = w('alone', 35), tApple = w('apple', 99), tIos = w('ios', 138), tTog = w('together', 151), tOther = w('other', 180);
  const tOne = w('one', 208), tNext = w('next', 238), tFrame = w('frame', 246), tTime = w('time', 269), tRecipe = w('recipe', 315), tWhy = w('why', 369), tCopy = w('copy', 394);
  // phone turn: front (3/4) -> back (3/4, x-ray) -> front
  const toBack = q5(seg(t, tFast - 6, tAlone + 8)), toFront = q5(seg(t, tApple - 4, tIos + 2));
  const turn = toBack * (1 - toFront);
  const pose: PoseKey[] = [{t: 0, pitch: PHONE_END_POSE.pitch, yaw: PHONE_END_POSE.yaw + 150 * turn}];
  const x = sm(seg(t, tFast + 10, tAlone + 10)) * (1 - sm(seg(t, tApple - 6, tApple + 8)));
  // the camera: slow dolly in, one eased pan (phone right) for the recipe, one eased push back onto the phone at the end
  const pan = q5(seg(t, tRecipe - 12, tRecipe + 14)), push = q5(seg(t, tCopy - 2, 452));
  const o: O = {...PHONE_END_CAM, dist: PHONE_END_CAM.dist * (1 - 0.0001 * t) * Math.pow(0.68, push)};
  const cam: OrbitKey[] = key(o);
  const z = PHONE_END_CAM.dist / o.dist;
  const realX = 380 * pan * (1 - push);
  // second phone: slides out to the left of the real phone, dark and empty
  const slide = q5(seg(t, tWhy - 4, tWhy + 20));
  const darkX = realX - 520 * slide * z;
  // scroll: running, holds for the timer, ticks exactly one frame on 'frame', runs on
  const base = 300 + feedScroll(Math.min(t, tOne) + 49);
  const scroll = base + 392 * out3(seg(t, tFrame - 2, tFrame + 10)) + (t > tTime + 20 ? feedScroll(t - tTime - 20) : 0);
  const s = W / 1920;
  // cards: chip alone (left), iOS (right) -> meet above the phone -> one card
  const meet = q5(seg(t, tTog - 2, tTog + 18)), merged = sm(seg(t, tTog + 14, tTog + 22));
  const chipA = sm(seg(t, tAlone - 6, tAlone + 4)) * (1 - merged), iosA = sm(seg(t, tIos - 4, tIos + 6)) * (1 - merged);
  const togA = merged * (1 - sm(seg(t, tOne - 12, tOne - 5)));     // gone before the timer drops into the same slot
  const timerA = sm(seg(t, tOne - 2, tOne + 8)) * (1 - sm(seg(t, tRecipe - 16, tRecipe - 8)));
  const recipeA = (i: number) => sm(seg(t, tRecipe - 4 + i * 9, tRecipe + 4 + i * 9)) * (1 - sm(seg(t, tWhy - 8, tWhy)));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(50, 66, pan * (1 - push))} gy={44} /></Frame>
      {slide > 0.001 ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${darkX * s}px)`}}>
          <PhoneShot t={t} W={W} H={H} cam={cam} pose={[{t: 0, pitch: PHONE_END_POSE.pitch, yaw: PHONE_END_POSE.yaw}]} shell={{...xrayShell(1, 0), frame: {glass: 0.8}, camera: {glass: 0.6}}}
            fx={{dof: false, exposure: 0.85}} screen={<div style={{position: 'absolute', inset: 0, background: '#000'}} />} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${realX * z * s}px)`}}>
        <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={xrayShell(x, 0)} screenGloss={1 - 0.85 * sm(seg(t, tFast - 10, tFast - 4)) * (1 - sm(seg(t, tIos + 2, tIos + 12)))} fx={{dof: {range: 14, blur: 5}}} screen={<Feed scroll={scroll} />}>
          {x > 0.01 ? <PhoneInternals3D pose={poseAt(pose, t)} parts={{coil: {visible: false}, a20Pro: {highlight: 0.7 * x}}} highlightColor="#CFE2FF" /> : null}
        </PhoneShot>
      </div>
      <Frame W={W}>
        <Plate x={lerp(96, 960 - 300, meet)} y={lerp(330, 60, meet)} a={chipA} eyebrow="on its own" title="A fast chip" size={44} color={CPU} from="left" />
        <Plate x={lerp(1824, 960 + 300, meet)} y={lerp(330, 60, meet)} ox={1} a={iosA} eyebrow="the software" title="iOS" size={44} color={GPU} from="right" />
        <Plate x={960} y={52} ox={0.5} a={togA} eyebrow="chip + iOS" title="Designed together" size={48} color={CYAN} />
        <div style={{position: 'absolute', inset: 0}}>
          <ActTimer x={960 - 310} y={52} w={620} appear={timerA} progress={0.64 * sm(seg(t, tNext - 4, tTime))} done={sm(seg(t, tTime - 1, tTime + 7))} />
        </div>
        <Plate x={96} y={150} a={recipeA(0)} eyebrow="no secret" title="The recipe" size={44} color={CYAN} />
        <Tile x={96} y={310} a={recipeA(0)} n="1 · DESIGN" title="Blueprint">
          <svg width={230} height={180} viewBox="0 0 230 180"><Blueprint x={12} y={20} w={206} id="fabS11bp" base={0.7} labels={0} /></svg>
        </Tile>
        <Tile x={378} y={310} a={recipeA(1)} n="2 · FAB" title="Wafer"><WaferArt /></Tile>
        <Tile x={660} y={310} a={recipeA(2)} n="3 · PACKAGE" title="Module"><PackArt /></Tile>
        <Plate x={96} y={150} a={sm(seg(t, tWhy + 6, tWhy + 14)) * (1 - sm(seg(t, tCopy + 14, tCopy + 22)))} eyebrow="the same parts" title="So why can't anyone copy it?" size={44} color={MEM} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={111} />
    </div>
  );
};
