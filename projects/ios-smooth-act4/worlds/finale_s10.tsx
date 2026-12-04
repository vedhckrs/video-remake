// S10 THE END OF THE FILM (402 design f): "Back to the scroll."
// The merged glass stack slides into the real iPhone 18 Pro and its screen lights; the camera turns to the front framing
// of Act 1's opening, the feed scrolling | 'Your thumb moves': a touch-point ring at the screen's lower third, the feed
// flicks | 'Chip, system and app work as one': three thin plates light in turn at the phone's side, then merge into one |
// '120 frames a second': a counter rolls to '120 frames / s' | 'every single one on time': a row of frame blocks fills,
// each on its tick | 'You never notice a thing': overlays clear, only the phone scrolling, one slow eased push |
// 'And that's why iOS feels so smooth': the phone eases to the right third (still scrolling, a little dimmed) and the title
// lands in the clear left two-thirds, two lines; held, then a slow fade to black over the last ~0.8 s. No channel name.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, PhoneShot, Stage3D, WaferStudio, camAt, phoneView, type PoseKey, type V3} from '../../../src/kit/cine3d';
import {ActTimer} from './chip_timer';
import {APPLE_STACK, C2 as S09_END, ST_SC, ST_X} from './finale_s09';
import {Backdrop, CPU, Eyebrow, FONT, Feed, Frame, GPU, GlassCard, IllTag, INK, Lens, MONO, MUTE, TickMark, Title, cl, lerp, moves, okey, out3, q5, roll, seg, sm, wordAt, type O} from './finale_kit';

// One world shared with S09's end: the stack where S09 left it (x = ST_X), S09's last camera (C2 of S09) on frame 0.
// The real iPhone stands BEHIND the stack, its back three-quarter to the camera (back normal 30 degrees off the view).
// Fold: the stack shrinks and slides into the phone's back (one eased move, ~1.1 s) while the camera eases onto the phone
// (one move, frames 0..80). Turn: the phone itself turns 111 degrees to Act 1's front framing (one eased turn, ~1.7 s),
// screen lighting as it comes round. Lights stay put, so reflections sweep across the turning phone.
const PP: V3 = [ST_X - 2.75, 3.2, -7.5];          // the phone's centre, behind the stack along the S09 view
const CAM_YAW = S09_END.yaw;                       // 20
const PSI0 = CAM_YAW - 30, PSI1 = CAM_YAW - 141;   // back 3/4 to the camera -> Act 1's front three-quarter (relative 141)
const CF: O = {yaw: CAM_YAW, pitch: 10, dist: 30.5, fov: 24, tgt: [PP[0], PP[1] + 0.2, PP[2]]};   // Act 1's opening framing
const CP: O = {yaw: CAM_YAW + 6, pitch: 8, dist: 27.5, fov: 24, tgt: [PP[0], PP[1] + 0.2, PP[2]]}; // the slow push at the end
const STACK_LIT = [0.543, 0.543, 0.543, 0.44];    // S09's last frame
const STACK_H = 4 * 0.8 + 3 * 0.05;               // a merged stack's height at scale 1

/** feed speed (px per design frame): steady, a flick on the thumb, settling to rest at the end */
const vel = (t: number, tThumb: number, tSettle: number) => {
  const base = 3.4 * sm(seg(t, 14, 34)) * (1 - sm(seg(t, tSettle - 6, tSettle + 34)));
  const flick = 46 * Math.exp(-Math.pow((t - (tThumb + 12)) / 7, 2)) * sm(seg(t, tThumb + 2, tThumb + 8));
  return base + flick;
};
const scrollAt = (t: number, tThumb: number, tSettle: number) => {
  let s = 0;
  const n = Math.max(0, Math.floor(t * 2));
  for (let i = 0; i < n; i++) s += vel(i / 2 + 0.25, tThumb, tSettle) * 0.5;
  return 260 + s + vel(t, tThumb, tSettle) * (t * 2 - n) * 0.5;
};

const Thin: React.FC<{x: number; y: number; a: number; on: number; label: string; color: string}> = ({x, y, a, on, label, color}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: 300, height: 66, boxSizing: 'border-box', opacity: Math.min(1, a * 2), transform: `translateX(${(1 - out3(a)) * 24}px)`,
               borderRadius: 14, background: `linear-gradient(160deg, rgba(26,34,54,0.92), rgba(6,9,16,0.92))`, border: `1.5px solid ${on > 0.5 ? color : 'rgba(255,255,255,0.16)'}`,
               boxShadow: `0 12px 28px rgba(0,0,0,0.45), inset 0 0 0 999px rgba(${color === CPU ? '98,200,255' : color === GPU ? '53,224,138' : '255,199,102'},${0.12 * on})`, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 16}}>
    <div style={{width: 14, height: 34, borderRadius: 4, background: color, opacity: 0.35 + 0.65 * on}} />
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: INK}}>{label}</div>
  </div>
);

export const S10: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tScroll = w('scroll', 24), tThumb = w('thumb', 63), tChip = w('chip', 98), tSystem = w('system', 112), tApp = w('app', 125), tOne = w('one', 144);
  const t120 = w('120', 174), tSecond = w('second', 192), tEvery = w('every', 207), tTime = w('time', 234), tNever = w('never', 259), tThing = w('thing', 276);
  const tWhy = w('why', 318);
  const END = 402;

  // camera: one eased move from S09's last view onto the phone, then one slow push while 'you never notice a thing'
  const o = moves(t, S09_END, [[0, 80, CF], [tNever - 12, tWhy - 22, CP]]);
  const cam = okey(o);
  // the phone: fades in behind the stack, then one eased turn to the front
  const turn = sm(seg(t, 26, 78));
  const psi = lerp(PSI0, PSI1, turn);
  const pose: PoseKey[] = [{t: 0, yaw: psi, pitch: 0, pos: PP}];
  const phoneA = sm(seg(t, 1, 18));
  const floorK = sm(seg(t, 20, 60));
  // the stack shrinks and slides into the phone's back (its centre ends on the back glass)
  const fold = q5(seg(t, 2, 36));
  const stackOn = fold < 0.995;
  const back = phoneView({t, cam, pose, W, H}).world([0, 0, 0.13]);
  const sc = ST_SC * Math.pow(0.02 / ST_SC, fold);
  const cen: V3 = [lerp(ST_X, back.x, fold), lerp(STACK_H * ST_SC / 2, back.y, fold), lerp(0, back.z, fold)];
  const stackPos: V3 = [cen[0], cen[1] - STACK_H * sc / 2, cen[2]];
  const screenOn = sm(seg(t, 46, 70));
  const timerA = 1 - sm(seg(t, 0, 12));
  const scroll = scrollAt(t, tThumb, END + 60);                       // still scrolling to the very end
  // touch point
  const tA = sm(seg(t, tThumb - 4, tThumb + 2)) * (1 - sm(seg(t, tThumb + 14, tThumb + 22)));
  const age = t - (tThumb - 2), tyy = 640 - 220 * out3(seg(t, tThumb + 2, tThumb + 16));
  // overlays
  const clear = 1 - sm(seg(t, tNever - 8, tThing - 6));
  const thinA = (at: number) => sm(seg(t, at - 6, at + 6)) * (1 - sm(seg(t, tOne - 4, tOne + 4)));
  const thinOn = (at: number) => sm(seg(t, at - 2, at + 4));
  const meet = q5(seg(t, tOne - 10, tOne + 4));
  const oneA = sm(seg(t, tOne - 2, tOne + 8)) * clear;
  const cntA = sm(seg(t, t120 - 10, t120 + 2)) * clear, n120 = roll(t, t120 - 8, t120 + 10, 120);
  const NB = 12;
  const blk = (i: number) => sm(seg(t, tEvery - 4 + i * 2.6, tEvery - 1 + i * 2.6));
  const onTime = sm(seg(t, tTime - 2, tTime + 8));
  // the end: title card over the softly-held phone, then black
  // 'And that's why': the phone eases to the right third (one ~1 s move) and dims a little; the title lands on the left
  const side = q5(seg(t, tWhy - 20, tWhy + 10));
  const card = q5(seg(t, tWhy - 8, tWhy + 16)), card2 = q5(seg(t, tWhy + 2, tWhy + 24));
  const black = sm(seg(t, END - 25, END - 1));
  const PX = 1236, PY = [330, 420, 510];
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(56, 72, side)} gy={48} /></Frame>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: side > 0.0005 ? `translate(${480 * side * (W / 1920)}px, ${40 * side * (W / 1920)}px) scale(${lerp(1, 0.76, side)})` : undefined,
                   filter: side > 0.003 ? `brightness(${1 - 0.28 * side})` : undefined}}>
        <div style={{position: 'absolute', inset: 0, opacity: phoneA}}>
        <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} fx={{dof: {range: 7, blur: 9}}} light={{main: 1.3, fill: 1.6}} floor={{y: PP[1] - 5.02, shadow: 0.7 * floorK, reflect: 0.3 * floorK * (1 - sm(side * 2.5))}}
          screen={
            <div style={{position: 'absolute', inset: 0}}>
              <Feed scroll={scroll} />
              {tA > 0.003 ? (
                <svg width={402} height={874} style={{position: 'absolute', inset: 0}}>
                  <circle cx={201} cy={tyy} r={26} fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.9)" strokeWidth={3} opacity={tA} />
                  {age > 0 ? <circle cx={201} cy={640} r={26 + age * 5} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={tA * cl(1 - age / 16) * 0.8} /> : null}
                </svg>
              ) : null}
              <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 1 - screenOn}} />
            </div>
          }>
        </PhoneShot>
        </div>
        {/* the stack, lit and framed exactly as S09 left it, folding into the phone's back */}
        {stackOn ? (
          <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 30, blur: 4}}}>
            <WaferStudio target={[ST_X, 2.9, 0]} radius={9} top={1} sky={0.3} skyYaw={o.yaw + 180} skyPitch={o.pitch + 4} skyDist={40} skySize={[40, 16]} skyRoll={0} skyFill={0.15} />
            <LayerStack3D layers={APPLE_STACK} merge={1} gap={0.9} lit={STACK_LIT.map((v) => v * (1 - 0.4 * fold))} scale={sc} pose={{yaw: 0, pitch: 0, roll: 0, pos: stackPos}} />
          </Stage3D>
        ) : null}
        <Frame W={W}>
          <ActTimer x={960 - 310} y={78} w={620} appear={timerA} progress={0.62} done={1} />
          <IllTag a={timerA} />
        </Frame>
        <Frame W={W}>
          {/* chip, iOS, app: three thin plates light in turn, then merge into one */}
          {[{at: tChip, l: 'Chip', c: CPU}, {at: tSystem, l: 'iOS', c: GPU}, {at: tApp, l: 'App', c: '#FFC766'}].map((p, i) => (
            <div key={p.l} style={{position: 'absolute', left: 0, top: lerp(0, PY[1] - PY[i], meet)}}>
              <Thin x={PX} y={PY[i]} a={thinA(p.at)} on={thinOn(p.at)} label={p.l} color={p.c} />
            </div>
          ))}
          <GlassCard x={PX} y={PY[1] - 20} a={oneA} pad="14px 26px 16px">
            <Eyebrow text="chip · iOS · app" color={CPU} />
            <Title text="Work as one" size={44} />
          </GlassCard>
          {/* 120 frames a second, every one on time */}
          <GlassCard x={1824} y={64} ox={1} a={cntA} pad="14px 26px 18px">
            <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, lineHeight: 1, fontVariantNumeric: 'tabular-nums', minWidth: 126, textAlign: 'right'}}>{n120}</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: MUTE, opacity: sm(seg(t, tSecond - 14, tSecond))}}>frames / s</div>
            </div>
            <div style={{display: 'flex', gap: 7, marginTop: 16, alignItems: 'center', opacity: sm(seg(t, tEvery - 10, tEvery - 2))}}>
              {Array.from({length: NB}).map((_, i) => (
                <div key={i} style={{width: 22, height: 30, borderRadius: 5, background: blk(i) > 0.5 ? GPU : 'rgba(255,255,255,0.08)', opacity: 0.4 + 0.6 * blk(i), boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)'}} />
              ))}
              <div style={{marginLeft: 8}}><TickMark s={36} p={onTime} /></div>
            </div>
            <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.14em', color: GPU, marginTop: 8, opacity: onTime, textTransform: 'uppercase'}}>every one on time</div>
          </GlassCard>
        </Frame>
      </div>
      <Lens W={W} H={H} t={t} seed={101} />
      {/* the title: left two-thirds, two lines, never over the phone */}
      {card > 0.003 ? (
        <Frame W={W}>
          <div style={{position: 'absolute', left: 150, top: 300}}>
            <div style={{width: 84 * card, height: 4, borderRadius: 2, background: CPU, opacity: 0.85 * card, marginBottom: 34}} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 124, color: '#F4F7FB', letterSpacing: '0.012em', lineHeight: 1.16, opacity: card, transform: `translateY(${(1 - card) * 18}px)`, whiteSpace: 'nowrap'}}>Why iOS feels</div>
            <div style={{fontFamily: FONT, fontWeight: 400, fontSize: 124, color: '#A9D8FF', letterSpacing: '0.012em', lineHeight: 1.16, opacity: card2, transform: `translateY(${(1 - card2) * 18}px)`, whiteSpace: 'nowrap'}}>so smooth.</div>
          </div>
        </Frame>
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: black}} />
    </div>
  );
};
