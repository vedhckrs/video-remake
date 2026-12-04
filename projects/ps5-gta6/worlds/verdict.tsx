// Group 'verdict' - S09 (the turn), S14 (maxed out?), S15 (Digital Foundry proof), S17 (CTA).
// One set of scenes for both voices: every animation is keyed on a spoken word through worlds/cue.ts.
// Round 3: the picture fills the whole frame (no top fade), labels >= 28 px / titles >= 40 / hero numbers >= 72 /
// credits >= 24 on the rendered frame, and S09 has ONE slow camera move that ends before the game case drops.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {Img, staticFile} from 'remotion';
import {sp} from '../../../src/kit/explainer/tokens';
import {cue} from './cue';
import {
  COL, FONT, MONO, clamp01, lerp, smooth, eio, outC, rnd, bump, cueF, arrive, Bg, Glass, Plate, Ps5,
  GameCase, CASE, BOX_SRC, MemChip, CHIP, IllTag, mix, shade, tint,
} from './verdict_kit';

export {S15} from './verdict_proof';
export {S17} from './verdict_cta';

const SVG: React.CSSProperties = {position: 'absolute', left: 0, top: 0};

// =========================================================================================================
// S09 - "But here's the real magic. Remember that 200-gigabyte problem?"
// The game = the official GTA 6 PS5 box cover (real image, unaltered) on a 2.5D game case.
// =========================================================================================================
export const S09: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const p = 's09', b = spec.beats, u = W / 1080;
  const tHere = cueF(b, ["here's", 'lekin'], 2);
  const tMagic = cueF(b, ['magic'], 22);
  const tReal = cueF(b, ['real', 'asli'], tMagic - 6);
  const tLand = cueF(b, ['200gigabyte', 'hundred'], Math.round(dur * 0.58));
  const tHover = Math.max(tMagic + 8, Math.min(cueF(b, ['remember', 'wo'], tLand - 13), tLand - 13));
  const tProb = cueF(b, ['problem'], tLand + 20);
  const tNum = cueF(b, ['gigabytes'], tLand + 3);          // HI says "gigabytes" just after the landing
  const tChip = cueF(b, ['yaad'], tProb + 11);             // HI "yaad" (remember) comes last; EN: a late beat
  const tAb = cue(b, ['ab']);                               // HI filler word
  const FLOOR = 1560, HOR = 1400, CS = 1.3, CX = 70;
  const chipTop = FLOOR - 7 - CHIP.h * CS;

  // --- two shots joined by ONE hard cut (round 3: the camera never travels and the game case never flies):
  //     shot A = close on the chip; on 'remember' / 'wo' a big shadow slides over it and a violet light comes down
  //     from above (the game is hovering over the chip, out of frame);
  //     shot B = CUT ON THE IMPACT ('200gigabyte' / 'hundred'): the wide stage, the game case has just landed beside
  //     the chip (dust, the chip hops, the floor light flashes). In both shots the camera only has a slow constant push.
  const tCut = tLand, wide = t >= tCut;
  const tShadow = Math.max(tMagic + 6, Math.min(tHover, tCut - 8)), loom = wide ? 0 : eio(t, tShadow, 11);
  const LX = 478, LY = FLOOR - CASE.h - CASE.rim, bx = LX, by = LY, tHit = tCut;
  const landed = wide;
  const hit = wide ? Math.exp(-(t - tCut) / 7) : 0;
  const hq = clamp01((t - tCut + 3) / 12);
  const hop = wide ? Math.sin(hq * Math.PI) * 12 * (1 - hq * 0.3) : 0;                   // the chip is already in the air on the cut
  const k = wide ? 1 : 0;
  const z = wide ? 1 + 0.02 * ((t - tCut) / Math.max(1, dur - tCut)) : 2.5 * (1 + 0.035 * (t / Math.max(1, tCut)));
  const fx = wide ? 540 : CX + (CHIP.w * CS) / 2, fy = wide ? 1000 : chipTop + (CHIP.h * CS) / 2 + 10, sy = wide ? 1000 : 1040;
  const camX = 540 - fx * z, camY = sy - fy * z, camT = `translate(${camX} ${camY}) scale(${z})`;

  const plate = sp(t, tMagic, 'settle');
  const cmp = sp(t, tProb, 'settle');
  const tSize = Math.max(tNum, tCut + 3), size = sp(t, tSize, 'settle');
  const pads = ((t * 0.045) % 1.35);
  const chipHi = bump(t, tReal, 3, 8) * 0.7 + bump(t, tChip, 3, 10);
  const sw1 = (t - tReal) / 13, sw2 = tAb >= 0 ? (t - tAb) / 13 : -1;
  const pool = smooth((t - tHere) / 9);
  const cxm = bx + CASE.w / 2;
  const shown = wide;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox="0 0 1080 1920" style={SVG}>
        <g transform={camT}>
          <Bg p={p} t={t} accent={mix(COL.steel, COL.ssd, k)} floorY={HOR} washY={1060} wash={0.1} ceilY={300} />
          <defs>
            <radialGradient id={`${p}-pc`}><stop offset="0" stopColor={COL.steel} stopOpacity={0.42} /><stop offset="1" stopColor={COL.steel} stopOpacity={0} /></radialGradient>
            <radialGradient id={`${p}-pb`}><stop offset="0" stopColor="#C9A0FF" stopOpacity={0.3} /><stop offset="1" stopColor={COL.pink} stopOpacity={0} /></radialGradient>
            <radialGradient id={`${p}-sh`}><stop offset="0" stopColor="#000" stopOpacity={0.85} /><stop offset="0.7" stopColor="#000" stopOpacity={0.5} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
            <linearGradient id={`${p}-veil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A14" stopOpacity={0.15} /><stop offset="1" stopColor="#060A14" stopOpacity={0.7} /></linearGradient>
            <linearGradient id={`${p}-mir`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.7} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
            <mask id={`${p}-mm`} maskUnits="userSpaceOnUse" x={CX - 40} y={FLOOR} width={CHIP.w * CS + 80} height={CHIP.h * CS + 40}><rect x={CX - 40} y={FLOOR} width={CHIP.w * CS + 80} height={CHIP.h * CS + 40} fill={`url(#${p}-mir)`} /></mask>
            <linearGradient id={`${p}-loom`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B79BFF" stopOpacity={0.5} /><stop offset="0.35" stopColor={COL.pink} stopOpacity={0.14} /><stop offset="1" stopColor={COL.pink} stopOpacity={0} /></linearGradient>
            <linearGradient id={`${p}-rf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FA9D6" stopOpacity={0.2} /><stop offset="1" stopColor="#B79BFF" stopOpacity={0} /></linearGradient>
          </defs>
          {/* depth: the PS5 standing in the dark behind (dim; its strip breathes) */}
          <g opacity={lerp(0.28, 0.6, k)}>
            <Ps5 id={`${p}-bgps`} x={28} y={716} h={700} run={clamp01((t + 6) / 16)} glow={0.3 + 0.3 * Math.sin(t * 0.12)} shadow={0.6} />
          </g>
          <rect x={0} y={700} width={460} height={720} fill={`url(#${p}-veil)`} />
          {/* light pools on the floor (from the parts) */}
          <ellipse cx={CX + 170} cy={FLOOR + 8} rx={300} ry={52} fill={`url(#${p}-pc)`} opacity={pool} />
          {landed ? <ellipse cx={LX + CASE.w / 2 + 20} cy={FLOOR + 14} rx={480} ry={78} fill={`url(#${p}-pb)`} opacity={0.75 + 0.25 * hit} /> : null}
          {/* the case's contact shadow: wide and soft while it hovers, tight when it lands */}
          {shown ? <ellipse cx={LX + CASE.w / 2 + 30} cy={FLOOR + 8} rx={330} ry={26} fill={`url(#${p}-sh)`} opacity={0.95} /> : null}
          {/* mirror images on the glossy floor: the chip (drawn again, flipped) and the case's plastic shell */}
          <g mask={`url(#${p}-mm)`} opacity={0.2 * pool}>
            <g transform={`translate(${CX} ${FLOOR + 9 + hop}) scale(${CS} ${-CS}) translate(0 ${-CHIP.h})`}>
              <MemChip id={`${p}-chipm`} x={0} y={0} pads={pads} hi={chipHi} />
            </g>
          </g>
          {shown ? <rect x={LX - CASE.rim} y={FLOOR + 4} width={CASE.w + CASE.rim * 2 + CASE.dx} height={250} fill={`url(#${p}-rf)`} /> : null}

          {/* the 16 GB memory chip */}
          <g transform={`translate(${CX} ${FLOOR - 7 - hop}) scale(${CS}) translate(0 ${-CHIP.h})`}>
            <MemChip id={`${p}-chip`} x={0} y={0} pads={pads * (1 - 0.8 * loom)} hi={chipHi} sweep={sw1 >= 0 && sw1 <= 1 ? sw1 : sw2} />
          </g>

          {/* the game case: plastic shell (the cover image is laid on it by the HTML layer below) */}
          {shown ? <GameCase id={`${p}-case`} x={bx} y={by} /> : null}
          {/* shot A: the hovering game's shadow and light fall over the chip (the game itself is out of frame, above) */}
          {loom > 0.001 ? (
            <g>
              <ellipse cx={CX + 200} cy={FLOOR + 6} rx={lerp(120, 330, loom)} ry={lerp(20, 62, loom)} fill={`url(#${p}-sh)`} opacity={0.9 * loom} />
              <rect x={-300} y={chipTop - 420} width={1680} height={420 + 70} fill={`url(#${p}-loom)`} opacity={loom} />
              <rect x={-300} y={chipTop - 420} width={1680} height={900} fill="#03050A" opacity={0.3 * loom} />
            </g>
          ) : null}
        </g>
      </svg>

      {/* the official GTA 6 PS5 box cover - real image, unaltered: uniform scale only, nothing drawn over it */}
      {shown ? (
        <div style={{position: 'absolute', left: (camX + bx * z) * u, top: (camY + by * z) * u, width: CASE.w * z * u, height: CASE.h * z * u, borderRadius: 3 * z * u, overflow: 'hidden'}}>
          <Img src={staticFile(BOX_SRC)} style={{display: 'block', width: '100%', height: '100%'}} />
        </div>
      ) : null}

      <svg width={W} height={H} viewBox="0 0 1080 1920" style={SVG}>
        <g transform={camT}>
          {/* game-size plate riding on top of the case (beside the cover, never over it) */}
          {size > 0.001 ? (
            <g transform={arrive(size, cxm, by - 90, 22)} opacity={Math.min(1, size * 1.7)}>
              <Glass x={cxm - 200} y={by - 162} w={400} h={140} />
              <text x={cxm - 176} y={by - 112} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#FFB8D8">GAME SIZE</text>
              <text x={cxm - 178} y={by - 42} fontFamily={FONT} fontWeight={800} fontSize={76} letterSpacing={-2} fill="#FFFFFF">200+ GB</text>
              {Array.from({length: 8}).map((_, i) => <rect key={i} x={cxm + 30 + i * 19} y={by - 132} width={14} height={18} rx={3} fill={mix('#27304A', mix(COL.pink, COL.orange, i / 7), smooth((t - tSize - 3 - i * 0.8) / 3))} />)}
            </g>
          ) : null}
          {/* landing: dust blocks skitter out along the floor */}
          {landed && t < tHit + 22 ? Array.from({length: 22}).map((_, i) => {
            const d = (t - tHit + 2) / (13 + rnd(i * 3.7) * 9), dir = i % 2 ? 1 : -1;
            if (d >= 1) return null;
            const x = (dir > 0 ? LX + CASE.w + 30 : LX - 14) + dir * (30 + rnd(i * 5.1) * 150) * outC(d), y = FLOOR - 4 - Math.sin(d * Math.PI) * (12 + rnd(i * 2.3) * 36), sz = 7 + rnd(i * 8.9) * 9;
            return <rect key={i} x={x} y={y - sz} width={sz} height={sz} rx={2} fill={i % 3 ? '#C9D4E8' : '#FFFFFF'} opacity={0.6 * (1 - d)} transform={`rotate(${d * 160 * dir} ${x + sz / 2} ${y - sz / 2})`} />;
          }) : null}
        </g>

        {/* credits (24 px): drawn hardware + the real image */}
        <IllTag y={1622} />
        {shown ? <text x={290} y={1622} fontFamily={MONO} fontSize={24} fill="#FFFFFF" opacity={0.7}>Image: Rockstar Games</text> : null}

        {/* heading plate */}
        <Plate x={190} y={392} w={700} h={170} k={plate} eyebrow="PS5 · GTA 6" title="THE REAL MAGIC" ts={60} es={28} accent="#FFB8D8" align="center">
          {Array.from({length: 16}).map((_, i) => (
            <rect key={i} x={540 - 16 * 16 + i * 32 + 3} y={530} width={26} height={10} rx={3} fill={mix('#27304A', mix(COL.pink, COL.orange, i / 15), smooth((t - tMagic - 4 - i * 0.8) / 3))} />
          ))}
        </Plate>

        {/* comparison line (directly under the heading; the objects it names stand below it) */}
        {cmp > 0.001 ? (
          <g transform={arrive(cmp, 540, 656)} opacity={Math.min(1, cmp * 1.7)}>
            <Glass x={64} y={580} w={952} h={152} />
            <text x={540} y={646} textAnchor="middle" fontFamily={FONT} fontSize={46} letterSpacing={-0.5}>
              <tspan fontWeight={800} fill="#FF9CC9">200+ GB</tspan><tspan fontWeight={500} fill="#E6ECF5"> game</tspan>
              <tspan fontWeight={700} fill="#7E8CA3" dx={16}>·</tspan>
              <tspan fontWeight={800} fill="#C6D3E2" dx={16}>16 GB</tspan><tspan fontWeight={500} fill="#E6ECF5"> memory</tspan>
            </text>
            {Array.from({length: 25}).map((_, i) => {
              const on = smooth((t - tProb - 4 - i * 0.55) / 3), mem = i >= 23;
              const c = mem ? tint(COL.steel, 0.25 + 0.5 * bump(t, tChip, 3, 9)) : mix(COL.pink, COL.orange, i / 22);
              return <rect key={i} x={104 + i * 35} y={674} width={mem ? 30 : 29} height={30} rx={5} fill={mix('#1C2436', c, on)} />;
            })}
          </g>
        ) : null}
      </svg>
    </div>
  );
};

// =========================================================================================================
// S14 - "So is your PS5 maxed out? Pretty much."
// =========================================================================================================
const G = {cx: 568, cy: 905, R: 400};                       // gauge drawn in its own space, then scaled 1.2x onto the wall
const GS = 1.2, GX = 540, GY = 936;
const gAng = (v: number) => ((240 - 210 * v) * Math.PI) / 180;
const gPt = (r: number, v: number): [number, number] => [G.cx + r * Math.cos(gAng(v)), G.cy - r * Math.sin(gAng(v))];
const sector = (r1: number, r2: number, v0: number, v1: number) => {
  const [ax, ay] = gPt(r2, v0), [bx, by] = gPt(r2, v1), [cx, cy] = gPt(r1, v1), [dx, dy] = gPt(r1, v0);
  return `M${ax} ${ay} A${r2} ${r2} 0 0 1 ${bx} ${by} L${cx} ${cy} A${r1} ${r1} 0 0 0 ${dx} ${dy} Z`;
};
const zoneCol = (v: number) => (v >= 0.855 ? COL.red : v >= 0.36 ? mix(COL.orange, COL.amber, clamp01((v - 0.36) / 0.45)) : mix(COL.ps, COL.cpu, v / 0.36));

export const S14: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const p = 's14', b = spec.beats, NSEG = 42;
  const tPs5 = cueF(b, ['ps5'], 14);
  const tMax = cueF(b, ['maxed'], 30);
  const tSoft = cueF(b, ['pretty', 'almost'], Math.round(dur * 0.72));
  const tMuch = cueF(b, ['much', 'almost'], tSoft + 4);
  const tMid = cueF(b, ['hai'], tMax + 16);                  // HI "hai"; EN: the breath after "out?"
  const tMid2 = Math.min(tMid + 12, tSoft - 8);

  // needle value: idle -> sweeps into the red on 'maxed' -> eases back to just under the stop
  const up = eio(t, tMax - 1, 16), back = eio(t, tSoft, 13);
  const tremor = (0.012 * Math.sin(t * 0.47) + 0.008 * Math.sin(t * 1.13 + 1)) * (1 - up) + (0.006 * Math.sin(t * 1.9) + 0.004 * Math.sin(t * 3.1 + 2)) * up * (1 - 0.6 * back);
  const nv = lerp(0.33, 0.975, up) - 0.05 * back + tremor;
  const deg = -(240 - 210 * nv);
  const hot = smooth((nv - 0.8) / 0.12);

  const con = sp(t, tPs5, 'settle');
  const run = clamp01((t - tPs5 - 3) / 11);
  const cpu = lerp(0.42 + 0.08 * Math.sin(t * 0.33), 1, up), gpu = lerp(0.5 + 0.1 * Math.sin(t * 0.27 + 1), 1, eio(t, tMax + 1, 16));
  const p1 = sp(t, tMax + 5, 'settle'), swap = eio(t, tMuch, 9);
  const lim = sp(t, tMid, 'settle');
  const push = eio(t, tMax - 4, 34);                          // one slow eased push (34 design frames)
  const z = Math.exp(Math.log(1.02) * (t / dur) + Math.log(1.03) * push);
  const camT = `translate(${540 - 540 * z} ${960 - 960 * z}) scale(${z})`;
  const sweepG = (t - tMid2) / 16;
  const [hx, hy] = gPt(250, 0.93), [sx, sy] = gPt(306, 1.035);
  const blade = `M${G.cx - 74} ${G.cy - 10} L${G.cx} ${G.cy - 13} L${G.cx + 318} ${G.cy - 3} L${G.cx + 318} ${G.cy + 3} L${G.cx} ${G.cy + 13} L${G.cx - 74} ${G.cy + 10} Z`;
  const WALL = 1690;                                          // the wall (instrument panel) meets the floor here

  return (
    <svg width={W} height={H} viewBox="0 0 1080 1920" style={SVG}>
      <defs>
        <linearGradient id={`${p}-panel`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#1A2233" /><stop offset="0.5" stopColor="#0E1420" /><stop offset="1" stopColor="#080B12" /></linearGradient>
        <linearGradient id={`${p}-wallg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1220" /><stop offset="0.5" stopColor="#111A2A" /><stop offset="1" stopColor="#0A0F1A" /></linearGradient>
        <linearGradient id={`${p}-bezel`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7C8798" /><stop offset="0.3" stopColor="#2A313D" /><stop offset="0.62" stopColor="#0B0E14" /><stop offset="1" stopColor="#4A5362" /></linearGradient>
        <radialGradient id={`${p}-face`} cx="0.42" cy="0.36" r="0.75"><stop offset="0" stopColor="#1C2536" /><stop offset="0.6" stopColor="#0C111B" /><stop offset="1" stopColor="#05070C" /></radialGradient>
        <linearGradient id={`${p}-hub`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E3E7EC" /><stop offset="0.5" stopColor="#8E96A3" /><stop offset="1" stopColor="#4A515D" /></linearGradient>
        <linearGradient id={`${p}-ndl`} gradientUnits="userSpaceOnUse" x1={G.cx} y1={G.cy} x2={G.cx + 318} y2={G.cy}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#FFE9D2" /><stop offset="1" stopColor={mix(COL.amber, COL.red, hot)} /></linearGradient>
        <linearGradient id={`${p}-gsw`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.16} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
        <radialGradient id={`${p}-heat`}><stop offset="0" stopColor={COL.red} stopOpacity={0.3} /><stop offset="1" stopColor={COL.red} stopOpacity={0} /></radialGradient>
        <radialGradient id={`${p}-fl`}><stop offset="0" stopColor={COL.ps} stopOpacity={0.34} /><stop offset="1" stopColor={COL.ps} stopOpacity={0} /></radialGradient>
        <linearGradient id={`${p}-mir`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1120" stopOpacity={0.5} /><stop offset="0.8" stopColor="#070C18" stopOpacity={1} /></linearGradient>
        <clipPath id={`${p}-fc`}><circle cx={G.cx} cy={G.cy} r={372} /></clipPath>
      </defs>
      <g transform={camT}>
        <Bg p={p} t={t} accent={mix(COL.ps, COL.amber, up)} floorY={WALL} washY={900} wash={0.06} ceilY={-60} />

        {/* the wall, edge to edge: one big instrument panel with a service strip above it */}
        <rect x={-120} y={-120} width={1320} height={WALL + 120} fill={`url(#${p}-wallg)`} />
        {/* service strip (top of the frame; the caption pill sits over it): vents and status blocks, no text */}
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={70 + i * 44} y={46} width={20} height={92} rx={10} fill="#04060A" stroke="#222B3A" strokeWidth={1.5} />)}
        {Array.from({length: 30}).map((_, i) => <rect key={i} x={72 + i * 31.6} y={190} width={22} height={12} rx={3} fill={mix('#182132', zoneCol(nv), clamp01(nv * 30 - i) * (0.6 + 0.4 * Math.sin(t * 0.4 - i * 0.5)))} />)}
        {[0, 1, 2].map((i) => <rect key={i} x={70} y={246 + i * 34} width={940} height={14} rx={7} fill="#070A11" stroke="#1C2433" strokeWidth={1.5} />)}
        <rect x={-120} y={352} width={1320} height={5} fill="#000" opacity={0.55} /><rect x={-120} y={357} width={1320} height={2} fill="#FFFFFF" opacity={0.08} />
        {/* main panel */}
        <rect x={34} y={392} width={1012} height={1258} rx={40} fill="#000" opacity={0.5} />
        <rect x={24} y={380} width={1032} height={1264} rx={40} fill={`url(#${p}-panel)`} stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} />
        <rect x={60} y={382} width={960} height={2} fill="#FFFFFF" opacity={0.14} />
        {[[66, 422], [1014, 422], [66, 1602], [1014, 1602]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r={13} fill="#0A0D13" stroke="#3B4454" strokeWidth={2} /><rect x={x - 8} y={y - 1.5} width={16} height={3} rx={1} fill="#566072" transform={`rotate(${35 + i * 40} ${x} ${y})`} /></g>
        ))}
        <text x={100} y={444} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#9FB4CC">PERFORMANCE</text>
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={100 + i * 30} y={460} width={24} height={9} rx={2} fill={mix('#232C3E', zoneCol(nv), clamp01(nv * 7 - i))} />)}
        {/* load-history blocks, top right (each new block = one moment) */}
        {Array.from({length: 6}).map((_, i) => {
          const v = clamp01(lerp(0.3 + 0.2 * rnd(i * 3.1 + Math.floor(t / 7)), 1, eio(t, tMax + i * 1.5, 12)) - 0.08 * back);
          return <g key={i}><rect x={826 + i * 26} y={410} width={19} height={62} rx={3} fill="#0A0E15" /><rect x={826 + i * 26} y={410 + 62 * (1 - v)} width={19} height={62 * v} rx={3} fill={zoneCol(v * 0.97)} opacity={0.9} /></g>;
        })}
        {/* lower-left of the panel: a vent grille (art, no text) */}
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={84 + i * 36} y={1340} width={18} height={84} rx={9} fill="#04060A" stroke="#252D3B" strokeWidth={1.5} />)}

        {/* ---- the gauge (drawn at R 400, scaled to R 480 = 89 % of the frame width) ---- */}
        <g transform={`translate(${GX} ${GY}) scale(${GS}) translate(${-G.cx} ${-G.cy})`}>
          <circle cx={G.cx + 10} cy={G.cy + 22} r={G.R + 6} fill="#000" opacity={0.55} />
          <circle cx={G.cx} cy={G.cy} r={G.R} fill={`url(#${p}-bezel)`} />
          <circle cx={G.cx} cy={G.cy} r={G.R - 1} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={1.5} />
          {Array.from({length: 40}).map((_, i) => { const a = (i / 40) * Math.PI * 2; return <line key={i} x1={G.cx + 378 * Math.cos(a)} y1={G.cy + 378 * Math.sin(a)} x2={G.cx + 397 * Math.cos(a)} y2={G.cy + 397 * Math.sin(a)} stroke="#FFFFFF" strokeOpacity={0.05} strokeWidth={2} />; })}
          {Array.from({length: 8}).map((_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return <circle key={i} cx={G.cx + 387 * Math.cos(a)} cy={G.cy + 387 * Math.sin(a)} r={5.5} fill="#090B10" stroke="#5A6474" strokeWidth={1.5} />; })}
          <circle cx={G.cx} cy={G.cy} r={373} fill={`url(#${p}-face)`} stroke="#000" strokeWidth={5} />
          {/* heat on the face under the red zone (light on a surface, only near the limit) */}
          <ellipse cx={hx} cy={hy} rx={190} ry={170} fill={`url(#${p}-heat)`} opacity={hot * (0.7 + 0.3 * Math.sin(t * 0.6))} clipPath={`url(#${p}-fc)`} />
          <path d={sector(282, 330, -0.012, 0.5)} fill="#04060A" /><path d={sector(282, 330, 0.49, 1.012)} fill="#04060A" />
          <circle cx={G.cx} cy={G.cy} r={270} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={3} />
          {Array.from({length: 72}).map((_, i) => { const a = (i / 72) * Math.PI * 2; return <circle key={i} cx={G.cx + 258 * Math.cos(a)} cy={G.cy + 258 * Math.sin(a)} r={2.2} fill="#FFFFFF" opacity={i % 6 === 0 ? 0.4 : 0.14} />; })}
          <circle cx={G.cx} cy={G.cy} r={196} fill="none" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={2} />
          <circle cx={G.cx} cy={G.cy} r={96} fill="#0A0E16" stroke="#232B3A" strokeWidth={2} />
          {Array.from({length: 24}).map((_, i) => { const a = (i / 24) * Math.PI * 2; return <line key={i} x1={G.cx + 66 * Math.cos(a)} y1={G.cy + 66 * Math.sin(a)} x2={G.cx + 88 * Math.cos(a)} y2={G.cy + 88 * Math.sin(a)} stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={2} />; })}
          {/* ticks */}
          {Array.from({length: 36}).map((_, i) => {
            const v = i / 35, major = i % 5 === 0, [x1, y1] = gPt(major ? 338 : 350, v), [x2, y2] = gPt(366, v);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={v >= 0.855 ? '#FF8E82' : '#FFFFFF'} strokeOpacity={major ? 0.9 : 0.42} strokeWidth={major ? 6 : 3} strokeLinecap="round" />;
          })}
          {/* the scale: blocks lighting in turn up to the needle */}
          {Array.from({length: NSEG}).map((_, i) => {
            const v0 = i / NSEG, v1 = (i + 1) / NSEG, vm = (v0 + v1) / 2, c = zoneCol(vm);
            const lit = clamp01((nv - v0) * NSEG), chase = vm >= 0.855 ? 0.25 * (0.5 + 0.5 * Math.sin(t * 0.7 - i * 1.1)) * up : 0;
            return <path key={i} d={sector(286, 326, v0 + 0.0028, v1 - 0.0028)} fill={mix(shade(c, 0.2), tint(c, chase), lit)} />;
          })}
          <path d={sector(274, 280, 0.855, 1)} fill={COL.red} opacity={0.85} />
          {/* zone words (24 x 1.2 = 29 px on screen) */}
          {([['IDLE', 0.2, '#9CC4FF'], ['BUSY', 0.6, '#FFC98A']] as [string, number, string][]).map(([s, v, c]) => {
            const [x, y] = gPt(228, v);
            return <text key={s} x={x} y={y + 8} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={3} fill={c} opacity={0.92}>{s}</text>;
          })}
          {/* CPU / GPU load rows */}
          {([['CPU', cpu, COL.cpu, 0], ['GPU', gpu, COL.gpu, 1]] as [string, number, string, number][]).map(([s, v, c, r]) => (
            <g key={s}>
              <text x={G.cx - 172} y={G.cy + 140 + r * 46} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={2} fill={c}>{s}</text>
              {Array.from({length: 10}).map((_, i) => <rect key={i} x={G.cx - 100 + i * 27} y={G.cy + 120 + r * 46} width={21} height={24} rx={4} fill={mix('#141B29', c, clamp01(v * 10 - i) * (i === 9 ? 0.75 + 0.25 * Math.sin(t * 0.9 + r) : 1))} />)}
            </g>
          ))}
          <text x={G.cx} y={G.cy + 256} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={4} fill="#C9D4E3" opacity={0.9}>PS5 · LOAD</text>
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={G.cx - 7 * 13 + i * 26 + 3} y={G.cy + 276} width={20} height={7} rx={2} fill={mix('#1A2233', zoneCol(nv), clamp01(nv * 7 - i))} />)}
          {/* data link from the console into the dial: blocks lighting in turn */}
          {Array.from({length: 5}).map((_, i) => {
            const on = smooth((t - tPs5 - 6 - i * 1.6) / 3), live = 0.5 + 0.5 * Math.sin(t * 0.5 - i * 0.9);
            return <rect key={i} x={G.cx + 262 - i * 26} y={G.cy + 238} width={18} height={14} rx={3} fill={mix('#0A0E15', mix(COL.ps, zoneCol(nv), up), on * (0.55 + 0.45 * live))} stroke="#252D3B" strokeWidth={1} />;
          })}
          {/* stop pin */}
          <circle cx={sx} cy={sy} r={13} fill={`url(#${p}-hub)`} stroke="#000" strokeWidth={2} />
          <circle cx={sx} cy={sy} r={6} fill={mix('#3A1512', COL.red, hot)} />
          {/* needle (shadow, blade, hub) */}
          <g transform={`translate(9 14) rotate(${deg} ${G.cx} ${G.cy})`} opacity={0.5}><path d={blade} fill="#000" /></g>
          <g transform={`rotate(${deg} ${G.cx} ${G.cy})`}>
            <path d={blade} fill={`url(#${p}-ndl)`} />
            <path d={`M${G.cx - 74} ${G.cy - 10} L${G.cx} ${G.cy - 13} L${G.cx + 318} ${G.cy - 3} L${G.cx + 318} ${G.cy} L${G.cx - 74} ${G.cy} Z`} fill="#FFFFFF" opacity={0.35} />
            <rect x={G.cx - 78} y={G.cy - 14} width={30} height={28} rx={6} fill="#2A303B" stroke="#6A7484" strokeWidth={1.5} />
          </g>
          <circle cx={G.cx + 4} cy={G.cy + 6} r={52} fill="#000" opacity={0.45} />
          <circle cx={G.cx} cy={G.cy} r={50} fill={`url(#${p}-hub)`} stroke="#2B313C" strokeWidth={2} />
          {Array.from({length: 7}).map((_, i) => <circle key={i} cx={G.cx} cy={G.cy} r={14 + i * 5} fill="none" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={1} />)}
          <circle cx={G.cx} cy={G.cy} r={21} fill="#0C0F15" stroke="#5A6474" strokeWidth={2} />
          <rect x={G.cx - 12} y={G.cy - 2} width={24} height={4} rx={2} fill="#6A7484" transform={`rotate(${deg * 0.5} ${G.cx} ${G.cy})`} />
          {/* glass */}
          <g clipPath={`url(#${p}-fc)`}>
            <path d={`M${G.cx - 340} ${G.cy - 120} A360 360 0 0 1 ${G.cx + 120} ${G.cy - 340} A560 560 0 0 0 ${G.cx - 340} ${G.cy - 120} Z`} fill="#FFFFFF" opacity={0.07} />
            {sweepG >= 0 && sweepG <= 1 ? <rect x={lerp(G.cx - 640, G.cx + 420, eio(sweepG, 0, 1))} y={G.cy - 400} width={200} height={800} fill={`url(#${p}-gsw)`} transform="skewX(-20)" /> : null}
          </g>
          {/* LIMIT tag at the stop (24 x 1.2 = 29 px on screen) */}
          {lim > 0.001 ? (
            <g transform={arrive(lim, 878, 624, 18)} opacity={Math.min(1, lim * 1.7)}>
              <Glass x={802} y={596} w={152} h={56} r={12} stroke={`rgba(255,120,105,${0.35 + 0.3 * hot})`} />
              <rect x={818} y={616} width={16} height={16} rx={4} fill={COL.red} opacity={0.7 + 0.3 * Math.sin(t * 0.6)} />
              <text x={844} y={633} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={3} fill="#FFB2A9">LIMIT</text>
            </g>
          ) : null}
        </g>

        {/* floor light + the PS5 console standing in front of the panel (lower right, clear of the scale), mirrored on the floor */}
        <ellipse cx={900} cy={WALL + 16} rx={300} ry={44} fill={`url(#${p}-fl)`} opacity={con * (0.5 + 0.5 * run)} />
        {con > 0.001 ? (
          <g transform={`translate(${(1 - con) * 190} 0)`} opacity={Math.min(1, con * 1.8)}>
            <g transform={`translate(0 ${2 * (WALL + 6)}) scale(1 -1)`} opacity={0.3}>
              <Ps5 id={`${p}-ps5m`} x={770} y={WALL + 6 - 524} h={524} run={run} glow={0.3} shadow={0} />
            </g>
            <rect x={740} y={WALL + 8} width={340} height={240} fill={`url(#${p}-mir)`} />
            <Ps5 id={`${p}-ps5`} x={770} y={WALL + 6 - 524} h={524} run={run} glow={0.35 + 0.65 * up * (0.7 + 0.3 * Math.sin(t * 0.55))} />
          </g>
        ) : null}
      </g>

      {/* verdict plate: "maxed out?" then "near the limit" */}
      {p1 > 0.001 ? (
        <g transform={arrive(p1, 330, 1536)} opacity={Math.min(1, p1 * 1.7)}>
          <Glass x={54} y={1456} w={560} h={162} stroke={`rgba(255,${Math.round(lerp(255, 150, swap))},${Math.round(lerp(255, 120, swap))},${0.18 + 0.2 * swap})`} />
          <g opacity={1 - swap} transform={`translate(0 ${-18 * swap})`}>
            <text x={80} y={1506} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#FFC98A">YOUR PS5</text>
            <text x={78} y={1582} fontFamily={FONT} fontWeight={700} fontSize={64} letterSpacing={-1} fill="#FFFFFF">maxed out?</text>
          </g>
          <g opacity={swap} transform={`translate(0 ${18 * (1 - swap)})`}>
            <text x={80} y={1506} fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={4} fill="#FF9F95">VERDICT</text>
            <text x={78} y={1582} fontFamily={FONT} fontWeight={700} fontSize={64} letterSpacing={-1} fill="#FFFFFF">near the limit</text>
          </g>
        </g>
      ) : null}
    </svg>
  );
};
