// S09 THE FAB (design frames @30, 622 f). 3D wafer kit (approved demo looks) + Ved's three ASML photos, hard cuts only.
// A 0-296  bare 300 mm wafer rises turning slowly, card 'TSMC - Taiwan' | one sheen across the polish | solid diameter
//          bracket '300 mm' | layers 1-3 print field by field ON the wafer, layer counter 1, 2, 3
// B 296-   macro: layer 4 prints a visibly finer pattern, tag 'EUV'
// C        photo: ASML EUV wafer stage, slow push, 'EUV' + '13.5 nm wavelength' clear of the light
// D        photo: cleanroom engineer at an EUV machine, 'EUV machines: ASML only' clear of the person
// E        photo: the patterned wafer in its ring, a fast step counter + a month strip flipping (no numbers)
// F last ~1 s: the 3D wafer, fully printed, rainbow sheen, in its film frame (S10 starts on this framing)
import React from 'react';
import {Img, staticFile} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {Stage3D, Wafer3D, WaferStudio, camAt, waferLayout, waferView, type OrbitKey, type PoseKey, type WaferState} from '../../../src/kit/cine3d';
import {key, moves, type O} from './fab_cam';
import {Arrow, PhotoBox, Tag, uvPx, type Box, type PhotoCam} from './fab_photo';
import {Backdrop, CYAN, Credit, FONT, Frame, IllTag, INK, Lens, MONO, MUTE, NPU, Plate, PhotoPush, cl, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';

// ---- the end framing (shared with S10's first frame) -------------------------------------------------------------------
export const FAB_END_CAM: O = {yaw: 22, pitch: 33, dist: 48, fov: 22, tgt: [0, -0.6, 0]};
export const FAB_DRIFT = 0.06;
export const FAB_END_STATE: WaferState = {layers: 4, sheen: 1, ring: true};
export const FabStudio: React.FC<{yawOff?: number}> = ({yawOff = 0}) => <WaferStudio skyYaw={196 + yawOff} skyPitch={33} sky={0.5} skySize={[6, 34]} skyFill={0.1} />;

// a small flat outline of Taiwan (lon/lat, simplified by hand)
const TW: [number, number][] = [[121.0, 25.05], [121.55, 25.3], [121.93, 25.0], [121.83, 24.55], [121.62, 24.0], [121.45, 23.35], [121.18, 22.75], [120.9, 22.3], [120.84, 21.9], [120.7, 22.2], [120.3, 22.55], [120.1, 23.0], [120.16, 23.6], [120.42, 24.25], [120.72, 24.7]];
const twPath = (s: number) => TW.map(([lo, la], i) => `${i ? 'L' : 'M'}${((lo - 120) * s).toFixed(1)} ${((25.4 - la) * s).toFixed(1)}`).join('') + 'Z';

// ---- shot A: bare -> printed layers 1-3 -----------------------------------------------------------------------------------
const A0: O = {yaw: 32, pitch: 29, dist: 52, fov: 22, tgt: [0, -0.4, 0]};
const A1: O = {yaw: 26, pitch: 31, dist: 50, fov: 22, tgt: [0, -3.6, 0]};      // room under the wafer for the bracket
const A2: O = {yaw: 18, pitch: 40, dist: 46, fov: 22, tgt: [0, -0.3, 0]};      // printing
const camA = (t: number, tw: {b: number; p: number}) => moves(t, A0, [[tw.b - 6, tw.b + 22, A1], [tw.p - 14, tw.p + 14, A2]]);
const spinA = (t: number) => 24 * out3(seg(t, 0, 150));
const riseA = (t: number) => q5(seg(t, -4, 40));

// ---- shot B: the EUV layer, macro of a few fields (the demo's approved camera) ----------------------------------------------
const F3 = waferLayout().fields, I3 = F3.find((q) => q.fc === 0 && q.fr === 0)!.idx;
const P3 = (k: number) => (I3 + lerp(-2.4, 2.6, k)) / F3.length;
const T3 = waferView({t: 0, cam: [{t: 0, yaw: 0, pitch: 40, dist: 10}], W: 1920, H: 1080, state: {expose: {layer: 4, progress: P3(0.5)}}}).world('currentField');

export const S09: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tTsmc = w('tsmc', 7), tTaiwan = w('taiwan', 52), tPol = w('polished', 111), t300 = w('300', 152), tAcross = w('across', 180);
  const tPat = w('patterns', 213), tL1 = w('layer', 251), tL2 = w('layer', 265, 1), tFin = w('finest', 303), tLight = w('light', 349), tEuv = w('euv', 358);
  const t135 = w('135', 394), tNm = w('nanometers', 420), tWave = w('wavelength', 442), tOnly = w('only', 478), tAsml = w('asml', 488), tMakes = w('makes', 506), tMach = w('machines', 522);
  const tExt = w('extreme', 320), tHund = w('hundreds', 560);
  const CUT_B = tFin - 8, CUT_C = tExt - 2, CUT_D = tOnly - 6, CUT_E = tHund - 8, CUT_F = 592;
  const s = W / 1920;

  // ---------------- A ----------------
  if (t < CUT_B) {
    // printing: layer 1 field by field, then 2, then 3 (each faster)
    const e1 = [tPat - 2, tL1 - 2], e2 = [tL1 - 2, tL2 - 2], e3 = [tL2 - 2, CUT_B - 6];
    const pr = (e: number[]) => sm(seg(t, e[0], e[1]));
    const layers = t < e1[0] ? 0 : pr(e1) < 1 ? 0 : pr(e2) < 1 ? 1 : pr(e3) < 1 ? 2 : 3;
    const cur = layers + 1, prog = [pr(e1), pr(e2), pr(e3)][layers] ?? 1;
    const printing = t >= e1[0] && layers < 3;
    const st: WaferState = t < e1[0] ? {bare: true, spin: spinA(t)} : {layers, expose: printing ? {layer: cur, progress: prog} : undefined, sheen: 1, spin: spinA(t)};
    const o = camA(t, {b: t300, p: tPat}), cam = key(o, -0.02 * t, -0.0002 * t);
    const pose: PoseKey[] = [{t: 0, pos: [0, lerp(-9, 0, riseA(t)), 0]}];
    const v = waferView({t, cam, pose, W: 1920, H: 1080, state: st});
    // the sheen on the polish: the studio's big panel slides across the mirror once
    const sweep = sm(seg(t, tPol - 6, tPol + 30));
    const bellS = sm(seg(t, tPol - 6, tPol + 8)) * (1 - sm(seg(t, tPol + 20, tPol + 36)));
    const skyYaw = t < tPat ? lerp(lerp(211, 222, sweep), 213, sm(seg(t, tPol + 30, t300 + 6))) : 200;     // a soft panel always on the mirror; the 'polished' sweep carries it across
    // diameter bracket in front of the wafer (solid bar + end caps), readout '300 mm'
    const br = sm(seg(t, t300 - 4, t300 + 8)) * (1 - sm(seg(t, tPat - 8, tPat)));
    const zf = 176, a = v.at([-150, 0.8, zf]), b = v.at([150, 0.8, zf]), ea = v.point('diameterA'), eb = v.point('diameterB');
    const grow = out3(seg(t, t300 - 4, t300 + 14));
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const ga = {x: lerp(mx, a.x, grow), y: lerp(my, a.y, grow)}, gb = {x: lerp(mx, b.x, grow), y: lerp(my, b.y, grow)};
    const ang = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(ang), ny = Math.cos(ang);
    const counter = sm(seg(t, tPat - 2, tPat + 6));
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}><Backdrop gx={50} gy={42} /></Frame>
        <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 28, blur: 4}}}>
          <WaferStudio skyYaw={skyYaw} skyPitch={31} sky={t < tPat ? 0.5 + 0.15 * bellS : 0.6} skySize={t < tPat ? [10, 34] : [7, 34]} skyFill={t < tPat ? 0.75 : 0.15} />
          <Wafer3D {...st} pose={{yaw: 0, pitch: 0, roll: 0, pos: [0, lerp(-9, 0, riseA(t)), 0]}} />
        </Stage3D>
        <Frame W={W}>
          {br > 0.01 ? (
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: br}}>
              {/* end caps sit under the two rim points; the bar is solid, not a hairline */}
              {[[ga, ea], [gb, eb]].map(([g], i) => <path key={i} d={`M${g.x + nx * -16} ${g.y + ny * -16}L${g.x + nx * 16} ${g.y + ny * 16}`} stroke="#DCE8FF" strokeWidth={7} strokeLinecap="round" />)}
              <path d={`M${ga.x} ${ga.y}L${gb.x} ${gb.y}`} stroke="#DCE8FF" strokeWidth={7} strokeLinecap="round" />
            </svg>
          ) : null}
          <Plate x={mx} y={my - 22} ox={0.5} oy={1} a={br * sm(seg(t, t300, t300 + 8))} eyebrow="across" title={<span>{Math.round(300 * out3(seg(t, t300 - 2, tAcross - 6)))} mm</span>} size={52} />
          <Plate x={96} y={88} a={sm(seg(t, tTsmc - 3, tTsmc + 6)) * (1 - sm(seg(t, tPol - 12, tPol - 5)))} eyebrow="built by" title="TSMC" size={52}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, opacity: sm(seg(t, tTaiwan - 4, tTaiwan + 6))}}>
              <svg width={44} height={76} viewBox="-2 -2 116 192"><path d={twPath(54)} fill={CYAN} fillOpacity={0.35} stroke={CYAN} strokeWidth={5} strokeLinejoin="round" /></svg>
              <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 36, color: INK}}>in Taiwan</span>
            </div>
          </Plate>
          <Plate x={96} y={88} a={sm(seg(t, tPol - 4, tPol + 6)) * (1 - sm(seg(t, tPat - 10, tPat - 3)))} eyebrow="it starts as" title="Polished silicon wafer" size={46} color={MUTE} />
          <Plate x={96} y={88} a={counter} eyebrow="printed layers" title={<span style={{fontSize: 96, lineHeight: 1}}>{Math.min(3, layers + (printing ? 1 : 0))}</span>} size={46} minW={260}>
            <div style={{display: 'flex', gap: 8, marginTop: 12}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 56, height: 12, borderRadius: 4, background: i < layers ? CYAN : i === layers && printing ? `rgba(98,224,255,${0.25 + 0.75 * prog})` : 'rgba(255,255,255,0.12)'}} />)}</div>
          </Plate>
          <IllTag a={sm(seg(t, tPat - 4, tPat + 4))} />
        </Frame>
        <Lens W={W} H={H} t={t} seed={91} />
      </div>
    );
  }

  // ---------------- B: the finer EUV layer, macro ----------------
  if (t < CUT_C) {
    const k = seg(t, CUT_B, CUT_C + 10);
    const cam: OrbitKey[] = key({yaw: lerp(24, 19, k), pitch: lerp(50, 52, k), dist: lerp(4.8, 4.5, k), fov: 24, tgt: T3});
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}><Backdrop gx={50} gy={50} /></Frame>
        <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 2.6, blur: 6}}}>
          <WaferStudio skyYaw={228} skyPitch={50} sky={0.7} />
          <Wafer3D layers={3} expose={{layer: 4, progress: P3(sm(k))}} sheen={0.6} glow={0.3} />
        </Stage3D>
        <Frame W={W}>
          <Plate x={96} y={88} a={sm(seg(t, CUT_B + 2, CUT_B + 10))} eyebrow="layer 4" title="A finer pattern" size={46} color={NPU}>
            <div style={{display: 'inline-block', marginTop: 12, padding: '4px 14px', borderRadius: 8, border: `2px solid ${NPU}`, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.14em', color: NPU,
                         opacity: sm(seg(t, CUT_B + 10, CUT_B + 16))}}>EUV</div>
          </Plate>
          <IllTag />
        </Frame>
        <Lens W={W} H={H} t={t} seed={92} />
      </div>
    );
  }

  // ---------------- C, D, E: the three ASML photos as framed prints on the dark stage (Ved, 2 Dec 2026) ----------------
  // box 56 % wide, the box + panel group centred in y 6-76 %; label chips sit right at the box edge (or on a calm patch
  // of the photo) with short leaders (<= ~120 px) that cross no label and no key part
  const BW = 1080, BH = 608, BY = 140;
  const BL: Box = {x: 96, y: BY, w: BW, h: BH, side: 'left'}, BR: Box = {x: 1824 - BW, y: BY, w: BW, h: BH, side: 'right'};
  const PX = 1218;                                                     // right-hand panel column (left box)
  const lab = (a: number, b: number) => sm(seg(t, a, b));

  // C: EUV wafer stage, box LEFT, 'extreme' -> just before 'only'
  if (t < CUT_D) {
    const cam: PhotoCam = {zoom: 0.06, fx: 0.64, fy: 0.5, p: seg(t, CUT_C, CUT_D)};
    const arrive = seg(t, CUT_C, CUT_C + 16);
    const light = uvPx(BL, cam, 0.648, 0.11), wafer = uvPx(BL, cam, 0.655, 0.555), stage = uvPx(BL, cam, 0.6, 0.82);
    const aW = lab(tExt + 8, tExt + 18), aL = lab(tLight - 2, tLight + 8), aS = lab(t135 + 8, t135 + 18);
    const nm = 13.5 * out3(seg(t, t135 - 2, t135 + 14)), pA = lab(t135 - 8, t135), rA = lab(tNm - 2, tNm + 8), px = 12;
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}>
          <Backdrop gx={34} gy={44} />
          <PhotoBox b={BL} src="ios-smooth-act3/img/s8_asml_euv_wafer_stage.png" cam={cam} arrive={arrive}>
            <Arrow x1={light[0] - 18} y1={BY - 10} x2={light[0]} y2={light[1]} a={aL} />
            <Arrow x1={712} y1={wafer[1]} x2={wafer[0] - 8} y2={wafer[1]} a={aW} />
            <Arrow x1={stage[0]} y1={BY + BH + 10} x2={stage[0]} y2={stage[1] + 4} a={aS} />
          </PhotoBox>
          <Tag x={light[0] - 18} y={BY - 64} ox={0.5} a={aL} title="EUV light" />
          <Tag x={706} y={wafer[1] - 26} ox={1} a={aW} title="wafer" />
          <Tag x={stage[0]} y={BY + BH + 14} ox={0.5} a={aS} title="wafer stage" />
          <Plate x={PX} y={190} a={pA} eyebrow="extreme ultraviolet" title={<span style={{fontVariantNumeric: 'tabular-nums'}}>{nm.toFixed(1)} nm</span>} size={72} color="#B9A6FF" minW={560}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, color: MUTE, marginTop: 2, opacity: lab(tWave - 6, tWave + 2)}}>wavelength</div>
          </Plate>
          <Plate x={PX} y={472} a={rA} eyebrow="to scale" size={30} minW={560}>
            <div style={{position: 'relative', width: 520, height: 150, marginTop: 10, fontFamily: FONT}}>
              <div style={{position: 'absolute', left: 0, top: 6, width: 13.5 * px * out3(seg(t, tNm, tNm + 10)), height: 22, borderRadius: 5, background: '#B9A6FF'}} />
              <div style={{position: 'absolute', left: 13.5 * px + 16, top: 3, fontWeight: 700, fontSize: 26, color: INK, opacity: lab(tNm + 4, tNm + 10)}}>13.5 nm light</div>
              <div style={{position: 'absolute', left: 0, top: 66, width: 40 * px * out3(seg(t, tNm + 8, tNm + 20)), height: 22, borderRadius: 5, background: CYAN}} />
              <div style={{position: 'absolute', left: 0, top: 96, fontWeight: 700, fontSize: 26, color: INK, opacity: lab(tNm + 14, tNm + 20)}}>tens of nm between switches</div>
              <div style={{position: 'absolute', right: 0, top: 128, fontFamily: MONO, fontWeight: 600, fontSize: 16, letterSpacing: '0.16em', textTransform: 'uppercase', color: MUTE, opacity: 0.8}}>illustration</div>
            </div>
          </Plate>
        </Frame>
        <Lens W={W} H={H} t={t} seed={94} />
      </div>
    );
  }

  // D: the cleanroom engineer at an EUV machine, box RIGHT; one tidy column on the left, centred on the box
  if (t < CUT_E) {
    const cam: PhotoCam = {zoom: 0.05, fx: 0.6, fy: 0.5, p: seg(t, CUT_D, CUT_E)};
    const arrive = seg(t, CUT_D, CUT_D + 16);
    const eng = uvPx(BR, cam, 0.62, 0.86), top = uvPx(BR, cam, 0.105, 0.04), bot = uvPx(BR, cam, 0.105, 0.96);
    const aE = lab(tMakes - 2, tMakes + 8), aB = lab(tMach - 4, tMach + 8), grow = out3(seg(t, tMach - 4, tMach + 12));
    const colR = BR.x - 26, ly = 572;                                // column's right edge, the bracket chip's row
    const my = (top[1] + bot[1]) / 2, y1 = lerp(my, top[1], grow), y2 = lerp(my, bot[1], grow), bx = top[0];
    const bar = (sw: number, c: string, o: number) => (
      <g stroke={c} strokeOpacity={o} strokeLinecap="round" strokeWidth={sw}>
        <line x1={bx} y1={y1} x2={bx} y2={y2} />
        <line x1={bx - 16} y1={y1} x2={bx + 16} y2={y1} />
        <line x1={bx - 16} y1={y2} x2={bx + 16} y2={y2} />
      </g>
    );
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}>
          <Backdrop gx={66} gy={44} />
          <PhotoBox b={BR} src="ios-smooth-act3/img/s8_asml_cleanroom_engineer.png" cam={cam} arrive={arrive}>
            {aB > 0.003 ? <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(1, aB * 2.5)}}>{bar(9.5, '#03050A', 0.5)}{bar(6, '#DCE8FF', 1)}</svg> : null}
            <Arrow x1={eng[0] + 30} y1={BY + BH + 10} x2={eng[0]} y2={eng[1]} a={aE} />
            <Arrow x1={colR + 6} y1={ly + 26} x2={bx - 20} y2={ly + 26} a={aB} />
          </PhotoBox>
          <Tag x={eng[0] + 30} y={BY + BH + 14} ox={0.5} a={aE} title="engineer" />
          <Plate x={colR} y={210} ox={1} a={lab(tAsml - 6, tAsml + 4)} eyebrow="only one maker" color="#B9A6FF" minW={400}>
            {/* the real ASML wordmark, unaltered (own navy, 1065 x 300), on a small off-white plate so it reads on the dark stage */}
            <div style={{width: 340, boxSizing: 'border-box', marginTop: 14, padding: '24px 30px', borderRadius: 14, background: '#F7F8FA', border: '1.5px solid rgba(255,255,255,0.55)', boxShadow: '0 12px 26px rgba(0,0,0,0.45)'}}>
              <Img src={staticFile('ios-smooth-act3/logo/asml_logo.svg')} style={{display: 'block', width: 280, height: 280 * 300 / 1065}} />
            </div>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, color: MUTE, marginTop: 14, opacity: lab(tMakes - 4, tMakes + 4)}}>makes EUV machines</div>
          </Plate>
          <Tag x={colR} y={ly} ox={1} a={aB} title="one EUV machine" />
        </Frame>
        <Lens W={W} H={H} t={t} seed={95} />
      </div>
    );
  }

  // E: the real patterned wafer in its ring, box LEFT, a fast step counter + a month strip
  if (t < CUT_F) {
    const cam: PhotoCam = {zoom: 0.05, fx: 0.45, fy: 0.5, p: seg(t, CUT_E, CUT_F + 30)};
    const arrive = seg(t, CUT_E, CUT_E + 12);
    const wf = uvPx(BL, cam, 0.35, 0.47), chip = uvPx(BL, cam, 0.17, 0.47), aW = lab(CUT_E + 8, CUT_E + 16);
    const run = seg(t, tHund - 4, CUT_F + 4);
    const n = Math.floor(lerp(1, 640, Math.pow(run, 1.6)));                 // runs fast, never lands on a figure
    const months = 6, flip = run * months;
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}>
          <Backdrop gx={34} gy={44} />
          <PhotoBox b={BL} src="ios-smooth-act3/img/s8_asml_wafer_ring.png" cam={cam} arrive={arrive}>
            <Arrow x1={chip[0] + 122} y1={wf[1]} x2={wf[0]} y2={wf[1]} a={aW} />
          </PhotoBox>
          <Tag x={chip[0]} y={wf[1] - 26} ox={0.5} a={aW} title="patterned wafer" />
          <Plate x={PX} y={262} a={lab(CUT_E + 2, CUT_E + 10)} eyebrow="steps" title={<span style={{fontFamily: MONO, fontVariantNumeric: 'tabular-nums', filter: `blur(${run > 0.05 ? 1.2 : 0}px)`}}>{String(n).padStart(3, '0')}</span>} size={64} minW={330}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, color: INK, marginTop: 6}}>hundreds of steps</div>
          </Plate>
          <Plate x={PX} y={520} a={lab(tHund + 8, tHund + 16)} eyebrow="over months" size={40} minW={330}>
            <div style={{display: 'flex', gap: 10, marginTop: 10}}>
              {Array.from({length: months}, (_, i) => {
                const f = cl(flip - i), turn = f > 0 && f < 1 ? Math.sin(f * Math.PI) : 0;
                return (
                  <div key={i} style={{width: 40, height: 46, borderRadius: 6, boxSizing: 'border-box', border: '2px solid rgba(255,255,255,0.3)', background: f >= 1 ? CYAN : 'rgba(255,255,255,0.08)', transform: `scaleY(${1 - 0.85 * turn})`, overflow: 'hidden'}}>
                    <div style={{height: 10, background: f >= 1 ? '#2A6F8C' : 'rgba(255,255,255,0.22)'}} />
                  </div>
                );
              })}
            </div>
          </Plate>
        </Frame>
        <Lens W={W} H={H} t={t} seed={96} />
      </div>
    );
  }

  // ---------------- F: back to the 3D wafer, fully printed, rainbow sheen, in its frame ----------------
  // a slow linear drift that S10 carries on at the same rate (FAB_DRIFT deg per frame)
  const o: O = {...FAB_END_CAM, yaw: FAB_END_CAM.yaw + FAB_DRIFT * (622 - t)};
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={50} gy={46} /></Frame>
      <Stage3D t={t} W={W} H={H} cam={camAt(key(o), t)} fx={{dof: {range: 30, blur: 5}}}>
        <FabStudio />
        <Wafer3D {...FAB_END_STATE} />
      </Stage3D>
      <Frame W={W}><IllTag /></Frame>
      <Lens W={W} H={H} t={t} seed={93} />
    </div>
  );
};
