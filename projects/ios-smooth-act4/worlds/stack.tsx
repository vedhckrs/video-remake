// Act 4 "Why nobody copies it", group "stack" (S01-S03). Design frames @30 (fractional at 60). Pure functions of t.
// S01: Act 3's last frame (the real iPhone 18 Pro front-on, the dark empty second iPhone cut off at the left) carries on:
//      the phone eases left, two equal spec cards build (this iPhone / Galaxy S26 Ultra - no Samsung phone drawn), the
//      rows pair up with ticks, the cards dim, one eased push back onto the iPhone alone.
// S02: the iPhone tips back flat and dissolves into the glass layer stack (LayerStack3D, same camera, crossfade),
//      the four layers light and take labels bottom to top, Apple marks land, the stack merges: 'one company'.
// S03: the Apple stack slides left and shrinks; the Android stack builds on the right (system, Google plate, the
//      makers' layers, four chip slabs one per name), each maker slab seats with a slight fit gap; plain captions.
import React from 'react';
import {Img, staticFile} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, PhoneShot, Stage3D, camAt, stackLayout, stackView, xrayShell, type OrbitKey, type PoseKey, type StackLayer, type StackState} from '../../../src/kit/cine3d';
import {Backdrop, CPU, Credit, DISP, Feed, FONT, Frame, GPU, IllTag, INK, Lens, MONO, MUTE, NPU, TickMark, feedScroll, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';
import {Card, Eyebrow, ExynosPlate, Glass, Leader, Logo, Row, StackLight, Sub, Tiny, Title, Word, keyOf, mixO, tgtShift, type O} from './stack_kit';

const W0 = 1920;
const ap = (t: number, a: number, d = 12) => sm(seg(t, a, a + d));           // appear over d frames (>= 0.4 s)

// ================================================================================================================
// Act 3's end, exactly (fab_s11 at t = 452: dist 50 * (1 - 0.0452) * 0.68, pose, scroll from its cues)
const ACT3_END: O = {yaw: 58, pitch: 4, dist: 50 * (1 - 0.0452) * 0.68, fov: 22, tgt: [0, -0.6, 0]};
const END_POSE = {pitch: -5, yaw: -106};
const scrollAt = (t: number) => 300 + feedScroll(257.5) + 392 + feedScroll(162 + t);   // S01 t = 0 is Act 3 S11 t = 452
const S01_LEN = 584;
/** where S01 ends and S02 starts: pushed in a touch closer than Act 3's end */
const S01_END: O = ACT3_END;

// ================================================================================================================
// S01
const SIDE: O = {...ACT3_END, dist: 42};
const CARD_W = 536, CARD_H = 492, CARD_Y = 196, C1X = 676, C2X = 676 + CARD_W + 52;
const R1Y = 140, R1H = 166, R2Y = 322, R2H = 150;

export const S01: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tNot = w('not', 7.5), tParts = w('parts', 16.5), tOther = w('other', 50), tPhones = w('phones', 57.5), tChips = w('chips', 83);
  const tFast2 = wordAt(spec, 'fast', 96, 1), tScreens = w('screens', 105), tToo = w('too', 117.5);
  const tSam = w('samsungs', 149), tGal = w('galaxy', 168), tS26 = w('s26', 185.5), tUltra = w('ultra', 205), tRuns = w('runs', 224), tSnap = w('snapdragon', 233.5);
  const t8 = w('8', 254), tElite = w('elite', 261), tGen = w('gen', 270.5), t5 = w('5', 277.5), tScreen = w('screen', 313), tRefr = w('refreshes', 323.5), t120 = w('120', 348);
  const tLike = w('like', 398.5), tSame = w('same', 431.5), tIngr = w('ingredients', 439), tIsnt = w('isnt', 499.5), tInside = w('inside', 515.5), tWho = w('who', 549.5);
  const s = W / W0;
  // camera: rest (Act 3's end) -> one eased move aside -> rest ... one eased push back onto the iPhone, ending at rest
  const side = q5(seg(t, tNot - 2, tNot + 56)), push = q5(seg(t, tWho - 14, S01_LEN));
  const o = mixO(mixO(ACT3_END, SIDE, side), S01_END, push);
  const cam = keyOf(o);
  const realX = -560 * side * (1 - push);
  const pose: PoseKey[] = [{t: 0, pitch: END_POSE.pitch, yaw: END_POSE.yaw}];
  // the dark second iPhone steps back and fades (it is cut off at the left on frame 0)
  const darkGo = q5(seg(t, tNot, tNot + 40)), darkA = 1 - sm(seg(t, tNot + 4, tNot + 34));
  const z = 50 / ACT3_END.dist;
  const darkX = -520 * z - 260 * darkGo + realX;
  // cards
  const c1 = ap(t, tParts - 4, 14), c2 = ap(t, tOther - 2, 14);
  const dim = sm(seg(t, tIsnt - 4, tInside + 4));
  const off = q5(seg(t, tWho - 12, tWho + 24));
  const cardsDx = (k: number) => off * (760 + 90 * k) + 600 * (1 - side);   // the cards ride in with the move, never over the phone
  const cardsA = 1 - sm(seg(t, tWho + 4, tWho + 26));
  const hiChip = sm(seg(t, tChips - 6, tChips + 4)) * (1 - sm(seg(t, tFast2 - 4, tFast2 + 6)));
  const hiScr = sm(seg(t, tScreens - 6, tScreens + 4)) * (1 - sm(seg(t, tToo + 8, tToo + 20)));
  const pulse = (a: number) => sm(seg(t, a - 4, a + 4)) * (1 - sm(seg(t, a + 14, a + 30)));
  const roll = out3(seg(t, tRefr + 4, t120 + 4));
  const tick1 = ap(t, tSame - 2, 14), tick2 = ap(t, tIngr - 2, 14);
  const lockHi = sm(seg(t, tSame - 2, tSame + 10)) * (1 - dim);
  const credA = ap(t, tSam - 2, 12) * cardsA;
  const phoneRowA = (k: number) => ap(t, tParts + 4 + k * 9, 12);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(50, 44, side * (1 - push))} gy={44} /></Frame>
      {darkA > 0.003 ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${darkX * s}px)`, opacity: darkA}}>
          <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={{...xrayShell(1, 0), frame: {glass: 0.8}, camera: {glass: 0.6}}}
            fx={{dof: false, exposure: 0.85}} screen={<div style={{position: 'absolute', inset: 0, background: '#000'}} />} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${realX * s}px)`}}>
        <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={xrayShell(0, 0)} fx={{dof: {range: 14, blur: 5}}} screen={<Feed scroll={scrollAt(t)} />} />
      </div>
      <Frame W={W}>
        {/* this iPhone */}
        <Card x={C1X} y={CARD_Y} w={CARD_W} h={CARD_H} a={c1 * cardsA} dim={dim * 0.7} dx={cardsDx(0)}>
          <div style={{position: 'absolute', left: 28, top: 26, display: 'flex', alignItems: 'center', gap: 14}}>
            <Logo name="apple" h={34} /><Eyebrow color={MUTE}>this phone</Eyebrow>
          </div>
          <Title size={40} style={{position: 'absolute', left: 28, top: 70}}>iPhone 18 Pro</Title>
          <Row y={R1Y} h={R1H} w={CARD_W} a={phoneRowA(0)} eyebrow="chip" color={CPU} hi={Math.max(hiChip, lockHi)}>
            <Title size={34} style={{position: 'absolute', left: 22, top: 58}}>A20 Pro</Title>
            <Sub style={{position: 'absolute', left: 22, top: 106}}>designed by Apple</Sub>
          </Row>
          <Row y={R2Y} h={R2H} w={CARD_W} a={phoneRowA(1)} eyebrow="screen" color={DISP} hi={Math.max(hiScr, pulse(t120), pulse(tLike + 4), lockHi)}>
            <div style={{position: 'absolute', left: 22, top: 54, display: 'flex', alignItems: 'baseline', gap: 10}}>
              <Sub>up to</Sub><Title size={44}>120 Hz</Title>
            </div>
            <Sub style={{position: 'absolute', left: 22, top: 108}}>ProMotion</Sub>
          </Row>
        </Card>
        {/* Galaxy S26 Ultra: a spec card, no phone drawn */}
        <Card x={C2X} y={CARD_Y} w={CARD_W} h={CARD_H} a={c2 * cardsA} dim={dim} dx={cardsDx(1)}>
          <div style={{position: 'absolute', left: 28, top: 30, height: 30, display: 'flex', alignItems: 'center', opacity: ap(t, tSam - 3, 12), transform: `translateY(${(1 - out3(ap(t, tSam - 3, 12))) * 10}px)`}}>
            <Logo name="samsung" w={176} />
          </div>
          <Title size={40} style={{position: 'absolute', left: 28, top: 70}}>
            <Word a={ap(t, tGal - 3, 12)}>Galaxy </Word><Word a={ap(t, tS26 - 3, 12)}>S26 </Word><Word a={ap(t, tUltra - 3, 12)}>Ultra</Word>
          </Title>
          {t < tGal + 4 ? <div style={{position: 'absolute', left: 28, top: 84, width: 300, height: 26, borderRadius: 8, background: 'rgba(255,255,255,0.06)', opacity: 1 - ap(t, tGal - 6, 10)}} /> : null}
          <Row y={R1Y} h={R1H} w={CARD_W} a={ap(t, tPhones - 2, 12)} eyebrow="chip" color={CPU} hi={Math.max(hiChip, lockHi, pulse(tSnap))}
            right={<div style={{position: 'absolute', right: 124, top: 14, opacity: ap(t, tRuns - 2, 12)}}><Logo name="qualcomm" h={28} /></div>}>
            {t < tSnap + 4 ? <div style={{position: 'absolute', left: 22, top: 66, width: 250, height: 22, borderRadius: 7, background: 'rgba(255,255,255,0.06)', opacity: 1 - ap(t, tSnap - 4, 8)}} /> : null}
            <Title size={30} style={{position: 'absolute', left: 22, top: 58}}>
              <Word a={ap(t, tSnap - 3, 12)}>Snapdragon </Word><Word a={ap(t, t8 - 3, 10)}>8 </Word><Word a={ap(t, tElite - 3, 10)}>Elite</Word>
            </Title>
            <Sub style={{position: 'absolute', left: 22, top: 104}}>
              <Word a={ap(t, tGen - 3, 10)}>Gen </Word><Word a={ap(t, t5 - 3, 10)}>5 for Galaxy</Word>
            </Sub>
            <div style={{position: 'absolute', right: 14, top: 14, opacity: ap(t, tSnap - 2, 14), transform: `translateY(${(1 - out3(ap(t, tSnap - 2, 14))) * 10}px)`, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
              <Img src={staticFile('ios-smooth-act4/dl/snapdragon_8_elite_badge.png')} style={{width: 96, height: 96, borderRadius: 10, display: 'block'}} />
              <Tiny style={{marginTop: 10, fontSize: 14}}>Image: Qualcomm</Tiny>
            </div>
          </Row>
          <Row y={R2Y} h={R2H} w={CARD_W} a={ap(t, tPhones + 4, 12)} eyebrow="screen" color={DISP} hi={Math.max(hiScr, pulse(t120), lockHi)}>
            <div style={{position: 'absolute', left: 22, top: 54, display: 'flex', alignItems: 'baseline', gap: 10, opacity: ap(t, tScreen - 3, 12)}}>
              <Sub>up to</Sub><Title size={44} style={{fontVariantNumeric: 'tabular-nums'}}>{Math.round(120 * roll)} Hz</Title>
            </div>
            <Sub style={{position: 'absolute', left: 22, top: 108, opacity: ap(t, t120 + 6, 12)}}>adaptive refresh</Sub>
          </Row>
        </Card>
        {/* the pairs lock: a tick between each pair of rows */}
        {[[tick1, CARD_Y + R1Y + R1H / 2], [tick2, CARD_Y + R2Y + R2H / 2]].map(([a, y], i) => a > 0.003 ? (
          <div key={i} style={{position: 'absolute', left: C1X + CARD_W + 26 - 25 + cardsDx(0.5), top: y - 25, width: 50, height: 50, borderRadius: 25, background: '#0A0F18', boxShadow: '0 0 0 1.5px rgba(255,255,255,0.16)',
                               opacity: sm(a * 1.5) * (1 - 0.7 * dim) * cardsA, transform: `scale(${0.85 + 0.15 * out3(a)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <TickMark s={40} p={a} />
          </div>
        ) : null)}
        <Credit text="Source: Samsung spec page, Dec 2026" a={credA * (1 - 0.5 * dim)} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={401} />
    </div>
  );
};

// ================================================================================================================
// The glass stacks
const APPLE: StackLayer[] = [
  {id: 'chip', label: 'chip', tint: '#ADA4EE', pattern: 'die'},
  {id: 'ios', label: 'iOS', tint: '#CFE2FF', pattern: 'grid'},
  {id: 'fw', label: 'frameworks + tools', tint: '#62DCCB', pattern: 'blocks'},
  {id: 'apps', label: 'apps', tint: '#FFE7CC', pattern: 'ui'},
];
const stackH = (st: StackState) => stackLayout({...st, scale: 1, pose: undefined, spin: 0}).height;

// ================================================================================================================
// S02
const S02_A: O = S01_END;
const S02_B: O = {yaw: 40, pitch: 17, dist: 44, fov: 22, tgt: [0, -1.5, 0]};
const S02_C: O = {yaw: 36, pitch: 27, dist: 43, fov: 22, tgt: [0, -1.7, 0]};
const SPIN0 = -16, SPIN1 = 8, GAP_OPEN = 1.2;
const LIT_REST = 0.62;

type TW = Record<string, number>;
const s02State = (t: number, tw: TW): StackState => {
  const grow = q5(seg(t, 44, 112));
  const open = q5(seg(t, 54, 108)), close = q5(seg(t, tw.one - 4, tw.stack + 2));
  const L = (a: number) => (t < a ? 0.1 : 0.1 + sm((t - a) / 12) * (LIT_REST + (1 - LIT_REST) * Math.exp(-Math.max(0, t - a - 12) / 18) - 0.1));
  const dimApps = sm(seg(t, tw.apple - 4, tw.apple + 10)) * (1 - sm(seg(t, tw.one - 4, tw.one + 10)));
  const st: StackState = {
    layers: APPLE, gap: GAP_OPEN,
    merge: 1 - open + close * open,
    lit: [L(tw.chip - 2), L(tw.ios - 2), L(tw.frameworks - 2), L(tw.apps - 2) * (1 - 0.45 * dimApps)],
    spin: lerp(SPIN0, SPIN1, q5(seg(t, 10, 125))),
    scale: lerp(0.62, 1, grow),
  };
  const sc = st.scale ?? 1;
  return {...st, pose: {yaw: 0, pitch: 0, roll: 0, pos: [0, -(stackH(st) * sc) / 2, 0]}};
};

type LabelSpec = {id: string; eyebrow: string; title: string; color: string; at: number};
type Pt = {x: number; y: number};
/** the slab's rightmost visible edge point (for a short leader) */
const rightmost = (v: ReturnType<typeof stackView>, id: string, P: (q: Pt) => Pt) => {
  const a = v.layer(id);
  return [a.right, a.frontRight, a.backRight].map(P).reduce((m, q) => (q.x > m.x ? q : m));
};
/** the three Apple marks on the front edges (chip, iOS, frameworks) */
const AppleMarks: React.FC<{fronts: Pt[]; a: number[]; h: number; o?: number}> = ({fronts, a, h, o = 1}) => (
  <>
    {fronts.map((q, i) => a[i] <= 0.003 ? null : (
      <div key={i} style={{position: 'absolute', left: q.x - (h * 19.55) / 24 / 2, top: q.y - h / 2 - (1 - out3(a[i])) * 26, opacity: sm(a[i] * 1.4) * 0.92 * o}}><Logo name="apple" h={h} /></div>
    ))}
  </>
);
const Bracket: React.FC<{top: Pt; bot: Pt; a: number}> = ({top, bot, a}) => a <= 0.003 ? null : (
  <>
    <div style={{position: 'absolute', left: Math.min(top.x, bot.x) - 44, top: top.y - 24, width: 8, height: Math.max(40, bot.y - top.y + 48), borderRadius: 4, background: 'rgba(214,226,246,0.85)',
                 opacity: sm(a * 1.4), transformOrigin: '50% 100%', transform: `scaleY(${0.3 + 0.7 * out3(a)})`}} />
    <Glass x={Math.min(top.x, bot.x) - 62} y={(top.y + bot.y) / 2} ox={1} oy={0.5} a={a} from="right">
      <Eyebrow color="#CFE2FF">designed by</Eyebrow>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 4}}><Logo name="apple" h={34} /><Title size={36}>one company</Title></div>
    </Glass>
  </>
);
const WholePlate: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <Glass x={x} y={y} oy={0.5} a={a} from="left">
    <Eyebrow color="#CFE2FF">chip, system, tools</Eyebrow>
    <Title size={36} style={{marginTop: 2}}>the whole stack</Title>
  </Glass>
);

export const S02: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tw: TW = {
    picture: w('picture', 13), stack: wordAt(spec, 'stack', 544, 1), layers: w('layers', 61), chip: w('chip', 126), ios: w('ios', 185.5), frameworks: w('frameworks', 237.5),
    tools: w('tools', 259), developers: w('developers', 268.5), build: w('build', 284.5), apps: w('apps', 334), apple: w('apple', 409.5),
    chip2: wordAt(spec, 'chip', 434, 1), system: w('system', 457), tools2: wordAt(spec, 'tools', 478, 1), one: w('one', 509), company: w('company', 516.5), whole: w('whole', 537),
  };
  const fs = W0 / W;
  const mvA = q5(seg(t, 10, 125)), mvB = q5(seg(t, 125, 500));
  const o = mixO(mixO(S02_A, S02_B, mvA), S02_C, mvB);
  const cam: OrbitKey[] = keyOf(o);
  // the phone tips back flat (screen up) and dissolves into the stack
  const tip = q5(seg(t, 12, 66));
  const pose: PoseKey[] = [{t: 0, pitch: lerp(END_POSE.pitch, 90, tip), yaw: END_POSE.yaw}];
  const phoneA = 1 - sm(seg(t, 46, 70)), stackA = sm(seg(t, 42, 66));
  const st = s02State(t, tw);
  const v = stackView({t, cam, W, H, state: st});
  const P = (q: Pt) => ({x: q.x * fs, y: q.y * fs});
  // labels: one column at the right, bottom to top, each when it is named; short leaders to each slab's right edge
  const labels: LabelSpec[] = [
    {id: 'chip', eyebrow: 'the silicon', title: 'chip', color: CPU, at: tw.chip},
    {id: 'ios', eyebrow: 'the system', title: 'iOS', color: '#CFE2FF', at: tw.ios},
    {id: 'fw', eyebrow: 'for developers', title: 'frameworks + tools', color: GPU, at: tw.frameworks},
    {id: 'apps', eyebrow: 'what you use', title: 'apps', color: NPU, at: tw.apps},
  ];
  const labelsOut = 1 - sm(seg(t, tw.one - 10, tw.one + 4));
  const anchors = labels.map((l) => rightmost(v, l.id, P));
  const colX = Math.max(...anchors.map((q) => q.x)) + 84;
  const hs = [86, 86, 134, 86];
  const ys = anchors.map((q) => q.y);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i], ys[i - 1] - (hs[i - 1] + hs[i]) / 2 - 12);
  const chipsA = [ap(t, tw.tools - 3, 12), ap(t, tw.developers - 2, 12), ap(t, tw.build - 2, 12)];
  const marksA = [tw.chip2, tw.system, tw.tools2].map((m) => ap(t, m - 3, 12));
  const fronts = ['chip', 'ios', 'fw'].map((id) => P(v.layer(id).front));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(50, 50, mvA)} gy={44} /></Frame>
      {stackA > 0.003 ? (
        <div style={{position: 'absolute', inset: 0, opacity: stackA}}>
          <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 16, blur: 5}}}>
            <StackLight yaw={o.yaw} pitch={o.pitch} target={[0, 0, 0]} radius={10} />
            <LayerStack3D {...st} />
          </Stage3D>
        </div>
      ) : null}
      {phoneA > 0.003 ? (
        <div style={{position: 'absolute', inset: 0, opacity: phoneA}}>
          <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} shell={xrayShell(0, 0)} fx={{dof: {range: 14, blur: 5}}} screen={<Feed scroll={scrollAt(S01_LEN + t)} />} />
        </div>
      ) : null}
      <Frame W={W}>
        {labels.map((l, i) => {
          const a = ap(t, l.at - 3, 14) * labelsOut, q = anchors[i], y = ys[i];
          if (a <= 0.003) return null;
          return (
            <React.Fragment key={l.id}>
              <Leader x1={q.x} y1={q.y} x2={colX - 6} y2={y} a={a} color={l.color} />
              <Glass x={colX} y={y} oy={0.5} a={a} from="left">
                <Eyebrow color={l.color}>{l.eyebrow}</Eyebrow>
                <Title size={34} style={{marginTop: 2}}>{l.title}</Title>
                {l.id === 'fw' ? (
                  <div style={{display: 'flex', gap: 10, marginTop: 10}}>
                    {[['Swift', 'swift'], ['Metal', ''], ['Core ML', '']].map(([n, logo], k) => (
                      <div key={n} style={{display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px 6px', borderRadius: 9, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.16)',
                                           opacity: sm(chipsA[k] * 1.4), transform: `translateY(${(1 - out3(chipsA[k])) * 8}px)`}}>
                        {logo ? <Logo name={logo} h={22} white={false} /> : null}
                        <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 26, color: INK}}>{n}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </Glass>
            </React.Fragment>
          );
        })}
        <AppleMarks fronts={fronts} a={marksA} h={30} />
        <Bracket top={P(v.layer('apps').left)} bot={P(v.layer('chip').left)} a={ap(t, tw.company - 4, 14)} />
        <WholePlate x={colX} y={P(v.layer('ios').right).y} a={ap(t, tw.whole - 3, 14)} />
        <IllTag a={sm(seg(t, 60, 80))} top={800} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={402} />
    </div>
  );
};

// ================================================================================================================
// S03 - two stacks, side by side. Ends held still on S03_END (the seam into S04).
const S03_WIDE: O = {yaw: 18, pitch: 22, dist: 38, fov: 22, tgt: [0, -1.2, 0]};
export const S03_END_CAM = S03_WIDE;
const AX = -6.1, BX = 6.1, SC = 0.74;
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
// small seeded offsets: each maker's slab seats with its own slight fit gap (fair, not broken)
const FIT = [{dx: 0.05, dz: 0.18, yaw: 1.6}, {dx: -0.06, dz: -0.12, yaw: -1.2}, {dx: 0.04, dz: 0.22, yaw: 2.1}, {dx: -0.03, dz: -0.2, yaw: -1.7}];
const UP_FIT = [{dx: 0.22, dz: -0.18, yaw: 2.4}, {dx: -0.28, dz: 0.2, yaw: -2.8}, {dx: 0.18, dz: 0.26, yaw: 1.9}];
const T_S = 0.8, GAP_A = 0.24;
const PLATE_W = 212;

export const S03: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tAndroid = w('android', 8), tWay = w('way', 39), tGoogle = w('google', 59), tShares = w('shares', 98), tOpenly = w('openly', 121), tMany = w('many', 158), tCompanies = w('companies', 165.5);
  const tPhones = w('phones', 187.5), tChips = w('chips', 226.5), tQc = w('qualcomm', 246), tMt = w('mediatek', 271), tEx = w('exynos', 317), tTensor = w('tensor', 376.5);
  const tAdapts = w('adapts', 434.5), tDiff = w('different', 504.5), tModel = w('model', 515), tChoice = w('choice', 539.5);
  const fs = W0 / W;
  const P = (q: Pt) => ({x: q.x * fs, y: q.y * fs});
  // camera: S02's end -> one eased move to the wide split (the Apple stack moves aside at the same time) -> held
  const mv = q5(seg(t, 2, 80));
  const o = mixO(S02_C, S03_WIDE, mv);
  const cam: OrbitKey[] = keyOf(o);
  // the Apple stack: merged, slides left and shrinks; its spin settles to match the Android one
  const aSt0: StackState = {layers: APPLE, gap: GAP_OPEN, merge: 1, lit: [LIT_REST, LIT_REST, LIT_REST, LIT_REST]};
  const aH = stackH(aSt0);
  const aSt: StackState = {...aSt0, scale: lerp(1, SC, mv), spin: lerp(SPIN1, 0, mv), pose: {yaw: 0, pitch: 0, roll: 0, pos: [lerp(0, AX, mv), lerp(-aH / 2, 0, mv), 0]}};
  // the Android stack (world x = BX, scale SC): chip row at the bottom, then system, frameworks, apps with fit gaps
  const yOs = T_S + GAP_A, yFw = yOs + T_S + GAP_A, yApps = yFw + T_S + GAP_A;
  const slab = (x: number, y: number, z: number, yaw: number): StackState['pose'] => ({yaw, pitch: 0, roll: 0, pos: [BX + SC * x, SC * y, SC * z]});
  const grow = (a: number) => out3(a);                    // appears from a point and settles (no pop)
  const drop = (a: number) => (1 - q5(a)) * 2.2;          // and lands from a little above
  const osA = q5(seg(t, tAndroid - 4, tWay + 4));
  const osLit = 0.1 + 0.55 * sm(seg(t, tAndroid, tWay + 6));
  const fwA = q5(seg(t, tMany - 4, tCompanies + 10)), appsA = q5(seg(t, tCompanies + 2, tPhones + 14));
  const chipT = [tQc, tMt, tEx, tTensor];
  const chipA = chipT.map((a) => q5(seg(t, a - 8, a + 12)));
  const chipPulse = chipT.map((a) => sm(seg(t, a - 2, a + 8)) * (1 - sm(seg(t, a + 16, a + 34))));
  // 'adapts Android to its hardware': each maker slab rises to seat under the system, one step left to right
  const seat = [0, 1, 2, 3].map((i) => q5(seg(t, tAdapts - 6 + i * 9, tAdapts + 12 + i * 9)));
  const states: StackState[] = [];
  const osSt: StackState = {layers: ANDROID_OS, lit: [osLit], scale: SC, pose: slab(UP_FIT[0].dx, yOs + drop(osA) * 0.4, UP_FIT[0].dz, UP_FIT[0].yaw)};
  states.push(osSt);
  if (fwA > 0.001) states.push({layers: ANDROID_FW, lit: [0.1 + 0.45 * fwA], scale: SC * grow(fwA), pose: slab(UP_FIT[1].dx, yFw + drop(fwA), UP_FIT[1].dz, UP_FIT[1].yaw)});
  if (appsA > 0.001) states.push({layers: ANDROID_APPS, lit: [0.1 + 0.45 * appsA], scale: SC * grow(appsA), pose: slab(UP_FIT[2].dx, yApps + drop(appsA), UP_FIT[2].dz, UP_FIT[2].yaw)});
  const chipX = (i: number) => (i - 1.5) * 2.0;
  MAKERS.forEach((layers, i) => {
    const a = chipA[i];
    if (a <= 0.001) return;
    const f = FIT[i];
    states.push({layers, size: CHIP_SIZE, lit: [0.1 + 0.35 * a + 0.35 * chipPulse[i] + 0.15 * seat[i]], scale: SC * grow(a),
                 pose: slab(chipX(i) + f.dx * seat[i], -0.55 * (1 - seat[i]) + drop(a) * 0.6, f.dz * seat[i], f.yaw * seat[i])});
  });
  const androidA = sm(seg(t, tAndroid - 4, tAndroid + 12));
  // 2D anchors
  const av = stackView({t, cam, W, H, state: aSt});
  const osV = stackView({t, cam, W, H, state: osSt});
  const topV = stackView({t, cam, W, H, state: {layers: ANDROID_APPS, scale: SC, pose: slab(0, yApps, 0, 0)}});
  const osTop = P(osV.layer(0).top), osFront = P(osV.layer(0).front);
  const aTop = P(av.top), bTop = P(topV.top);
  const capY = Math.min(aTop.y, bTop.y) - 36;
  const capA = ap(t, tDiff - 3, 14), capB = ap(t, tModel - 2, 14);
  const choiceA = ap(t, tChoice - 4, 14);
  const googleOut = 1 - sm(seg(t, tMany - 8, tMany + 4));
  const portsA = ap(t, tAdapts - 2, 14) * (1 - sm(seg(t, tDiff - 12, tDiff)));
  const sysA = ap(t, tAndroid + 2, 14) * (1 - sm(seg(t, tMany - 6, tMany + 6)));
  // S02's closing overlays carry over the cut and fade out; the Apple marks stay on the Apple stack
  const carry = 1 - sm(seg(t, 2, 16));
  const aFronts = ['chip', 'ios', 'fw'].map((id) => P(av.layer(id).front));
  // the makers: a row of plates under the Android stack, in the same order as the slabs
  const rowCx = P(stackView({t, cam, W, H, state: {layers: MAKERS[0], size: CHIP_SIZE, scale: SC, pose: slab(0, 0, 0, 0)}}).layer(0).front).x;
  const rowY = Math.min(Math.max(...[0, 3].map((i) => P(stackView({t, cam, W, H, state: {layers: MAKERS[i], size: CHIP_SIZE, scale: SC, pose: slab(chipX(i), -0.55, 0, 0)}}).layer(0).front).y)) + 44, 692);
  const plate = (i: number) => {
    const a = ap(t, chipT[i] - 2, 14);
    if (a <= 0.003) return null;
    const x = Math.min(1840 - PLATE_W * 2 - 14 * 1.5, rowCx) + (i - 1.5) * (PLATE_W + 14);
    const top = [
      <><Logo name="qualcomm" h={30} /><Img src={staticFile('ios-smooth-act4/dl/snapdragon_8_elite_badge.png')} style={{width: 50, height: 50, borderRadius: 6}} /></>,
      <><Logo name="mediatek" w={104} /><Img src={staticFile('ios-smooth-act4/dl/dimensity_9500.png')} style={{height: 80, width: (80 * 387) / 601, margin: '-15px -6px'}} /></>,
      <ExynosPlate h={32} />,
      <Logo name="google" h={34} white={false} />,
    ][i];
    const name = ['Snapdragon', 'Dimensity', 'Exynos', 'Tensor'][i];
    const credit = ['Image: Qualcomm', 'Image: MediaTek', 'Logo: Samsung', 'Logo: Google'][i];
    const lit = chipPulse[i];
    return (
      <Glass key={i} x={x} y={rowY} ox={0.5} a={a} pad="10px 12px 10px" style={{width: PLATE_W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                                                                                boxShadow: `0 16px 36px rgba(0,0,0,0.45), inset 0 0 0 ${1.5 * lit}px rgba(220,228,240,${0.6 * lit})`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, height: 54}}>{top}</div>
        <Title size={26}>{name}</Title>
        <Tiny style={{fontSize: 14}}>{credit}</Tiny>
      </Glass>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={50} gy={44} /></Frame>
      <div style={{position: 'absolute', inset: 0}}>
        <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: lerp(16, 40, mv), blur: lerp(5, 4, mv)}}}>
          <StackLight yaw={o.yaw} pitch={o.pitch} target={[0, lerp(0, 1, mv), 0]} radius={lerp(10, 14, mv)} />
          <LayerStack3D {...aSt} />
        </Stage3D>
      </div>
      {androidA > 0.003 ? (
        <div style={{position: 'absolute', inset: 0, opacity: androidA}}>
          <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 40, blur: 4}}}>
            <StackLight yaw={o.yaw} pitch={o.pitch} target={[0, 1, 0]} radius={14} />
            {states.map((st, i) => <LayerStack3D key={i} {...st} />)}
          </Stage3D>
        </div>
      ) : null}
      <Frame W={W}>
        <AppleMarks fronts={aFronts} a={[1, 1, 1]} h={lerp(30, 24, mv)} />
        <Bracket top={P(av.layer('apps').left)} bot={P(av.layer('chip').left)} a={carry} />
        <WholePlate x={Math.max(...['chip', 'ios', 'fw', 'apps'].map((id) => rightmost(av, id, P).x)) + 84} y={P(av.layer('ios').right).y} a={carry} />
        {osA > 0.01 ? <div style={{position: 'absolute', left: osFront.x - 26, top: osFront.y - 15, opacity: sm(seg(t, tAndroid + 2, tAndroid + 16))}}><Logo name="android" h={30} white={false} /></div> : null}
        <Leader x1={osTop.x} y1={osTop.y} x2={osTop.x + 40} y2={osTop.y - 70} a={sysA} color="#3DDC84" />
        <Glass x={osTop.x + 34} y={osTop.y - 72} ox={0} oy={1} a={sysA}>
          <Eyebrow color="#3DDC84">the system</Eyebrow>
          <Title size={34} style={{marginTop: 2}}>Android</Title>
        </Glass>
        <Glass x={1840} y={96} ox={1} a={ap(t, tGoogle - 3, 14) * googleOut} from="right">
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Logo name="google" h={34} white={false} /><Title size={34}>led by Google</Title></div>
          <Sub style={{marginTop: 6, opacity: ap(t, tShares - 2, 12)}}>{t < tOpenly - 2 ? 'shares its code' : 'open source (AOSP)'}</Sub>
        </Glass>
        <Glass x={1840} y={96} ox={1} a={ap(t, tMany - 2, 14) * (1 - sm(seg(t, tChips - 8, tChips + 4)))} from="right">
          <Eyebrow color={MUTE}>many companies</Eyebrow>
          <Title size={34} style={{marginTop: 2}}>build the phones</Title>
        </Glass>
        {[0, 1, 2, 3].map(plate)}
        <Glass x={1840} y={96} ox={1} a={portsA} from="right">
          <Eyebrow color="#3DDC84">each maker</Eyebrow>
          <Title size={34} style={{marginTop: 2}}>ports Android</Title>
        </Glass>
        <Glass x={aTop.x} y={capY} ox={0.5} oy={1} a={capA}>
          <Eyebrow color="#CFE2FF">Apple</Eyebrow><Title size={34} style={{marginTop: 2}}>one maker</Title>
        </Glass>
        <Glass x={bTop.x} y={capY} ox={0.5} oy={1} a={capB}>
          <Eyebrow color="#3DDC84">Android</Eyebrow><Title size={34} style={{marginTop: 2}}>many makers</Title>
          <div style={{marginTop: 8, padding: '4px 12px 6px', borderRadius: 9, background: `rgba(255,255,255,${0.07 * choiceA})`, border: `1px solid rgba(255,255,255,${0.18 * choiceA})`,
                       opacity: sm(choiceA * 1.4), transform: `translateY(${(1 - out3(choiceA)) * 8}px)`}}>
            <Sub size={26} style={{color: INK}}>built for choice</Sub>
          </div>
        </Glass>
        <div style={{position: 'absolute', left: 84, top: 758, opacity: 0.8 * androidA, fontFamily: MONO, fontSize: 16, letterSpacing: '0.08em', color: '#AEB9CA'}}>Android robot: Google, CC BY 3.0</div>
        <IllTag top={800} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={403} />
    </div>
  );
};
