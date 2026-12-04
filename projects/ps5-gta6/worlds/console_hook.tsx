// S01 - the HOOK (v4, round 4): FIVE pictures, FOUR cuts. Every cut goes to a new subject (never two framings of the
// same object). Inside a picture there is ONE continuous slow camera move (log zoom); the pace comes from things
// animating inside it. Appearances ramp in over a few frames so no single frame jumps. Cues are EN / HI words.
//  1 poster          frame 0 -> 'came'/'aaya'    one push from wide into the logo, already moving on frame 0
//  2 case + 2026     'came' -> 'ps5'             case big; '2026' slams in under it; the case tilts with its sweep
//  3 PS5 + 2020      'ps5' -> 'how'/'toh'        console lands, dust, strip ignites, room floods blue; '2020' band slams
//  4 VS split        'how' -> 'console'          split-screen + VS plate; 'six': six blocks land, "6 YEARS"
//  5 case on console 'console' -> end            strip runs up; 'running'/'chala': the case drops on; "how?"
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';
import {cue, cueOr} from './cue';
import {Backdrop, CASE_AR, COL, Credit, FONT, GameCase, MONO, PS5, Plate, PosterWindow, clamp01, decay, lerp, mix, outC, ps5Proj, rnd, smooth} from './console_parts';

const first = (...v: number[]) => { for (const x of v) if (x >= 0) return x; return v[v.length - 1]; };

/** hero number: ONE whole value (no rolling). It slams in: scales down into place with an ease-out, opacity ramps over
 *  ~3 frames (never a one-frame pop), one light pass. (x, y) = centre / baseline. */
const Giant: React.FC<{id: string; x: number; y: number; text: string; size: number; width: number; t: number; at: number; from?: number; fill?: string}> = ({id, x, y, text, size, width, t, at, from = 1.5, fill = '#FFFFFF'}) => {
  const o = clamp01((t - at) / 3);
  if (o <= 0.001) return null;
  const p = outC((t - at) / 8), sw = (t - at - 5) / 11;
  const tp = {x, y, textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 800, fontSize: size, textLength: width, lengthAdjust: 'spacing' as const};
  return (
    <g transform={`translate(${x} ${y - size * 0.36}) scale(${lerp(from, 1, p)}) translate(${-x} ${-(y - size * 0.36)})`} opacity={o}>
      <defs>
        <clipPath id={`${id}-c`}><text {...tp}>{text}</text></clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0" /><stop offset="0.5" stopColor="#BFD9FF" stopOpacity="0.95" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></linearGradient>
      </defs>
      <text {...tp} x={x + size * 0.022} y={y + size * 0.03} fill="#02030A" opacity={0.7}>{text}</text>
      <text {...tp} fill={fill}>{text}</text>
      {sw > -0.2 && sw < 1.2 ? <g clipPath={`url(#${id}-c)`}><polygon points={`${x - width * 0.75 + sw * width * 1.5},${y - size} ${x - width * 0.5 + sw * width * 1.5},${y - size} ${x - width * 0.62 + sw * width * 1.5},${y + size * 0.2} ${x - width * 0.87 + sw * width * 1.5},${y + size * 0.2}`} fill={`url(#${id}-g)`} /></g> : null}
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
  const tQ = Math.max(cue(b, ['kaise']), tRun + 9);
  const pic = (a: number, z: number) => t >= a && t < z;
  /** the ONE camera move of a picture: log zoom from 1 to `to` over its whole span, about (cx, cy); a touch faster at the start */
  const cam = (a: number, z: number, to: number, cx: number, cy: number, sine = false) => {
    const x = clamp01((t - a) / Math.max(1, z - a)), p = sine ? 0.5 - 0.5 * Math.cos(Math.PI * x) : 1 - Math.pow(1 - x, 1.35);
    return `translate(${cx} ${cy}) scale(${Math.pow(to, p)}) translate(${-cx} ${-cy})`;
  };

  // 1 poster: fastest on frame 0, eases into the logo around '6', then keeps a slow push
  const zin = 1 - Math.pow(1 - clamp01((t + 1) / (t6 + 4)), 1.7);
  // 2 case + 2026
  const tTilt = t26 + 13, tilt = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tTilt) / 16));
  // 3 PS5 + 2020
  const land = 1 - outC((t - tPs) / 10), ripple = (t - tPs - 8) / 16;
  const tIgn = tPs + 8, flood = smooth((t - tIgn) / 10);
  const ign = (u: number) => { const f = ((t - tIgn) / 9) * 1.25 - u; return f < 0 ? 0 : 0.55 + 0.3 * Math.exp(-f * 3) + 0.15 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.5 - u * 6), 2); };
  const rise = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tPs) / Math.max(1, tHow - tPs)));
  const bandO = clamp01((t - t20 + 1) / 4), bandS = lerp(1.07, 1, outC((t - t20 + 1) / 8));
  // 4 VS split
  const vs = sp(t, tHow + 4, 'pop') * (1 - smooth((t - tSix + 1) / 5)), seam = outC((t - tSix) / 7), yrsO = clamp01((t - tSix - 3) / 3), yrs = outC((t - tSix - 3) / 8);
  const lit = (u: number) => 0.62 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.5 - u * 6), 2);
  // 5 case on console
  const runU = (t - tCon - 2) / 10;
  const loadK = smooth((t - tRun - 7) / 6), surge = decay(t, tQ + 10, 14);
  const strip5 = (u: number) => {
    const f = runU * 1.2 - u, run = f < 0 ? 0.06 : 0.6 + 0.4 * Math.exp(-f * 4);
    return Math.max(run * (1 - 0.35 * loadK) + loadK * (0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.8 - u * 7), 2)), surge);
  };
  const drop = outC((t - tRun) / 11), dropO = clamp01((t - tRun + 0.5) / 3), dip = smooth((t - tRun - 3) / 10);   // the console gives 10 px under the case and stays (no rebound)
  const c5 = aim(2.7, 26, 2, 0, 195, 130, 560, 960);

  const blue = t >= tPs ? (t >= tHow ? 1 : flood) : 0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, background: COL.bg1}}>
      <defs>
        <linearGradient id={`${id}-flood`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B2C6E" stopOpacity="0" /><stop offset="0.1" stopColor="#0C2E72" stopOpacity="0.8" /><stop offset="0.6" stopColor="#0A2152" stopOpacity="0.82" /><stop offset="1" stopColor="#060F26" stopOpacity="0.9" /></linearGradient>
        <linearGradient id={`${id}-ptop`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4A1450" /><stop offset="0.6" stopColor="#2A0D3A" /><stop offset="1" stopColor="#170A28" /></linearGradient>
        <linearGradient id={`${id}-pbot`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123A7E" /><stop offset="0.6" stopColor="#0A1F4A" /><stop offset="1" stopColor="#060E22" /></linearGradient>
      </defs>
      <Backdrop id={id} t={t} W={W} H={H} accent={mix(COL.pink, COL.ps, blue)} accent2={mix(COL.pink, COL.ps, blue)} floorY={t >= tCon ? 1400 : t >= tPs ? 1250 + 210 * rise : 1500}
                pool={{x: 560, y: t >= tCon ? 1530 : t >= tPs ? 1480 + 210 * rise : 1620, rx: 640, ry: 120, o: 0.7}} />
      {t >= tPs ? <rect x={0} y={t >= tHow ? -200 : lerp(1920, -200, flood)} width={1080} height={2400} fill={`url(#${id}-flood)`} /> : null}

      {/* 1. the poster through a tall window: one push, wide -> logo */}
      {pic(-9, tCame) ? (
        <g>
          <PosterWindow id={`${id}-poster`} top={150} bottom={1560} s={1.262 * Math.pow(1.62 / 1.262, zin) * (1 + 0.0016 * Math.max(0, t))} yc={lerp(902, 872, zin)} />
          {/* accent on '6': the window's edges light up (outside the art) */}
          <rect x={0} y={140} width={1080} height={10} fill={COL.pink} opacity={0.9 * decay(t, t6, 10)} />
          <rect x={0} y={1560} width={1080} height={10} fill={COL.pink} opacity={0.9 * decay(t, t6, 10)} />
          <Credit x={40} y={1578} />
        </g>
      ) : null}

      {/* 2. the game case + a giant 2026 under it. One slow push; the case tilts with its one sweep */}
      {pic(tCame, tPs) ? (
        <g transform={cam(tCame, tPs, 1.05, 540, 1000)}>
          <Giant id={`${id}-g26`} x={540} y={1584} text="2026" size={388} width={950} t={t} at={t26} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={72 + i * 240} y={1596} width={216} height={10} rx={5} fill={COL.pink} opacity={smooth((t - tTilt - 8 - i * 2.5) / 4)} />)}
          <GameCase id={`${id}-case2`} cx={540 + 12 * tilt} cy={770 + 8 * tilt} w={600} rot={-4 * tilt} sweep={(t - tTilt - 2) / 15} />
          <Credit x={240} y={1150 + 22 * tilt} />
          <Eyebrow x={664} y={1180 + 22 * tilt} text="GTA 6 RELEASED" color={COL.pink} o={clamp01((t - t26) / 4)} />
        </g>
      ) : null}

      {/* 3. the console lands big, dust, the strip ignites, the room floods blue; a giant 2020 band slams across it */}
      {pic(tPs, tHow) ? (
        <g>
          <g transform={`translate(0 ${-210 * (1 - rise)})`}>
            {ripple > 0 && ripple < 1 ? [0, 0.25].map((d, i) => { const r = clamp01(ripple - d) / (1 - d); return r > 0 ? <ellipse key={i} cx={560} cy={1690} rx={360 + 560 * outC(r)} ry={(360 + 560 * outC(r)) * 0.14} fill="none" stroke="#C9D8F0" strokeWidth={30 - 16 * r} opacity={0.2 * Math.sin(Math.PI * r)} /> : null; }) : null}
            {ripple > 0 && ripple < 1.3 ? Array.from({length: 18}).map((_, i) => { const an = (i / 18) * Math.PI * 2 + rnd(i) * 0.3, r = clamp01(ripple / 1.3), rr = 360 + (300 + rnd(i * 3) * 260) * outC(r);
              return <rect key={i} x={560 + Math.cos(an) * rr} y={1690 + Math.sin(an) * rr * 0.14 - 46 * Math.sin(r * Math.PI) * rnd(i * 7)} width={12 + rnd(i * 5) * 14} height={9 + rnd(i * 5) * 9} rx={3} fill="#C9D8F0" opacity={0.4 * Math.sin(Math.PI * r)} />; }) : null}
            <g transform={`translate(0 ${-120 * land})`}>
              <PS5 id={`${id}-ps3`} cx={560} cy={1010} k={3.5} yaw={34} pitch={-3} strip={ign} load={flood * (0.5 + 0.2 * Math.sin(t * 0.4))} sweep={(t - t20 - 12) / 15} shadow={1 - land} />
            </g>
          </g>
          {bandO > 0.001 ? (
            <g>
              <g transform={`translate(540 1300) scale(${bandS}) translate(-540 -1300)`} opacity={bandO}>
                <rect x={36} y={1118} width={1008} height={366} rx={22} fill="#000" opacity={0.35} transform="translate(6 10)" />
                <rect x={36} y={1118} width={1008} height={366} rx={22} fill="rgba(8,12,22,0.86)" stroke={mix('#39445A', COL.ps, decay(t, t20 + 3, 12))} strokeWidth={2 + 2 * decay(t, t20 + 3, 12)} />
                <Eyebrow x={72} y={1172} text="PS5 RELEASED" color={COL.cpu} />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={166 + i * 192} y={1460} width={172} height={8} rx={4} fill={COL.ps} opacity={smooth((t - t20 - 18 - i * 2.5) / 4)} />)}
              </g>
              <Giant id={`${id}-g20`} x={540} y={1442} text="2020" size={300} width={760} t={t} at={t20} from={1.3} />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* 4. split-screen VERSUS. Nothing slides: VS plate; on 'six' the seam band wipes in, six blocks land, 6 YEARS */}
      {pic(tHow, tCon) ? (
        <g transform={cam(tHow, tCon, 1.035, 540, 1008)}>
          <rect x={-40} y={-60} width={1160} height={1056} fill={`url(#${id}-ptop)`} />
          <GameCase id={`${id}-caseH`} cx={280} cy={700} w={400} shadow={0.7} />
          <Eyebrow x={504} y={574} text="GTA 6 RELEASED" color={COL.pink} />
          <Giant id={`${id}-g26b`} x={764} y={780} text="2026" size={236} width={520} t={t} at={-99} />
          <Credit x={504} y={814} />
          <rect x={-40} y={1020} width={1160} height={1000} fill={`url(#${id}-pbot)`} />
          <rect x={-40} y={996} width={1160} height={24} fill="#05070D" />
          <rect x={-40} y={992} width={1160} height={4} fill={COL.pink} opacity={0.8} /><rect x={-40} y={1020} width={1160} height={4} fill={COL.ps} opacity={0.9} />
          <Eyebrow x={64} y={1346} text="PS5 RELEASED" color={COL.cpu} />
          <Giant id={`${id}-g20b`} x={296} y={1552} text="2020" size={228} width={470} t={t} at={-99} />
          {(() => { const c = aim(2.3, 30, 9, 0, 195, 130, 836, 1671); return <PS5 id={`${id}-psH`} cx={c.cx} cy={c.cy} k={2.3} yaw={30} strip={lit} shadow={0} />; })()}
          {seam > 0.001 ? (
            <g>
              <rect x={-40} y={996} width={1160 * seam} height={186} fill="#05070D" />
              <rect x={-40} y={1178} width={1160 * seam} height={4} fill={COL.ps} opacity={0.9} />
              {Array.from({length: 6}).map((_, i) => { const a = outC((t - tSix - 2 - i * 3) / 7), o = clamp01((t - tSix - 2 - i * 3) / 2.5); if (o <= 0.001) return null;
                return <g key={i} opacity={o} transform={`translate(0 ${-48 * (1 - a)})`}>
                  <rect x={66 + i * 72} y={1054} width={62} height={68} rx={10} fill={mix(COL.ps, COL.pink, i / 5)} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
                  <rect x={73 + i * 72} y={1061} width={48} height={12} rx={5} fill="#FFFFFF" opacity={0.35} />
                </g>; })}
              {yrsO > 0.001 ? <text x={0} y={0} transform={`translate(770 1130) scale(${lerp(1.3, 1, yrs)})`} textAnchor="middle" opacity={yrsO} fontFamily={FONT} fontWeight={800} fontSize={116} letterSpacing={1} fill="#FFFFFF">6 YEARS</text> : null}
            </g>
          ) : null}
          {vs > 0.01 ? (
            <g transform={`translate(540 1100) scale(${0.86 + 0.14 * vs})`} opacity={Math.min(1, vs * 1.6)}>
              <rect x={-124} y={-78} width={248} height={156} rx={16} fill="#000" opacity={0.4} transform="translate(6 10)" />
              <rect x={-124} y={-78} width={248} height={156} rx={16} fill="rgba(10,14,22,0.92)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
              <rect x={-124} y={-78} width={248} height={6} rx={3} fill={COL.pink} /><rect x={-124} y={72} width={248} height={6} rx={3} fill={COL.ps} />
              <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={112} fill="#FFFFFF">VS</text>
            </g>
          ) : null}
        </g>
      ) : null}

      {/* 5. the whole console, medium: the strip runs bottom to top; the case drops onto it; how? */}
      {t >= tCon ? (
        <g>
          <g transform={cam(tCon, dur, 1.05, 150, 100)}>
            <g transform={`translate(0 ${10 * dip})`}>
              <PS5 id={`${id}-ps5`} cx={c5.cx} cy={c5.cy} k={2.7} yaw={26} pitch={2} strip={strip5} load={Math.max(clamp01(runU) * 0.4, loadK * (0.5 + 0.5 * Math.sin(t * 0.8)), surge)} shadow={0.9} />
            </g>
            {dropO > 0.001 ? (
              <g>
                <GameCase id={`${id}-case5`} cx={540} cy={750 - 84 * (1 - drop) + 10 * dip} w={460} rot={-6} sweep={(t - Math.max(tRun + 9, tQ + 8)) / 15} o={dropO} />
                <Credit x={300} y={750 + (460 * CASE_AR) / 2 + 30 - 84 * (1 - drop) + 10 * dip} o={dropO} />
              </g>
            ) : null}
          </g>
          <Plate x={540} y={1404} anchor="c" title="how?" size={150} p={sp(t, tQ, 'settle')} accent={COL.ps} flash={surge} />
        </g>
      ) : null}
    </svg>
  );
};
