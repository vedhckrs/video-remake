// Group 'console': S01 hook, S02 problem, S03 teardown, S13 heat, S16 payoff. One code path for both voices:
// every event is keyed on a spoken word through cue.ts (English word, Hinglish word).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';
import {cue, cueOr} from './cue';
import {Backdrop, CASE_AR, COL, Credit, FONT, GameCase, IllTag, MONO, PS5, Plate, YearPlate, camEase, clamp01, decay, ease, lerp, mix, outC, ps5Aim, rnd, smooth, type V2} from './console_parts';
import {ApuArt, Board, BOARD_POS, Chassis, FAN_POS, Fan, HS, HS_POS, Heatsink, MemArt, ROUTES} from './console_board';
import {siAmd} from 'simple-icons';

const Svg: React.FC<{W: number; H: number; children: React.ReactNode}> = ({W, H, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, background: COL.bg0}}>{children}</svg>
);
const first = (...v: number[]) => { for (const x of v) if (x >= 0) return x; return v[v.length - 1]; };

export {S01} from './console_hook';

// =====================================================================================================================
// S16 - payoff. The console on a lit pedestal, calm; the game case rises beside it.
// =====================================================================================================================
const Pedestal: React.FC<{id: string; cx: number; cy: number; rx: number; ry: number; h: number; t: number; on: number}> = ({id, cx, cy, rx, ry, h, t, on}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0A0E18" /><stop offset="0.3" stopColor="#1C2436" /><stop offset="0.62" stopColor="#0C111C" /><stop offset="1" stopColor="#05070C" /></linearGradient>
      <radialGradient id={`${id}-top`}><stop offset="0" stopColor={mix('#141C2E', COL.ps, 0.35 * on)} /><stop offset="1" stopColor="#0B101B" /></radialGradient>
    </defs>
    <ellipse cx={cx} cy={cy + h + 14} rx={rx * 1.25} ry={ry * 1.3} fill="#000" opacity={0.45} />
    <ellipse cx={cx} cy={cy + h} rx={rx} ry={ry} fill="#070A11" />
    <rect x={cx - rx} y={cy} width={rx * 2} height={h} fill={`url(#${id}-side)`} />
    {/* emissive blocks around the front of the side wall, lighting in turn */}
    {Array.from({length: 19}).map((_, i) => {
      const a = Math.PI * (0.06 + (0.88 * i) / 18), x = cx - Math.cos(a) * rx, y = cy + Math.sin(a) * ry + h * 0.45, w = 26 * Math.max(0.25, Math.sin(a));
      const k = smooth((on * 24 - Math.abs(i - 9) * 1.6) / 4) * (0.7 + 0.3 * Math.sin(t * 0.12 - Math.abs(i - 9) * 0.7));
      return <rect key={i} x={x - w / 2} y={y - 7} width={w} height={14} rx={3} fill={mix('#10203C', COL.ps, k)} />;
    })}
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-top)`} stroke="#3A455C" strokeWidth={1.5} />
    <ellipse cx={cx} cy={cy} rx={rx * 0.78} ry={ry * 0.78} fill="none" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={10} />
  </g>
);

export const S16: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, id = 's16';
  const tSix = cueOr(b, ['sixyearold', 'six'], dur, 0.04), tCon = cueOr(b, ['console'], dur, 0.2), tRun = cueOr(b, ['running', 'chala'], dur, 0.38);
  const tGame = cueOr(b, ['game'], dur, 0.67), tDec = cueOr(b, ['decade'], dur, 0.78), tAw = cueOr(b, ['awaited'], dur, 0.55);
  const push = 1 + 0.04 * ease(t / dur);
  const on = smooth((t - tCon) / 16);
  const run = (u: number) => { const f = ((t - tRun) / 11) * 1.25 - u; return f < 0 ? 0 : 0.6 + 0.4 * Math.exp(-f * 3); };
  const strip = (u: number) => Math.max(0.28 + 0.06 * Math.sin(t * 0.1 + u * 5), run(u) * (0.9 + 0.1 * Math.sin(t * 0.16 - u * 6)));
  const rise = ease((t - tGame + 3) / 16);
  const warm = smooth((t - tAw) / 14);
  const yrs = outC((t - tSix + 1) / 7), old = sp(t, tSix + 6, 'pop');
  const cy = lerp(1290, 1170, rise), ch = 300 * CASE_AR;
  return (
    <Svg W={W} H={H}>
      <g transform={`translate(620 1000) scale(${push}) translate(-620 -1000)`}>
        <Backdrop id={id} t={t} W={W} H={H} accent={mix(COL.ps, COL.pink, 0.55 * warm)} accent2={COL.pink} floorY={1350} pool={{x: 690, y: 1520, rx: 560, ry: 120, o: 0.5 + 0.5 * on}} />
        <Pedestal id={`${id}-ped`} cx={690} cy={1481} rx={350} ry={54} h={56} t={t} on={on} />
        <PS5 id={`${id}-ps`} cx={690} cy={1000} k={2.5} yaw={30 - 4 * ease(t / dur)} strip={strip} sweep={(t - tDec) / 24} shadow={0.7} />
        <YearPlate id={`${id}-y20`} x={50} y={430} scale={1} value="2020" eyebrow="PS5 RELEASED" sweep={(t - tSix - 2) / 10} p={sp(t, -8, 'settle')} accent={COL.ps} flash={decay(t, tSix + 4, 9)} />
        {/* the six years, as in the hook: blocks lighting in turn */}
        {Array.from({length: 6}).map((_, i) => {
          const y = 866 - i * 42, lit = smooth((t - tSix - i * 1.6) / 3), col = mix(COL.ps, COL.pink, i / 5);
          return (
            <g key={i}>
              <rect x={50} y={y} width={52} height={36} rx={8} fill={mix('#0E1830', col, lit)} stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
              <rect x={56} y={y + 5} width={40} height={9} rx={4} fill="#FFFFFF" opacity={0.06 + 0.3 * lit} />
            </g>
          );
        })}
        {yrs > 0.001 ? <text x={0} y={36} transform={`translate(116 814) scale(${lerp(1.6, 1, yrs)})`} opacity={Math.min(1, yrs * 2)} fontFamily={FONT} fontWeight={800} fontSize={196} fill="#FFFFFF">6</text> : null}
        {old > 0.001 ? (
          <g transform={`translate(${244 + 16 * (1 - old)} 0)`} opacity={Math.min(1, old * 2)}>
            <text x={0} y={778} fontFamily={FONT} fontWeight={800} fontSize={50} letterSpacing={2} fill="#FFFFFF">YEARS</text>
            <text x={0} y={838} fontFamily={FONT} fontWeight={800} fontSize={50} letterSpacing={2} fill="#FFFFFF">OLD</text>
            <text x={-194} y={948} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={mix(COL.ps, COL.pink, 0.5)}>STILL RUNNING</text>
          </g>
        ) : null}
        {rise > 0.001 ? <GameCase id={`${id}-case`} cx={212} cy={cy} w={300} rot={-3 * (1 - rise)} sweep={(t - Math.max(tDec + 8, tGame + 14)) / 16} o={Math.min(1, rise * 2.2)} /> : null}
        <Credit x={56} y={cy + ch / 2 + 12} o={Math.min(1, rise * 2.2)} />
      </g>
    </Svg>
  );
};

// =====================================================================================================================
// S02 - the problem: a 200+ GB game (the PS5 game case) vs 16 GB of memory. Ends on the console's side, panel just
// lifting (S03 continues from that frame).
// =====================================================================================================================
const BK = {c: Math.cos((-18 * Math.PI) / 180), s: Math.sin((-18 * Math.PI) / 180), cp: Math.cos((14 * Math.PI) / 180), sn: Math.sin((14 * Math.PI) / 180)};
/** the GDDR6 chip standing on a small socket. (x, base) = bottom-left of the chip front */
const ChipProp: React.FC<{id: string; x: number; base: number; w: number; p: number; lit?: number}> = ({id, x, base, w, p, lit = 0}) => {
  const k = w / 26, h = 13 * k;
  return (
    <g transform={`translate(${x + w / 2} ${base}) scale(${0.6 + 0.4 * p}) translate(${-w / 2} 0)`} opacity={Math.min(1, p * 2)}>
      <ellipse cx={w / 2 + 14} cy={8} rx={w * 0.8} ry={22} fill="#000" opacity={0.55} />
      <polygon points={`-16,0 ${w + 12},9 ${w + 34},-8 6,-16`} fill="#11151D" stroke="#39414E" strokeWidth={1.2} />
      <polygon points={`-16,0 ${w + 12},9 ${w + 12},21 -16,12`} fill="#07090D" />
      <polygon points={`${w + 12},9 ${w + 34},-8 ${w + 34},4 ${w + 12},21`} fill="#04060A" />
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={-6 + i * (w / 8.4)} y={4 + i * 1.02} width={8} height={5} fill="#D8B45A" />)}
      <g transform={`matrix(${BK.c} ${-BK.s * BK.sn} 0 ${BK.cp} 0 ${-h * BK.cp - 4})`}>
        <polygon points={`${w},0 ${w + 9},-6 ${w + 9},${h - 6} ${w},${h}`} fill="#020304" />
        <polygon points={`0,0 9,-6 ${w + 9},-6 ${w},0`} fill="#3A404C" />
        <g transform={`scale(${k})`}><MemArt id={id} lit={lit} /></g>
      </g>
    </g>
  );
};

export const S02: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, id = 's02';
  const t200 = cueOr(b, ['200', 'two'], dur, 0.1), tGig = cueOr(b, ['gigabytes'], dur, 0.13), tPs = cueOr(b, ['ps5'], dur, 0.3);
  const tJam = cueOr(b, ['hold', 'sixteen'], dur, 0.44), t16 = cueOr(b, ['16', 'sixteen'], dur, 0.47), tMem = cueOr(b, ['memory'], dur, 0.56);
  const tWob = first(cue(b, ['once']), cue(b, ['hold']), Math.round(dur * 0.64)), tOpen = cueOr(b, ['open', 'chalo'], dur, 0.84), tBox = cueOr(b, ['box', 'kholte'], dur, 0.9);
  const tBar = tWob + 13, tLand = 7, tSweep = Math.max(tGig, t200) + 15, tSock = tPs - 14;

  // camera (world px; identity at s = 1). The last move lands exactly on S03's first frame.
  const moveD = Math.min(36, dur - tOpen), K0 = 1.15, AX = 880, AY = 640;   // console anchor in the world
  const cam = camEase(t, {x: 540, y: 1010, s: 1}, [
    {t: 6, d: Math.max(30, tJam - 6), x: 552, y: 1018, s: 1.03},
    {t: tOpen, d: moveD, x: AX, y: AY, s: 2.9 / K0},
  ]);
  const toS = (x: number, y: number): V2 => [(x - cam.x) * cam.s + 540, (y - cam.y) * cam.s + 1010];
  const go = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tOpen) / moveD));

  // the game case: falls in (mid-fall on frame 0), lands, later leans into the chip and strains (rotation only)
  const CWd = 500, CH = CWd * CASE_AR, baseY = 1485;
  // lands with an ease-out (no fast fall: big art moving fast reads as a camera jump)
  const fall = outC((t + 3) / 13), fy = -76 * (1 - fall), landQ = 1 - fall;
  const jam = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tJam) / 18));
  const wob = t > tWob ? Math.exp(-(t - tWob) / 22) * Math.sin((t - tWob) * 0.3) : 0;
  const wind = Math.sin(Math.PI * clamp01((t - tJam + 13) / 15)) * (1 - jam);
  const tOnly = cueOr(b, ['only', 'sirf'], dur, 0.4);
  const rot = -2 * landQ + 5 * jam + 0.5 * wob + 0.25 * jam * Math.sin(t * 0.2) - 1.6 * wind;
  const px = 560 + 30 * jam + 2 * wob - 14 * wind, a = (rot * Math.PI) / 180;
  const ccx = px + (-CWd / 2) * Math.cos(a) - (-CH / 2) * Math.sin(a), ccy = baseY + fy + (-CWd / 2) * Math.sin(a) + (-CH / 2) * Math.cos(a);
  const count = t < t200 ? 0 : lerp(0, 200, outC((t - t200) / 13));
  const plus = sp(t, t200 + 12, 'pop');
  const ripple = (t - tLand) / 16;
  const sizeP = sp(t, t200 - 1, 'pop'), barP = smooth((t - tBar) / 8);

  const chipP = sp(t, tPs, 'bouncy'), tagP = sp(t, tPs + 5, 'pop'), memP = sp(t, tMem, 'pop');
  const redP = smooth((t - tJam - 7) / 6), fitP = sp(t, tJam + 9, 'pop');
  const again = tOpen - tBar > 26 ? decay(t, tBar + 15, 9) : 0;
  const uiO = 1 - smooth((t - tOpen) / 7);
  const lift = ease((t - tBox) / 12);

  // console standing behind: screen-space, k follows the camera; yaw eases to its side on 'open'
  const kk = K0 * cam.s, yaw = lerp(30, 64, go), anchor = toS(AX, AY), [pcx, pcy] = ps5Aim(122, 179, anchor[0], anchor[1], kk, yaw);
  const strip = (u: number) => 0.3 + 0.08 * Math.sin(t * 0.12 + u * 5) + 0.6 * lift * (0.5 + 0.5 * Math.sin(t * 0.5 - u * 6));
  const chipX = 700, chipBase = 1436, chipW = 160;

  return (
    <Svg W={W} H={H}>
      <Backdrop id={id} t={t} W={W} H={H} accent={mix(COL.pink, COL.ps, go)} accent2={mix(COL.pink, COL.ps, go)} floorY={toS(0, 770)[1]} shiftX={-(cam.x - 540) * cam.s * 0.5}
                pool={{x: toS(AX, 870)[0], y: toS(AX, 870)[1], rx: 300 * cam.s, ry: 60 * cam.s, o: 0.35 + 0.5 * go}} />
      <PS5 id={`${id}-ps`} cx={pcx} cy={pcy} k={kk} yaw={yaw} strip={strip} dim={0.45 * (1 - go)} lift={lift} shadow={0.8} />
      {go < 1 ? (
        <g transform={`translate(${540 - cam.x * cam.s} ${1010 - cam.y * cam.s}) scale(${cam.s})`}>
          {/* floor pool under the case + dust ripple of the landing */}
          <ellipse cx={330} cy={1486} rx={500} ry={110} fill={`url(#${id}-pool)`} opacity={0.9} />
          <ellipse cx={px - CWd / 2 + 20} cy={baseY + 8} rx={CWd * 0.62} ry={26} fill="#000" opacity={0.55 * fall} />
          {ripple > 0 && ripple < 1 ? [0, 0.28].map((d, i) => { const q = clamp01(ripple - d) / (1 - d); return q > 0 ? <ellipse key={i} cx={310} cy={1488} rx={280 + 400 * outC(q)} ry={(280 + 400 * outC(q)) * 0.2} fill="none" stroke="#FFC9B0" strokeWidth={26 - 14 * q} opacity={0.16 * (1 - q)} /> : null; }) : null}
          {ripple > 0 && ripple < 1.3 ? Array.from({length: 16}).map((_, i) => { const an = (i / 16) * Math.PI * 2 + rnd(i) * 0.3, q = clamp01(ripple / 1.3), r = 270 + (240 + rnd(i * 3) * 200) * outC(q);
            return <rect key={i} x={310 + Math.cos(an) * r} y={1488 + Math.sin(an) * r * 0.2 - 30 * Math.sin(q * Math.PI) * rnd(i * 7)} width={10 + rnd(i * 5) * 12} height={8 + rnd(i * 5) * 8} rx={3} fill="#E9B7A6" opacity={0.38 * (1 - q)} />; }) : null}
          {/* socket outline waiting for the chip */}
          {t > tSock && chipP < 0.98 ? <polygon points={`${chipX - 18},${chipBase - 2} ${chipX + chipW + 14},${chipBase + 8} ${chipX + chipW + 38},${chipBase - 10} ${chipX + 6},${chipBase - 19}`} fill="none" stroke={COL.mem} strokeWidth={3} strokeDasharray="14 9" opacity={0.7 * smooth((t - tSock) / 6) * (1 - chipP)} /> : null}

          <GameCase id={`${id}-case`} cx={ccx} cy={ccy} w={CWd} rot={rot} sweep={(t - tSweep) / 16} shadow={0.6} />
          <Credit x={60} y={1500} />

          <ChipProp id={`${id}-chip`} x={chipX} base={chipBase} w={chipW} p={chipP} lit={0.6 * decay(t, t16, 12) + 0.8 * decay(t, tOnly, 10) + 0.5 * redP * (0.5 + 0.5 * Math.sin(t * 0.5))} />
          {/* red limit outline: the game does not fit */}
          {redP > 0.01 ? (
            <g opacity={redP * uiO}>
              <rect x={chipX - 20} y={chipBase - 122} width={chipW + 44} height={140} rx={14} fill={COL.red} opacity={0.1 + 0.06 * Math.sin(t * 0.5) + 0.3 * again} />
              <rect x={chipX - 20} y={chipBase - 122} width={chipW + 44} height={140} rx={14} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray="22 12" strokeDashoffset={-t * 1.2} />
            </g>
          ) : null}
          {/* steel label plate of the chip: 16 GB / MEMORY */}
          {tagP > 0.001 ? (
            <g transform={`translate(${chipX + chipW / 2 + 2} ${chipBase - 150 + (1 - tagP) * 20}) scale(${(0.9 + 0.1 * tagP) * (1 + 0.08 * decay(t, t16, 8) + 0.07 * again + 0.07 * decay(t, tOnly, 8))})`} opacity={Math.min(1, tagP * 2) * uiO}>
              {[0, 1].map((i) => <rect key={i} x={-5} y={-22 + i * 12} width={10} height={8} rx={2} fill={COL.mem} opacity={0.9} />)}
              <rect x={-100 + 4} y={-126 - 46 * memP + 6} width={200} height={100 + 46 * memP} rx={14} fill="#000" opacity={0.4} />
              <rect x={-100} y={-126 - 46 * memP} width={200} height={100 + 46 * memP} rx={14} fill={COL.mem} stroke="#DCE4EE" strokeWidth={1.5} />
              <rect x={-92} y={-118 - 46 * memP} width={184} height={12} rx={6} fill="#FFFFFF" opacity={0.25} />
              <text x={0} y={-52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill="#0A1222">16 GB</text>
              {memP > 0.01 ? <text x={0} y={-124} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#0A1222" opacity={memP}>MEMORY</text> : null}
            </g>
          ) : null}
          <Plate x={chipX + chipW / 2 + 2} y={chipBase + 46} anchor="c" title="doesn't fit" size={42} p={fitP} o={uiO} accent={COL.red} border={COL.red} flash={decay(t, tJam + 9, 8) + again} />
          {/* game size: the number rolls up, 25 blocks fill with it; later 2 of them = the 16 GB that fit */}
          {sizeP > 0.001 ? (
            <g transform={`translate(64 ${436 + (1 - sizeP) * 22}) scale(${0.94 + 0.06 * sizeP})`} opacity={Math.min(1, sizeP * 2) * uiO}>
              <rect x={5} y={8} width={604} height={240 + 50 * barP} rx={14} fill="#000" opacity={0.35} />
              <rect width={604} height={240 + 50 * barP} rx={14} fill="rgba(10,14,22,0.82)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
              <rect x={24} y={24} width={14} height={18} rx={2} fill={COL.pink} />
              <text x={50} y={46} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={COL.pink}>GTA 6 · GAME SIZE</text>
              <text x={22} y={152} fontFamily={FONT} fontWeight={800} fontSize={108} letterSpacing={-2} fill="#FFFFFF">{Math.round(count)}<tspan opacity={plus}>+</tspan> GB</text>
              {Array.from({length: 25}).map((_, i) => { const on = smooth((count - i * 8) / 8), me = i < 2 ? barP : 0;
                return <rect key={i} x={28 + i * 22.1} y={176} width={17} height={42} rx={4} fill={mix(mix('#18223A', mix(COL.pink, COL.orange, i / 24), on), '#DCE6F2', me)} opacity={i < 2 ? 1 : 1 - 0.5 * barP} />; })}
              {barP > 0.01 ? <g opacity={barP}><rect x={23} y={171} width={49} height={52} rx={7} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
                <text x={26} y={262} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={COL.mem}>ONLY 16 GB FITS AT ONCE</text></g> : null}
            </g>
          ) : null}
        </g>
      ) : null}
    </Svg>
  );
};

// =====================================================================================================================
// S03 - teardown. Starts on S02's last frame; ends top-down on the APU, big and centred.
// =====================================================================================================================
const AmdIcon: React.FC<{w: number}> = ({w}) => <g transform={`translate(0 ${-w * 0.21}) scale(${w / 24})`}><path d={siAmd.path} fill="#ED1C24" /></g>;
const fanAngle = (t: number, tSlow: number, tFast: number, slow = 2.5, fast = 8.5) => {
  const tau = Math.max(0, t - tFast), x = Math.min(1, tau / 14);
  return slow * Math.max(0, t - tSlow) + fast * (tau > 14 ? tau - 7 : 14 * (x * x * x - (x * x * x * x) / 2));
};
const Tag: React.FC<{x: number; y: number; text: string; color: string; p: number}> = ({x, y, text, color, p}) => p <= 0.001 ? null : (
  <g transform={`translate(${x} ${y + (1 - p) * 12})`} opacity={Math.min(1, p * 2)}>
    <rect width={text.length * 19.8 + 66} height={46} rx={14} fill="rgba(10,14,22,0.82)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
    <rect x={20} y={13} width={14} height={19} rx={2} fill={color} />
    <text x={46} y={33} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={color}>{text}</text>
  </g>
);

export const S03: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, id = 's03';
  const tOff = cueOr(b, ['off', 'hatao'], dur, 0.065), tHuge = cueOr(b, ['huge'], dur, 0.2), tFan = cueOr(b, ['fan'], dur, 0.26), tHeavy = cueOr(b, ['heavy'], dur, 0.38);
  const tHS = cueOr(b, ['heatsink'], dur, 0.42), tUnder = cueOr(b, ['underneath', 'neeche'], dur, 0.54), tOne = first(cue(b, ['one']), cue(b, ['ek'], 2), Math.round(dur * 0.65));
  const tChip = cueOr(b, ['chip'], dur, 0.72), tDoing = cueOr(b, ['doing', 'jo'], dur, 0.77), tAlmost = cueOr(b, ['almost'], dur, 0.82), tAll = cueOr(b, ['all', 'saara'], dur, 0.87), tWork = cueOr(b, ['work', 'kaam'], dur, 0.92);

  const cam = camEase(t, {u: 122, v: 179, k: 2.9, yaw: 64, pitch: 9, fy: 1010}, [
    {t: 0, d: 30, yaw: 76},
    {t: tHuge - 6, d: 24, v: 96, k: 4.2, yaw: 83, pitch: 7, fy: 990},
    {t: tHeavy - 7, d: 24, v: 236, k: 3.95, yaw: 86, pitch: 5, fy: 1050},
    {t: tUnder - 3, d: 26, v: BOARD_POS[1], k: 4.5, yaw: 90, pitch: 0, fy: 1020},
    {t: tOne - 2, d: 32, k: 10.1, fy: 1042},
  ]);
  const drift = 1 + 0.02 * smooth((t - tChip) / (dur - tChip));
  const k = cam.k * drift;
  const [pcx, pcy] = ps5Aim(cam.u, cam.v, 540, cam.fy, k, cam.yaw, cam.pitch);
  const lift = 1 + 0.7 * ease(t / Math.max(8, tOff)), off = clamp01((t - tOff) / 16);
  const light = smooth((t - tOff - 5) / 14);
  const fanLit = smooth((t - tHuge + 4) / 10), ang = fanAngle(t, tHuge, tFan), blur = smooth((t - tFan) / 12);
  const hsA = ease((t - tHS - 3) / 10), hsE = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tHS - 5) / 20)), hsO = 1 - smooth((t - tHS - 13) / 10);   // lifts slowly and fades: no fast big move
  const slide = ease((t - tUnder) / 18), boardLit = smooth((t - tUnder - 2) / 14);
  const pool = 0.9 * smooth((t - tOne) / 12) + 0.5 * decay(t, tDoing, 12);
  const head = (t0: number) => (t - t0) / 9;
  const route = (i: number, u: number) => {
    const kind = ROUTES[i].kind, t0 = kind === 'mem' ? tAlmost : kind === 'ssd' ? tAll : tDoing, h = head(t0) - u * 0.9;
    if (h < 0) return 0;
    const flow = smooth((t - tWork) / 6) * Math.pow(0.5 + 0.5 * Math.sin(t * 0.7 - u * 7 - i), 2);
    return Math.max(0.45 + 0.55 * Math.exp(-h * 2.2), 0.4 + 0.6 * flow);
  };
  const th = (cam.yaw * Math.PI) / 180, ph = (cam.pitch * Math.PI) / 180, dep: V2 = [(26 * Math.cos(th)) / Math.sin(th), (-26 * Math.sin(ph)) / (Math.sin(th) * Math.cos(ph))];
  const pipeLit = (i: number, u: number) => Math.exp(-Math.pow((u - (t - tHeavy) / 9 + 0.15) * 3.2, 2)) * (t > tHeavy ? 1 : 0);

  const interior = (
    <g>
      <defs>
        <clipPath id={`${id}-bay`}><rect x={12} y={154} width={220} height={198} rx={4} /></clipPath>
        <radialGradient id={`${id}-lp`}><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.2" /><stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0.05" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
      </defs>
      <Chassis id={`${id}-ch`} />
      <g clipPath={cam.k < 9 ? `url(#${id}-bay)` : undefined}>
        {hsO < 0.995 ? <g transform={`translate(${BOARD_POS[0]} ${BOARD_POS[1] + 46 * (1 - slide)})`}>
          <Board id={`${id}-bd`} t={t} route={route} memLit={smooth((t - tAlmost - 8) / 6)} ssdLit={smooth((t - tAll - 8) / 6)} shade={0.62 * (1 - boardLit)}>
            <ApuArt id={`${id}-apu`} t={t} pool={pool} logo={0.55 + 0.45 * smooth((t - tOne) / 10)} />
          </Board>
        </g> : null}
      </g>
      <g transform={`translate(${FAN_POS[0]} ${FAN_POS[1]})`}><Fan id={`${id}-fan`} ang={ang} blur={blur} lit={0.35 + 0.65 * fanLit} /><circle r={78} fill={`url(#${id}-lp)`} opacity={fanLit} /></g>
      {hsO > 0.005 ? (
        <g opacity={hsO}>
          <rect x={HS_POS[0] + 6 * hsA} y={HS_POS[1] + 8 * hsA + 14 * hsE} width={HS.w} height={HS.h} rx={4} fill="#000" opacity={0.5 * hsA} />
          <g transform={`translate(${HS_POS[0] - 10 * hsE + HS.w / 2} ${HS_POS[1] - 62 * hsE + HS.h / 2}) scale(${1 + 0.06 * hsA + 0.1 * hsE}) translate(${-HS.w / 2} ${-HS.h / 2})`}>
            <Heatsink id={`${id}-hs`} depth={dep} pipeLit={pipeLit} />
          </g>
        </g>
      ) : null}
      <rect width={244} height={358} rx={5} fill="#03050A" opacity={0.6 * (1 - light)} />
    </g>
  );
  const fanO = sp(t, tFan, 'pop') * (1 - smooth((t - tHeavy + 9) / 7));
  const hsLab = sp(t, tHS, 'pop') * (1 - smooth((t - tHS - 13) / 7));
  return (
    <Svg W={W} H={H}>
      <Backdrop id={id} t={t} W={W} H={H} accent={COL.ps} floorY={lerp((770 - 640) * (2.9 / 1.15) + 1010, 2300, smooth((t - tOff) / 40))} floor={t < tHuge + 20}
                shiftX={-(880 - 540) * (2.9 / 1.15) * 0.5} pool={{x: 540, y: (870 - 640) * (2.9 / 1.15) + 1010, rx: 300 * (2.9 / 1.15), ry: 60 * (2.9 / 1.15), o: 0.85}} />
      <PS5 id={`${id}-ps`} cx={pcx} cy={pcy} k={k} yaw={cam.yaw} pitch={cam.pitch} lift={lift} offL={off} offR={off} interior={interior} shadow={0.8 * (1 - smooth((t - tOff) / 30))} stand={1 - smooth((cam.yaw - 72) / 8)}
           strip={(u) => 0.3 + 0.5 * (1 - off) * (0.5 + 0.5 * Math.sin(t * 0.5 - u * 6))} />
      <Plate x={56} y={436} title="120 mm fan" eyebrow="HUGE" size={50} p={Math.min(1, sp(t, tFan, 'pop'))} o={fanO > 0 ? Math.min(1, fanO * 1.2) : 0} accent={COL.ps} />
      <Plate x={56} y={1478} title="heatsink" eyebrow="COPPER HEAT PIPES" size={48} p={sp(t, tHS, 'pop')} o={hsLab > 0 ? Math.min(1, hsLab * 1.2) : 0} accent={COL.amber} />
      <Plate x={56} y={414} title="one AMD chip" size={46} p={sp(t, tChip, 'pop')} accent={COL.red} icon={<AmdIcon w={104} />} iconW={122} flash={decay(t, tChip + 6, 8) * 0.4} />
      <Tag x={56} y={702} text="MEMORY" color={COL.mem} p={sp(t, tAlmost + 9, 'pop')} />
      <Tag x={56} y={1346} text="SSD" color={COL.ssd} p={sp(t, tAll + 9, 'pop')} />
      <IllTag x={672} y={1622} o={smooth((t - tOff - 12) / 8)} />
    </Svg>
  );
};

// =====================================================================================================================
// S13 - heat. The board + APU again (top-down): heat map, liquid metal, heatsink back on, the fan pulls the heat out.
// =====================================================================================================================
export const S13: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, id = 's13';
  const tHot = cueOr(b, ['hot', 'heat'], dur, 0.14), tSony = cueOr(b, ['sony'], dur, 0.3), tLiq = cueOr(b, ['liquid'], dur, 0.4), tMetal = cueOr(b, ['metal'], dur, 0.45);
  const tChip = cueOr(b, ['chip'], dur, 0.5), tGiant = cueOr(b, ['giant'], dur, 0.66), tFan = cueOr(b, ['fan'], dur, 0.74), tCool = cueOr(b, ['cool'], dur, 0.88);
  const cam = camEase(t, {u: 122, v: BOARD_POS[1], k: 9.7, fy: 1052}, [
    {t: 0, d: Math.max(30, tSony), k: 10.3},
    {t: tGiant - 12, d: 38, v: 196, k: 3.3, fy: 1040},
  ]);
  const out = smooth((t - tGiant + 12) / 38);
  const k = cam.k * (1 + 0.025 * smooth((t - tFan) / Math.max(10, dur - tFan)));
  const heat = smooth((t - tHot) / 18), heatMax = 0.5 + 0.5 * smooth((t - tHot - 8) / 24);
  const cool = ease((t - tCool) / 16);
  const metal = ease((t - tLiq) / 18);
  const hsIn = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((t - tGiant - 2) / 20)), hsHeat = smooth((t - tGiant - 16) / 16);
  const ang = fanAngle(t, tGiant, tFan, 1.5, 8.5), blur = smooth((t - tFan) / 12);
  const tGets = cueOr(b, ['gets', 'kaam'], dur, 0.07);
  const busy = 0.45 + 0.55 * smooth((t - tGets + 2) / 8);
  const route = (i: number, u: number) => 0.3 + 0.7 * busy * Math.pow(0.5 + 0.5 * Math.sin(t * (0.6 + 0.25 * heat) - u * 7 - i), 2);
  const hsHeatF = (x: number, y: number) => { const d = Math.hypot(x - 102, y - 90); return smooth((hsHeat * 210 - d) / 50) * clamp01(1.05 - d / 190); };
  const level = clamp01(0.14 + 0.86 * smooth((t - tHot) / 24) - 0.12 * smooth((t - tMetal) / 14) - 0.22 * smooth((t - tFan - 4) / 16) - 0.42 * cool);
  const flowK = smooth((t - tFan - 3) / 10);
  const lane = (i: number): V2[] => { const x = 34 + (i % 7) * 30 + rnd(i) * 8; return [[x, 250], [x, 176], [122 + (x - 122) * 0.45, 112], [60, 58 + (i % 5) * 9], [-90, 44 + (i % 5) * 12]]; };
  return (
    <Svg W={W} H={H}>
      <Backdrop id={id} t={t} W={W} H={H} accent={mix(COL.amber, '#6FA8E8', cool)} floor={false} />
      <g transform={`translate(${540 - cam.u * k} ${cam.fy - cam.v * k}) scale(${k})`}>
        <defs><radialGradient id={`${id}-lp`}><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient></defs>
        <Chassis id={`${id}-ch`} />
        {hsIn < 0.995 ? <g transform={`translate(${BOARD_POS[0]} ${BOARD_POS[1]})`}>
          <Board id={`${id}-bd`} t={t} route={route} memLit={0.8 * busy} ssdLit={0.6 * busy}>
            <rect x={-28} y={-28} width={56} height={56} rx={1.6} fill={COL.amber} opacity={0} />
            <ApuArt id={`${id}-apu`} t={t} pool={0.4 + 0.6 * decay(t, tChip, 14) + 0.6 * decay(t, tGets, 12)} ripple={(t - tChip) / 12} heat={heat} heatMax={heatMax} metal={metal} metalSweep={(t - tMetal) / 13} />
          </Board>
        </g> : null}
        <g transform={`translate(${FAN_POS[0]} ${FAN_POS[1]})`}><Fan id={`${id}-fan`} ang={ang} blur={blur} lit={0.5 + 0.5 * out} /><circle r={78} fill={`url(#${id}-lp)`} opacity={blur} /></g>
        {hsIn > 0.005 ? (
          <g opacity={smooth(hsIn * 2.2)}>
            <rect x={HS_POS[0] + 8 * (1 - hsIn)} y={HS_POS[1] + 10 * (1 - hsIn)} width={HS.w} height={HS.h} rx={4} fill="#000" opacity={0.5 * hsIn} />
            <g transform={`translate(${HS_POS[0] + HS.w / 2} ${HS_POS[1] + HS.h / 2}) scale(${1.03 - 0.03 * hsIn}) translate(${-HS.w / 2} ${-HS.h / 2})`}>
              <Heatsink id={`${id}-hs`} heat={hsHeatF} cool={cool} />
            </g>
          </g>
        ) : null}
        {/* heat leaving as small warm blocks: fins -> fan -> out the back */}
        {flowK > 0.01 ? Array.from({length: 21}).map((_, i) => {
          const q = ((t - tFan) * 0.016 * (1 + 0.3 * rnd(i * 3)) + rnd(i * 5.1)) % 1, L = lane(i), sgm = Math.min(3, Math.floor(q * 4)), f = q * 4 - sgm, e = smooth(f);
          const x = lerp(L[sgm][0], L[sgm + 1][0], e), y = lerp(L[sgm][1], L[sgm + 1][1], e), sz = 9 - 3 * q;
          const col = mix(mix(COL.red, COL.amber, clamp01(q * 1.6)), '#7FB2EA', cool);
          return <rect key={i} x={x - sz / 2} y={y - sz / 2} width={sz} height={sz} rx={1.4} fill={col} opacity={flowK * Math.sin(Math.PI * q) * 0.95} />;
        }) : null}
      </g>
      {/* temperature bar (no numbers) */}
      <g transform="translate(34 706)">
        <rect x={4} y={7} width={104} height={640} rx={14} fill="#000" opacity={0.35} />
        <rect width={104} height={640} rx={14} fill="rgba(10,14,22,0.82)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
        <text x={52} y={46} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={2} fill={mix(COL.amber, '#7FB2EA', cool)}>HEAT</text>
        {Array.from({length: 13}).map((_, i) => {
          const on = smooth((level * 13 - i) / 0.9), col = mix(i < 5 ? mix('#FFD27A', COL.amber, i / 5) : mix(COL.amber, COL.red, (i - 5) / 7), '#7FB2EA', cool);
          const top = i === 12 && level > 0.95 ? 0.7 + 0.3 * Math.sin(t * 0.6) : 1;
          return <rect key={i} x={20} y={590 - i * 42} width={64} height={34} rx={6} fill={mix('#141C2C', col, on * top)} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />;
        })}
      </g>
      <Plate x={56} y={410} title="PS5 cooling" eyebrow="THE FIX" size={44} p={sp(t, tSony, 'pop')} o={1 - smooth((t - Math.min(tMetal, tGiant - 10)) / 5)} accent={COL.ps} />
      <Plate x={56} y={410} title="liquid metal" eyebrow="BETWEEN CHIP AND HEATSINK" size={44} p={sp(t, tMetal + 3, 'pop')} o={1 - smooth((t - tGiant + 10) / 8)} accent="#DCE6F2" flash={decay(t, tMetal + 8, 8) * 0.4} />
      <Plate x={1036} y={424} anchor="r" title="120 mm fan" eyebrow="GIANT" size={44} p={sp(t, tFan, 'pop')} accent={mix(COL.amber, '#7FB2EA', cool)} />
      <IllTag />
    </Svg>
  );
};
