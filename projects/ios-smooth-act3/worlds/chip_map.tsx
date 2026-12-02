// S02 "the die is a city" and S03 "the 8.3 ms deadline on silicon": one floorplan (DieMap), seen top-down with a 2D
// camera {cx, cy, s} (die units at the frame's key centre (960, 443), px per die unit). S02 opens on S01's last framing
// (the 3D package still under it, fading as the 2D map takes over) and ends on S03's framing, so that cut is invisible
// too. S03 ends with the first frames of S04's dive (shared curve `diveCam`).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, PhoneShot, Stage3D, Studio, camAt, internalsView, poseAt, type OrbitKey, type PoseKey} from '../../../src/kit/cine3d';
import {ActTimer} from './chip_timer';
import {DieMap, SIDE_W, type Spot} from './chip_die';
import {S01_END_O, dieP, dieQuad} from './chip_s01';
import {CAM_S03, SHIFT_S03, diveCam, FULL_FILL, toScreen, type Cam2} from './chip_dive';
import {A20_BLOCKS, Backdrop, CACHE, CPU, DISP, E_IDS, FONT, Frame, GPU, GPU_IDS, IlloTag, INK, Lens, MEM, MONO, MUTE, NPU, Plate, blk, cl, flat, key, lerp, lit, only, out3, pulse, q5, seg, sm, win} from './chip_kit';

const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
const TAG = "illustration ·\nnot Apple's real floorplan";
const mixC = (a: Cam2, b: Cam2, k: number): Cam2 => ({cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k))});
const movesC = (t: number, start: Cam2, list: [number, number, Cam2][]): Cam2 => list.reduce((o, [a, b, to]) => (t <= a ? o : mixC(o, to, q5(seg(t, a, b)))), start);
/** a block centre (or any die-unit point) placed at screen (x, y) with scale s */
const frameOn = (u: number, w: number, x: number, y: number, s: number): Cam2 => ({cx: u - (x - 960) / s, cy: w - (y - 443) / s, s});

// S01's final framing, measured from its camera (so the 2D die lands exactly on the 3D one)
const END_V = internalsView({t: 0, cam: key(0, S01_END_O), pose: FLAT, W: 1920, H: 1080});
const END_Q = dieQuad(END_V);
const S0: Cam2 = (() => {
  const a = END_Q[0], b = END_Q[1];
  const s = Math.hypot(b.x - a.x, b.y - a.y) / 1600;
  const sx = (a.x + END_Q[2].x) / 2, sy = (a.y + END_Q[2].y) / 2;           // centre of the whole quad (die + memory)
  return {cx: 800 - (sx - 960) / s, cy: 1823 / 2 - (sy - 443) / s, s};
})();

const CPU_SHOT = frameOn(1091, 284, 760, 400, 1.2);
const GPU_SHOT = frameOn(355, 340, 720, 430, 1.2);
const NPU_SHOT = frameOn(1262, 638, 820, 470, 1.3);
const LOW_SHOT: Cam2 = {...CAM_S03, s: CAM_S03.s * 0.965};
/** the overview once the memory has moved beside the die: die + memory 1606 x 750 px, x 157..1763, y 68..818 */
const OV: Cam2 = {cx: SIDE_W / 2, cy: 500, s: 0.75};
/** the memory turns from under the die to its side while the camera opens to the overview */
const MEM_SWAP: [number, number] = [30, 84];
const camS02 = (t: number) => {
  const c = movesC(t, S0, [[26, 92, OV], [116, 152, CPU_SHOT], [282, 312, GPU_SHOT], [348, 376, NPU_SHOT], [398, 432, LOW_SHOT], [432, 546, CAM_S03]]);
  return c;
};

const MapLayer: React.FC<{c: Cam2; children: React.ReactNode; clipMem?: boolean}> = ({c, children}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${960 - c.cx * c.s} ${443 - c.cy * c.s}) scale(${c.s})`}>{children}</g>
  </svg>
);

const RISE_ORDER = [...A20_BLOCKS].sort((a, b) => a.x + a.y - (b.x + b.y)).map((b) => b.id);

export const S02: React.FC<SceneProps> = ({t, W, H}) => {
  const c = camS02(t);
  const P = (u: number, w: number) => toScreen(c, u, w);
  const bc = (id: string, fx = 0.5, fy = 0.5) => { const b = blk(id); return P(b.x + b.w * fx, b.y + b.h * fy); };
  const fill: Record<string, number> = {}, hot: Record<string, number> = {}, rise: Record<string, number> = {};
  RISE_ORDER.forEach((id, i) => { rise[id] = 0.55 * out3(seg(t, 42 + i * 0.7, 50 + i * 0.7)) + 0.45 * pulse(t, 42 + i * 0.7, 4, 10); });
  // districts outlined in turn ("each district"), one lights ("one job")
  RISE_ORDER.forEach((id, i) => { hot[id] = 0.35 * pulse(t, 70 + i * 0.8, 3, 8); });
  hot.ddr = Math.max(hot.ddr ?? 0, 0.8 * pulse(t, 94, 4, 16));
  // CPU
  const cpuA = sm(seg(t, 134, 142));
  ['p0', 'p1', ...E_IDS].forEach((id) => { fill[id] = 0.4 * cpuA; });
  fill.p0 = Math.max(fill.p0, sm(seg(t, 160, 166))); fill.p1 = Math.max(fill.p1, sm(seg(t, 168, 174)));
  hot.p0 = 0.9 * pulse(t, 160, 3, 12) + 0.7 * pulse(t, 194, 4, 16); hot.p1 = 0.9 * pulse(t, 168, 3, 12) + 0.7 * pulse(t, 196, 4, 16);
  E_IDS.forEach((id, i) => { fill[id] = Math.max(fill[id], sm(seg(t, 236 + i * 8, 242 + i * 8))); hot[id] = 0.8 * pulse(t, 236 + i * 8, 3, 10); });
  // GPU core by core
  GPU_IDS.forEach((id, i) => { fill[id] = sm(seg(t, 304 + i * 4.5, 309 + i * 4.5)); hot[id] = 0.8 * pulse(t, 304 + i * 4.5, 3, 10); });
  // Neural Engines together
  ['npu0', 'npu1'].forEach((id) => { fill[id] = sm(seg(t, 365, 376)); hot[id] = 0.8 * pulse(t, 365, 4, 14) + 0.6 * pulse(t, 392, 4, 14); });
  // cache
  ['l2p', 'slc', 'l2e'].forEach((id, i) => { fill[id] = sm(seg(t, 413 + i * 5, 419 + i * 5)); hot[id] = 0.8 * pulse(t, 413 + i * 5, 3, 12) + 0.5 * pulse(t, 440, 4, 12); });
  // display + video
  fill.dsp = sm(seg(t, 491, 500)); hot.dsp = 0.8 * pulse(t, 504, 4, 14);
  fill.media = sm(seg(t, 516, 524)); hot.media = 0.8 * pulse(t, 524, 4, 14);
  // 3D package under the map for the first frames (the S01 seam), fading out as the map takes over
  const pkg = 1 - sm(seg(t, 8, 30));
  const cpuL = bc('e1', 1, 0.5), pL = bc('p1', 1, 0.25), gL = bc('gpu3', 1, 0.3), nL = bc('npu1', 1, 0.5), cL = bc('l2e', 1, 0.5), dL = bc('dsp', 1, 0.5), vL = bc('media', 0, 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gy={44} />
        {pkg > 0.002 ? (
          <div style={{position: 'absolute', inset: 0, opacity: pkg}}>
            <Stage3D t={t} W={1920} H={1080} cam={camAt(key(0, S01_END_O), 0)} fx={{dof: false, bloom: false}}>
              <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
              <PhoneInternals3D pose={poseAt(FLAT, 0)} parts={only(['board'], {boardTop: {lit: 0.55}, boardBottom: {lit: 0.6}, c2: {lit: 0.5}, pmic: {lit: 0.5}})} lidGlass={1} />
            </Stage3D>
          </div>
        ) : null}
        <MapLayer c={c}>
          <DieMap id="s02m" fill={fill} hot={hot} rise={rise} mem={1} memFill={1} memSide={seg(t, MEM_SWAP[0], MEM_SWAP[1])} shift={0.55 + t / 1400} />
        </MapLayer>
        <div style={{position: 'absolute', left: 0, right: 0, top: 820, height: 260, background: 'linear-gradient(180deg, rgba(3,5,10,0), rgba(3,5,10,0.85) 60%)', opacity: sm(seg(t, 10, 40))}} />
        <IlloTag t={t} at={14} text={TAG} />
        <Plate t={t} at={42} out={110} x={80} y={110} w={330} eyebrow="up close" title="A city" titleAt={44} color={MUTE} />
        <Plate t={t} at={134} out={276} x={1340} y={150} w={470} eyebrow="CPU" title="2 super cores" titleAt={162} color={CPU} leader={[pL.x, pL.y]} />
        <Plate t={t} at={228} out={276} x={1340} y={318} w={470} eyebrow="CPU" title="4 efficiency cores" titleAt={238} color={CPU} leader={[cpuL.x, cpuL.y]} />
        <Plate t={t} at={304} out={344} x={1130} y={140} w={430} eyebrow="draws what you see" title="GPU" titleAt={306} color={GPU} leader={[gL.x, gL.y]} />
        <Plate t={t} at={330} out={344} x={1130} y={310} w={560} eyebrow="Apple" color={GPU} dx={60}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, whiteSpace: 'nowrap', lineHeight: '52px'}}>up to 40 % faster</div>
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 28, color: MUTE, whiteSpace: 'nowrap'}}>than A19 Pro</div>
        </Plate>
        <Plate t={t} at={365} out={398} x={Math.min(1440, nL.x + 60)} y={nL.y - 70} w={380} eyebrow="run AI" title="Neural Engines" titleAt={367} color={NPU} leader={[nL.x, nL.y]} />
        <Plate t={t} at={413} out={492} x={1450} y={300} w={350} eyebrow="keeps data close" title="Cache" titleAt={415} color={CACHE} leader={[cL.x, cL.y]} />
        <Plate t={t} at={502} out={534} x={1450} y={560} w={350} eyebrow="drives the screen" title="Display engine" titleAt={504} size={34} color={DISP} leader={[dL.x, dL.y]} />
        <Plate t={t} at={522} out={534} x={1450} y={690} w={250} eyebrow="encode" title="Video" titleAt={524} color={DISP} leader={[vL.x, vL.y]} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={62} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// S03: the 8.3 ms race on silicon

const PHONE_CAM: OrbitKey[] = [{t: 380, yaw: 200, pitch: 4, dist: 31, fov: 22, tgt: [0, 0, 0]}, {t: 520, yaw: 194, pitch: 3, dist: 31, fov: 22, tgt: [0, 0, 0]}];
const PHONE_BOX = {x: 1625, y: 170, w: 270, h: 600};
/** the feed tile (Act 1's scroll language): one frame of the feed */
const FrameTile: React.FC<{w: number; h: number; fillN?: number}> = ({w, h, fillN = 9}) => (
  <div style={{position: 'relative', width: w, height: h, borderRadius: 14, overflow: 'hidden', background: '#0B1226', border: '2px solid rgba(255,255,255,0.35)', boxSizing: 'border-box'}}>
    {Array.from({length: 9}, (_, i) => {
      const a = cl(fillN - i);
      return <div key={i} style={{position: 'absolute', left: `${(i % 3) * 33.34}%`, top: `${Math.floor(i / 3) * 33.34}%`, width: '33.4%', height: '33.4%', opacity: a, background: 'linear-gradient(150deg, #1B2B7A, #37C8FF)', backgroundSize: `${w}px ${h}px`, backgroundPosition: `${-(i % 3) * w / 3}px ${-Math.floor(i / 3) * h / 3}px`}} />;
    })}
    <div style={{position: 'absolute', left: w * 0.08, top: h * 0.12, width: w * 0.46, height: h * 0.09, borderRadius: 6, background: 'rgba(255,255,255,0.85)', opacity: cl(fillN - 2)}} />
    <div style={{position: 'absolute', left: w * 0.08, top: h * 0.27, width: w * 0.3, height: h * 0.07, borderRadius: 5, background: 'rgba(255,255,255,0.5)', opacity: cl(fillN - 4)}} />
    <div style={{position: 'absolute', left: -10, right: -10, bottom: -h * 0.18, height: h * 0.5, borderRadius: '50%', background: 'rgba(5,10,40,0.45)', opacity: cl(fillN - 7)}} />
  </div>
);
const Feed: React.FC<{t: number}> = ({t}) => {
  const step = q5(seg(t, 432, 446));
  const tiles = ['linear-gradient(150deg, #5B2B7A, #FF7A9C)', 'linear-gradient(150deg, #134E3A, #35E08A)', 'linear-gradient(150deg, #6A4A12, #FFC766)', 'linear-gradient(150deg, #1B2B7A, #37C8FF)'];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#05070D', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${-280 + 280 * step}px)`}}>
        {[3, 0, 1, 2, 0].map((k, i) => (
          <div key={i} style={{margin: '24px 22px 0', height: 256, borderRadius: 26, background: tiles[k], position: 'relative'}}>
            <div style={{position: 'absolute', left: 26, top: 26, width: 160, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.85)'}} />
            <div style={{position: 'absolute', left: 26, top: 60, width: 100, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.5)'}} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const S03_LEN = 515;
export const S03: React.FC<SceneProps> = ({t, W, H}) => {
  const c = t < S03_LEN - 24 ? CAM_S03 : diveCam(t - S03_LEN);
  const P = (u: number, w: number) => toScreen(c, u, w);
  const bc = (id: string, fx = 0.5, fy = 0.5) => { const b = blk(id); return P(b.x + b.w * fx, b.y + b.h * fy); };
  const again = sm(seg(t, 494, 506));
  // the race: the map dims on "silicon", then one signal at a time, as blocks lighting in turn
  const dim = 0.62 * sm(seg(t, 100, 116)) * (1 - 0.0 * again);
  const hot: Record<string, number> = {};
  hot.p0 = (lit(t, 175, 0.85, 4, 12) + 0.25 * pulse(t, 198, 2, 6) + 0.25 * pulse(t, 211, 2, 6) + 0.3 * pulse(t, 216, 2, 8)) * (1 - 0.7 * sm(seg(t, 253, 266)));
  hot.ddr = 0.9 * pulse(t, 266, 3, 12);
  GPU_IDS.forEach((id, i) => { hot[id] = lit(t, 334 + i * 2.6, 0.75, 3, 10) * (1 - 0.5 * sm(seg(t, 388, 400))); });
  hot.dsp = lit(t, 388, 0.85, 4, 12);
  for (const id of Object.keys(hot)) hot[id] *= 1 - again;
  const memHot = lit(t, 262, 0.7, 4, 14) * (1 - sm(seg(t, 330, 344))) * (1 - again);
  // the row of windows: SLC banks then L2 banks, right to left toward the GPU
  const spots: Spot[] = [];
  const slc = blk('slc'), l2 = blk('l2p');
  for (let i = 0; i < 4; i++) spots.push({x: slc.x + slc.w - (i + 1) * (slc.w / 4) + 4, y: slc.y + 6, w: slc.w / 4 - 8, h: slc.h - 12, col: CACHE, a: lit(t, 272 + i * 4, 0.55, 3, 10) * (1 - sm(seg(t, 330, 346)))});
  for (let i = 0; i < 6; i++) spots.push({x: l2.x + l2.w - (i + 1) * (l2.w / 6) + 4, y: l2.y + 6, w: l2.w / 6 - 8, h: l2.h - 12, col: CACHE, a: lit(t, 288 + i * 3.5, 0.55, 3, 10) * (1 - sm(seg(t, 330, 346)))});
  spots.forEach((s) => { s.a *= 1 - again; });
  // timer: appears on "remember", rolls to 8.3, drains from "moves", stops early on "time", refills on "again"
  const appear = sm(seg(t, 6, 16)) * (1 - sm(seg(t, 498, 512)));   // fades on the last beat: S04 has no timer
  const val = t < 40 ? 8.3 * out3(seg(t, 20, 40)) : 8.3;
  const run = 0.74 * seg(t, 138, 473);
  const progress = run * (1 - again);
  const done = sm(seg(t, 473, 481)) * (1 - again);
  // touch point at the die's right edge: one ring that ticks once
  const tp = P(SIDE_W + 40, 470), tA = win(t, 126, 156, 6), rip = seg(t, 138, 156);
  // the frame: fills tile by tile beside the GPU, then slides to the phone
    const thumb0 = {x: 330, y: 300}, thumb1 = {x: PHONE_BOX.x + PHONE_BOX.w / 2 - 70, y: PHONE_BOX.y + 180};
  const fly = q5(seg(t, 413, 432));
  const tw = lerp(210, 140, fly), th = lerp(130, 88, fly);
  const tx = lerp(thumb0.x, thumb1.x, fly), ty = lerp(thumb0.y, thumb1.y, fly) - 60 * Math.sin(Math.PI * fly);
  const thA = sm(seg(t, 345, 350)) * (1 - sm(seg(t, 430, 438)));
  const fillN = 9 * seg(t, 347, 372);
  const phoneIn = out3(seg(t, 380, 400)) * (1 - sm(seg(t, 494, 508)));
  const dL = bc('dsp', 1, 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gy={44} />
        <MapLayer c={c}>
          <DieMap id="s03m" fill={FULL_FILL} hot={hot} dim={Math.max(dim, 0.62 * again)} rise={{}} mem={1} memFill={1} memHot={memHot} memSide={1} spots={spots} shift={SHIFT_S03 + t / 1400} />
        </MapLayer>
        <div style={{position: 'absolute', left: 0, right: 0, top: 820, height: 260, background: 'linear-gradient(180deg, rgba(3,5,10,0), rgba(3,5,10,0.85) 60%)', opacity: 1 - sm(seg(t, 498, 512))}} />
        {tA > 0.01 ? (
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: tA}}>
            <circle cx={tp.x} cy={tp.y} r={16} fill="rgba(240,246,255,0.9)" />
            <circle cx={tp.x} cy={tp.y} r={16 + 50 * out3(rip)} fill="none" stroke="#F0F6FF" strokeWidth={4} opacity={rip > 0 ? 1 - rip : 0} />
            <circle cx={tp.x} cy={tp.y} r={26} fill="none" stroke="#F0F6FF" strokeWidth={3} opacity={0.6} />
          </svg>
        ) : null}
        <ActTimer x={610} y={86} w={620} progress={progress} done={done} appear={appear} value={val} />
        <Plate t={t} at={130} out={168} x={Math.min(1500, tp.x + 50)} y={tp.y - 60} w={300} eyebrow="touch" title="Input" titleAt={138} color={MUTE} />
        <Plate t={t} at={175} out={250} x={1450} y={230} w={430} eyebrow="1 · CPU core" title="works out the change" titleAt={198} size={34} color={CPU} />
        <Plate t={t} at={262} out={330} x={1450} y={330} w={340} eyebrow="2 · memory" title="data streams in" titleAt={264} size={34} color={MEM} />
        <Plate t={t} at={300} out={380} x={1450} y={500} w={420} eyebrow="Apple" color={CACHE} dx={60}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, whiteSpace: 'nowrap', lineHeight: '52px'}}>50 % more</div>
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 26, color: MUTE, whiteSpace: 'nowrap'}}>memory bandwidth than A19 Pro</div>
        </Plate>
        <Plate t={t} at={334} out={410} x={80} y={66} w={330} eyebrow="3 · GPU" title="paints the frame" titleAt={347} size={34} color={GPU} />
        <Plate t={t} at={388} out={470} x={1330} y={680} w={280} eyebrow="4 · display" title="sends it" titleAt={413} size={34} color={DISP} leader={[dL.x, dL.y]} />
        {thA > 0.01 ? (
          <div style={{position: 'absolute', left: tx, top: ty, opacity: thA}}>
            <FrameTile w={tw} h={th} fillN={fillN} />
          </div>
        ) : null}
        {phoneIn > 0.002 ? (
          <div style={{position: 'absolute', left: PHONE_BOX.x + (1 - phoneIn) * 260, top: PHONE_BOX.y, width: PHONE_BOX.w, height: PHONE_BOX.h, opacity: phoneIn}}>
            <PhoneShot t={t} W={PHONE_BOX.w} H={PHONE_BOX.h} cam={PHONE_CAM} screen={<Feed t={t} />} fx={{dof: false, bloom: false}} light={{main: 1.1, fill: 1.4, rim: 1.2}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: PHONE_BOX.h + 2, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: MUTE, opacity: sm(seg(t, 432, 440))}}>SCREEN</div>
          </div>
        ) : null}
        <IlloTag t={t} at={-8} out={500} text={TAG} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={63} />
    </div>
  );
};
export {dieP};
