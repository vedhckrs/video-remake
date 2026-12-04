// S01 - the HOOK (v3, round 3): hard one-frame CUTS between pictures, a slow steady push inside each picture, no
// whip-zooms and no camera kicks (big art that moves fast reads as a camera jump). Every cut sits on a spoken word
// (EN / HI) or halfway between two words, so no picture holds longer than ~17 design frames.
//  A  frame 0        poster: a fast push, already moving          B  '6'            the push lands on the logo (no cut)
//  C  'came'/'aaya'  cut: the GAME CASE, big                      D  '2026'         cut: case + a giant 2026 under it
//  E  halfway        cut: giant 2026 on top, case below, tilted   F  'ps5'          cut: the console, HUGE; strip ignites
//  F2 halfway        cut: close on the lit strip + PS5 mark       G  '2020'         cut: console + a giant 2020 band
//  G2 halfway        cut: punched in on the 2020                   H  'how'/'toh'    cut: split-screen VERSUS (+ 'six': 6 YEARS)
//  I  'console'      cut: the light strip close-up, runs up        J  'running'/'chala'  cut: the case lands on the console; "how?"
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';
import {cue, cueOr} from './cue';
import {Backdrop, CASE_AR, COL, Credit, FONT, GameCase, MONO, PS5, Plate, PosterWindow, clamp01, decay, lerp, mix, outC, ps5Proj, rnd, smooth} from './console_parts';

const first = (...v: number[]) => { for (const x of v) if (x >= 0) return x; return v[v.length - 1]; };
const PUSH = 0.0016;   // slow steady push per design frame inside every picture (constant speed = no jiggle)

/** hero number: ONE whole value, revealed by a left-to-right wipe with a light pass (no rolling, no in-between value) */
const Giant: React.FC<{id: string; x: number; y: number; text: string; size: number; width: number; p: number; fill?: string}> = ({id, x, y, text, size, width, p, fill = '#FFFFFF'}) => {
  if (p <= 0.001) return null;
  const tp = {x, y, textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 800, fontSize: size, textLength: width, lengthAdjust: 'spacing' as const};
  const x0 = x - width / 2 - 40, ww = (width + 80) * clamp01(p * 1.15);
  return (
    <g transform={`translate(${x} ${y - size * 0.36}) scale(${lerp(1.045, 1, p)}) translate(${-x} ${-(y - size * 0.36)})`}>
      <defs>
        <clipPath id={`${id}-w`}><rect x={x0} y={y - size * 1.05} width={ww} height={size * 1.4} /></clipPath>
        <clipPath id={`${id}-c`}><text {...tp}>{text}</text></clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0" /><stop offset="0.6" stopColor="#BFD9FF" stopOpacity="0.95" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}-w)`}>
        <text {...tp} x={x + size * 0.022} y={y + size * 0.03} fill="#02030A" opacity={0.7}>{text}</text>
        <text {...tp} fill={fill}>{text}</text>
        {p < 0.999 ? <g clipPath={`url(#${id}-c)`}><rect x={x0 + ww - size * 0.5} y={y - size} width={size * 0.5} height={size * 1.3} fill={`url(#${id}-g)`} /></g> : null}
      </g>
    </g>
  );
};
const Eyebrow: React.FC<{x: number; y: number; text: string; color: string; o?: number; size?: number}> = ({x, y, text, color, o = 1, size = 28}) => o <= 0.001 ? null : (
  <g opacity={o}><rect x={x} y={y - size * 0.72} width={size * 0.5} height={size * 0.66} rx={2} fill={color} />
    <text x={x + size * 0.5 + 12} y={y} fontFamily={MONO} fontWeight={600} fontSize={size} letterSpacing={3} fill={color}>{text}</text></g>
);
/** console placed so that the model point (ax, ay, az) [mm] lands on the screen point (sx, sy) */
const aim = (k: number, yaw: number, pitch: number, ax: number, ay: number, az: number, sx: number, sy: number) => {
  const q = ps5Proj(0, 0, k, yaw, pitch).P(ax, ay, az);
  return {cx: sx - q[0], cy: sy - q[1]};
};

export const S01: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, id = 's01';
  const t6 = cueOr(b, ['6'], dur, 0.085), tCame = cueOr(b, ['came', 'aaya'], dur, 0.13), t26 = cueOr(b, ['2026', 'twentysix'], dur, 0.195);
  const tPs = cueOr(b, ['ps5'], dur, 0.39), t20 = first(cue(b, ['2020']), cue(b, ['twenty'], 1), Math.round(dur * 0.52));
  const tHow = cueOr(b, ['how', 'toh'], dur, 0.66), tSix = cueOr(b, ['sixyearold', 'six'], dur, 0.73);
  const tCon = cueOr(b, ['console'], dur, 0.81), tRun = cueOr(b, ['running', 'chala'], dur, 0.88);
  const tQ = Math.max(cue(b, ['kaise']), tRun + 7);
  // the cuts
  const cE = (t26 + tPs) / 2, cF2 = (tPs + t20) / 2, cG2 = (t20 + tHow) / 2, cJ2 = dur - tQ > 21 ? tQ + 12 : dur + 99;
  const pic = (a: number, z: number) => t >= a && t < z;
  const push = (t0: number, cx: number, cy: number) => `translate(${cx} ${cy}) scale(${1 + PUSH * Math.max(0, t - t0)}) translate(${-cx} ${-cy})`;
  const zin = 1 - Math.pow(1 - clamp01((t + 1) / (t6 + 4)), 1.7);   // poster push: fastest on frame 0, eases into the logo
  const blueRoom = t >= tPs;
  const tIgn = tPs + 5, flood = smooth((t - tIgn) / 9);

  // strip programs
  const ign = (u: number) => { const f = ((t - tIgn) / 8) * 1.25 - u; return f < 0 ? 0 : 0.5 + 0.5 * Math.exp(-f * 3); };
  const lit = (u: number) => 0.62 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.5 - u * 6), 2);
  const runU = (t - tCon - 1) / Math.max(6, tRun - tCon - 2);
  const run = (u: number) => { const f = runU * 1.15 - u; return f < 0 ? 0.03 : 0.55 + 0.45 * Math.exp(-f * 5); };
  const loadK = smooth((t - tRun - 6) / 5), surge = decay(t, tQ + 9, 12);
  const load = (u: number) => Math.max(0.35 + 0.65 * loadK * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 - u * 7), 2), surge);

  const n26 = outC((t - t26) / 9), n20 = outC((t - t20) / 9);
  const vs = sp(t, tHow + 3, 'pop') * (1 - smooth((t - tSix + 1) / 4)), seam = outC((t - tSix) / 7), yrs = outC((t - tSix - 3) / 8);
  const drop = outC((t - tRun) / 10), dip = Math.sin(Math.PI * clamp01((t - tRun - 4) / 10));
  const settle = 1 - outC((t - tPs) / 9), ripple = (t - tPs - 2) / 16;

  const f2 = aim(5.2, 24, 2, 0, 292, 8, 620, 820), ic = aim(6.4, 12, 0, 34, 190, 0, 600, 1060), g2c = aim(5.0, 24, 2, 0, 300, 8, 660, 620);
  const j2 = aim(5.6, 14, 0, 20, 215, 0, 560, 900);   // last picture (a cut, only when the voice leaves room after "how?"): the strip under load, close

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, background: COL.bg1}}>
      <defs>
        <linearGradient id={`${id}-flood`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B2C6E" stopOpacity="0" /><stop offset="0.1" stopColor="#0C2E72" stopOpacity="0.8" /><stop offset="0.6" stopColor="#0A2152" stopOpacity="0.82" /><stop offset="1" stopColor="#060F26" stopOpacity="0.9" /></linearGradient>
        <linearGradient id={`${id}-ptop`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4A1450" /><stop offset="0.6" stopColor="#2A0D3A" /><stop offset="1" stopColor="#170A28" /></linearGradient>
        <linearGradient id={`${id}-pbot`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123A7E" /><stop offset="0.6" stopColor="#0A1F4A" /><stop offset="1" stopColor="#060E22" /></linearGradient>
      </defs>
      <Backdrop id={id} t={t} W={W} H={H} accent={blueRoom ? mix(COL.pink, COL.ps, t >= cF2 ? 1 : flood) : COL.pink} accent2={blueRoom ? mix(COL.pink, COL.ps, t >= cF2 ? 1 : flood) : COL.pink}
                floorY={pic(tPs, cF2) || pic(t20, tHow) ? 1470 : t >= tRun ? 1470 : 1500} pool={{x: 560, y: blueRoom ? 1720 : 1620, rx: 640, ry: 120, o: 0.7}} />
      {blueRoom ? <rect x={0} y={t >= cF2 ? -200 : lerp(1920, -200, flood)} width={1080} height={2400} fill={`url(#${id}-flood)`} /> : null}

      {/* A / B: the poster through a tall window - wide, then cut to the logo */}
      {pic(-9, tCame) ? (
        <g>
          <PosterWindow id={`${id}-poster`} top={150} bottom={1560} s={1.262 * Math.pow(1.62 / 1.262, zin) * (1 + PUSH * Math.max(0, t))} yc={lerp(902, 872, zin)} />
          <Credit x={40} y={1574} />
        </g>
      ) : null}

      {/* C: the game case, big */}
      {pic(tCame, t26) ? (
        <g transform={push(tCame, 540, 900)}>
          <GameCase id={`${id}-caseC`} cx={540} cy={892} w={790} />
          <Credit x={145} y={1392} />
        </g>
      ) : null}

      {/* D: case + giant 2026 under it */}
      {pic(t26, cE) ? (
        <g transform={push(t26, 540, 1000)}>
          <GameCase id={`${id}-caseD`} cx={540} cy={758} w={600} sweep={(t - t26 - 3) / 14} />
          <Credit x={240} y={1140} />
          <Eyebrow x={660} y={1170} text="GTA 6 RELEASED" color={COL.pink} />
          <Giant id={`${id}-g26`} x={540} y={1584} text="2026" size={388} width={950} p={n26} />
        </g>
      ) : null}

      {/* E: giant 2026 on top, the case below it, tilted */}
      {pic(cE, tPs) ? (
        <g transform={push(cE, 540, 1000)}>
          <Giant id={`${id}-g26e`} x={540} y={704} text="2026" size={388} width={950} p={1} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={72 + i * 240} y={722} width={216} height={12} rx={6} fill={mix('#2A1230', COL.pink, smooth((t - cE - 1 - i * 2.5) / 3))} />)}
          <Credit x={60} y={756} />
          <Eyebrow x={690} y={786} text="GTA 6 RELEASED" color={COL.pink} />
          <GameCase id={`${id}-caseE`} cx={600} cy={1252} w={650} rot={-5} />
        </g>
      ) : null}

      {/* F: the console, huge, low angle: it settles with weight, dust ripple, the strip ignites and the room floods blue */}
      {pic(tPs, cF2) ? (
        <g transform={push(tPs, 560, 1100)}>
          {ripple > 0 && ripple < 1 ? [0, 0.25].map((d, i) => { const r = clamp01(ripple - d) / (1 - d); return r > 0 ? <ellipse key={i} cx={560} cy={1724} rx={340 + 560 * outC(r)} ry={(340 + 560 * outC(r)) * 0.14} fill="none" stroke="#C9D8F0" strokeWidth={30 - 16 * r} opacity={0.2 * (1 - r)} /> : null; }) : null}
          {ripple > 0 && ripple < 1.3 ? Array.from({length: 18}).map((_, i) => { const an = (i / 18) * Math.PI * 2 + rnd(i) * 0.3, r = clamp01(ripple / 1.3), rr = 340 + (300 + rnd(i * 3) * 260) * outC(r);
            return <rect key={i} x={560 + Math.cos(an) * rr} y={1724 + Math.sin(an) * rr * 0.14 - 46 * Math.sin(r * Math.PI) * rnd(i * 7)} width={12 + rnd(i * 5) * 14} height={9 + rnd(i * 5) * 9} rx={3} fill="#C9D8F0" opacity={0.4 * (1 - r)} />; }) : null}
          <g transform={`translate(0 ${-30 * settle})`}>
            <PS5 id={`${id}-psF`} cx={560} cy={1080} k={3.3} yaw={36} pitch={-4} strip={ign} load={flood * 0.6} sweep={(t - tIgn - 1) / 13} shadow={1} />
          </g>
        </g>
      ) : null}

      {/* F2: close on the lit strip and the PS5 mark */}
      {pic(cF2, t20) ? (
        <g transform={push(cF2, 620, 900)}>
          <PS5 id={`${id}-psF2`} cx={f2.cx} cy={f2.cy} k={5.2} yaw={24} pitch={2} strip={lit} load={0.5 + 0.2 * Math.sin(t * 0.5)} shadow={0} />
        </g>
      ) : null}

      {/* G / G2: a giant 2020 across the console (G2 = the same picture punched in, by a cut) */}
      {pic(t20, tHow) ? (() => {
        const g2 = t >= cG2, t0 = g2 ? cG2 : t20;
        return (
          <g transform={push(t0, 540, 1100)}>
            {g2 ? <PS5 id={`${id}-psG2`} cx={g2c.cx} cy={g2c.cy} k={5.0} yaw={24} pitch={2} strip={lit} load={0.6} shadow={0} />
              : <PS5 id={`${id}-psG`} cx={560} cy={1080} k={3.3} yaw={30} pitch={-3} strip={lit} load={0.5} shadow={1} />}
            <rect x={g2 ? -40 : 36} y={g2 ? 1118 : 1150} width={g2 ? 1160 : 1008} height={g2 ? 404 : 324} rx={22} fill="rgba(8,12,22,0.86)" stroke={mix('#39445A', COL.ps, decay(t, t0 + 2, 10))} strokeWidth={2 + 2 * decay(t, t0 + 2, 10)} />
            <Eyebrow x={g2 ? 60 : 72} y={g2 ? 1180 : 1208} text="PS5 RELEASED" color={COL.cpu} />
            <Giant id={`${id}-g20`} x={540} y={g2 ? 1486 : 1442} text="2020" size={g2 ? 388 : 300} width={g2 ? 980 : 760} p={g2 ? 1 : n20} />
          </g>
        );
      })() : null}

      {/* H: split-screen VERSUS. Nothing slides: the seam band wipes in on 'six', blocks land one by one, 6 YEARS */}
      {pic(tHow, tCon) ? (
        <g>
          <rect x={0} y={-10} width={1080} height={1006} fill={`url(#${id}-ptop)`} />
          <g transform={push(tHow, 400, 700)}>
            <GameCase id={`${id}-caseH`} cx={266} cy={696} w={400} shadow={0.7} />
            <Eyebrow x={490} y={570} text="GTA 6 RELEASED" color={COL.pink} />
            <Giant id={`${id}-g26b`} x={757} y={776} text="2026" size={236} width={540} p={1} />
            <Credit x={490} y={810} />
          </g>
          <rect x={0} y={1020} width={1080} height={1000} fill={`url(#${id}-pbot)`} />
          <rect x={0} y={996} width={1080} height={24} fill="#05070D" />
          <rect x={0} y={992} width={1080} height={4} fill={COL.pink} opacity={0.8} /><rect x={0} y={1020} width={1080} height={4} fill={COL.ps} opacity={0.9} />
          <g transform={push(tHow, 700, 1500)}>
            <Eyebrow x={44} y={1346} text="PS5 RELEASED" color={COL.cpu} />
            <Giant id={`${id}-g20b`} x={280} y={1552} text="2020" size={228} width={470} p={1} />
            {(() => { const c = aim(2.3, 30, 9, 0, 195, 130, 832, 1671); return <PS5 id={`${id}-psH`} cx={c.cx} cy={c.cy} k={2.3} yaw={30} strip={lit} shadow={0} />; })()}
          </g>
          {seam > 0.001 ? (
            <g>
              <rect x={0} y={996} width={1080 * seam} height={186} fill="#05070D" />
              <rect x={0} y={1178} width={1080 * seam} height={4} fill={COL.ps} opacity={0.9} />
              {Array.from({length: 6}).map((_, i) => { const a = outC((t - tSix - 2 - i * 3) / 6); if (a <= 0.001) return null;
                return <g key={i} opacity={Math.min(1, a * 2)} transform={`translate(0 ${-44 * (1 - a)})`}>
                  <rect x={58 + i * 72} y={1054} width={62} height={68} rx={10} fill={mix(COL.ps, COL.pink, i / 5)} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
                  <rect x={65 + i * 72} y={1061} width={48} height={12} rx={5} fill="#FFFFFF" opacity={0.35} />
                </g>; })}
              {yrs > 0.001 ? <text x={0} y={0} transform={`translate(766 1130) scale(${lerp(1.16, 1, yrs)})`} textAnchor="middle" opacity={Math.min(1, yrs * 2.5)} fontFamily={FONT} fontWeight={800} fontSize={116} letterSpacing={1} fill="#FFFFFF">6 YEARS</text> : null}
            </g>
          ) : null}
          {vs > 0.01 ? (
            <g transform={`translate(540 1100) scale(${0.9 + 0.1 * vs})`} opacity={Math.min(1, vs * 2)}>
              <rect x={-124} y={-78} width={248} height={156} rx={16} fill="#000" opacity={0.4} transform="translate(6 10)" />
              <rect x={-124} y={-78} width={248} height={156} rx={16} fill="rgba(10,14,22,0.92)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
              <rect x={-124} y={-78} width={248} height={6} rx={3} fill={COL.pink} /><rect x={-124} y={72} width={248} height={6} rx={3} fill={COL.ps} />
              <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={112} fill="#FFFFFF">VS</text>
            </g>
          ) : null}
        </g>
      ) : null}

      {/* I: the light strip, close: blocks light bottom to top */}
      {pic(tCon, tRun) ? (
        <g transform={push(tCon, 600, 1000)}>
          <PS5 id={`${id}-psI`} cx={ic.cx} cy={ic.cy} k={6.4} yaw={12} pitch={0} strip={run} load={clamp01(runU)} shadow={0} />
        </g>
      ) : null}

      {/* J: the case lands on the console (short eased drop, no camera kick); the strip pulses; how? */}
      {t >= cJ2 ? (
        <g transform={push(cJ2, 560, 900)}>
          <PS5 id={`${id}-psJ2`} cx={j2.cx} cy={j2.cy} k={5.6} yaw={14} pitch={0} strip={load} load={0.6 + 0.4 * Math.sin(t * 0.9)} shadow={0} />
        </g>
      ) : null}
      {t >= tRun ? (
        <g>
          <g transform={push(tRun, 540, 1100)} opacity={t >= cJ2 ? 0 : 1}>
            <g transform={`translate(0 ${12 * dip})`}>
              <PS5 id={`${id}-psJ`} cx={560} cy={1020} k={3.0} yaw={22} pitch={-4} strip={load} load={Math.max(loadK * (0.5 + 0.5 * Math.sin(t * 0.9)), surge)} shadow={0.9} />
            </g>
            <GameCase id={`${id}-caseJ`} cx={540} cy={766 - 84 * (1 - drop) + 12 * dip} w={500} rot={-6 - 3 * (1 - drop)} sweep={(t - tRun - 9) / 14} />
            <Credit x={270} y={766 + (500 * CASE_AR) / 2 + 34 - 84 * (1 - drop) + 12 * dip} />
          </g>
          <Plate x={540} y={1404} anchor="c" title="how?" size={150} p={sp(t, tQ, 'pop')} accent={COL.ps} flash={surge} />
        </g>
      ) : null}
    </svg>
  );
};
