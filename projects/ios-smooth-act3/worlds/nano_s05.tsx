// S05 "Here's one: a switch" - the approved 3D cut model (Transistor3D), neighbours in fog. Opens on a near-top view
// like the end of S04's field, settles into the three-quarter view, switches on / off, one eased orbit brings the cut
// face round, the sheets are counted, then one eased orbit (with the kit's end-on cut, `crossCut`) turns to the
// face ACROSS the channel: the three sheets end-on in the gate, which wraps the middle one side by side (top, right,
// bottom, left, one per word), then all three at once; the GAA card locks under the device.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {Transistor3D, fetSwitch, fetView, type OrbitKey} from '../../../src/kit/cine3d';
import {Backdrop, CYAN, FONT, Frame, GOLD, GREEN, INK, IllTag, Lens, MONO, MUTE, Plate, cl, lerp, out3, q5, seg, sm, win} from './nano_parts';

// word frames (design @30, from beats.md)
const ORB0 = 220, ORB1 = 264;
const K = {heres: 2, one: 10, sw: 26, voltage: 58, gate: 80, turns: 88, current: 100, off: 127, channel: 156, stack: 181, thin: 194, silicon: 204, sheets: 219,
  gate2: 258, wraps: 264, all: 274, four: 282, sides: 290, each: 302, one2: 308, called: 338, gaa: 346};

const CAM: OrbitKey[] = [
  {t: -6, yaw: 16, pitch: 62, dist: 23, fov: 24, tgt: [0, 1.0, 0], focus: [0, 1.2, 0.6]},
  {t: 44, yaw: 30, pitch: 24, dist: 17.2, fov: 24, tgt: [0.15, 1.25, 0.2], focus: [0, 1.4, 1.0]},
  {t: 150, yaw: 25, pitch: 21, dist: 16.2, fov: 24, tgt: [0.3, 1.3, 0.2], focus: [0, 1.4, 1.0]},
  {t: 200, yaw: 7, pitch: 13, dist: 13.4, fov: 24, tgt: [1.35, 1.4, 0.4], focus: [0, 1.4, 1.2]},
  {t: ORB0, yaw: 6.5, pitch: 12.8, dist: 13.2, fov: 24, tgt: [1.36, 1.39, 0.4], focus: [0, 1.4, 1.2], hold: true},
  // one eased orbit (about 1.5 s) round to the end face (yaw 90 looks from +x, across the channel)
  {t: ORB1, yaw: 90, pitch: 10, dist: 15.6, fov: 24, tgt: [0, 1.05, -0.55], focus: [0, 1.4, 0], hold: true},
  {t: 400, yaw: 88, pitch: 9.4, dist: 15.0, fov: 24, tgt: [0, 1.05, -0.55], focus: [0, 1.4, 0]},
];
const gateAt = (t: number) => fetSwitch(t, [K.turns + 4, K.off, K.each + 2], 12);

/** two-state switch icon (top-left): OFF | ON pill with a knob */
const SwitchIcon: React.FC<{a: number; on: number}> = ({a, on}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: 84, top: 70, opacity: a, transform: `translateY(${(1 - out3(a)) * 12}px)`, padding: '16px 24px 18px', borderRadius: 14,
               background: 'rgba(10,13,20,0.80)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
    <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: CYAN, textTransform: 'uppercase'}}>a switch</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 10}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: on < 0.5 ? INK : '#5C6676'}}>off</div>
      <div style={{width: 92, height: 44, borderRadius: 22, background: `rgba(${Math.round(20 + 33 * on)},${Math.round(28 + 196 * on)},${Math.round(40 + 98 * on)},${0.35 + 0.4 * on})`,
                   boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.22)', position: 'relative'}}>
        <div style={{position: 'absolute', top: 5, left: 5 + 48 * on, width: 34, height: 34, borderRadius: 17, background: '#E9EEF6', boxShadow: '0 3px 8px rgba(0,0,0,0.5)'}} />
      </div>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: on > 0.5 ? GREEN : '#5C6676'}}>on</div>
    </div>
  </div>
);

/** numbered disc on one sheet end */
const Num: React.FC<{x: number; y: number; n: number; a: number}> = ({x, y, n, a}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x - 21, top: y - 21, width: 42, height: 42, borderRadius: 21, opacity: Math.min(1, a * 2), transform: `scale(${0.6 + 0.4 * out3(a)})`,
               background: 'rgba(10,13,20,0.86)', border: `2px solid ${CYAN}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
               fontFamily: FONT, fontWeight: 700, fontSize: 24, color: INK}}>{n}</div>
);

/** the four sides, one per word, in one clean row (off the device) */
const Steps: React.FC<{t: number}> = ({t}) => {
  const a = win(t, K.wraps - 4, K.called, 9);
  if (a <= 0.003) return null;
  const steps = ['top', 'right', 'bottom', 'left'];
  return (
    <div style={{position: 'absolute', left: 1380, top: 150, opacity: a, transform: `translateX(${(1 - out3(a)) * 30}px)`, padding: '22px 28px 24px', borderRadius: 16,
                 background: 'rgba(9,12,19,0.86)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
      <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: GOLD, textTransform: 'uppercase'}}>the gate wraps</div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16}}>
        {steps.map((s, i) => {
          const k = sm((t - [K.wraps, K.all, K.four, K.sides][i]) / 6);
          return (
            <div key={s} style={{display: 'flex', alignItems: 'center', gap: 14, opacity: 0.35 + 0.65 * k}}>
              <div style={{width: 34, height: 34, borderRadius: 17, background: k > 0.5 ? GOLD : 'rgba(255,255,255,0.08)', color: k > 0.5 ? '#14110A' : MUTE, fontFamily: FONT, fontWeight: 700, fontSize: 20,
                           display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 30, color: k > 0.5 ? INK : MUTE}}>{s}</div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 16, fontFamily: FONT, fontWeight: 600, fontSize: 26, color: GOLD, opacity: sm((t - K.each) / 8)}}>round each sheet</div>
    </div>
  );
};

export const S05: React.FC<SceneProps> = ({t, W, H}) => {
  // the along-channel cut closes as the end-on cut sweeps in during the orbit
  const cut = 0.52 * q5(seg(t, 14, 70)) * (1 - io2(seg(t, ORB0, ORB0 + 30)));
  const crossCut = io2(seg(t, ORB0 + 4, ORB1 - 4));
  const wrapSides = [K.wraps, K.all, K.four, K.sides].reduce((acc, at) => acc + io2(seg(t, at, at + 8)), 0);
  const wrapAll = io2(seg(t, K.each - 2, K.each + 10));
  const metal = 0;
  const v = fetView({t, cam: CAM, W: 1920, H: 1080, cut});
  const g = gateAt(t);
  const on = cl(g);
  const gp = v.point('gateCap'), s1 = v.point('sheet1');
  const sheetPts = [0, 1, 2].map((i) => v.point(`sheet${i}`));
  const dev = v.point('centre');
  const foot = v.point([0, 0.3, 0]);
  // fog: the neighbours sit deep in haze at the open, then the haze recedes a little as the view settles
  const c = v.cam;
  const dist = Math.hypot(c.pos[0], c.pos[1] - 1.2, c.pos[2]);
  const fogNear = dist + 1 + 3 * sm((t - 10) / 40), fogFar = dist + 16 + 12 * sm((t - 10) / 40);
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gx={44} gy={46} a={0.3} />
        <Transistor3D t={t} W={1920} H={1080} cam={CAM} gate={g} cut={cut} metal={metal} haze={0} context={{x: 3, back: 1}}
          crossCut={crossCut} wrapSides={wrapSides} wrapAll={wrapAll} fog={['#04070E', fogNear, fogFar]} fx={{bloom: false, dof: {range: 2.6, blur: 12}}} />
        {/* the rest fade: a soft darkening away from the hero (no light added) */}
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse ${lerp(520, 640, sm((t - 150) / 50))}px ${lerp(420, 520, sm((t - 150) / 50))}px at ${dev.x}px ${dev.y}px, rgba(3,5,10,0) 40%, rgba(3,5,10,${lerp(0.82, 0.62, sm((t - 30) / 40))}) 100%)`}} />
        <Lens W={1920} H={1080} t={t} seed={51} />
        <SwitchIcon a={sm((t - K.sw) / 9)} on={on} />
        <Plate x={gp.x + 40} y={gp.y - 120} ax={gp.x} ay={gp.y} ox={0} a={win(t, K.voltage + 2, K.channel - 6, 8)} eyebrow="voltage on the" title="gate" color={GOLD} size={42} />
        <Plate x={dev.x - 60} y={dev.y + 250} ox={1} oy={0} a={win(t, K.current, K.channel - 6, 8)} eyebrow="current" title={g > 0.5 || t < K.off ? 'on' : 'off'} color={g > 0.5 || t < K.off ? GREEN : MUTE} size={42} />
        {sheetPts.map((p, i) => <Num key={i} x={p.x + 34} y={p.y} n={i + 1} a={win(t, [K.thin, K.silicon, K.sheets - 6][i], ORB0 + 4, 7)} />)}
        <Plate x={s1.x + 110} y={s1.y - 200} ax={s1.x + 58} ay={s1.y - 6} ox={0} a={win(t, K.channel, ORB0 + 4, 8)} eyebrow="the channel" title={t >= K.sheets ? 'silicon nanosheets' : ''} color={CYAN} size={42} />
        <Steps t={t} />
        <Plate x={foot.x} y={foot.y + 44} ox={0.5} oy={0} a={sm((t - K.gaa) / 9)} eyebrow="TSMC N2" title="gate-all-around (GAA)" color={GOLD} size={42} />
        <IllTag right text="illustration - proportions stretched" a={sm((t - 4) / 10)} />
      </Frame>
    </AbsoluteFill>
  );
};
const io2 = (q: number) => { const c = cl(q); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
