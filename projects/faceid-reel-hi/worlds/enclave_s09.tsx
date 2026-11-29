// S09 "A printed photo has no depth, so it fails. And your phone's dot pattern is random, unique to that device."
// A: a printed photo of the head on a clip; the phone's dots land on it as a perfectly flat lattice, the sheet turns
// edge-on on "no depth" (it is just paper), red X FAIL on "fails". B: two phones project two different random patterns.
import React from 'react';
import type {WorldDef, WorldDrawProps} from '../../../src/kit/explainer/world';
import {Burst} from '../../../src/kit/explainer/world';
import {sp} from '../../../src/kit/explainer/tokens';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {at, clamp01, dotPath, FAIL, flash, GOLD, HeadShaded, lerp, Phone3D, phoneGeo, Plate, ramp, RED, REDG, rnd} from './enclave_kit';

const id = 's09';
const WW = 1400, WH = 2400, CX = 700;
const PW = 720, PH = 920, PY = 1120;                 // the print
const PX = [385, 1015], QW = 540, QH = 660, QY = 985;   // pattern panels
const pattern = (seed: number, n: number) => dotPath(Array.from({length: n}).map((_, k) => [(-0.5 + 0.04 + 0.92 * rnd(k * 1.37 + seed)) * QW, (-0.5 + 0.04 + 0.92 * rnd(k * 2.71 + seed * 1.9)) * QH]));
const LockUI: React.FC<{w: number; h: number; col: string; a: number}> = ({w, h, col, a}) => (
  <g>
    <rect width={w} height={h} fill="#0A0D18" /><ellipse cx={w / 2} cy={h * 0.2} rx={w * 0.7} ry={h * 0.3} fill={col} opacity={0.12 + 0.25 * a} />
    <g transform={`translate(${w / 2},${h * 0.2})`}><path d="M-26 -8V-34a26 26 0 0 1 52 0V-8" fill="none" stroke={col} strokeWidth={11} strokeLinecap="round" /><rect x={-42} y={-12} width={84} height={66} rx={13} fill={col} /></g>
    {[0, 1, 2].map((k) => <rect key={k} x={w * 0.2} y={h * 0.36 + k * 54} width={w * (0.6 - k * 0.12)} height={22} rx={11} fill="#FFFFFF" opacity={0.12} />)}
  </g>
);

const Draw: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tPr = at(beats, 'printed', 9), tPh = at(beats, 'photo', 17.5), tNo = at(beats, 'no', 32.5), tDe = at(beats, 'depth', 39), tFa = at(beats, 'fails', 58.5);
  const tP2 = at(beats, "phone's", 89.5), tDot = at(beats, 'dot', 98), tPat = at(beats, 'pattern', 105), tRa = at(beats, 'random', 118.5), tUn = at(beats, 'unique', 136.5), tDev = at(beats, 'device', 153.5);
  const kA = 1 - ramp(t, tFa + 15, tFa + 26), kB = ramp(t, tFa + 20, tP2 + 2);
  const rise = ramp(t, -6, tPr + 6), sweepK = ramp(t, tPh, tNo - 2);
  const ang = lerp(-16, 6, rise) - 6 * Math.sin(t / 17) + 52 * ramp(t, tNo - 1, tDe + 3) * (1 - ramp(t, tDe + 9, tFa - 2));
  const fail = t >= tFa ? sp(t, tFa, 'bouncy') : 0, O: [number, number] = [CX, 1735];
  const GA = phoneGeo(560, 1100), GB = phoneGeo(430, 860);
  const shuf = t >= tRa && t < tRa + 13 ? Math.floor((t - tRa) / 1.6) + 1 : 0;
  const nDots = Math.round(620 * (0.25 * ramp(t, tDot, tDot + 5) + 0.75 * ramp(t, tPat, tPat + 6)));
  const uni = ramp(t, tUn, tUn + 6), dev = ramp(t, tDev, tDev + 6);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH}}>
      <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <radialGradient id={`${id}-bg`} cx={CX} cy={1150} r={1500} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1A1418" /><stop offset="0.5" stopColor="#0C0A10" /><stop offset="1" stopColor="#05060A" /></radialGradient>
          <pattern id={`${id}-bgp`} width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 .5H60M.5 0V60" stroke="#FF8FA0" strokeOpacity="0.045" /></pattern>
          <linearGradient id={`${id}-ray`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={RED} stopOpacity="0.5" /><stop offset="1" stopColor={RED} stopOpacity="0.04" /></linearGradient>
          <linearGradient id={`${id}-fl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B1D28" stopOpacity="0" /><stop offset="1" stopColor="#1B1D28" /></linearGradient>
        </defs>
        <rect x={-600} y={-300} width={WW + 1200} height={WH + 600} fill={`url(#${id}-bg)`} />
        <rect x={-600} y={-300} width={WW + 1200} height={WH + 600} fill={`url(#${id}-bgp)`} />
        <rect x={-600} y={1560} width={WW + 1200} height={500} fill={`url(#${id}-fl)`} opacity={0.8} />
        {kA > 0 ? (
          <g opacity={kA}>
            {/* stand + projection fan */}
            <rect x={CX - 5} y={540} width={10} height={160} fill="#3A3D4A" /><ellipse cx={CX} cy={PY} rx={520} ry={560} fill={RED} opacity={0.05 + 0.05 * sweepK + 0.1 * flash(t, tFa, 8)} />
            <polygon points={`${O[0] - 30},${O[1]} ${O[0] + 30},${O[1]} ${CX + PW * 0.46},${PY + PH * 0.46} ${CX - PW * 0.46},${PY + PH * 0.46}`} fill={`url(#${id}-ray)`} opacity={0.55 * sweepK + 0.2 * rise} />
            {Array.from({length: 15}).map((_, k) => <line key={k} x1={O[0]} y1={O[1]} x2={CX + (k / 14 - 0.5) * PW * 0.9} y2={PY + PH * (0.46 - 0.9 * rnd(k * 3.1 + Math.floor(t / 3)) * sweepK)} stroke={REDG} strokeWidth={1.6} opacity={0.4 * sweepK * (0.4 + 0.6 * rnd(k + Math.floor(t / 2)))} />)}
          </g>
        ) : null}
      </svg>
      {kA > 0 ? (
        <>
          <div style={{position: 'absolute', left: CX - PW / 2, top: PY - PH / 2 + 500 * (1 - rise), width: PW, height: PH, perspective: 2600, opacity: kA}}>
            <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `rotateY(${ang}deg) rotateX(4deg)`, filter: `drop-shadow(0 40px 50px rgba(0,0,0,0.7)) brightness(${1 - Math.abs(ang) / 160})`}}>
              <defs>
                <linearGradient id={`${id}-pap`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6F2EA" /><stop offset="0.6" stopColor="#D9D3C8" /><stop offset="1" stopColor="#B9B2A6" /></linearGradient>
                <radialGradient id={`${id}-bk`} cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#4A5266" /><stop offset="1" stopColor="#1A1D28" /></radialGradient>
                <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0.6"><stop offset="0.3" stopColor="#FFF" stopOpacity="0" /><stop offset="0.5" stopColor="#FFF" stopOpacity="0.16" /><stop offset="0.7" stopColor="#FFF" stopOpacity="0" /></linearGradient>
                <pattern id={`${id}-lat`} width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="6.5" fill={REDG} opacity="0.3" /><circle cx="12" cy="12" r="3" fill={RED} /><circle cx="11.3" cy="11.3" r="1" fill="#FFD0D6" /></pattern>
                <clipPath id={`${id}-pc`}><rect x={34} y={34} width={PW - 68} height={PH - 78} /></clipPath>
                <clipPath id={`${id}-sw`}><rect x={0} y={0} width={PW} height={PH * sweepK} /></clipPath>
              </defs>
              <rect width={PW} height={PH} rx={6} fill={`url(#${id}-pap)`} />
              <g clipPath={`url(#${id}-pc)`}>
                <rect x={34} y={34} width={PW - 68} height={PH - 78} fill={`url(#${id}-bk)`} />
                <g transform={`translate(${PW / 2 - 18},${PH * 0.47})`}><HeadShaded s={264} tone="bust" /></g>
                <rect x={34} y={34} width={PW - 68} height={PH - 78} fill={`url(#${id}-sheen)`} transform={`translate(${-ang * 6},0)`} />
              </g>
              <text x={PW - 40} y={PH - 15} textAnchor="end" fontFamily={MONO} fontSize={17} fill="#6B665C" letterSpacing={3}>PRINTED PHOTO</text>
              {/* the dots: one perfectly flat lattice */}
              <g clipPath={`url(#${id}-sw)`}><rect x={10} y={10} width={PW - 20} height={PH - 20} fill={`url(#${id}-lat)`} opacity={0.92} /></g>
              {sweepK > 0 && sweepK < 1 ? <rect x={0} y={PH * sweepK - 3} width={PW} height={6} fill="#FFD0D6" /> : null}
              <rect x={PW / 2 - 70} y={-34} width={140} height={74} rx={10} fill="#16181F" stroke="#4A4E5C" strokeWidth={3} /><rect x={PW / 2 - 52} y={-20} width={104} height={12} rx={6} fill="#30333F" />
              <rect width={PW} height={PH} rx={6} fill={FAIL} opacity={0.22 * flash(t, tFa, 9)} />
              {fail > 0 ? (
                <g transform={`translate(${PW / 2},${PH * 0.44}) rotate(-9) scale(${2.1 - 1.1 * fail})`} opacity={Math.min(1, fail * 2)}>
                  <path d="M-150 -150L150 150M150 -150L-150 150" stroke={FAIL} strokeWidth={46} strokeLinecap="round" />
                  <g transform="translate(0,238)"><rect x={-170} y={-62} width={340} height={124} rx={20} fill="#1C070B" stroke={FAIL} strokeWidth={10} /><text x={8} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={100} letterSpacing={12} fill={FAIL}>FAIL</text></g>
                </g>
              ) : null}
            </svg>
          </div>
          <Phone3D uid={`${id}a`} cx={CX} cy={2060 + 300 * (1 - ramp(t, -8, 10))} w={560} h={1100} rx={58} glow={RED} glowA={0.3 + 0.4 * flash(t, tFa, 10)} opacity={kA}>
            <LockUI w={GA.sw} h={GA.sh} col={t >= tFa ? FAIL : '#C8CCD8'} a={flash(t, tFa, 10)} />
          </Phone3D>
        </>
      ) : null}
      {kB > 0 ? [0, 1].map((k) => (
        <Phone3D key={k} uid={`${id}b${k}`} cx={PX[k]} cy={1990 + 420 * (1 - sp(t, tP2 - 5 + k * 3, 'settle'))} w={430} h={860} rx={56} ry={k ? -5 : 5} glow={RED} glowA={0.25 + 0.3 * flash(t, tDot, 8)} opacity={kB}>
          <LockUI w={GB.sw} h={GB.sh} col={dev > 0.5 ? GOLD : '#C8CCD8'} a={flash(t, tDev, 10)} />
        </Phone3D>
      )) : null}
      <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {kA > 0 ? (
          <g opacity={kA}>
            {/* depth read-out: a real face would bend this line */}
            <g transform={`translate(${CX},1648)`} opacity={ramp(t, tNo - 3, tNo + 3)}>
              <rect x={-330} y={-58} width={660} height={116} rx={22} fill="rgba(12,10,16,0.88)" stroke={t >= tDe ? FAIL : '#8C93AC'} strokeWidth={2.5} />
              <text x={-304} y={-20} fontFamily={MONO} fontWeight={600} fontSize={t >= tDe ? 30 : 22} letterSpacing={3} fill={t >= tDe ? FAIL : '#AEB4C8'}>{t >= tDe ? 'NO DEPTH · FLAT' : 'DEPTH PROFILE'}</text>
              <rect x={-330} y={-58} width={660} height={116} rx={22} fill={FAIL} opacity={0.3 * flash(t, tDe, 6)} />
              <path d="M-300 30C-200 30 -150 -8 -90 -4S-30 -40 0 -36S60 0 110 6S220 30 300 30" fill="none" stroke="#8C93AC" strokeWidth={2.5} strokeDasharray="5 8" opacity={0.6} />
              <text x={304} y={-22} textAnchor="end" fontFamily={MONO} fontSize={18} fill="#8C93AC">real face</text>
              <path d="M-300 30H300" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ramp(t, tNo, tDe + 2))} />
            </g>
            <Plate x={215} y={648} anchor="start" text="DOTS: PERFECT GRID" size={22} color={REDG} o={ramp(t, tNo - 8, tNo - 3) * (1 - ramp(t, tFa - 4, tFa))} />
          </g>
        ) : null}
        <Burst t={t} at={tFa} x={CX} y={PY} color={FAIL} n={22} r={520} />
        {kB > 0 ? (
          <g opacity={kB}>
            {[0, 1].map((k) => {
              const x = PX[k], seed = (k ? 91.7 : 13.3) + shuf * 7.77, f = flash(t, tRa, 9), on = ramp(t, tDot, tDot + 4);
              const hl = Array.from({length: 7}).map((_, n) => [(-0.5 + 0.04 + 0.92 * rnd(n * 1.37 + seed)) * QW, (-0.5 + 0.04 + 0.92 * rnd(n * 2.71 + seed * 1.9)) * QH]);
              return (
                <g key={k}>
                  <polygon points={`${x - 26},1690 ${x + 26},1690 ${x + QW * 0.5},${QY + QH / 2} ${x - QW * 0.5},${QY + QH / 2}`} fill={`url(#${id}-ray)`} opacity={0.5 * on} />
                  {Array.from({length: 9}).map((_, n) => <line key={n} x1={x} y1={1690} x2={x + (n / 8 - 0.5) * QW * 0.94} y2={QY + QH / 2 - 8} stroke={REDG} strokeWidth={1.5} opacity={on * (0.15 + 0.4 * rnd(n + Math.floor(t / 2) + k))} />)}
                  <g transform={`translate(${x},${QY + 40 * (1 - ramp(t, tP2, tP2 + 8))})`}>
                    <rect x={-QW / 2} y={-QH / 2} width={QW} height={QH} rx={30} fill="rgba(14,10,16,0.9)" stroke={dev > 0.5 ? GOLD : REDG} strokeOpacity={0.5 + 0.5 * f} strokeWidth={3 + 3 * f} />
                    <rect x={-QW / 2 + 8} y={-QH / 2 + 8} width={QW - 16} height={QH * 0.3} rx={24} fill="#FFFFFF" opacity={0.035} />
                    <path d={pattern(seed, nDots)} stroke={REDG} strokeWidth={13} strokeLinecap="round" opacity={0.28} fill="none" />
                    <path d={pattern(seed, nDots)} stroke={shuf ? '#FFB0BA' : RED} strokeWidth={6} strokeLinecap="round" fill="none" />
                    {hl.map((p, n) => <circle key={n} cx={p[0]} cy={p[1]} r={18 + 26 * (1 - uni)} fill="none" stroke={k ? '#FFFFFF' : GOLD} strokeWidth={3} opacity={uni * (0.6 + 0.4 * Math.sin(t / 3 + n))} />)}
                    <text x={-QW / 2 + 26} y={-QH / 2 + 44} fontFamily={MONO} fontWeight={600} fontSize={22} letterSpacing={3} fill={REDG} opacity={0.9}>{shuf ? 'RANDOMISING' : 'DOT PATTERN'}</text>
                  </g>
                  <Plate x={x} y={QY + QH / 2 + 62} text={k ? 'DEVICE B' : 'DEVICE A'} size={30} color={dev > 0.5 ? GOLD : '#C8CCD8'} o={ramp(t, tP2 + 4, tP2 + 10)} />
                </g>
              );
            })}
            <g transform={`translate(${CX},${QY}) scale(${0.6 + 0.4 * sp(t, tUn, 'bouncy')})`} opacity={uni}>
              <circle r={62} fill="#14100A" stroke={GOLD} strokeWidth={5} /><path d="M-26 -12H26M-26 12H26M14 -30L-14 30" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
            </g>
            <Plate x={CX} y={QY - QH / 2 - 54} text="UNIQUE TO EACH DEVICE" size={30} color={GOLD} o={Math.max(uni * 0.0, dev)} />
            <Plate x={CX} y={QY - QH / 2 - 54} text="RANDOM PATTERN" size={30} color={REDG} o={ramp(t, tRa, tRa + 4) * (1 - dev)} />
          </g>
        ) : null}
        <Burst t={t} at={tDev} x={CX} y={QY} color={GOLD} n={18} r={460} />
      </svg>
    </div>
  );
};
void clamp01;

export const s09: WorldDef = {id, home: 'home', anchors: {home: {x: CX, y: 1150, zoom: 1}}, palette: {bg0: '#05060A', bg1: '#14121A', particles: '#FF9AA8', glow: RED}, Draw};
