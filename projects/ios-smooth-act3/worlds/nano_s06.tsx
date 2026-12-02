// S06 "Older FinFET transistors gripped only three sides" - two cross-sections side by side (2D, extruded a little and
// turning identically), the gate sides fill in turn, leak dots step out under the FinFET's open side, one eased slide to
// the TSMC N2 vs N3E card (power bar into the 70-75 band), heat / speed icons, and the act's 8.3 ms timer.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {Backdrop, CYAN, FONT, Frame, GATE, GATE_HI, GOLD, GREEN, HIK, INK, IllTag, Lens, MONO, MUTE, OXIDE, Plate, Prism, SI_BULK, SI_SHEET, WrapSides, cl, io, lerp, out3, q5, seg, sm, tone, win, type Rect} from './nano_parts';
import {ActTimer} from './nano_timer';

const K = {older: 8, finfet: 18, gripped: 51, only: 60, three: 68, sides: 76, tighter: 114, grip: 122, leaks: 130, less: 138, same: 180, speed: 188, tsmc: 204,
  says: 225, n25: 244, n30: 260, percent: 268, power: 283, compared: 300, own: 324, n3: 332, nm: 340, process: 352, less2: 382, heat: 390, chip: 408, stays: 414, fast: 423,
  frames: 450, stay: 464, time: 476};

// ---- camera: one eased move per phrase, slow dolly between (scale about a focus point) ------------------------
type C = {fx: number; fy: number; s: number};
const STOPS: [number, number, C][] = [
  [K.finfet, 30, {fx: 820, fy: 500, s: 1.06}],
  [K.tighter - 4, 28, {fx: 1100, fy: 500, s: 1.06}],
  [K.same - 8, 40, {fx: 960, fy: 500, s: 1.0}],
  [K.less2 - 4, 30, {fx: 1090, fy: 520, s: 1.04}],
  [K.frames - 12, 30, {fx: 960, fy: 500, s: 0.985}],
];
const camAt = (t: number): C => {
  let c: C = {fx: 960, fy: 500, s: 1};
  for (const [at, d, k] of STOPS) {
    const p = q5(seg(t, at, at + d));
    c = {fx: lerp(c.fx, k.fx, p), fy: lerp(c.fy, k.fy, p), s: lerp(c.s, k.s, p)};
  }
  return {...c, s: c.s * (1 + 0.00006 * t)};
};

// ---- the two cross-sections ------------------------------------------------------------------------------------
const BASE = 650;
const Dot: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => a <= 0.003 ? null : <circle cx={x} cy={y} r={9} fill="#B4C0D2" opacity={a} />;
const GateNum: React.FC<{x: number; y: number; n: number; a: number}> = ({x, y, n, a}) => a <= 0.003 ? null : (
  <g opacity={a} transform={`translate(${x},${y}) scale(${0.7 + 0.3 * out3(a)})`}>
    <circle r={21} fill="#14110A" />
    <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill={GATE_HI}>{n}</text>
  </g>
);

const FinFET: React.FC<{t: number; cx: number; ex: number; ey: number; dim: number}> = ({t, cx, ex, ey, dim}) => {
  const b = BASE, fw = 36, ft = b - 300, ox = b - 70;
  const pl = q5(seg(t, K.gripped + 2, K.gripped + 14)), pt = q5(seg(t, K.only + 2, K.only + 14)), pr = q5(seg(t, K.three, K.three + 12));
  const gL: Rect = {x: cx - 200, y: ft, w: 200 - fw, h: (ox - ft)}, gT: Rect = {x: cx - 200, y: ft - 80, w: 400, h: 80}, gR: Rect = {x: cx + fw, y: ft, w: 200 - fw, h: ox - ft};
  const leak = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g opacity={1 - 0.5 * dim}>
      <Prism r={{x: cx - 260, y: b, w: 520, h: 110}} fill={SI_BULK} top={tone(SI_BULK, 0.18)} side={tone(SI_BULK, -0.35)} ex={ex} ey={ey} />
      <Prism r={{x: cx - 260, y: ox, w: 260 - fw, h: 70}} fill={OXIDE} top="#2C3A50" side="#121A26" ex={ex} ey={ey} />
      <Prism r={{x: cx + fw, y: ox, w: 260 - fw, h: 70}} fill={OXIDE} top="#2C3A50" side="#121A26" ex={ex} ey={ey} />
      {/* the gate's place, outlined until it fills */}
      <rect x={cx - 200} y={ft - 80} width={400} height={ox - ft + 80} fill="rgba(242,207,131,0.05)" stroke="rgba(242,207,131,0.35)" strokeWidth={2} />
      {/* the fin (one tall silicon ridge, rooted in the substrate) */}
      <Prism r={{x: cx - fw, y: ft, w: 2 * fw, h: b - ft + 4}} fill={SI_SHEET} top={tone(SI_SHEET, 0.3)} side={tone(SI_SHEET, -0.3)} ex={ex} ey={ey} rx={4} />
      {/* gate: left side grows up from the oxide, the top grows across, the right side grows down */}
      <Prism r={{x: gL.x, y: gL.y + gL.h * (1 - pl), w: gL.w, h: gL.h * pl}} fill={GATE} ex={0} ey={0} />
      <Prism r={{x: gT.x, y: gT.y, w: gT.w * pt, h: gT.h}} fill={GATE} top={tone(GATE, 0.25)} side={pt > 0.99 ? tone(GATE, -0.3) : undefined} ex={ex} ey={ey} />
      <Prism r={{x: gR.x, y: gR.y, w: gR.w, h: gR.h * pr}} fill={GATE} side={tone(GATE, -0.3)} ex={ex} ey={ey} />
      {/* high-k lining on the three gated faces */}
      <rect x={cx - fw - 5} y={ft - 5 + (ox - ft) * (1 - pl)} width={5} height={(ox - ft + 5) * pl} fill={HIK} />
      <rect x={cx - fw - 5} y={ft - 5} width={(2 * fw + 10) * pt} height={5} fill={HIK} />
      <rect x={cx + fw} y={ft - 5} width={5} height={(ox - ft + 5) * pr} fill={HIK} />
      <rect x={cx - fw} y={ft} width={2 * fw} height={70} rx={4} fill="rgba(255,255,255,0.10)" />
      <GateNum x={cx - 118} y={ft + 115} n={1} a={sm((t - K.gripped - 6) / 6)} />
      <GateNum x={cx} y={ft - 40} n={2} a={sm((t - K.only - 6) / 6)} />
      <GateNum x={cx + 118} y={ft + 115} n={3} a={sm((t - K.three - 4) / 6)} />
      {/* leak dots step out under the open side, one by one */}
      {leak.map((i) => {
        const at = K.leaks - 2 + i * 5, k = sm((t - at) / 6), drift = 12 * sm((t - at) / 30);
        return <Dot key={i} x={cx + (i % 2 ? 22 : -22) * (0.4 + 0.15 * i)} y={b + 16 + i * 14 + drift} a={k} />;
      })}
    </g>
  );
};

const GAA: React.FC<{t: number; cx: number; ex: number; ey: number; dim: number}> = ({t, cx, ex, ey, dim}) => {
  const b = BASE, ox = b - 40, sw = 170, sh = 32;
  const sheets: Rect[] = [0, 1, 2].map((i) => ({x: cx - sw / 2, y: ox - 92 - i * 84, w: sw, h: sh}));
  const st = (at: number) => seg(t, at, at + 5);
  const p: [number, number, number, number] = [st(K.tighter - 2), st(K.tighter + 2), st(K.tighter + 6), st(K.tighter + 10)];
  const fill = sm((t - (K.grip)) / 10);
  const top = ox - 92 - 2 * 84 - 70;
  return (
    <g opacity={1 - 0.5 * dim}>
      <Prism r={{x: cx - 260, y: b, w: 520, h: 110}} fill={SI_BULK} top={tone(SI_BULK, 0.18)} side={tone(SI_BULK, -0.35)} ex={ex} ey={ey} />
      <Prism r={{x: cx - 260, y: ox, w: 520, h: 40}} fill={OXIDE} top="#2C3A50" side="#121A26" ex={ex} ey={ey} />
      <rect x={cx - 200} y={top} width={400} height={ox - top} fill="rgba(242,207,131,0.05)" stroke="rgba(242,207,131,0.35)" strokeWidth={2} />
      <Prism r={{x: cx - 200, y: top, w: 400, h: ox - top}} fill={GATE} top={tone(GATE, 0.25)} side={tone(GATE, -0.3)} ex={ex} ey={ey} opacity={fill} />
      {sheets.map((r, i) => (
        <g key={i}>
          <WrapSides r={r} g={16} p={p} color={GATE_HI} />
          <rect x={r.x - 4} y={r.y - 4} width={r.w + 8} height={r.h + 8} rx={6} fill={HIK} opacity={0.3 + 0.6 * cl(p[0] * 2)} />
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={5} fill={SI_SHEET} />
          <rect x={r.x} y={r.y} width={r.w} height={r.h * 0.35} rx={5} fill="rgba(255,255,255,0.16)" />
        </g>
      ))}
      <Dot x={cx + 10} y={b + 30 + 8 * sm((t - K.less) / 30)} a={0.45 * sm((t - K.less - 4) / 8)} />
    </g>
  );
};

// ---- the TSMC card ---------------------------------------------------------------------------------------------
const Thermo: React.FC<{t: number}> = ({t}) => {
  const lvl = 0.78 - 0.16 * q5(seg(t, K.heat - 6, K.heat + 2)) - 0.16 * q5(seg(t, K.heat + 6, K.heat + 14));
  const x = 70, y0 = 30, h = 150;
  return (
    <svg width={140} height={230}>
      <rect x={x - 16} y={y0} width={32} height={h + 10} rx={16} fill="#0A0F1C" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
      <circle cx={x} cy={y0 + h + 22} r={28} fill="#0A0F1C" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
      <circle cx={x} cy={y0 + h + 22} r={20} fill="#F0A060" />
      <rect x={x - 8} y={y0 + 8 + (h - 8) * (1 - lvl)} width={16} height={(h - 8) * lvl + 20} rx={8} fill="#F0A060" />
      {[0.2, 0.4, 0.6, 0.8].map((q) => <rect key={q} x={x + 22} y={y0 + 8 + (h - 8) * (1 - q) - 1.5} width={16} height={3} fill="rgba(255,255,255,0.45)" />)}
    </svg>
  );
};
const Gauge: React.FC<{t: number}> = ({t}) => {
  const k = q5(seg(t, K.chip - 4, K.chip + 16));
  const ang = lerp(-90, 38, k) + 1.2 * Math.sin(t * 0.21) * sm((t - K.chip - 16) / 10) * 0;
  const cx = 110, cy = 140, r = 90;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  return (
    <svg width={220} height={170}>
      <path d={arc(-90, 90)} fill="none" stroke="#0A0F1C" strokeWidth={20} strokeLinecap="round" />
      <path d={arc(-90, 90)} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={22} strokeLinecap="round" opacity={0.5} />
      <path d={arc(-90, ang)} fill="none" stroke={CYAN} strokeWidth={16} strokeLinecap="round" />
      <g transform={`rotate(${ang} ${cx} ${cy})`}>
        <rect x={cx - 4} y={cy - r + 14} width={8} height={r - 14} rx={4} fill={INK} />
      </g>
      <circle cx={cx} cy={cy} r={12} fill={INK} />
    </svg>
  );
};

const Card: React.FC<{t: number; x: number}> = ({t, x}) => {
  const L = 640;
  const n2 = 1 - 0.275 * out3(seg(t, K.n25 - 2, K.percent + 4));
  const band = sm((t - K.n25) / 8);
  const r25 = Math.round(25 * out3(seg(t, K.n25 - 2, K.n25 + 10)));
  const r30 = Math.round(25 + 5 * out3(seg(t, K.n30 - 2, K.n30 + 8)));
  const showTo = sm((t - K.n30 + 4) / 6);
  const hi3 = sm((t - K.n3) / 8);
  const row = (at: number) => sm((t - at) / 8);
  return (
    <div style={{position: 'absolute', left: x, top: 214, width: 1420, height: 600, borderRadius: 20, background: 'rgba(9,12,19,0.92)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 52, top: 40, fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.16em', color: CYAN, opacity: row(K.tsmc - 4)}}>TSMC N2 VS N3E</div>
      <div style={{position: 'absolute', left: 52, top: 80, fontFamily: FONT, fontWeight: 700, fontSize: 52, color: INK, opacity: row(K.same - 6)}}>same speed</div>
      {/* power bars */}
      <div style={{position: 'absolute', left: 52, top: 192, fontFamily: MONO, fontWeight: 600, fontSize: 24, letterSpacing: '0.16em', color: MUTE, opacity: row(K.tsmc)}}>POWER USED</div>
      {[{lab: 'N3E', y: 240, len: 1, col: '#6D7787', at: K.says + 4}, {lab: 'N2', y: 318, len: n2, col: GREEN, at: K.says + 10}].map((r) => (
        <div key={r.lab} style={{position: 'absolute', left: 52, top: r.y, display: 'flex', alignItems: 'center', opacity: row(K.tsmc + (r.lab === 'N2' ? 6 : 0))}}>
          <div style={{width: 110, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: r.lab === 'N3E' ? lerpCol(hi3) : INK}}>{r.lab}</div>
          <div style={{width: L, height: 44, position: 'relative', borderRadius: 9, background: 'rgba(255,255,255,0.05)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.08)'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: L * r.len * out3(row(r.at)), borderRadius: 9, background: `linear-gradient(180deg, ${r.col}, ${r.col}AA)`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)'}} />
          </div>
        </div>
      ))}
      {/* the 70-75 band (where N2 lands) and the 100 mark */}
      <div style={{position: 'absolute', left: 52 + 110 + L * 0.7, top: 304, width: L * 0.05, height: 72, borderRadius: 4, background: 'rgba(53,224,138,0.16)', border: '2px solid rgba(53,224,138,0.75)', opacity: band}} />
      <div style={{position: 'absolute', left: 52 + 110 + L * 0.725, top: 386, transform: 'translateX(-50%)', fontFamily: MONO, fontWeight: 600, fontSize: 22, color: GREEN, opacity: band, whiteSpace: 'nowrap'}}>70-75</div>
      <div style={{position: 'absolute', left: 52 + 110 + L, top: 386, transform: 'translateX(-50%)', fontFamily: MONO, fontWeight: 600, fontSize: 22, color: MUTE, opacity: row(K.says + 8)}}>100</div>
      {/* readout */}
      <div style={{position: 'absolute', left: 52, top: 436, display: 'flex', alignItems: 'baseline', gap: 18, opacity: row(K.n25 - 2)}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: GREEN, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
          &#8722;{r25}<span style={{opacity: showTo}}> to {r30} %</span>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: INK, opacity: sm((t - K.power) / 6)}}>power</div>
      </div>
      {/* footnote */}
      <div style={{position: 'absolute', left: 52, bottom: 30, fontFamily: FONT, fontWeight: 500, fontSize: 26, color: MUTE, opacity: row(K.compared), whiteSpace: 'nowrap'}}>
        N3E = TSMC&#8217;s <span style={{color: hi3 > 0.5 ? INK : MUTE, fontWeight: hi3 > 0.5 ? 700 : 500}}>3 nm</span> process. Source: TSMC, via Tom&#8217;s Hardware
      </div>
      {/* heat + speed */}
      <div style={{position: 'absolute', left: 1000, top: 40, width: 1, height: 470, background: 'rgba(255,255,255,0.1)', opacity: row(K.less2 - 6)}} />
      <div style={{position: 'absolute', left: 1040, top: 40, display: 'flex', alignItems: 'center', gap: 10, opacity: row(K.less2 - 4), transform: `translateY(${(1 - out3(row(K.less2 - 4))) * 14}px)`}}>
        <Thermo t={t} />
        <div>
          <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: '#F0A060'}}>LESS</div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK}}>heat</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 1030, top: 290, display: 'flex', alignItems: 'center', gap: 4, opacity: row(K.chip - 6), transform: `translateY(${(1 - out3(row(K.chip - 6))) * 14}px)`}}>
        <Gauge t={t} />
        <div>
          <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: CYAN}}>STAYS</div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, opacity: sm((t - K.fast + 2) / 6)}}>fast</div>
        </div>
      </div>
    </div>
  );
};
const lerpCol = (k: number) => (k > 0.5 ? INK : '#9AA4B4');

export const S06: React.FC<SceneProps> = ({t, W}) => {
  const c = camAt(t);
  const slide = io(seg(t, K.same - 8, K.same + 32));
  const turn = sm(t / 300);
  const ex = lerp(64, 30, turn), ey = lerp(-34, -44, turn);
  const fin = t < K.tighter - 4 ? 0 : sm((t - K.tighter + 4) / 12) * 0.35;
  const gaaDim = t < K.finfet ? 0 : (1 - sm((t - K.tighter + 6) / 10)) * sm((t - K.finfet) / 10);
  const pairA = 1 - sm((t - K.same) / 22);
  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gx={50} gy={50} a={0.28} />
        <div style={{position: 'absolute', inset: 0, transform: `translate(960px, 540px) scale(${c.s}) translate(${-c.fx}px, ${-c.fy}px)`, transformOrigin: '0 0'}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${-1500 * slide}px)`, opacity: pairA}}>
            <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <FinFET t={t} cx={560} ex={ex} ey={ey} dim={fin} />
              <GAA t={t} cx={1360} ex={ex} ey={ey} dim={gaaDim} />
            </svg>
            <Plate x={560} y={232} a={sm((t - K.finfet) / 8)} eyebrow="older" title="FinFET" color={MUTE} size={42} dim={fin} />
            <Plate x={400} y={790} ox={0.5} oy={0} ax={560} ay={BASE - 30} a={sm((t - K.sides) / 8)} title="bottom: no gate" size={30} color={MUTE} />
            <Plate x={1360} y={232} a={sm((t - K.less) / 8)} eyebrow="GAA" title="less leakage" color={GREEN} size={42} />
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${1500 * (1 - slide)}px)`, opacity: sm((t - K.same + 4) / 16)}}>
            <Card t={t} x={250} />
          </div>
        </div>
        <ActTimer t={t} at={K.frames - 10} start={K.frames} stop={K.time - 4} left={0.36} tick={K.time} y={92} w={1000} scale={0.8} />
        <Lens W={1920} H={1080} t={t} seed={61} />
        <IllTag right a={(1 - sm((t - K.same) / 14)) * sm(t / 8)} />
      </Frame>
    </AbsoluteFill>
  );
};
void GOLD; void win;
