// S07 "How small?" - one continuous eased zoom down in log space through one world drawn in nanometres: a human hair
// shown lengthwise (a thick strand across the frame, covered in overlapping cuticle scales), a red blood cell at the hair's edge, a flu virus at the cell's rim, a row of gates (S05's device in
// miniature, top view) beside the virus. A solid scale bar near the bottom follows the subject and becomes the bracket
// between two gates. Readouts land as rungs in one column on the right. Numbers: only the voiced ones.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../../../src/kit/types';
import {Backdrop, CYAN, FONT, Frame, GATE, GOLD, INK, Lens, MONO, MUTE, Plate, SI_SHEET, cl, lerp, out3, seg, sm, win} from './nano_parts';

const K = {how: 8, small: 16, human: 46, hair: 56, n80k: 78, nm: 100, wide: 116, red: 146, blood: 154, cell: 162, n7k: 187, flu: 222, virus: 230, n100: 250,
  switches: 277, sit: 289, tens: 302, nm2: 315, apart: 330, two: 368, nanometer: 374, gens: 408, name: 427, not: 437, length: 446, measure: 460};

// ---- the world (nm) ----------------------------------------------------------------------------------------------
type P2 = [number, number];
const HAIR_R = 40000;
const RBC: P2 = [46200, 6000], RBC_R = 3500;
// the hair runs diagonally (lower left -> upper right on screen); HD = along the strand, HN = across it (toward the
// lower-right edge, where the cell sits 1,200 nm off the cuticle)
const HANG = -55;
const HD: P2 = [Math.cos((HANG * Math.PI) / 180), Math.sin((HANG * Math.PI) / 180)];
const HN: P2 = [-HD[1], HD[0]];
const HA: P2 = [RBC[0] - (HAIR_R + RBC_R + 1200) * HN[0], RBC[1] - (HAIR_R + RBC_R + 1200) * HN[1]];
const onAxis = (u: number, v = 0): P2 => [HA[0] + u * HD[0] + v * HN[0], HA[1] + u * HD[1] + v * HN[1]];
const BAR_Q = onAxis(-16200);
const CUT_SP = 6200;
const VA = (25 * Math.PI) / 180;
const VIR: P2 = [RBC[0] + (RBC_R + 70) * Math.cos(VA), RBC[1] + (RBC_R + 70) * Math.sin(VA)];
const VIR_R = 50;
const PITCH = 45, GL = 16, NG = 6;
const ROW_X0 = VIR[0] + 105, ROW_Y = VIR[1] + 8;
const gateX = (i: number) => ROW_X0 + i * PITCH;

// ---- camera: log-width keys, monotone cubic in time (never stops between levels); centre zooms toward each key ----
const S: P2 = [760, 430];
const KEYS: {t: number; w: number; c: P2}[] = [
  {t: -6, w: 180000, c: HA},
  {t: 128, w: 150000, c: onAxis(-3000, 2500)},
  {t: 196, w: 16000, c: [44000, 5000]},
  {t: 262, w: 820, c: VIR},
  {t: 336, w: 730, c: [VIR[0] + 140, VIR[1] + 20]},
  {t: 490, w: 690, c: [VIR[0] + 145, VIR[1] + 22]},
];
const LW = KEYS.map((k) => Math.log10(k.w));
const TAN = (() => {
  const n = KEYS.length, d: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((LW[i + 1] - LW[i]) / (KEYS[i + 1].t - KEYS[i].t));
  m.push(0);
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(0);
  return m;
})();
const view = (t: number): {w: number; c: P2} => {
  const tt = Math.max(KEYS[0].t, Math.min(KEYS[KEYS.length - 1].t, t));
  let i = 0;
  while (i < KEYS.length - 2 && tt > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], h = b.t - a.t, s = (tt - a.t) / h;
  const h00 = 2 * s ** 3 - 3 * s * s + 1, h10 = s ** 3 - 2 * s * s + s, h01 = -2 * s ** 3 + 3 * s * s, h11 = s ** 3 - s * s;
  const lw = h00 * LW[i] + h10 * h * TAN[i] + h01 * LW[i + 1] + h11 * h * TAN[i + 1];
  const w = Math.pow(10, lw);
  const f = (w - b.w) / (a.w - b.w);
  return {w, c: [b.c[0] + (a.c[0] - b.c[0]) * f, b.c[1] + (a.c[1] - b.c[1]) * f]};
};

const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/** one cuticle scale edge (row j): a ragged, slightly arched line across the strand, in strand coords (u along, v across) */
const cuticleRow = (j: number) => {
  const r = rnd(9173 + j * 7919);
  const u0 = j * CUT_SP + (r() - 0.5) * 1400, arch = 700 + r() * 900, tilt = (r() - 0.5) * 0.12;
  const pts: P2[] = [];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const v = -HAIR_R + (2 * HAIR_R * i) / N;
    const q = v / HAIR_R;
    pts.push([u0 + arch * (1 - q * q) + tilt * v + (i === 0 || i === N ? 0 : (r() - 0.5) * 520), v]);
  }
  return {u0, pts, tone: r()};
};
const poly = (pts: P2[]) => pts.map(([x, y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join(' ');
const shift = (pts: P2[], du: number) => pts.map(([x, y]) => [x + du, y] as P2).reverse();
const MEMB = (() => { const r = rnd(11), o: {x: number; y: number; s: number}[] = []; for (let i = 0; i < 160; i++) { const th = VA + (r() - 0.5) * 0.34, rr = RBC_R - 20 - r() * 520; o.push({x: RBC[0] + rr * Math.cos(th), y: RBC[1] + rr * Math.sin(th), s: 7 + r() * 9}); } return o; })();

const fmt = (v: number) => Math.round(v).toLocaleString('en-US');

/** a rung of the readout column */
const Rung: React.FC<{t: number; at: number; y: number; eyebrow: string; title: string; sub?: string; dim: number; color?: string}> = ({t, at, y, eyebrow, title, sub, dim, color = CYAN}) => (
  <Plate x={1450} y={y} ox={0} oy={0} a={sm((t - at) / 9)} eyebrow={eyebrow} title={title} sub={sub} dim={dim} color={color} size={38} minW={330} />
);

export const S07: React.FC<SceneProps> = ({t, W}) => {
  const {w, c} = view(t);
  const k = 1920 / w;
  const X = (x: number) => S[0] + (x - c[0]) * k, Y = (y: number) => S[1] + (y - c[1]) * k;
  const inView = (x: number, y: number, r: number) => X(x) + r * k > -200 && X(x) - r * k < 2120 && Y(y) + r * k > -200 && Y(y) - r * k < 1280;

  // hair: the strand's u range that covers the screen, and the scale rows in it
  const corners: P2[] = [[-200, -200], [2120, -200], [-200, 1280], [2120, 1280]].map(([sx, sy]) => [c[0] + (sx - S[0]) / k, c[1] + (sy - S[1]) / k]);
  const us = corners.map(([x, y]) => (x - HA[0]) * HD[0] + (y - HA[1]) * HD[1]);
  const vs = corners.map(([x, y]) => (x - HA[0]) * HN[0] + (y - HA[1]) * HN[1]);
  const uMin = Math.min(...us) - CUT_SP, uMax = Math.max(...us) + CUT_SP;
  const hairOn = w > 2500 && Math.min(...vs) < HAIR_R + 2000 && Math.max(...vs) > -HAIR_R - 2000;
  const rows = hairOn ? Array.from({length: Math.ceil(uMax / CUT_SP) - Math.floor(uMin / CUT_SP) + 1}, (_, i) => cuticleRow(Math.floor(uMin / CUT_SP) + i)) : [];
  const hairOutline = (u0: number, u1: number): P2[] => {
    const top: P2[] = [], bot: P2[] = [];
    for (const row of rows) {
      const e0 = row.pts[0][0], e1 = row.pts[row.pts.length - 1][0];
      top.push([e0 - CUT_SP * 0.55, -HAIR_R], [e0 - 260, -HAIR_R - 330 - 160 * row.tone], [e0 + 40, -HAIR_R]);
      bot.push([e1 - CUT_SP * 0.55, HAIR_R], [e1 - 260, HAIR_R + 330 + 160 * row.tone], [e1 + 40, HAIR_R]);
    }
    return [[u0, -HAIR_R], ...top, [u1, -HAIR_R], [u1, HAIR_R], ...bot.reverse(), [u0, HAIR_R]];
  };
  // red blood cell
  const rx = X(RBC[0]), ry = Y(RBC[1]), rr = RBC_R * k;
  const rbcA = sm((t - 120) / 30);
  // virus
  const vx = X(VIR[0]), vy = Y(VIR[1]), vr = VIR_R * k;
  const virA = sm((t - 196) / 24);
  // gates
  const gateA = sm((t - (K.switches - 22)) / 18);
  const gk = (i: number) => sm((t - (K.switches - 14 + i * 3)) / 8);

  // scale bar: follows the current subject, then becomes the bracket between gate 2 and gate 3
  const ph1 = sm((t - 140) / 50), ph2 = sm((t - 208) / 46), ph3 = sm((t - 280) / 30);
  const lenNm = Math.pow(10, lerp(lerp(lerp(Math.log10(80000), Math.log10(7000), ph1), Math.log10(100), ph2), Math.log10(PITCH), ph3));
  const restX = X(lerp(lerp(RBC[0], VIR[0], ph2), (gateX(2) + gateX(3)) / 2, ph3));
  const restY = lerp(752, Y(ROW_Y) + 105 * k, ph3);
  const barLen = lenNm * k;
  const barX = lerp(X(BAR_Q[0]), restX, ph1), barY = lerp(Y(BAR_Q[1]), restY, ph1);
  const barAng = (HANG + 90) * (1 - ph1);
  // the label sits beside the tilted bar (off it, along the strand), then above the level bar
  const labX = barX + 86 * HD[0] * (1 - ph1), labY = barY + 86 * HD[1] * (1 - ph1) + 26 * (1 - ph1);
  const barA = sm((t - K.hair - 6) / 12);
  const barLab = t < 170 ? 'hair width' : t < 236 ? 'one cell' : t < 292 ? 'one virus' : 'tens of nm';

  // 2 nm ruler: slides in next to the gates, matches nothing, fades on 'not a length you can measure'
  const rulA = sm((t - K.nanometer) / 10) * (1 - sm((t - K.length) / 16));
  const rulX = lerp(X(gateX(NG - 1) + 90), X(gateX(4) + GL + (PITCH - GL) / 2 - 1), out3(seg(t, K.nanometer, K.nanometer + 30)));
  const rulY = Y(ROW_Y) + 105 * k;

  const roll = (at: number, to: number, d = 22) => to * out3(seg(t, at - 4, at + d));
  const dimAfter = (at: number) => 0.85 * sm((t - at) / 10);

  return (
    <AbsoluteFill style={{background: '#03050A', overflow: 'hidden'}}>
      <Frame W={W}>
        <Backdrop gx={38} gy={44} a={0.3} />
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            {/* across the strand (local y = -R .. R): near-monochrome grey-brown */}
            <linearGradient id="s7hair" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-HAIR_R} y2={HAIR_R}>
              <stop offset="0" stopColor="#2B2521" />
              <stop offset="0.12" stopColor="#3C342D" />
              <stop offset="0.34" stopColor="#564A3F" />
              <stop offset="0.55" stopColor="#40372F" />
              <stop offset="0.85" stopColor="#2A2420" />
              <stop offset="1" stopColor="#3A322B" />
            </linearGradient>
            <linearGradient id="s7shade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-HAIR_R} y2={HAIR_R}>
              <stop offset="0" stopColor="#07090D" stopOpacity="0.55" />
              <stop offset="0.16" stopColor="#07090D" stopOpacity="0.1" />
              <stop offset="0.3" stopColor="#FFF4E6" stopOpacity="0.06" />
              <stop offset="0.5" stopColor="#07090D" stopOpacity="0" />
              <stop offset="0.86" stopColor="#07090D" stopOpacity="0.35" />
              <stop offset="0.975" stopColor="#07090D" stopOpacity="0.28" />
              <stop offset="0.993" stopColor="#E8DCCB" stopOpacity="0.22" />
              <stop offset="1" stopColor="#E8DCCB" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="s7lip" x1="1" x2="0" y1="0" y2="0">
              <stop offset="0" stopColor="#D8C8B4" stopOpacity="0.2" />
              <stop offset="0.25" stopColor="#B8A690" stopOpacity="0.08" />
              <stop offset="1" stopColor="#B8A690" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="s7shd" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#050608" stopOpacity="0.55" />
              <stop offset="1" stopColor="#050608" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="s7rbc" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#8E3A44" />
              <stop offset="0.45" stopColor="#A2434E" />
              <stop offset="0.8" stopColor="#B9535C" />
              <stop offset="0.93" stopColor="#A84651" />
              <stop offset="1" stopColor="#7A2E38" />
            </radialGradient>
            <radialGradient id="s7vir" cx="0.4" cy="0.36" r="0.7">
              <stop offset="0" stopColor="#B7C8D8" />
              <stop offset="1" stopColor="#5E7286" />
            </radialGradient>
          </defs>
          {/* ---- the hair, lengthwise: cuticle scales over a round strand, a studio rim on the lower-right edge ---- */}
          {hairOn ? (
            <g transform={`translate(${X(HA[0])} ${Y(HA[1])}) rotate(${HANG}) scale(${k})`}>
              {/* the strand's silhouette: each scale's free edge lifts a little where it turns away */}
              <polygon points={poly(hairOutline(uMin, uMax))} fill="url(#s7hair)" />
              {/* faint lengthwise striations */}
              {[-0.72, -0.5, -0.31, -0.12, 0.08, 0.27, 0.46, 0.66].map((q, i) => (
                <line key={`st${i}`} x1={uMin} x2={uMax} y1={q * HAIR_R} y2={q * HAIR_R + 300} stroke={i % 2 ? '#B9A894' : '#14110E'} strokeOpacity={0.07} strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              {rows.map((row) => (
                <g key={`cu${row.u0}`}>
                  {/* the plate surface: a lit lip rising to the free edge, a small shadow cast onto the plate below */}
                  <polygon points={poly([...row.pts, ...shift(row.pts, -2600)])} fill="url(#s7lip)" opacity={0.55 + 0.45 * row.tone} />
                  <polygon points={poly([...row.pts, ...shift(row.pts, 900)])} fill="url(#s7shd)" />
                  <polyline points={poly(row.pts)} fill="none" stroke="#C9BAA6" strokeOpacity={0.32 + 0.2 * row.tone} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
                </g>
              ))}
              {/* the cylinder's shading over the scales, and the rim light */}
              <polygon points={poly(hairOutline(uMin, uMax))} fill="url(#s7shade)" />
              <line x1={uMin} x2={uMax} y1={HAIR_R + 120} y2={HAIR_R + 120} stroke="#E4D8C8" strokeOpacity={0.5} strokeWidth={2.2} vectorEffect="non-scaling-stroke" />
              <line x1={uMin} x2={uMax} y1={-HAIR_R - 60} y2={-HAIR_R - 60} stroke="#A89A88" strokeOpacity={0.16} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </g>
          ) : null}
          {/* ---- red blood cell ---- */}
          {rbcA > 0.003 && inView(RBC[0], RBC[1], RBC_R) ? (
            <g opacity={rbcA}>
              <circle cx={rx} cy={ry} r={rr} fill="url(#s7rbc)" />
              <ellipse cx={rx - rr * 0.12} cy={ry - rr * 0.16} rx={rr * 0.5} ry={rr * 0.34} fill="rgba(255,220,220,0.08)" />
              {k > 0.4 ? MEMB.map((q, i) => <circle key={i} cx={X(q.x)} cy={Y(q.y)} r={q.s * k} fill="#C76A72" opacity={0.5 * sm((k - 0.4) / 1.2)} />) : null}
            </g>
          ) : null}
          {/* ---- flu virus ---- */}
          {virA > 0.003 && vr > 0.6 ? (
            <g opacity={virA}>
              {Array.from({length: 36}, (_, i) => {
                const th = (i / 36) * Math.PI * 2 + 0.05, r0 = vr * 0.98, r1 = vr + 13 * k;
                const x0 = vx + r0 * Math.cos(th), y0 = vy + r0 * Math.sin(th), x1 = vx + r1 * Math.cos(th), y1 = vy + r1 * Math.sin(th);
                return (
                  <g key={i}>
                    <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#C9D6E2" strokeWidth={Math.max(1, 3.2 * k)} strokeLinecap="round" />
                    <circle cx={x1} cy={y1} r={Math.max(0.8, (i % 3 ? 3.2 : 4.2) * k)} fill={i % 3 ? '#D9E4EE' : '#A9C4D4'} />
                  </g>
                );
              })}
              <circle cx={vx} cy={vy} r={vr} fill="url(#s7vir)" />
              <circle cx={vx} cy={vy} r={vr * 0.88} fill="none" stroke="#3E5266" strokeWidth={Math.max(1, 2 * k)} opacity={0.7} />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const th = i * 0.8 + 0.4, rr2 = vr * (0.2 + 0.11 * (i % 4));
                return <ellipse key={i} cx={vx + rr2 * Math.cos(th)} cy={vy + rr2 * Math.sin(th)} rx={9 * k} ry={4 * k} transform={`rotate(${i * 47} ${vx + rr2 * Math.cos(th)} ${vy + rr2 * Math.sin(th)})`} fill="#41566B" opacity={0.75} />;
              })}
            </g>
          ) : null}
          {/* ---- row of gates (top view of S05's device, in miniature) ---- */}
          {gateA > 0.003 ? (
            <g opacity={gateA}>
              <rect x={X(ROW_X0 - 34)} y={Y(ROW_Y - 92)} width={(NG - 1) * PITCH * k + (GL + 68) * k} height={184 * k} rx={10 * k} fill="#121926" stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} />
              <rect x={X(ROW_X0 - 24)} y={Y(ROW_Y - 16)} width={((NG - 1) * PITCH + GL + 48) * k} height={32 * k} rx={4 * k} fill={SI_SHEET} />
              <rect x={X(ROW_X0 - 24)} y={Y(ROW_Y - 16)} width={((NG - 1) * PITCH + GL + 48) * k} height={10 * k} rx={4 * k} fill="rgba(255,255,255,0.16)" />
              {Array.from({length: NG - 1}, (_, i) => (
                <rect key={`c${i}`} x={X(gateX(i) + GL + (PITCH - GL) / 2 - 7)} y={Y(ROW_Y - 7)} width={14 * k} height={14 * k} rx={2 * k} fill="#C07A44" opacity={gk(i)} />
              ))}
              {Array.from({length: NG}, (_, i) => (
                <g key={i} opacity={gk(i)}>
                  <rect x={X(gateX(i))} y={Y(ROW_Y - 75)} width={GL * k} height={150 * k} rx={3 * k} fill={GATE} />
                  <rect x={X(gateX(i))} y={Y(ROW_Y - 75)} width={GL * k * 0.4} height={150 * k} rx={3 * k} fill="rgba(255,255,255,0.22)" />
                </g>
              ))}
            </g>
          ) : null}
          {/* ---- scale bar -> bracket ---- */}
          {barA > 0.003 ? (
            <g opacity={barA} transform={`rotate(${barAng} ${barX} ${barY})`}>
              <rect x={barX - barLen / 2} y={barY - 5} width={barLen} height={10} rx={3} fill={INK} />
              <rect x={barX - barLen / 2 - 3} y={barY - 18} width={6} height={36} rx={2} fill={INK} />
              <rect x={barX + barLen / 2 - 3} y={barY - 18} width={6} height={36} rx={2} fill={INK} />
            </g>
          ) : null}
          {/* ---- the 2 nm ruler ---- */}
          {rulA > 0.003 ? (
            <g opacity={rulA}>
              <rect x={rulX} y={rulY - 4} width={Math.max(2, 2 * k)} height={8} fill={GOLD} />
              <rect x={rulX - 2} y={rulY - 14} width={3} height={28} fill={GOLD} />
              <rect x={rulX + Math.max(2, 2 * k) - 1} y={rulY - 14} width={3} height={28} fill={GOLD} />
            </g>
          ) : null}
        </svg>
        {/* bar label: a small plate centred above the bar */}
        {barA > 0.003 ? (
          <div style={{position: 'absolute', left: labX, top: labY - 30, transform: 'translate(-50%, -100%)', opacity: barA * (t > 160 && t < 182 ? 0.4 : t > 226 && t < 244 ? 0.4 : t > 284 && t < 300 ? 0.4 : 1),
                       padding: '4px 14px', borderRadius: 8, background: 'rgba(8,11,18,0.82)', border: '1px solid rgba(255,255,255,0.14)', fontFamily: MONO, fontWeight: 600, fontSize: 22,
                       letterSpacing: '0.14em', textTransform: 'uppercase', color: '#D4DEEC', whiteSpace: 'nowrap'}}>{barLab}</div>
        ) : null}
        {rulA > 0.003 ? (
          <div style={{position: 'absolute', left: rulX, top: rulY - 30, transform: 'translate(-50%, -100%)', opacity: rulA, padding: '4px 12px', borderRadius: 8, background: 'rgba(8,11,18,0.86)',
                       border: `1px solid ${GOLD}88`, fontFamily: FONT, fontWeight: 700, fontSize: 28, color: GOLD, whiteSpace: 'nowrap'}}>2 nm</div>
        ) : null}
        <Plate x={84} y={70} ox={0} oy={0} a={win(t, K.small - 2, K.human + 8, 8)} title="How small?" size={50} />
        {/* the readout column */}
        <Rung t={t} at={K.n80k - 4} y={96} eyebrow="human hair" title={`${fmt(roll(K.n80k, 80000))} nm`} dim={dimAfter(K.n7k - 4)} />
        <Rung t={t} at={K.n7k - 4} y={236} eyebrow="red blood cell" title={`${fmt(roll(K.n7k, 7000, 16))} nm`} dim={dimAfter(K.n100 - 4)} />
        <Rung t={t} at={K.n100 - 4} y={376} eyebrow="flu virus" title={`${fmt(roll(K.n100, 100, 12))} nm`} dim={dimAfter(K.two - 4)} />
        <Rung t={t} at={K.tens - 2} y={516} eyebrow="switches apart" title="tens of nm" dim={0} />
        <Rung t={t} at={K.two - 2} y={656} eyebrow="the label" title="2 nm" sub={t > K.gens - 2 ? 'name of the generation' : undefined} color={GOLD} dim={0} />
        <div style={{position: 'absolute', left: 84, top: 796, opacity: 0.85 * sm((t - 40) / 12), whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 500, fontSize: 20, color: '#8C99AE', letterSpacing: '0.02em'}}>
          illustration · Sources: NNI; Bouvier &amp; Palese 2008; IRDS via IEEE Spectrum
        </div>
        <Lens W={1920} H={1080} t={t} seed={71} />
      </Frame>
    </AbsoluteFill>
  );
};
void cl; void MUTE;
