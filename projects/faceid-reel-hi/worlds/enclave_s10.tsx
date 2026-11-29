// S10 "The odds a random stranger unlocks it? Less than one in a million. Your eyes even have to be open."
// A: a crowd of tiny head icons ripples out to the horizon while the counter climbs to 1,000,000; a reticle hops on
// "random" and one lone icon glows red on "stranger" - its lock stays shut on "unlocks". B: an infrared close-up of
// an eye, closed -> the padlock shakes on "even" and only clicks open (green) when the lids open on "open".
import React from 'react';
import type {WorldDef, WorldDrawProps} from '../../../src/kit/explainer/world';
import {Burst} from '../../../src/kit/explainer/world';
import {sp} from '../../../src/kit/explainer/tokens';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {at, clamp01, FAIL, flash, GOLD, GRN, lerp, Plate, ramp, RED, REDG, rnd} from './enclave_kit';

const id = 's10';
const WW = 1400, WH = 2400, CX = 700;
const NR = 20, rowY = (r: number) => 1020 + 900 * Math.pow(r / (NR - 1), 1.7), rowS = (r: number) => 0.3 + 1.15 * Math.pow(r / (NR - 1), 1.35);
const icon = (s: number) => `M${-21 * s} ${44 * s}C${-21 * s} ${14 * s} ${21 * s} ${14 * s} ${21 * s} ${44 * s}Z`;
const SR = 13, SXI = 3;                                     // the stranger: row / icon index right of centre
const EY = 1290, EW = 410;                                  // eye centre / half width

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tOdds = at(beats, 'odds', 11), tRan = at(beats, 'random', 20), tStr = at(beats, 'stranger', 29.5), tUnl = at(beats, 'unlocks', 41), tLess = at(beats, 'less', 68), tOne = at(beats, 'one', 80), tMil = at(beats, 'million', 93);
  const tEyes = at(beats, 'eyes', 133), tEven = at(beats, 'even', 138.5), tOpen = at(beats, 'open', 154.5);
  const kA = 1 - ramp(t, tMil + 16, tMil + 28), kB = ramp(t, tMil + 20, tEyes - 3);
  const q = clamp01((t - tOdds) / (tMil - tOdds)), p = 1 - Math.pow(1 - q, 2.2);
  const val = t < tOdds ? 1 : q >= 1 ? 1000000 : Math.max(1, Math.round(Math.pow(10, 6 * p)));
  const R = 80 + 1500 * ramp(t, 0, tUnl) , land = flash(t, tMil, 9);
  const str = ramp(t, tStr, tStr + 4), sS = rowS(SR), sp0 = 74 * sS, sx = CX + (SR % 2 ? sp0 / 2 : 0) + SXI * sp0, sy = rowY(SR);
  const hop = t < tRan ? -1 : Math.min(3, Math.floor((t - tRan) / 2.4));
  const hops = [[CX - 260, rowY(9)], [CX + 330, rowY(16)], [CX - 120, rowY(12)], [sx, sy]];
  const open = sp(t, tOpen, 'settle'), shake = flash(t, tEven, 5) * Math.sin((t - tEven) * 2.6) * 16;
  const uy = lerp(70, -335, open), ly = lerp(70, 200, open);            // lid control points
  const lid = (cy: number) => `M${-EW} 0Q0 ${cy} ${EW} 0`, eyeD = `M${-EW} 0Q0 ${uy} ${EW} 0Q0 ${ly} ${-EW} 0Z`;
  const ok = t >= tOpen + 2;
  return (
    <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <radialGradient id={`${id}-bg`} cx={CX} cy={1250} r={1500} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#161A2A" /><stop offset="0.5" stopColor="#0A0C14" /><stop offset="1" stopColor="#05060A" /></radialGradient>
        <linearGradient id={`${id}-fog`} x1="0" y1="900" x2="0" y2="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#090B12" /><stop offset="0.25" stopColor="#090B12" stopOpacity="0.75" /><stop offset="1" stopColor="#090B12" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-ic`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5DAE8" /><stop offset="1" stopColor="#4A5068" /></linearGradient>
        <radialGradient id={`${id}-rm`} cx={CX} cy={1420} r={R} gradientUnits="userSpaceOnUse" gradientTransform={`translate(0 ${1420 * 0.45}) scale(1 0.55)`}><stop offset="0.82" stopColor="#FFF" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></radialGradient>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-400} y={0} width={WW + 800} height={WH}><rect x={-400} y={0} width={WW + 800} height={WH} fill={`url(#${id}-rm)`} /></mask>
        {Array.from({length: NR}).map((_, r) => { const s = rowS(r), w = 74 * s; return (
          <pattern key={r} id={`${id}-p${r}`} width={w} height={90 * s} patternUnits="userSpaceOnUse" patternTransform={`translate(${CX + (r % 2 ? w / 2 : 0) - w / 2} 0)`}>
            <g transform={`translate(${w / 2},${12 * s})`} opacity={0.35 + 0.65 * (r / NR)}><path d={icon(s)} fill={`url(#${id}-ic)`} /><circle cx={0} cy={8 * s} r={12.5 * s} fill={`url(#${id}-ic)`} /><circle cx={-3.5 * s} cy={4 * s} r={4 * s} fill="#FFFFFF" opacity={0.35} /></g>
          </pattern>); })}
        <radialGradient id={`${id}-skin`} cx="46%" cy="52%" r="70%"><stop offset="0" stopColor="#CFC2B4" /><stop offset="0.4" stopColor="#8E8379" /><stop offset="0.78" stopColor="#2A2522" /><stop offset="1" stopColor="#0A0908" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-sock`} cx="50%" cy="50%" r="50%"><stop offset="0.55" stopColor="#1A1512" stopOpacity="0.75" /><stop offset="1" stopColor="#1A1512" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-scl`} cx="50%" cy="60%" r="60%"><stop offset="0" stopColor="#F4EEE6" /><stop offset="0.7" stopColor="#B9AFA4" /><stop offset="1" stopColor="#5E564F" /></radialGradient>
        <radialGradient id={`${id}-iris`} cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#3A332E" /><stop offset="0.55" stopColor="#A89C90" /><stop offset="0.88" stopColor="#6E645B" /><stop offset="1" stopColor="#1C1815" /></radialGradient>
        <linearGradient id={`${id}-lsh`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.75" /><stop offset="0.45" stopColor="#000" stopOpacity="0" /></linearGradient>
        <pattern id={`${id}-grain`} width="9" height="9" patternUnits="userSpaceOnUse"><rect x="1" y="2" width="1.6" height="1.6" fill="#FFF" opacity="0.1" /><rect x="5" y="6" width="1.6" height="1.6" fill="#000" opacity="0.22" /><rect x="6" y="1" width="1.3" height="1.3" fill="#FFF" opacity="0.06" /></pattern>
        <clipPath id={`${id}-ec`}><path d={eyeD} /></clipPath>
        <linearGradient id={`${id}-gd`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={ok ? '#C9FFE9' : '#E9ECF5'} /><stop offset="0.45" stopColor={ok ? GRN : '#8C93AC'} /><stop offset="1" stopColor={ok ? '#0E6B48' : '#3A3F52'} /></linearGradient>
      </defs>
      <rect x={-600} y={-300} width={WW + 1200} height={WH + 600} fill={`url(#${id}-bg)`} />
      {kA > 0 ? (
        <g opacity={kA}>
          <ellipse cx={CX} cy={1420} rx={R * 0.9} ry={R * 0.5} fill="#5E78FF" opacity={0.06} />
          <g mask={`url(#${id}-m)`}>
            {Array.from({length: NR}).map((_, r) => { const s = rowS(r), y = rowY(r), bob = -12 * s * Math.max(0, Math.sin(t / 4.5 - r * 0.75)); return <rect key={r} x={-300} y={y - 12 * s} width={WW + 600} height={62 * s} fill={`url(#${id}-p${r})`} transform={`translate(0 ${bob})`} opacity={str > 0 ? 1 - 0.35 * str : 1} />; })}
          </g>
          <ellipse cx={CX} cy={1420} rx={R * 0.92} ry={R * 0.92 * 0.55} fill="none" stroke="#BFD0FF" strokeWidth={6} opacity={0.7 * (1 - ramp(t, tUnl - 12, tUnl))} />
          <rect x={-300} y={900} width={WW + 600} height={600} fill={`url(#${id}-fog)`} />
          {/* the random pick -> one stranger */}
          {hop >= 0 && hop < 3 ? <g transform={`translate(${hops[hop][0]},${hops[hop][1] + 10})`}><circle r={46} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="18 12" transform={`rotate(${t * 9})`} /></g> : null}
          {str > 0 ? (
            <g transform={`translate(${sx},${sy})`}>
              <ellipse cx={0} cy={34 * sS} rx={150} ry={64} fill={RED} opacity={0.3 * str} />
              <g transform={`scale(${1 + 0.5 * str + 0.06 * Math.sin(t / 3)}) translate(0 ${-12 * str})`}><path d={icon(sS)} fill={RED} /><circle cx={0} cy={8 * sS} r={12.5 * sS} fill={RED} /><circle cx={-3.5 * sS} cy={4 * sS} r={4 * sS} fill="#FFD0D6" opacity={0.7} /></g>
              <circle cy={14} r={70 + 12 * Math.sin(t / 3)} fill="none" stroke={REDG} strokeWidth={4} opacity={0.8 * str} />
              {/* its lock stays shut */}
              <g transform={`translate(${Math.sin((t - tUnl) * 2.4) * 10 * flash(t, tUnl, 6)},${-150})`} opacity={ramp(t, tUnl - 2, tUnl + 2)}>
                <path d="M0 62V96" stroke={REDG} strokeWidth={3} strokeDasharray="4 6" />
                <rect x={-62} y={-52} width={124} height={112} rx={22} fill="#1C070B" stroke={FAIL} strokeWidth={4} />
                <path d="M-17 -6V-22a17 17 0 0 1 34 0V-6" fill="none" stroke={FAIL} strokeWidth={8} strokeLinecap="round" /><rect x={-26} y={-8} width={52} height={42} rx={8} fill={FAIL} />
                <path d="M-9 4L9 22M9 4L-9 22" stroke="#1C070B" strokeWidth={6} strokeLinecap="round" />
              </g>
              <Plate x={0} y={128} text="STRANGER" size={24} color={REDG} o={str} />
            </g>
          ) : null}
          {/* the counter */}
          <g transform={`translate(${CX},800)`}>
            <rect x={-520} y={-135} width={1040} height={262} rx={36} fill="rgba(9,11,18,0.9)" stroke={land > 0.05 || t >= tMil ? GOLD : '#5B678F'} strokeWidth={3 + 4 * land} />
            <rect x={-508} y={-123} width={1016} height={90} rx={28} fill="#FFFFFF" opacity={0.04} />
            <text x={-470} y={-76} fontFamily={MONO} fontWeight={600} fontSize={26} letterSpacing={5} fill="#AEB8D8">ODDS A STRANGER UNLOCKS IT</text>
            <g opacity={0.2 + 0.8 * ramp(t, tLess, tLess + 4)}><rect x={-470} y={-34} width={188} height={46} rx={12} fill={GOLD} opacity={0.16 + 0.5 * flash(t, tLess, 6)} /><text x={-376} y={-1} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={26} letterSpacing={3} fill={GOLD}>LESS THAN</text></g>
            <text x={-470} y={96} fontFamily={FONT} fontWeight={800} fontSize={92} fill={t >= tOne ? '#FFFFFF' : '#8C93AC'} style={{filter: `drop-shadow(0 0 ${18 * flash(t, tOne, 6)}px #FFFFFF)`}}>1 in</text>
            <text x={478} y={98} textAnchor="end" fontFamily={MONO} fontWeight={600} fontSize={112 + 10 * land} letterSpacing={-2} fill={t >= tMil ? '#FFF3D0' : '#FFFFFF'} style={{filter: `drop-shadow(0 0 ${6 + 26 * land}px ${GOLD})`}}>{val.toLocaleString('en-US')}</text>
          </g>
          <Burst t={t} at={tMil} x={CX} y={800} color={GOLD} n={22} r={520} />
        </g>
      ) : null}
      {kB > 0 ? (
        <g opacity={kB}>
          {/* infrared close-up of the eye */}
          <g transform={`translate(${CX},${EY}) scale(${0.94 + 0.06 * kB})`}>
            <ellipse cx={0} cy={-20} rx={1050} ry={800} fill={`url(#${id}-skin)`} />
            <ellipse cx={-10} cy={-10} rx={560} ry={330} fill={`url(#${id}-sock)`} />
            <path d={`M${-EW - 70} -250Q-40 ${-470 - 30 * open} ${EW + 110} -270Q-20 ${-390 - 30 * open} ${-EW - 70} -250Z`} fill="#241E1A" opacity={0.85} />
            <path d={`M${-EW + 20} -70Q0 ${lerp(-150, -420, open)} ${EW - 10} -80`} fill="none" stroke="#2A2420" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
            <path d={eyeD} fill={`url(#${id}-scl)`} />
            <g clipPath={`url(#${id}-ec)`}>
              <g transform="translate(12,-48)">
                <circle r={172} fill={`url(#${id}-iris)`} /><circle r={166} fill="none" stroke="#1C1815" strokeWidth={10} />
                <circle r={118} fill="none" stroke="#E8DCCD" strokeOpacity={0.35} strokeWidth={84} strokeDasharray="3 9" />
                <circle r={68 - 8 * open + 3 * Math.sin(t / 5)} fill="#050404" />
                <circle cx={-52} cy={-58} r={24} fill="#FFFFFF" opacity={0.9} /><circle cx={44} cy={40} r={9} fill="#FFFFFF" opacity={0.5} />
                {Array.from({length: 9}).map((_, k) => <circle key={k} cx={-30 + (k % 3) * 14} cy={30 + Math.floor(k / 3) * 14} r={3} fill={RED} opacity={0.9} />)}
              </g>
              <rect x={-EW} y={uy / 2 - 10} width={EW * 2} height={300} fill={`url(#${id}-lsh)`} />
            </g>
            <path d={lid(uy)} fill="none" stroke="#14100E" strokeWidth={16} strokeLinecap="round" />
            <path d={lid(ly)} fill="none" stroke="#3A322C" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
            {Array.from({length: 26}).map((_, k) => { const u = 0.06 + 0.88 * (k / 25), x = -EW + 2 * EW * u, y = 2 * u * (1 - u) * uy, dx = (u - 0.45) * 60, len = 34 + 26 * Math.sin(u * Math.PI);
              return <path key={k} d={`M${x} ${y}q${dx * 0.3} ${lerp(len * 0.5, -len * 0.5, open)} ${dx} ${lerp(len, -len, open)}`} fill="none" stroke="#14100E" strokeWidth={4.5} strokeLinecap="round" />; })}
            <ellipse cx={0} cy={-20} rx={780} ry={600} fill={`url(#${id}-grain)`} />
            {/* attention reticle */}
            {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], k) => <path key={k} d={`M${a * 500} ${-40 + b * 250}h${-a * 70}M${a * 500} ${-40 + b * 250}v${-b * 70}`} stroke={ok ? GRN : '#FFFFFF'} strokeWidth={7} strokeLinecap="round" opacity={0.9} />)}
            {!ok ? <rect x={-500} y={-290 + 500 * ((t / 16) % 1)} width={1000} height={5} fill="#FFFFFF" opacity={0.5} /> : null}
          </g>
          <Plate x={CX} y={EY + 330} text={ok ? 'EYES OPEN · ATTENTION' : 'EYES CLOSED'} size={34} color={ok ? GRN : t >= tEven ? FAIL : '#C8CCD8'} o={ramp(t, tEyes - 2, tEyes + 3)} />
          {/* the padlock */}
          <g transform={`translate(${CX + shake},${790})`}>
            <ellipse cx={0} cy={20} rx={300} ry={220} fill={ok ? GRN : t >= tEven ? FAIL : '#8FA3FF'} opacity={0.08 + 0.2 * flash(t, tOpen, 10) + 0.12 * flash(t, tEven, 6)} />
            <g transform={`translate(0,${-34 * open}) rotate(${-32 * open} 62 -30)`}><path d="M-62 -30V-78a62 62 0 0 1 124 0V-30" fill="none" stroke={`url(#${id}-gd)`} strokeWidth={30} strokeLinecap="round" /></g>
            <rect x={-108} y={-40} width={216} height={176} rx={32} fill={`url(#${id}-gd)`} stroke="#05060A" strokeWidth={3} />
            <rect x={-96} y={-28} width={192} height={60} rx={22} fill="#FFFFFF" opacity={0.16} />
            <circle cx={0} cy={36} r={22} fill="#0A0C12" /><rect x={-8} y={40} width={16} height={46} rx={7} fill="#0A0C12" />
          </g>
          <Burst t={t} at={tOpen + 2} x={CX} y={800} color={GRN} n={22} r={380} />
        </g>
      ) : null}
    </svg>
  );
};

export const s10: WorldDef = {id, home: 'home', anchors: {home: {x: CX, y: 1150, zoom: 1}}, palette: {bg0: '#05060A', bg1: '#12141C', particles: '#B8C6FF', glow: '#5E78FF'}, Draw};
