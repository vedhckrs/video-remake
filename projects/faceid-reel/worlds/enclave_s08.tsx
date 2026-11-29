// S08 "It checks that math against the face you enrolled. The images are thrown away, and nothing leaves your phone."
// Inside the phone's screen: the NOW and ENROLLED number columns slide together and tick green row by row -> MATCH.
// The IR image and the depth map crumple on "thrown" and dissolve on "away" while the camera pulls back to the whole
// phone: a generic cloud is struck out on "nothing", the data packets bounce off the rim, the enclave chip stays lit.
import React from 'react';
import type {WorldDef, WorldDrawProps} from '../../../src/kit/explainer/world';
import {Burst} from '../../../src/kit/explainer/world';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {at, clamp01, CYAN, depthCol, dotPath, FAIL, flash, GOLD, GRN, HEAD, HeadShaded, lerp, meshPaths, Phone3D, phoneGeo, Plate, ramp, rnd, smooth, VIO} from './enclave_kit';

const id = 's08';
const WW = 2400, WH = 3200, PW = 1160, PH = 2400, PCX = 700, PCY = 1760;
const G = phoneGeo(PW, PH), sw = G.sw, sh = G.sh, MX = sw / 2;
const SX = PCX - PW / 2 + G.bz, SY = PCY - PH / 2 + G.bz;
const ROWS = ['0.8213', '-0.1742', '0.5560', '-0.9038', '0.3327'];
const CWD = 380, GUT = 104, RY = 356, RH = 84;
const CARD = {w: 330, h: 330, y: 952}, CAX = [MX - 230, MX + 230], HSC = 118;
const MESH = meshPaths(HEAD, (p) => [p[0] * HSC, p[1] * HSC], 8);
const CLOUD: [number, number] = [1530, 930];
const cloudD = 'M-190 90a95 95 0 0 1 -12 -189a150 150 0 0 1 286 -42a120 120 0 0 1 150 120a112 112 0 0 1 -20 111z';

const Card: React.FC<{k: number; t: number; tIn: number; tHi: number; tCr: number; tAw: number}> = ({k, t, tIn, tHi, tCr, tAw}) => {
  const up = ramp(t, tIn + k * 3, tIn + 12 + k * 3), k1 = ramp(t, tCr + k * 2, tCr + 8 + k * 2), k2 = ramp(t, tAw + k * 2, tAw + 13 + k * 2);
  if (up <= 0) return null;
  const cx = CAX[k], cy = CARD.y + CARD.h / 2 + 90 * (1 - up), hw = CARD.w / 2, hh = CARD.h / 2;
  const per = Array.from({length: 16}).map((_, n) => {
    const q = n / 16 * 4, s = Math.floor(q), f = q - s;
    const p = s === 0 ? [-hw + f * 2 * hw, -hh] : s === 1 ? [hw, -hh + f * 2 * hh] : s === 2 ? [hw - f * 2 * hw, hh] : [-hw, hh - f * 2 * hh];
    const sq = 1 - k1 * (0.25 + 0.4 * rnd(n * 3.7 + k * 11));
    return [p[0] * sq, p[1] * sq];
  });
  const parts = k2 > 0 ? Array.from({length: 150}).map((_, n) => {
    const a = rnd(n * 1.7 + k) * Math.PI * 2, r = 30 + 110 * rnd(n * 5.1), d = k2 * (120 + 320 * rnd(n * 2.3));
    return [cx + Math.cos(a) * (r * 0.6 + d), cy + Math.sin(a) * (r * 0.6 + d * 0.7) + 260 * k2 * k2];
  }) : [];
  const hi = flash(t, tHi, 8);
  return (
    <g>
      <g transform={`translate(${cx},${cy}) rotate(${(k ? -16 : 14) * k1}) scale(${1 - 0.42 * k1})`} opacity={up * (1 - ramp(k2, 0, 0.55))}>
        <clipPath id={`${id}-cc${k}`}><polygon points={per.map((p) => p.join(',')).join(' ')} /></clipPath>
        <g clipPath={`url(#${id}-cc${k})`}>
          <rect x={-hw} y={-hh} width={CARD.w} height={CARD.h} fill={k ? '#0A0C1C' : `url(#${id}-ir)`} />
          <g transform="translate(-14,-22)">
            {k ? MESH.map((d, n) => <path key={n} d={d} fill="none" stroke={depthCol(n / 7)} strokeWidth={1.1} opacity={0.6 + 0.4 * (n / 7)} />) : <HeadShaded s={HSC} tone="ir" />}
          </g>
          {k ? null : <rect x={-hw} y={-hh} width={CARD.w} height={CARD.h} fill={`url(#${id}-grain)`} />}
          <rect x={-hw} y={-hh} width={CARD.w} height={CARD.h} fill={`url(#${id}-cv)`} />
          {per.map((p, n) => { const q = per[(n + 1) % 16]; return <polygon key={n} points={`0,0 ${p.join(',')} ${q.join(',')}`} fill={n % 2 ? '#000' : '#FFF'} opacity={(n % 2 ? 0.5 : 0.22) * k1 * (0.4 + 0.6 * rnd(n * 9))} />; })}
        </g>
        <polygon points={per.map((p) => p.join(',')).join(' ')} fill="none" stroke={k ? CYAN : '#E9DCCB'} strokeWidth={3 + 5 * hi} opacity={0.6 + 0.4 * hi} strokeLinejoin="round" />
        <g opacity={1 - k1}><rect x={-hw + 12} y={-hh + 12} width={k ? 152 : 132} height={34} rx={8} fill="rgba(5,6,10,0.8)" /><text x={-hw + 24} y={-hh + 36} fontFamily={MONO} fontWeight={600} fontSize={20} letterSpacing={2} fill={k ? CYAN : '#F0E4D4'}>{k ? 'DEPTH MAP' : 'IR IMAGE'}</text></g>
      </g>
      {k2 > 0 ? <path d={dotPath(parts)} stroke={k ? '#8FD8FF' : '#E9DCCB'} strokeWidth={7 * (1 - k2) + 1} strokeLinecap="round" fill="none" opacity={1 - ramp(k2, 0.5, 1)} /> : null}
    </g>
  );
};

const Screen: React.FC<{t: number; T: Record<string, number>}> = ({t, T}) => {
  const d = 105 * (1 - (0.3 * ramp(t, 0, T.checks + 4) + 0.3 * ramp(t, T.checks + 4, T.math + 4) + 0.4 * ramp(t, T.math + 4, T.against + 1)));
  const xl = MX - GUT / 2 - CWD - d, xr = MX + GUT / 2 + d;
  const tk = [T.against, T.against + 6.2, T.face, T.face + 6.2, T.enrolled];
  const done = ramp(t, T.enrolled, T.enrolled + 5), n = tk.filter((x) => t >= x).length;
  const stay = ramp(t, T.phone, T.phone + 6), chipY = 1650;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-scr`} cx="50%" cy="30%" r="80%"><stop offset="0" stopColor="#161C30" /><stop offset="0.55" stopColor="#0A0D18" /><stop offset="1" stopColor="#05060B" /></radialGradient>
        <pattern id={`${id}-sg`} width="48" height="48" patternUnits="userSpaceOnUse"><circle cx="24" cy="24" r="1.5" fill="#9FB0E8" opacity="0.2" /></pattern>
        <radialGradient id={`${id}-ir`} cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#4A4039" /><stop offset="1" stopColor="#14100E" /></radialGradient>
        <pattern id={`${id}-grain`} width="7" height="7" patternUnits="userSpaceOnUse"><rect x="1" y="2" width="1.4" height="1.4" fill="#FFF" opacity="0.12" /><rect x="4.5" y="5" width="1.4" height="1.4" fill="#000" opacity="0.25" /><rect x="5" y="0.5" width="1.2" height="1.2" fill="#FFF" opacity="0.07" /></pattern>
        <radialGradient id={`${id}-cv`} cx="50%" cy="45%" r="70%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        <linearGradient id={`${id}-gd`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0C2" /><stop offset="0.4" stopColor={GOLD} /><stop offset="1" stopColor="#7A4E06" /></linearGradient>
        <linearGradient id={`${id}-chip`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2A2D3A" /><stop offset="0.5" stopColor="#12141C" /><stop offset="1" stopColor="#0A0B10" /></linearGradient>
      </defs>
      <rect width={sw} height={sh} fill={`url(#${id}-scr)`} />
      <rect width={sw} height={sh} fill={`url(#${id}-sg)`} />
      <ellipse cx={MX} cy={560} rx={520} ry={380} fill={GRN} opacity={0.1 * done} />
      <g fontFamily={MONO} fontWeight={600} fontSize={22} letterSpacing={4}>
        <circle cx={MX - 196} cy={196} r={7} fill={GOLD} opacity={0.6 + 0.4 * Math.sin(t / 3)} /><text x={MX + 10} y={204} textAnchor="middle" fill={GOLD}>SECURE ENCLAVE · MATCHING</text>
      </g>
      {/* the two number columns */}
      {[0, 1].map((c) => {
        const x = c ? xr : xl, col = c ? GOLD : CYAN, live = !c && t < T.math;
        return (
          <g key={c} transform={`translate(${x},0)`}>
            <rect x={-12} y={RY - 118} width={CWD + 24} height={RH * 5 + 134} rx={26} fill="rgba(10,13,24,0.86)" stroke={done > 0.5 ? GRN : col} strokeOpacity={0.55 + 0.3 * flash(t, c ? T.against : T.math, 6)} strokeWidth={2.5} />
            <rect x={-6} y={RY - 112} width={CWD + 12} height={50} rx={20} fill="#FFFFFF" opacity={0.05} />
            <text x={CWD / 2} y={RY - 70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={5} fill={col}>{c ? 'ENROLLED' : 'NOW'}</text>
            {ROWS.map((r, k) => {
              const ok = t >= tk[k], f = flash(t, tk[k], 5), y = RY + k * RH;
              const txt = live ? r.replace(/\d/g, (_, p: number) => String(Math.floor(rnd(Math.floor(t * 1.5) * 3.1 + k * 17 + p) * 10))) : r;
              return (
                <g key={k}>
                  <rect x={8} y={y - 34} width={CWD - 16} height={RH - 14} rx={14} fill={ok ? GRN : '#FFFFFF'} opacity={ok ? 0.14 + 0.4 * f : 0.05} />
                  <rect x={8} y={y - 34} width={CWD - 16} height={RH - 14} rx={14} fill="none" stroke={ok ? GRN : col} strokeOpacity={ok ? 0.8 : 0.22} strokeWidth={2} />
                  <text x={CWD - 40} y={y + 15} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={47} letterSpacing={2} fill={ok ? '#EFFFF7' : live ? '#9FDFE6' : '#FFFFFF'}>{txt}</text>
                </g>
              );
            })}
          </g>
        );
      })}
      {/* row-by-row ticks in the gutter */}
      {ROWS.map((_, k) => {
        const s = ramp(t, tk[k], tk[k] + 4), y = RY + k * RH + 1, cl = clamp01(1 - d / 40);
        return (
          <g key={k} transform={`translate(${MX},${y})`}>
            <path d="M-46 0H46" stroke={s > 0 ? GRN : '#8FA3FF'} strokeWidth={3} strokeDasharray="5 7" strokeDashoffset={-t * 1.5} opacity={0.25 + 0.5 * cl} />
            <circle r={30 * s + 14 * flash(t, tk[k], 4)} fill="#062016" stroke={GRN} strokeWidth={3.5} opacity={s} />
            <path d="M-13 1L-4 10L14 -10" fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="42" strokeDashoffset={42 * (1 - s)} opacity={s} />
          </g>
        );
      })}
      {/* progress / MATCH bar */}
      <g transform={`translate(${MX},${RY + RH * 5 + 62})`}>
        <rect x={-432} y={-40} width={864} height={80} rx={24} fill={done > 0.5 ? '#07261A' : 'rgba(10,13,24,0.86)'} stroke={done > 0.5 ? GRN : '#5B678F'} strokeWidth={3} />
        <rect x={-420} y={-28} width={840 * (n / 5)} height={56} rx={16} fill={GRN} opacity={0.2 + 0.25 * flash(t, T.enrolled, 8)} />
        <text x={0} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing={8} fill={done > 0.5 ? GRN : '#AEB8D8'}>{done > 0.5 ? 'MATCH' : n ? 'CHECKING' : 'COMPARE'}</text>
        {done > 0.5 ? <path d="M-150 -1L-134 15L-106 -17" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </g>
      <Burst t={t} at={T.enrolled} x={MX} y={RY + RH * 5 + 62} color={GRN} n={20} r={420} />
      {/* the images: lifted in, then thrown away */}
      {[0, 1].map((k) => <path key={k} d={`M${CAX[k]} ${CARD.y - 6}V${CARD.y - 40}H${MX - GUT / 2 - CWD / 2 + (k ? 60 : -60)}V${RY + RH * 5 + 110}`} fill="none" stroke={k ? CYAN : '#E9DCCB'} strokeWidth={3} strokeDasharray="6 10" strokeDashoffset={-t * 3} opacity={0.5 * (1 - ramp(t, T.thrown, T.thrown + 4))} />)}
      <Plate x={MX} y={CARD.y - 40} text="IMAGES" size={22} color="#E9DCCB" o={ramp(t, T.images, T.images + 4) * (1 - ramp(t, T.thrown, T.thrown + 4))} />
      <Card k={0} t={t} tIn={-30} tHi={T.images} tCr={T.thrown} tAw={T.away} />
      <Card k={1} t={t} tIn={-30} tHi={T.images} tCr={T.thrown} tAw={T.away} />
      <Plate x={MX} y={CARD.y + CARD.h / 2} text="DISCARDED" size={30} color="#B9BFD0" o={ramp(t, T.away + 5, T.away + 11)} />
      {/* the enclave chip: where the math stays */}
      <g opacity={0.55 + 0.45 * stay}>
        {[-1, 0, 1].map((k) => <path key={k} d={`M${MX + k * 150} ${RY + RH * 5 + 104}V${chipY - 290}`} stroke={GOLD} strokeWidth={3} strokeDasharray="6 12" strokeDashoffset={-t * 2.5} opacity={0.4} />)}
        {Array.from({length: 28}).map((_, k) => { const s2 = Math.floor(k / 7), f = (k % 7 - 3) * 62; const p = s2 === 0 ? [f, -262] : s2 === 1 ? [f, 262] : s2 === 2 ? [-262, f] : [262, f];
          return <rect key={k} x={MX + p[0] - (s2 < 2 ? 12 : 26)} y={chipY + p[1] - (s2 < 2 ? 26 : 12)} width={s2 < 2 ? 24 : 52} height={s2 < 2 ? 52 : 24} rx={5} fill={`url(#${id}-gd)`} opacity={0.75} />; })}
        <rect x={MX - 240} y={chipY - 240} width={480} height={480} rx={44} fill={`url(#${id}-chip)`} stroke={`url(#${id}-gd)`} strokeWidth={7} />
        <rect x={MX - 204} y={chipY - 204} width={408} height={408} rx={28} fill="none" stroke={GOLD} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="3 9" />
        <ellipse cx={MX} cy={chipY} rx={330} ry={330} fill={GOLD} opacity={0.05 + 0.13 * stay + 0.1 * flash(t, T.phone, 8)} />
        <g transform={`translate(${MX},${chipY - 26})`}>
          <path d="M-52 -18V-62a52 52 0 0 1 104 0V-18" fill="none" stroke={`url(#${id}-gd)`} strokeWidth={24} strokeLinecap="round" />
          <rect x={-88} y={-26} width={176} height={138} rx={24} fill={`url(#${id}-gd)`} /><circle cx={0} cy={32} r={19} fill="#1A1206" /><rect x={-7} y={36} width={14} height={40} rx={6} fill="#1A1206" />
        </g>
        <text x={MX} y={chipY + 172} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={32} letterSpacing={5} fill={GOLD}>SECURE ENCLAVE</text>
      </g>
      <Plate x={MX} y={chipY - 372} text="STAYS ON THE DEVICE" size={40} color={GRN} o={stay} />
      <rect width={sw} height={sh} fill={GOLD} opacity={0.05 * flash(t, T.phone, 8)} />
    </g>
  );
};

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const T: Record<string, number> = {checks: at(beats, 'checks', 11.5), math: at(beats, 'math', 24), against: at(beats, 'against', 31), face: at(beats, 'face', 43.5), enrolled: at(beats, 'enrolled', 56),
    images: at(beats, 'images', 88.5), thrown: at(beats, 'thrown', 102), away: at(beats, 'away', 109.5), nothing: at(beats, 'nothing', 124), leaves: at(beats, 'leaves', 134), phone: at(beats, 'phone', 145)};
  const kp = ramp(t, T.thrown - 2, T.thrown + 34);
  const cl = ramp(t, T.away + 1, T.away + 10), strike = ramp(t, T.nothing, T.nothing + 5), bounce = ramp(t, T.leaves, T.leaves + 9), stay = ramp(t, T.phone, T.phone + 6);
  const P0: [number, number] = [1255, 1180], rim: [number, number] = [1330, 1105];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH}}>
      <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <radialGradient id={`${id}-bg`} cx={PCX} cy={1500} r={1900} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#151927" /><stop offset="0.5" stopColor="#0A0C14" /><stop offset="1" stopColor="#05060A" /></radialGradient>
          <pattern id={`${id}-bgp`} width="64" height="64" patternUnits="userSpaceOnUse"><path d="M0 .5H64M.5 0V64" stroke="#8FA3FF" strokeOpacity="0.05" /></pattern>
          <linearGradient id={`${id}-cl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C88B4" /><stop offset="1" stopColor="#2A3150" /></linearGradient>
          <radialGradient id={`${id}-ph`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={GOLD} stopOpacity="0.28" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
        </defs>
        <rect x={-800} y={-400} width={WW + 1600} height={WH + 800} fill={`url(#${id}-bg)`} />
        <rect x={-800} y={-400} width={WW + 1600} height={WH + 800} fill={`url(#${id}-bgp)`} />
        <ellipse cx={PCX} cy={PCY - 200} rx={1100} ry={1500} fill={`url(#${id}-ph)`} opacity={0.3 + 0.7 * stay} />
      </svg>
      <Phone3D uid={`${id}p`} cx={PCX} cy={PCY} w={PW} h={PH} ry={-11 * kp} rx={3 * kp} glow={GOLD} glowA={0.25 + 0.6 * stay}>
        <Screen t={t} T={T} />
      </Phone3D>
      {/* outside the phone: the cloud that never gets anything */}
      <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {cl > 0 ? (
          <g>
            <path d={`M${P0[0]} ${P0[1]}Q${1420} ${1010} ${CLOUD[0] - 120} ${CLOUD[1] + 90}`} fill="none" stroke={strike > 0.5 ? FAIL : '#AEB8D8'} strokeWidth={5} strokeDasharray="10 16" strokeDashoffset={strike > 0.5 ? 0 : -t * 4} opacity={cl * (0.8 - 0.5 * strike)} />
            {[0, 1, 2, 3].map((k) => {
              const q0 = ((t - T.away) / 14 + k * 0.25) % 1, q = strike > 0 ? Math.min(q0, 0.3) : q0 * 0.6;
              const back = bounce > 0 ? smooth(bounce * 1.4 - k * 0.1) : 0;
              const x = lerp(lerp(P0[0], rim[0] + 40, q / 0.3 * 0.5), P0[0] - 240, back), y = lerp(lerp(P0[1], rim[1] - 30, q / 0.3 * 0.5), P0[1] + 380, back);
              return <rect key={k} x={x - 16} y={y - 16} width={32} height={32} rx={7} fill={back > 0 ? GOLD : CYAN} opacity={cl * (1 - back * 0.9) * 0.95} transform={`rotate(${t * 6 + k * 30} ${x} ${y})`} />;
            })}
            {/* shield flash on the rim */}
            <path d={`M${rim[0] - 30} ${rim[1] - 220}Q${rim[0] + 50} ${rim[1]} ${rim[0] - 30} ${rim[1] + 260}`} fill="none" stroke={GOLD} strokeWidth={10 + 10 * flash(t, T.nothing, 6)} strokeLinecap="round" opacity={strike * (0.55 + 0.45 * flash(t, T.leaves, 8))} />
            <g transform={`translate(${CLOUD[0]},${CLOUD[1]}) scale(${0.62 + 0.2 * cl})`} opacity={cl}>
              <ellipse cx={0} cy={0} rx={380} ry={300} fill={strike > 0.3 ? FAIL : '#8FA3FF'} opacity={0.07 + 0.08 * flash(t, T.nothing, 8)} />
              <path d={cloudD} fill={`url(#${id}-cl)`} stroke={strike > 0.5 ? '#7C8296' : '#E6ECFF'} strokeWidth={7} strokeLinejoin="round" opacity={1 - 0.2 * strike} />
              <path d="M-150 -40a70 70 0 0 1 70 -70" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.35 * (1 - strike)} />
              <path d="M0 62V-48M-42 -8L0 -52L42 -8" fill="none" stroke="#E6ECFF" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * (1 - strike)} />
              <circle r={236} fill="none" stroke={FAIL} strokeWidth={22} strokeDasharray={1483} strokeDashoffset={1483 * (1 - strike)} transform="rotate(-135)" />
              <path d="M-167 -167L167 167" stroke={FAIL} strokeWidth={22} strokeLinecap="round" strokeDasharray={473} strokeDashoffset={473 * (1 - ramp(strike, 0.3, 1))} />
            </g>
            <Plate x={CLOUD[0]} y={CLOUD[1] + 262} text={strike > 0.5 ? 'NO UPLOAD' : 'CLOUD'} size={40} color={strike > 0.5 ? FAIL : '#C8D2FF'} o={cl} />
          </g>
        ) : null}
        <Burst t={t} at={T.nothing} x={CLOUD[0]} y={CLOUD[1]} color={FAIL} n={16} r={420} />
      </svg>
    </div>
  );
};
void VIO; void SX; void SY; void sh;

export const s08: WorldDef = {id, home: 'home', anchors: {home: {x: PCX, y: 1150, zoom: 1}, phone: {x: 1040, y: 1440, zoom: 0.8}}, palette: {bg0: '#05060A', bg1: '#12141C', particles: '#9FE8D0', glow: '#34E89E'}, Draw};
