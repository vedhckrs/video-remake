// S06 "smoothness for free" (design frames @30, 517 f). Hard cut to the real iPhone 18 Pro (PhoneShot), screen front-on,
// a simple app of plain cards (no third-party content). 'every view has its own Core Animation layer': the phone turns
// three-quarter and the screen comes apart into eight thin glass sheets floating above it (illustration), lighting top to
// bottom. 'start and ends': one card sheet shows two ghost positions with 'start' / 'end'. 'Core Animation does the rest':
// the sheet glides from start to end while a row of frame blocks fills tick by tick. 'dedicated graphics hardware': a GPU
// tile lights. 'Remember the render server?': Act 1's render-server tower returns between the app box and the GPU tile;
// 'That's where it runs': the frames now tick inside the server while the app box is busy - the motion keeps going.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneShot, phoneView, quadMatrix3d, type OrbitKey, type PhoneView, type Px} from '../../../src/kit/cine3d';
import {Backdrop, CPU, CYAN, FONT, Frame, GPU, IllTag, INK, Lens, MONO, MUTE, Plate, cl, lerp, out3, q5, seg, sm, wordAt} from './fab_kit';
import {key, moves, type O} from './tools_kit';

// ---- the app (402 x 874 pt) --------------------------------------------------------------------------------------------
type R = {x: number; y: number; w: number; h: number};
const HEAD: R = {x: 0, y: 0, w: 402, h: 136};
const CARD = (i: number): R => ({x: 16, y: 148 + i * 124, w: 370, h: 110});
const TAB: R = {x: 0, y: 790, w: 402, h: 84};
const SHEETS: R[] = [{x: 0, y: 0, w: 402, h: 874}, HEAD, CARD(0), CARD(1), CARD(2), CARD(3), CARD(4), TAB];
const HUES = ['#6C8CFF', '#45C7A0', '#E9A86B', '#B58CFF', '#5FB8E8'];
const MOVER = 4;                                   // sheet index of the card that moves (CARD(2))

const CardArt: React.FC<{i: number}> = ({i}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: '#1A202C', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)'}}>
    <div style={{position: 'absolute', left: 16, top: 18, width: 74, height: 74, borderRadius: 16, background: `linear-gradient(140deg, ${HUES[i]}, ${HUES[i]}66)`}} />
    <div style={{position: 'absolute', left: 108, top: 28, width: 170 - i * 12, height: 14, borderRadius: 7, background: 'rgba(240,244,250,0.75)'}} />
    <div style={{position: 'absolute', left: 108, top: 54, width: 210 - i * 7, height: 10, borderRadius: 5, background: 'rgba(200,208,222,0.35)'}} />
    <div style={{position: 'absolute', left: 108, top: 74, width: 120 + i * 9, height: 10, borderRadius: 5, background: 'rgba(200,208,222,0.25)'}} />
  </div>
);
const HeadArt: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #0B0D12 85%, rgba(11,13,18,0))'}}>
    <div style={{position: 'absolute', left: 30, top: 19, fontSize: 16, fontWeight: 700, color: '#fff', fontFamily: 'Poppins, sans-serif'}}>9:41</div>
    <div style={{position: 'absolute', right: 28, top: 22, width: 26, height: 12, borderRadius: 4, border: '1.5px solid rgba(255,255,255,0.7)'}}><div style={{position: 'absolute', left: 1.5, top: 1.5, bottom: 1.5, width: 17, borderRadius: 2, background: '#fff'}} /></div>
    <div style={{position: 'absolute', left: 20, top: 74, fontSize: 34, fontWeight: 800, color: '#F4F6FA', fontFamily: 'Poppins, sans-serif'}}>Today</div>
  </div>
);
const TabArt: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'rgba(14,16,22,0.96)', borderTop: '1px solid rgba(255,255,255,0.08)'}}>
    {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 52 + i * 92, top: 16, width: 26, height: 26, borderRadius: 8, background: i === 0 ? '#fff' : 'rgba(255,255,255,0.3)'}} />)}
    <div style={{position: 'absolute', left: 134, bottom: 9, width: 134, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.85)'}} />
  </div>
);
const SheetArt: React.FC<{k: number}> = ({k}) => (k === 0 ? <div style={{position: 'absolute', inset: 0, background: '#0B0D12'}} /> : k === 1 ? <HeadArt /> : k === 7 ? <TabArt /> : <CardArt i={k - 2} />);

/** the screen; `gone[k]` = how far sheet k has lifted off it (its slot stays as a faint outline) */
const AppScreen: React.FC<{gone: number[]; scroll?: number}> = ({gone, scroll = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 402, height: 874, background: '#0B0D12', overflow: 'hidden'}}>
    {[2, 3, 4, 5, 6, 7, 1].map((k) => { const r = SHEETS[k]; return (
      <div key={k} style={{position: 'absolute', left: r.x, top: r.y - (k > 1 && k < 7 ? scroll : 0), width: r.w, height: r.h}}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - cl(gone[k] * 1.6)}}><SheetArt k={k} /></div>
        {gone[k] > 0.05 && k > 1 && k < 7 ? <div style={{position: 'absolute', inset: 0, borderRadius: 18, boxShadow: `inset 0 0 0 1.5px rgba(207,226,255,${0.18 * gone[k]})`}} /> : null}
      </div>
    ); })}
  </div>
);

// ---- sheets in 3D: a rect of the screen (pt) lifted `L` units toward the viewer, as a quad --------------------------------
const SW = 4.435, SH = 9.648, ZS = -0.455;
const quadOf = (v: PhoneView, r: R, L: number, dx = 0): Px[] => {
  const X = (px: number) => SW / 2 - (px / 402) * SW + dx, Y = (py: number) => SH / 2 - (py / 874) * SH;
  return [v.point([X(r.x), Y(r.y), ZS], -L), v.point([X(r.x + r.w), Y(r.y), ZS], -L), v.point([X(r.x + r.w), Y(r.y + r.h), ZS], -L), v.point([X(r.x), Y(r.y + r.h), ZS], -L)];
};
const SS = 3;
const Sheet: React.FC<{q: Px[]; r: R; k: number; a: number; lit: number; ghost?: boolean}> = ({q, r, k, a, lit, ghost}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: 0, top: 0, width: r.w * SS, height: r.h * SS, transformOrigin: '0 0', transform: quadMatrix3d(r.w * SS, r.h * SS, q), opacity: a}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: (k === 0 ? 54 : k === 1 || k === 7 ? 10 : 18) * SS, overflow: 'hidden',
                 background: ghost ? 'rgba(207,226,255,0.06)' : 'rgba(150,190,240,0.10)', boxShadow: `inset 0 0 0 ${(1.4 + 1.6 * lit) * SS}px rgba(${lit > 0.02 ? '98,224,255' : '207,226,255'},${ghost ? 0.5 : 0.35 + 0.55 * lit})`}}>
      {ghost ? null : <div style={{position: 'absolute', left: 0, top: 0, width: r.w, height: r.h, transformOrigin: '0 0', transform: `scale(${SS})`, opacity: k === 0 ? 0.55 : 0.9}}><SheetArt k={k} /></div>}
    </div>
  </div>
);

// ---- the right-hand diagram: frame blocks, app box, render server (Act 1's tower), GPU tile ----------------------------------
const FrameRow: React.FC<{x: number; y: number; n: number; on: (k: number) => number; a: number; size?: number; gap?: number}> = ({x, y, n, on, a, size = 46, gap = 10}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: a}}>
    {Array.from({length: n}, (_, k) => { const o = cl(on(k)); return (
      <div key={k} style={{width: size, height: size, borderRadius: 8, boxSizing: 'border-box', background: `rgba(98,224,255,${0.06 + 0.7 * o})`, border: `1.5px solid rgba(${o > 0.5 ? '255,255,255' : '170,190,220'},${0.25 + 0.6 * o})`, position: 'relative'}}>
        <div style={{position: 'absolute', left: 6 + (size - 20) * (k / (n - 1)), top: size / 2 - 4, width: 8, height: 8, borderRadius: 2, background: o > 0.5 ? '#05070C' : 'rgba(207,226,255,0.35)'}} />
      </div>
    ); })}
  </div>
);
const Spinner: React.FC<{t: number; a: number}> = ({t, a}) => a <= 0.003 ? null : (
  <svg width={44} height={44} viewBox="0 0 44 44" style={{opacity: a}}>
    {Array.from({length: 8}, (_, i) => { const ang = (i / 8) * Math.PI * 2, ph = ((t / 3 - i) % 8 + 8) % 8; return <rect key={i} x={20} y={3} width={4.5} height={11} rx={2.2} fill="#FFC766" opacity={0.2 + 0.8 * Math.exp(-ph / 2.5)} transform={`rotate(${(ang * 180) / Math.PI} 22 22)`} />; })}
  </svg>
);
const Box: React.FC<{x: number; y: number; w: number; h: number; a: number; border?: string; children?: React.ReactNode}> = ({x, y, w, h, a, border = 'rgba(255,255,255,0.16)', children}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: 'linear-gradient(160deg, rgba(26,34,54,0.94), rgba(6,9,16,0.95))', border: `1.8px solid ${border}`,
               boxShadow: '0 16px 34px rgba(0,0,0,0.5)', opacity: a, transform: `translateY(${(1 - out3(a)) * 14}px)`}}>{children}</div>
);
/** Act 1's render-server tower, small: graphite box, perforated top, vents, a column of status lights; `lit` frames tick on its panel */
const Server: React.FC<{x: number; y: number; a: number; on: number; frames: (k: number) => number; t: number}> = ({x, y, a, on, frames, t}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translateY(${(1 - out3(a)) * 14}px)`}}>
    <svg width={220} height={210} viewBox="0 0 220 210">
      <defs>
        <linearGradient id="t6srvF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4252" /><stop offset="1" stopColor="#1B202A" /></linearGradient>
        <pattern id="t6perf" width={7} height={7} patternUnits="userSpaceOnUse"><circle cx={3.5} cy={3.5} r={1.3} fill="#0B0E15" /></pattern>
      </defs>
      <polygon points="30,30 170,30 200,8 60,8" fill="#4A5466" /><polygon points="30,30 170,30 200,8 60,8" fill="url(#t6perf)" />
      <polygon points="170,30 200,8 200,178 170,200" fill="#151A23" />
      {Array.from({length: 8}, (_, i) => <line key={i} x1={178} y1={46 + i * 14} x2={192} y2={36 + i * 14} stroke="#000" strokeWidth={3} opacity={0.7} />)}
      <rect x={30} y={30} width={140} height={170} fill="url(#t6srvF)" stroke={on > 0.02 ? CYAN : '#5A6475'} strokeOpacity={0.4 + 0.5 * on} strokeWidth={2} />
      <rect x={30} y={30} width={140} height={2} fill="#E6EEFA" opacity={0.6} />
      <rect x={58} y={44} width={100} height={70} rx={4} fill="#090B10" stroke="#3A4252" />
      {Array.from({length: 7}, (_, i) => <rect key={i} x={64} y={50 + i * 9} width={88} height={4} rx={2} fill="#000" />)}
      {Array.from({length: 7}, (_, i) => { const l = cl(on * 7 - i); const c = i % 3 === 0 && Math.sin(t * 0.5 + i) > 0.3 ? '#FFC766' : GPU; return <circle key={i} cx={44} cy={50 + i * 10} r={3.4} fill={l > 0.5 ? c : '#1D2430'} />; })}
      {Array.from({length: 6}, (_, k) => { const o = cl(frames(k)); return <rect key={k} x={40 + k * 21} y={146} width={17} height={17} rx={3} fill={`rgba(98,224,255,${0.08 + 0.8 * o})`} stroke="rgba(207,226,255,0.4)" strokeWidth={1.2} />; })}
      <rect x={40} y={174} width={124} height={8} rx={4} fill="#0A0C12" />
    </svg>
  </div>
);
const GpuTile: React.FC<{x: number; y: number; a: number; on: number}> = ({x, y, a, on}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translateY(${(1 - out3(a)) * 14}px)`}}>
    <svg width={200} height={190} viewBox="0 0 200 190">
      <rect x={4} y={4} width={192} height={182} rx={14} fill="#0E131D" stroke="#5B6680" strokeOpacity={0.6} strokeWidth={2} />
      <rect x={16} y={16} width={168} height={158} rx={10} fill={GPU} opacity={0.2 + 0.6 * on} />
      {Array.from({length: 6}, (_, i) => <rect key={i} x={24 + (i % 3) * 52} y={24 + Math.floor(i / 3) * 74} width={44} height={66} rx={6} fill="none" stroke="#FFFFFF" strokeOpacity={0.18 + 0.4 * on} strokeWidth={2} />)}
      <rect x={16} y={16} width={168} height={158} rx={10} fill="none" stroke={on > 0.05 ? '#FFFFFF' : GPU} strokeOpacity={0.4 + 0.5 * on} strokeWidth={2 + 2 * on} />
    </svg>
  </div>
);
const Caption: React.FC<{x: number; y: number; w: number; a: number; text: string; col?: string}> = ({x, y, w, a, text, col = MUTE}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', opacity: a, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.12em', color: col, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>{text}</div>
);

// ---- camera ---------------------------------------------------------------------------------------------------------------
const C0: O = {yaw: 180, pitch: 2, dist: 40, fov: 22, tgt: [-6.3, -1.75, 0]};
const C1: O = {yaw: 180, pitch: 3, dist: 38.5, fov: 22, tgt: [-6.0, -1.7, 0]};

export const S06: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tApps = w('apps', 14), tSmooth = w('smoothness', 43), tFree = w('free', 63), tStd = w('standard', 98), tEvery = w('every', 137), tLayer = w('layer', 196);
  const tApp2 = w('app', 226, 1), tStarts = w('starts', 268), tEnds = w('ends', 290), tCore = w('core', 320, 1), tRest = w('rest', 354), tDed = w('dedicated', 382), tHw = w('hardware', 410);
  const tRem = w('remember', 444), tRender = w('render', 459), tWhere = w('where', 490, 1), tRuns = w('runs', 498);
  void tApps;

  const o = moves(t, C0, [[2, 515, C1]]);
  const cam: OrbitKey[] = key(o);
  const turn = q5(seg(t, tStd - 6, tEvery + 4));
  const pose = [{t: 0, yaw: 32 * turn, pitch: 0}];
  const v = phoneView({t, cam, pose, W: 1920, H: 1080});

  // sheets: lift off the screen in one eased move, light top to bottom
  const ex = q5(seg(t, tStd - 2, tEvery + 10));
  const lifts = SHEETS.map((_, k) => (k === 0 ? 0.25 : 1.0 + 0.62 * k) * ex);
  const gone = SHEETS.map((_, k) => (k === 0 ? 0 : cl(ex * 3 - 0.2 - k * 0.12)));
  const sheetLit = SHEETS.map((_, k) => (k === 0 ? 0 : sm(seg(t, tEvery - 4 + (k - 1) * 7, tEvery + 2 + (k - 1) * 7))) * (1 - 0.6 * sm(seg(t, tApp2 - 8, tApp2 + 6))));
  // the moving card: start (its own place) -> end (a slide to the screen's right side), then back again as the motion keeps going
  const DX = -3.4;
  const go = q5(seg(t, tCore - 2, tRest + 22)), back = q5(seg(t, tWhere - 10, 517));
  const mdx = DX * (go - back);
  const ghostA = sm(seg(t, tStarts - 12, tStarts + 4)) * (1 - sm(seg(t, tHw, tHw + 14)));
  const endA = sm(seg(t, tEnds - 12, tEnds + 4)) * (1 - sm(seg(t, tHw, tHw + 14)));
  const moverLit = sm(seg(t, tApp2 - 2, tApp2 + 8));

  // the diagram
  const FX = 1060;
  const nF = 12, fTick = (k: number) => tCore + 2 + k * ((tRest + 18 - tCore) / (nF - 1));
  const rowA = sm(seg(t, tCore - 8, tCore + 10));
  const rowOn = (k: number) => sm(seg(t, fTick(k) - 1, fTick(k) + 2)) * (1 - 0.75 * sm(seg(t, tWhere - 6, tWhere + 6)));
  const gpuA = sm(seg(t, tDed - 8, tDed + 10)), gpuOn = sm(seg(t, tHw - 6, tHw + 4)) * (0.75 + 0.25 * Math.exp(-Math.max(0, t - tHw) / 14));
  const appA = sm(seg(t, tRem - 8, tRem + 10));
  const srvA = sm(seg(t, tRender - 12, tRender + 6)), srvOn = sm(seg(t, tRender, tRender + 14));
  const srvFrames = (k: number) => { const per = 4.5, ph = (t - tRuns + 4) / per - k; return t < tRuns - 4 ? 0 : ph < 0 ? 0 : Math.exp(-((ph % 6) / 2.2)); };
  const busy = sm(seg(t, tWhere - 4, tWhere + 6));
  const plate1 = sm(seg(t, tFree - 12, tFree + 8)) * (1 - sm(seg(t, tLayer - 30, tLayer - 20)));
  const plate2 = sm(seg(t, tApp2, tApp2 + 16)) * (1 - sm(seg(t, tCore - 10, tCore - 2)));
  const plate3 = sm(seg(t, tCore, tCore + 16)) * (1 - sm(seg(t, tRem - 10, tRem - 2)));
  const plate4 = sm(seg(t, tRender + 2, tRender + 18));
  const layA = sm(seg(t, tLayer - 18, tLayer)) * (1 - sm(seg(t, tApp2 - 10, tApp2 - 2)));

  const sq = SHEETS.map((r, k) => quadOf(v, r, lifts[k], k === MOVER ? mdx : 0));
  const head = sq[1];
  const qS = quadOf(v, SHEETS[MOVER], lifts[MOVER]), qE = quadOf(v, SHEETS[MOVER], lifts[MOVER], DX);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={30} gy={46} /></Frame>
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={pose} fx={{dof: {range: 14, blur: 4}}} screen={<AppScreen gone={gone} scroll={44 * Math.sin(Math.PI * sm(seg(t, tSmooth - 6, tFree + 14)))} />} />
      <Frame W={W}>
        {ex > 0.003 ? (
          <div style={{position: 'absolute', inset: 0}}>
            <Sheet q={qS} r={SHEETS[MOVER]} k={MOVER} a={ghostA} lit={0} ghost />
            <Sheet q={qE} r={SHEETS[MOVER]} k={MOVER} a={endA} lit={0} ghost />
            {SHEETS.map((r, k) => <Sheet key={k} q={sq[k]} r={r} k={k} a={sm(ex * 3 - k * 0.1)} lit={k === MOVER ? Math.max(sheetLit[k], moverLit) : sheetLit[k]} />)}
          </div>
        ) : null}
        {/* ghost labels */}
        <Plate x={(qS[0].x + qS[1].x) / 2} y={Math.min(qS[0].y, qS[1].y) - 14} ox={0.5} oy={1} a={ghostA} title="start" size={30} />
        <Plate x={(qE[0].x + qE[1].x) / 2} y={Math.min(qE[0].y, qE[1].y) - 14} ox={0.5} oy={1} a={endA} title="end" size={30} />
        {/* 'Core Animation layer' on the first sheet only */}
        <Plate x={head[1].x + 80} y={head[1].y + 60} oy={0.5} ax={head[1].x - 8} ay={head[1].y + 8} a={layA} eyebrow="each view" title="Core Animation layer" size={34} color={CYAN} />
        <IllTag a={ex} />
        {/* the right-hand story */}
        <Plate x={FX} y={96} a={plate1} eyebrow="standard iPhone app" title="Smoothness, for free" size={42} color={CYAN} />
        <Plate x={FX} y={96} a={plate2} eyebrow="the app only sets" title="Where it starts and ends" size={42} color={CYAN} />
        <Plate x={FX} y={96} a={plate3} eyebrow="Core Animation" title="Does the rest, on the GPU" size={42} color={GPU} />
        <Plate x={FX} y={96} a={plate4} eyebrow="render server" title="Outside the app" size={42} color={CYAN} />
        <FrameRow x={FX} y={262} n={nF} on={rowOn} a={rowA} />
        <Caption x={FX} y={322} w={nF * 56 - 10} a={rowA} text="frames in between" />
        <Box x={FX} y={480} w={200} h={190} a={appA} border={busy > 0.5 ? 'rgba(255,199,102,0.6)' : 'rgba(255,255,255,0.16)'}>
          <div style={{position: 'absolute', left: 24, top: 22, display: 'grid', gridTemplateColumns: 'repeat(3, 30px)', gap: 10}}>
            {Array.from({length: 6}, (_, i) => <div key={i} style={{width: 30, height: 30, borderRadius: 8, background: i === 0 ? CPU : 'rgba(207,226,255,0.22)'}} />)}
          </div>
          <div style={{position: 'absolute', left: 24, bottom: 18, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK}}>App</div>
          <div style={{position: 'absolute', right: 16, bottom: 14}}><Spinner t={t} a={busy} /></div>
        </Box>
        <Server x={FX + 230} y={464} a={srvA} on={srvOn} frames={srvFrames} t={t} />
        <GpuTile x={FX + 480} y={480} a={gpuA} on={gpuOn} />
        <Caption x={FX} y={690} w={200} a={appA} text={busy > 0.5 ? 'app: busy' : 'app'} col={busy > 0.5 ? '#FFC766' : MUTE} />
        <Caption x={FX + 240} y={690} w={200} a={srvA} text="render server" col={srvOn > 0.5 ? CYAN : MUTE} />
        <Caption x={FX + 480} y={690} w={200} a={gpuA} text="GPU" col={GPU} />
        <Caption x={FX + 380} y={730} w={320} a={gpuA * (1 - srvA)} text="graphics hardware" col={MUTE} />
      </Frame>
      <Lens W={W} H={H} t={t} seed={606} />
    </div>
  );
};
void lerp;
