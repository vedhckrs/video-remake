// S04: one continuous dive (chip_dive's single monotone depth curve) from S03's GPU framing:
// level 1 one GPU core (its sub-blocks) -> level 2 rows of logic cells (add / compare / choose) -> level 3 a neat field
// of transistors (gate stripes over channel blocks). "Apple doesn't say how many": a counter '?' -> 'billions' while an
// eased pull back inside the last level shows the field repeating to the edges; then the field fades toward one device,
// seen three-quarter (the kit's NanosheetFET) - the seam into S05's 3D transistor.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {CellFabric, NanosheetFET, NanosheetField} from '../../../src/kit/explainer/silicon';
import {DieMap} from './chip_die';
import {CORE, FULL_FILL, SHIFT_S03, TGT, diveCam, toScreen, type Cam2} from './chip_dive';
import {Backdrop, FONT, Frame, GPU, IlloTag, INK, Lens, MONO, MUTE, Plate, lit, out3, seg, sm} from './chip_kit';

/** a group drawn in local units `unit` die units each, origin at die point (ox, oy) */
const Local: React.FC<{c: Cam2; ox: number; oy: number; unit: number; children: React.ReactNode; opacity?: number}> = ({c, ox, oy, unit, children, opacity}) => {
  const p = toScreen(c, ox, oy);
  return <g transform={`translate(${p.x} ${p.y}) scale(${c.s * unit})`} opacity={opacity}>{children}</g>;
};

// ---- level 1: one GPU core, its sub-blocks (die units, inside CORE) ----------------------------------------------------
type R = {x: number; y: number; w: number; h: number; k: 'sched' | 'alu' | 'reg' | 'tex' | 'l1'};
const CORE_PARTS: R[] = (() => {
  const o: R[] = [], X = CORE.x, Y = CORE.y;
  o.push({x: X + 8, y: Y + 8, w: 164, h: 26, k: 'sched'});
  for (let r = 0; r < 4; r++) for (let cI = 0; cI < 2; cI++) o.push({x: X + 8 + cI * 84, y: Y + 42 + r * 44.5, w: 78, h: 38.5, k: 'alu'});
  o.push({x: X + 8, y: Y + 222, w: 52, h: 34, k: 'tex'}, {x: X + 64, y: Y + 222, w: 52, h: 34, k: 'tex'}, {x: X + 120, y: Y + 222, w: 52, h: 34, k: 'l1'});
  return o;
})();
const CoreDetail: React.FC<{a: number; hotTile: number}> = ({a, hotTile}) => (
  <g opacity={a}>
    <defs>
      <pattern id="s04lane" patternUnits="userSpaceOnUse" width={2} height={1.3}>
        <rect x={0.2} y={0.15} width={1.6} height={0.8} rx={0.15} fill="#7FE8B2" opacity={0.16} />
      </pattern>
    </defs>
    <rect x={CORE.x} y={CORE.y} width={CORE.w} height={CORE.h} rx={3} fill="#0A1A14" stroke="#35E08A" strokeOpacity={0.55} strokeWidth={1.4} />
    {CORE_PARTS.map((p, i) => {
      const base = p.k === 'alu' ? '#143D2C' : p.k === 'sched' ? '#1B3328' : p.k === 'l1' ? '#2A2347' : '#193A33';
      const isT = p.k === 'alu' && TGT.x > p.x && TGT.x < p.x + p.w && TGT.y > p.y && TGT.y < p.y + p.h;
      return (
        <g key={i}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={1.5} fill={base} stroke="#35E08A" strokeOpacity={0.35 + (isT ? 0.5 * hotTile : 0)} strokeWidth={isT ? 1.2 : 0.6} />
          {p.k === 'alu' ? Array.from({length: 16}, (_, j) => (
            <g key={j}>
              <rect x={p.x + 3 + (j % 8) * 9.3} y={p.y + 3 + Math.floor(j / 8) * 17.2} width={8} height={15.6} rx={0.8} fill="#2C7A55" opacity={0.6 + 0.25 * ((j * 7) % 3) / 2} />
              <rect x={p.x + 3 + (j % 8) * 9.3} y={p.y + 3 + Math.floor(j / 8) * 17.2} width={8} height={15.6} rx={0.8} fill="url(#s04lane)" />
            </g>
          )) : null}
          {p.k === 'sched' ? Array.from({length: 10}, (_, j) => <rect key={j} x={p.x + 3 + j * 16.1} y={p.y + 4} width={14} height={18} rx={0.8} fill="#2D5A45" />) : null}
          {p.k === 'l1' ? Array.from({length: 12}, (_, j) => <rect key={j} x={p.x + 3 + (j % 4) * 12} y={p.y + 3 + Math.floor(j / 4) * 9.4} width={10.5} height={8} rx={0.6} fill="#4A3C80" />) : null}
          {p.k === 'tex' ? <rect x={p.x + 6} y={p.y + 6} width={p.w - 12} height={p.h - 12} rx={1} fill="#2A5E52" /> : null}
          {isT && hotTile > 0.01 ? <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={1.5} fill="#35E08A" opacity={0.18 * hotTile} /> : null}
        </g>
      );
    })}
  </g>
);

// ---- level 2: rows of logic cells (CellFabric) centred on the target; three cells light ---------------------------------
const FAB = {w: 3900, h: 1925, unit: 0.02, ox: 394, oy: 451.75};  // fabric px -> die units: exactly one shader tile (78 x 38.5)
const CELLS = [{dx: -260, ic: '+', word: 'add', at: 138}, {dx: 0, ic: '=', word: 'compare', at: 155}, {dx: 260, ic: 'fork', word: 'choose', at: 180}];
const CW = 100, ROW = {y0: -2.5, h: 60};                    // the highlighted cells (fabric px, relative to the target)
const Icon: React.FC<{k: string; s: number; col: string}> = ({k, s, col}) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    {k === '+' ? <path d="M20 8V32M8 20H32" stroke={col} strokeWidth={6} strokeLinecap="round" /> : null}
    {k === '=' ? <path d="M9 14H31M9 26H31" stroke={col} strokeWidth={6} strokeLinecap="round" /> : null}
    {k === 'fork' ? <path d="M20 34V22M20 22L9 9M20 22L31 9" stroke={col} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
  </svg>
);

// ---- level 3: the transistor field (die units around the target) -----------------------------------------------------------
const PG = 0.25, RH = 1.2;                                  // gate pitch, row height
const Field: React.FC<{c: Cam2; a: number; focus: number}> = ({c, a, focus}) => {
  if (a <= 0.003) return null;
  const x0 = c.cx - 960 / c.s, x1 = c.cx + 960 / c.s, y0 = c.cy - 443 / c.s, y1 = c.cy + 637 / c.s;
  const k0 = Math.floor((x0 - TGT.x) / PG) - 1, k1 = Math.ceil((x1 - TGT.x) / PG) + 1;
  const j0 = Math.floor((y0 - TGT.y) / RH) - 1, j1 = Math.ceil((y1 - TGT.y) / RH) + 1;
  const S = (u: number, w: number) => toScreen(c, u, w);
  const ch: React.ReactNode[] = [], gt: React.ReactNode[] = [], ct: React.ReactNode[] = [], rails: React.ReactNode[] = [];
  const gw = 0.07 * c.s, cw = 0.075 * c.s;
  for (let j = j0; j <= j1; j++) {
    const yc = TGT.y - 0.3 + j * RH;                           // row centre; n-band of row 0 is centred on the target
    const rTop = S(x0, yc - RH / 2), rr = S(x1, yc - RH / 2);
    rails.push(<rect key={`r${j}`} x={rTop.x} y={rTop.y - 0.04 * c.s} width={rr.x - rTop.x} height={0.08 * c.s} fill="#1E2A3E" />);
    ([[-0.3, '#2F6683'], [0.3, '#2F7570']] as [number, string][]).forEach(([o, col], bi) => {
      // channel blocks: runs of three gates, separated by diffusion breaks; contacts between the gates
      for (let k = Math.floor(k0 / 4) * 4 - 4; k <= k1; k += 4) {
        const a1 = S(TGT.x + (k - 0.5) * PG + 0.05, yc + o - 0.13), b1 = S(TGT.x + (k + 2.5) * PG - 0.05, yc + o + 0.13);
        const hh = b1.y - a1.y;
        ch.push(
          <g key={`c${j}-${bi}-${k}`}>
            <rect x={a1.x} y={a1.y} width={b1.x - a1.x} height={hh} rx={0.025 * c.s} fill={col} />
            <rect x={a1.x} y={a1.y} width={b1.x - a1.x} height={hh * 0.28} rx={0.025 * c.s} fill="#FFFFFF" opacity={0.12} />
            <rect x={a1.x} y={a1.y + hh * 0.8} width={b1.x - a1.x} height={hh * 0.2} fill="#000" opacity={0.2} />
          </g>,
        );
        for (let q = 0; q < 4; q++) {
          const p = S(TGT.x + (k - 0.5 + q) * PG + (q === 0 ? 0.075 : q === 3 ? -0.075 : 0), yc + o);
          ct.push(<rect key={`k${j}-${bi}-${k}-${q}`} x={p.x - cw / 2} y={p.y - cw / 2} width={cw} height={cw} rx={0.014 * c.s} fill="#A9BCD2" stroke="#55657C" strokeWidth={Math.max(1, 0.008 * c.s)} />);
        }
      }
    });
    for (let k = k0; k <= k1; k++) {
      if (((k % 4) + 4) % 4 === 3) continue;                    // the break column between runs carries no gate
      const gx = TGT.x + k * PG, g0 = S(gx, yc - 0.48), g1 = S(gx, yc + 0.48);
      const isC = j === 0 && k === 0, op = isC ? 1 : 1 - 0.8 * focus;
      gt.push(
        <g key={`g${j}-${k}`} opacity={op}>
          <rect x={g0.x - gw / 2} y={g0.y} width={gw} height={g1.y - g0.y} rx={0.015 * c.s} fill={isC ? '#E4E9F1' : '#B4BFCE'} />
          <rect x={g0.x - gw / 2} y={g0.y} width={gw * 0.3} height={g1.y - g0.y} rx={0.012 * c.s} fill="#FFFFFF" opacity={0.35} />
          <rect x={g0.x + gw * 0.22} y={g0.y} width={gw * 0.28} height={g1.y - g0.y} fill="#000" opacity={0.22} />
        </g>,
      );
    }
  }
  return (
    <g opacity={a}>
      <rect x={0} y={0} width={1920} height={1080} fill="#060B14" />
      {rails}
      <g opacity={1 - 0.7 * focus}>{ch}</g>
      {gt}
      <g opacity={1 - 0.7 * focus}>{ct}</g>
    </g>
  );
};

export const S04: React.FC<SceneProps> = ({t, W, H}) => {
  const c = diveCam(t);
  const s = c.s;
  const dieOn = s < 16;
  const coreHot = lit(t, 24, 0.8, 4, 14);
  const l1 = sm(seg(Math.log10(s), Math.log10(1.4), Math.log10(2.6)));
  const l2 = sm(seg(Math.log10(s), Math.log10(12), Math.log10(26)));
  const l3 = sm(seg(Math.log10(s), Math.log10(150), Math.log10(340)));
  const hotTile = lit(t, 77, 0.7, 5, 14);
  const fin = sm(seg(t, 384, 398));                               // the field fades toward one device
  const cellPx = (dx: number) => {
    const a = toScreen(c, FAB.ox + (dx - CW / 2) * FAB.unit, FAB.oy + ROW.y0 * FAB.unit), b = toScreen(c, FAB.ox + (dx + CW / 2) * FAB.unit, FAB.oy + (ROW.y0 + ROW.h) * FAB.unit);
    return {x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y};
  };
  const coreP = toScreen(c, CORE.x + CORE.w, CORE.y + 40);
  const countQ = 1 - sm(seg(t, 376, 384)), countB = sm(seg(t, 378, 388));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gy={44} />
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {dieOn ? (
            <g transform={`translate(${960 - c.cx * s} ${443 - c.cy * s}) scale(${s})`}>
              <DieMap id="s04m" fill={FULL_FILL} hot={{gpu5: coreHot}} dim={0.62} mem={1} memFill={1} memSide={1} shift={SHIFT_S03 + 515 / 1400} detail={s > 5 ? 1 : 2} />
              {l1 > 0.003 && s < 220 ? <CoreDetail a={l1} hotTile={hotTile} /> : null}
            </g>
          ) : l1 > 0.003 && s < 220 ? (
            <g transform={`translate(${960 - c.cx * s} ${443 - c.cy * s}) scale(${s})`}>
              <rect x={CORE.x - 60} y={CORE.y - 60} width={CORE.w + 120} height={CORE.h + 120} fill="#071009" />
              <CoreDetail a={1} hotTile={hotTile} />
            </g>
          ) : null}
          {l2 > 0.003 && s < 900 && l3 < 0.999 ? (
            <Local c={c} ox={FAB.ox} oy={FAB.oy} unit={FAB.unit} opacity={l2}>
              <rect x={-FAB.w / 2} y={-FAB.h / 2} width={FAB.w} height={FAB.h} fill="#060B14" />
              <CellFabric w={FAB.w} h={FAB.h} rowH={60} sram={0.22} seed={7} id="s04fab" lite />
              <rect x={-FAB.w / 2} y={-FAB.h / 2} width={FAB.w} height={FAB.h} fill="#35E08A" opacity={0.28} style={{mixBlendMode: 'color'}} />
            </Local>
          ) : null}
          {l2 > 0.003 && s < 900 && l3 < 0.999 ? CELLS.map((cc) => {
            const r = cellPx(cc.dx), a = lit(t, cc.at, 0.55, 4, 12) * l2;
            return a > 0.003 ? (
              <g key={cc.word}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={6} fill={GPU} opacity={0.3 * a} />
                <rect x={r.x + 2} y={r.y + 2} width={r.w - 4} height={r.h - 4} rx={6} fill="none" stroke="#E9FFF3" strokeWidth={5} opacity={a} />
              </g>
            ) : null;
          }) : null}
          <Field c={c} a={l3} focus={fin} />
        </svg>
        {/* add / compare / choose: one label per word, in a clean row under the cells */}
        {CELLS.map((cc) => {
          const r = cellPx(cc.dx), a = sm(seg(t, cc.at, cc.at + 6)) * (1 - sm(seg(t, 200, 210)));
          if (a <= 0.003) return null;
          return (
            <div key={cc.word} style={{position: 'absolute', left: r.x + r.w / 2 - 130, top: Math.min(700, r.y + r.h + 30), width: 260, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 14, background: 'linear-gradient(160deg, rgba(22,28,42,0.92), rgba(8,11,18,0.92))', border: '1.5px solid rgba(255,255,255,0.17)'}}>
                <Icon k={cc.ic} s={40} col={GPU} />
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>{cc.word}</div>
              </div>
            </div>
          );
        })}
        {/* last frames: one device, three-quarter, the field fading round it */}
        {fin > 0.003 ? (
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: fin}}>
            <rect width={1920} height={1080} fill="#050912" opacity={0.85} />
            <g transform="translate(960 400)">
              <NanosheetField cols={5} rows={3} scale={0.95} t={t} activity={0} dim={0.55 * (1 - 0.7 * sm(seg(t, 392, 400)))} floor={0.8}>
                <NanosheetFET scale={0.95} t={t} gate={0} cut={1} id="s04hero" />
              </NanosheetField>
            </g>
          </svg>
        ) : null}
        <Plate t={t} at={24} out={84} x={Math.min(1440, coreP.x + 60)} y={Math.max(120, coreP.y)} w={360} eyebrow="graphics" title="One GPU core" titleAt={32} color={GPU} leader={[coreP.x - 8, coreP.y]} />
        <Plate t={t} at={88} out={204} x={80} y={110} w={380} eyebrow="tiny circuits" title="Logic" titleAt={90} color={GPU} />
        <Plate t={t} at={262} out={374} x={80} y={110} w={420} eyebrow="switches" title="Transistors" titleAt={285} color={MUTE} />
        <Plate t={t} at={333} x={1270} y={110} w={570} eyebrow="how many?" color={MUTE}>
          <div style={{position: 'relative', height: 92}}>
            <div style={{position: 'absolute', left: 0, top: 0, fontFamily: FONT, fontWeight: 800, fontSize: 80, lineHeight: '92px', color: INK, opacity: countQ}}>?</div>
            <div style={{position: 'absolute', left: 0, top: 0, fontFamily: FONT, fontWeight: 800, fontSize: 72, lineHeight: '92px', color: INK, opacity: countB, transform: `translateY(${(1 - out3(countB)) * 16}px)`}}>billions</div>
          </div>
          <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 30, letterSpacing: '0.02em', color: MUTE, whiteSpace: 'nowrap', opacity: sm(seg(t, 342, 350))}}>count not published by Apple</div>
        </Plate>
        <IlloTag t={t} at={0} text="illustration" />
      </Frame>
      <Lens W={W} H={H} t={t} seed={64} />
    </div>
  );
};
