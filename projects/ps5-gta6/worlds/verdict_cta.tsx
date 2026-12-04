// S17 (CTA) - "So what would you pick, better graphics or 60 FPS? Comment 30 or 60."
// Two giant 2.5D buttons face off; a comment box slides up and types "30 or 60?". No avatar, name or handle.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';
import {
  COL, FONT, MONO, clamp01, lerp, smooth, eio, rnd, bump, press, cueF, cueLast, arrive, Bg, Glass, Plate, mix, shade, tint,
} from './verdict_kit';

const SVG: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const BW = 400, BH = 470, BD = 46;

const BigBtn: React.FC<{
  id: string; cx: number; cy: number; label: string; c1: string; c2: string; lit: number; down: number; rot: number; t: number; kind: 30 | 60;
}> = ({id, cx, cy, label, c1, c2, lit: litIn, down, rot, t, kind}) => {
  const lit = 0.24 + 0.76 * litIn;                                             // standby = a dim tint of its own colour
  const dz = BD * (1 - 0.62 * down), x = -BW / 2, y = -BH / 2;
  const rows = kind === 30 ? 2 : 4, per = 15, n = rows * per;
  const run = litIn > 0.05 ? ((t * (kind === 30 ? 1 : 2)) % (n + 8)) : -1;       // 30 tiles a second vs 60 tiles a second
  const SK: [number, number, number][] = [[0, 30, 0.5], [34, 26, 0.85], [64, 34, 0.62], [102, 24, 1], [130, 36, 0.7], [170, 28, 0.9], [202, 38, 0.56], [244, 26, 0.8], [274, 34, 0.66], [312, 30, 0.95]];
  return (
    <g transform={`translate(${cx} ${cy + Math.sin(t * 0.12 + (kind === 30 ? 0 : Math.PI)) * 5}) rotate(${rot})`}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stopColor={mix('#222C41', c1, lit)} /><stop offset="1" stopColor={mix('#0D121D', c2, lit)} /></linearGradient>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#141B29', shade(c2, 0.55), lit)} /><stop offset="1" stopColor={mix('#070A10', shade(c2, 0.28), lit)} /></linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.3} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
        <radialGradient id={`${id}-p`}><stop offset="0" stopColor={c1} stopOpacity={0.42} /><stop offset="1" stopColor={c1} stopOpacity={0} /></radialGradient>
        <clipPath id={`${id}-c`}><rect x={x} y={y} width={BW} height={BH} rx={56} /></clipPath>
      </defs>
      {/* light on the wall behind / below, from the lit face */}
      <ellipse cx={0} cy={BH / 2 + BD + 26} rx={BW * 0.62} ry={48} fill={`url(#${id}-p)`} opacity={litIn * (0.8 + 0.2 * Math.sin(t * 0.3))} />
      {/* socket */}
      <rect x={x - 16} y={y + BD - 12} width={BW + 32} height={BH + 30} rx={66} fill="#000" opacity={0.55} />
      <rect x={x - 12} y={y + BD - 10} width={BW + 24} height={BH + 22} rx={64} fill="#05070B" stroke="#2A3345" strokeWidth={2} />
      {/* wall (extrusion) then the face */}
      <rect x={x} y={y + BD} width={BW} height={BH} rx={56} fill={`url(#${id}-w)`} />
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={x + 44 + i * 40} y={y + BH + BD - 30} width={4} height={22} rx={2} fill="#000" opacity={0.3} />)}
      <g transform={`translate(0 ${BD - dz})`}>
        <rect x={x} y={y} width={BW} height={BH} rx={56} fill={`url(#${id}-f)`} />
        <g clipPath={`url(#${id}-c)`}>
          {/* frame tiles: 30 on the 30 button, 60 on the 60 button, lighting in turn */}
          {Array.from({length: n}).map((_, i) => {
            const c = i % per, r = Math.floor(i / per), on = run < 0 ? 0 : clamp01(run - i) * (run > n + 4 ? clamp01((n + 8 - run) / 4) : 1);
            return <rect key={i} x={x + 29 + c * 23} y={y + 38 + r * (kind === 30 ? 20 : 13)} width={17} height={kind === 30 ? 13 : 8} rx={2.5} fill={mix(mix('#2B3650', shade(c1, 0.62), lit), '#FFFFFF', on * 0.92)} />;
          })}
          {/* 30: an etched skyline (graphics) · 60: speed chevrons */}
          {kind === 30 ? SK.map(([sx, sw, sh], i) => (
            <g key={i}>
              <rect x={x + 34 + sx} y={y + BH - 36 - 52 * sh} width={sw} height={52 * sh + 4} fill={mix('#0A0E16', '#3A0F2E', lit)} opacity={0.6} />
              {rnd(i * 4.1) > 0.3 ? <rect x={x + 40 + sx} y={y + BH - 30 - 52 * sh} width={6} height={6} rx={1} fill={COL.teal} opacity={(0.3 + 0.7 * lit) * (0.6 + 0.4 * Math.sin(t * 0.15 + i))} /> : null}
              {sh > 0.6 ? <rect x={x + 40 + sx + sw * 0.45} y={y + BH - 16 - 52 * sh} width={6} height={6} rx={1} fill="#FFE2A8" opacity={0.3 + 0.6 * lit} /> : null}
            </g>
          )) : Array.from({length: 7}).map((_, i) => {
            const on = lit * (0.5 + 0.5 * Math.sin(t * 0.7 - i * 0.9));
            return <path key={i} d={`M${x + 52 + i * 46} ${y + BH - 92} l24 27 l-24 27 l14 0 l24 -27 l-24 -27 Z`} fill={mix(mix('#1A2233', shade(c2, 0.45), lit), '#FFFFFF', on * 0.85)} />;
          })}
          <rect x={x} y={y + BH - 38} width={BW} height={38} fill="#000" opacity={0.22} />
          <rect x={x} y={y} width={BW} height={BH} fill={`url(#${id}-g)`} opacity={0.5 + 0.5 * lit} />
          {/* a specular band crosses the glossy face now and then (never a frozen frame) */}
          {(() => { const q = (((t + (kind === 30 ? 6 : 30)) % 48) + 48) % 48 / 16; return q <= 1 ? <rect x={x - 200 + (BW + 260) * q} y={y - 30} width={120} height={BH + 60} fill="#FFFFFF" opacity={0.13 * Math.sin(q * Math.PI)} transform="skewX(-16)" /> : null; })()}
        </g>
        <rect x={x + 3} y={y + 3} width={BW - 6} height={BH - 6} rx={53} fill="none" stroke={mix(shade(c1, 0.55), tint(c1, 0.55), lit)} strokeWidth={6} />
        <rect x={x + 18} y={y + 18} width={BW - 36} height={BH - 36} rx={40} fill="none" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={2} />
        <text x={4} y={y + 304} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={236} letterSpacing={-8} fill={mix('#04060B', shade(c2, 0.4), lit)} opacity={0.55}>{label}</text>
        <text x={0} y={y + 294} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={236} letterSpacing={-8} fill={mix('#D5DEEA', '#FFFFFF', litIn)}>{label}</text>
        <text x={6} y={y + 346} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={32} letterSpacing={12} fill={mix('#8D99AB', '#FFFFFF', lit)} opacity={0.95}>FPS</text>
      </g>
    </g>
  );
};

export const S17: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const p = 's17', b = spec.beats;
  const tWhat = cueF(b, ['what', 'kya'], 6);
  const tPick = cueF(b, ['pick', 'choose'], 16);
  const tBetter = cueF(b, ['better'], 31);
  const tGfx = cueF(b, ['graphics'], tBetter + 8);
  const t60a = cueF(b, ['60', 'sixty'], 58, 0);
  const tFps = cueF(b, ['fps'], t60a + 7);
  const tCmt = cueF(b, ['comment'], Math.round(dur * 0.55));
  const t30 = Math.max(tCmt + 3, cueLast(b, ['30', 'thirty'], tCmt + 6));
  const t60b = Math.max(t30 + 8, cueF(b, ['60', 'sixty'], t30 + 16, 1));
  const tVs = tFps + 9;

  const kL = sp(t, -8, 'settle'), kR = sp(t, -5, 'settle');
  const lit30 = smooth((t - tGfx) / 7), lit60 = smooth((t - t60a) / 7);
  // presses: one on each spoken number, then soft alternating ones so the end never freezes
  const tail = (k: number) => { let s = 0; for (let n = 0; n < 6; n++) if (n % 2 === k) s += 0.45 * press(t, t60b + 24 + n * 15, 14); return s; };
  const d30 = press(t, t30, 14) + tail(0) + 0.25 * bump(t, tGfx, 2, 5), d60 = press(t, t60b, 14) + tail(1) + 0.25 * bump(t, t60a, 2, 5);
  const head = sp(t, -4, 'settle'), or = sp(t, tWhat, 'settle');
  const face = press(t, tPick, 12);                        // 'pick': both buttons lean in at each other once
  const s30 = sp(t, tBetter, 'settle'), s60 = sp(t, tFps, 'settle');
  const cm = sp(t, tCmt, 'settle');
  const z = 1 + 0.02 * (t / dur);
  const FLOORY = 1262;                                     // the wall meets the glossy floor here; nothing in the layout travels (round 3)

  // typing: "30" on the word, " or " between, "60?" on the word
  const FULL = '30 or 60?';
  const nA = clamp01((t - t30) / 3) * 2, nB = clamp01((t - t30 - 4) / Math.max(2, t60b - t30 - 6)) * 4, nC = clamp01((t - t60b) / 4.5) * 3;
  const typed = FULL.slice(0, Math.floor(nA + (nA >= 2 ? nB : 0) + (nB >= 4 ? nC : 0) + 0.001));
  const done = typed.length >= FULL.length;
  const send = smooth((t - t60b - 9) / 6);
  const caret = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * 0.42));
  const bal = 14 + 2.6 * Math.sin(t * 0.13) + 3 * press(t, t30, 20) - 3 * press(t, t60b, 20);

  return (
    <svg width={W} height={H} viewBox="0 0 1080 1920" style={SVG}>
      <g transform={`translate(${540 - 540 * z} ${1000 - 1000 * z}) scale(${z})`}>
        <defs>
          <radialGradient id={`${p}-r30`}><stop offset="0" stopColor={COL.orange} stopOpacity={0.34} /><stop offset="1" stopColor={COL.pink} stopOpacity={0} /></radialGradient>
          <linearGradient id={`${p}-mg`} gradientUnits="userSpaceOnUse" x1="0" y1={FLOORY} x2="0" y2="1920"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} /><stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.8} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.1} /></linearGradient>
          <mask id={`${p}-mm`} maskUnits="userSpaceOnUse" x={-100} y={FLOORY} width={1280} height={700}><rect x={-100} y={FLOORY} width={1280} height={700} fill={`url(#${p}-mg)`} /></mask>
          {/* glossy-floor reflections are soft (4 Dec: OCR read the mirrored digits as text in the bottom zone) */}
          <filter id={`${p}-mblur`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9" /></filter>
          <radialGradient id={`${p}-r60`}><stop offset="0" stopColor={COL.ps} stopOpacity={0.36} /><stop offset="1" stopColor={COL.teal} stopOpacity={0} /></radialGradient>
        </defs>
        <Bg p={p} t={t} accent={mix(COL.pink, COL.teal, 0.5 + 0.5 * Math.sin(t * 0.03))} floorY={FLOORY} washY={830} wash={0.08} ceilY={300} />

        {/* the two buttons, mirrored in the glossy floor (my own drawing, flipped and faded), then the real ones */}
        {[true, false].map((mir) => (
          <g key={mir ? 'm' : 'r'} mask={mir ? `url(#${p}-mm)` : undefined} opacity={mir ? 0.3 : 1} filter={mir ? `url(#${p}-mblur)` : undefined}>
            <g transform={mir ? `translate(0 ${2 * FLOORY}) scale(1 -1)` : undefined}>
              <g transform={`translate(${-(1 - kL) * 420 + 16 * face} 0)`} opacity={Math.min(1, kL * 1.6)}>
                <BigBtn id={`${p}-b30${mir ? 'm' : ''}`} cx={266} cy={822} label="30" c1={COL.pink} c2={COL.orange} lit={lit30} down={d30} rot={2.4 + 1.2 * press(t, t30, 14) + 2 * face} t={t} kind={30} />
              </g>
              <g transform={`translate(${(1 - kR) * 420 - 16 * face} 0)`} opacity={Math.min(1, kR * 1.6)}>
                <BigBtn id={`${p}-b60${mir ? 'm' : ''}`} cx={814} cy={822} label="60" c1={COL.teal} c2={COL.ps} lit={lit60} down={d60} rot={-2.4 - 1.2 * press(t, t60b, 14) - 2 * face} t={t} kind={60} />
              </g>
            </g>
          </g>
        ))}
        {/* light from the lit faces on the floor */}
        <ellipse cx={266} cy={FLOORY + 70} rx={330} ry={70} fill={`url(#${p}-r30)`} opacity={lit30 * (0.85 + 0.15 * Math.sin(t * 0.3))} />
        <ellipse cx={814} cy={FLOORY + 70} rx={330} ry={70} fill={`url(#${p}-r60)`} opacity={lit60 * (0.85 + 0.15 * Math.sin(t * 0.3 + 2))} />

        {/* "or" between them */}
        {or > 0.001 ? (
          <g transform={`translate(540 ${822 + (1 - or) * 24}) scale(${0.7 + 0.3 * or})`} opacity={Math.min(1, or * 1.7)}>
            <circle cx={3} cy={8} r={50} fill="#000" opacity={0.45} />
            <circle r={48} fill="rgba(10,14,22,0.92)" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
            <text x={0} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill="#FFFFFF">or</text>
          </g>
        ) : null}

        {/* sub-labels */}
        <Plate x={68} y={1122} w={396} h={78} k={s30} title="better graphics" ts={40} align="center" />
        <Plate x={690} y={1122} w={248} h={78} k={s60} title="60 FPS" ts={40} align="center" />

        {/* tug-of-war meter: blocks lighting in turn from both ends */}
        {Array.from({length: 28}).map((_, i) => {
          const left = i < bal, on = smooth((t - tVs - (left ? i : 27 - i) * 0.7) / 3);
          const c = left ? mix(COL.pink, COL.orange, i / 14) : mix(COL.ps, COL.teal, (i - 14) / 13);
          const edge = clamp01(1 - Math.abs(i + 0.5 - bal));
          return <rect key={i} x={94 + i * 32} y={1214} width={26} height={22} rx={5} fill={mix('#141B29', mix(c, '#FFFFFF', edge * 0.7), on * (0.55 + 0.45 * (left ? lit30 : lit60)))} />;
        })}

        {/* comment box */}
        {cm > 0.001 ? (
          <g transform={`translate(0 ${(1 - cm) * 190})`} opacity={Math.min(1, cm * 1.5)}>
            <Glass x={70} y={1268} w={940} h={296} r={26} />
            {/* speech-bubble mark + eyebrow */}
            <rect x={102} y={1296} width={40} height={30} rx={8} fill="none" stroke="#9FB4CC" strokeWidth={3.5} />
            <path d="M112 1326 L112 1338 L126 1326 Z" fill="#9FB4CC" />
            <rect x={111} y={1306} width={22} height={3.5} rx={1.5} fill="#9FB4CC" /><rect x={111} y={1314} width={14} height={3.5} rx={1.5} fill="#9FB4CC" />
            <text x={158} y={1323} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={5} fill="#9FB4CC">COMMENT</text>
            {/* quick picks light with the buttons */}
            {([['30', COL.pink, press(t, t30, 16) + tail(0), 706], ['60', COL.teal, press(t, t60b, 16) + tail(1), 842]] as [string, string, number, number][]).map(([s, c, a, x]) => (
              <g key={s}>
                <rect x={x} y={1288} width={116} height={48} rx={24} fill={mix('#101622', c, clamp01(a) * 0.85)} stroke={c} strokeWidth={2} />
                <text x={x + 58} y={1322} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#FFFFFF">{s}</text>
              </g>
            ))}
            {/* input field */}
            <rect x={100} y={1358} width={760} height={150} rx={24} fill="#05080E" stroke={mix('#39445A', '#FFFFFF', 0.25 + 0.3 * bump(t, t30, 2, 6) + 0.3 * bump(t, t60b, 2, 6))} strokeWidth={2} />
            <text x={134} y={1464} fontFamily={FONT} fontWeight={700} fontSize={86} letterSpacing={-1} fill="#FFFFFF" xmlSpace="preserve">
              <tspan fill="#FF9CC9">{typed.slice(0, 2)}</tspan><tspan fill="#E6ECF5">{typed.slice(2, 6)}</tspan><tspan fill="#8EF0E6">{typed.slice(6, 8)}</tspan><tspan fill="#E6ECF5">{typed.slice(8)}</tspan>
              <tspan fill="#FFFFFF" fillOpacity={done ? caret : 0.95} dx={6}>|</tspan>
            </text>
            {typed.length === 0 ? <text x={176} y={1452} fontFamily={FONT} fontWeight={500} fontSize={40} fill="#5F6C80">30 or 60?</text> : null}
            {/* send */}
            <rect x={884} y={1380} width={104} height={104} rx={26} fill={mix('#1A2233', COL.ps, send)} stroke={mix('#39445A', '#CFE3FF', send)} strokeWidth={2} />
            <path d="M936 1404 L966 1440 L946 1440 L946 1462 L926 1462 L926 1440 L906 1440 Z" fill={mix('#5F6C80', '#FFFFFF', send)} />
            <rect x={100} y={1524} width={Math.max(0, 760 * (typed.length / FULL.length))} height={8} rx={4} fill={mix(COL.pink, COL.teal, typed.length / FULL.length)} />
            <rect x={100} y={1524} width={760} height={8} rx={4} fill="#FFFFFF" opacity={0.08} />
          </g>
        ) : null}
      </g>

      <Plate x={200} y={392} w={680} h={146} k={head} eyebrow="YOUR CALL" title="what would you pick?" ts={50} es={28} accent="#9FB4CC" align="center" />
    </svg>
  );
};
