// S08 DESIGN -> TAPE-OUT (design frames @30, 468 f). Hard cut to the blueprint floorplan (S02's layout and colours as a
// dark-blue plan) | 'Apple silicon team' card | the plan steps left, a bare dark 3D wafer at the right, 'not made yet' |
// a code panel on the left types HDL lines, each line fills one block | the panel turns into a test grid: ticks, one red
// bug cell + its block, then both green | 'fix it in code, not in silicon' | the plan folds into one file card that
// slides onto the wafer, the wafer catches the light, the card's title becomes TAPE-OUT.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {Stage3D, Wafer3D, WaferStudio, camAt, type OrbitKey} from '../../../src/kit/cine3d';
import {Blueprint, BLUEPRINT_IDS, blueprintBlock} from './fab_blueprint';
import {Backdrop, CYAN, FONT, Frame, GPU, IllTag, INK, Lens, MONO, MUTE, Plate, RED, blockColour, cl, lerp, out3, q5, seg, sm, win, wordAt} from './fab_kit';

type R = {x: number; y: number; w: number};
const mixR = (a: R, b: R, k: number): R => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k)});
const RA: R = {x: 600, y: 200, w: 880}, RB: R = {x: 96, y: 236, w: 800}, RC: R = {x: 912, y: 196, w: 900};
const CARD = {w: 470, h: 330};
// the code panel (x 6-44 %)
const PX0 = 115, PY0 = 196, PW = 730, PH = 562;
const CODE: [string, string][] = [
  ['gpu', 'module gpu_core (clk, rst, ...);'], ['pcore1', 'module p_core (clk, rst, ...);'], ['ecores', 'module e_core_cluster (...);'],
  ['npu', 'module neural_engine (...);'], ['slc', 'module system_cache (...);'], ['l2p', 'module l2_cache (...);'],
  ['media', 'module display_engine (...);'], ['ddr', 'module memory_io (...);'],
];
const REST = BLUEPRINT_IDS.filter((id) => !CODE.some(([b]) => b === id));
const BUG_CELL = 8, BUG_BLOCK = 'slc';
// the wafer: one fixed camera; the canvas moves with the layout
const WCAM: OrbitKey[] = [{t: 0, yaw: 24, pitch: 31, dist: 100, fov: 22, tgt: [0, -0.4, 0]}];

export const S08: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tTeam = w("apple's", 76), tPlans = w('plans', 112), tExists = w('exists', 156), tEng = w('engineers', 190), tCode = w('code', 242);
  const tSim = w('simulate', 274), tAgain2 = w('again', 320, 1), tCheap = w('cheap', 361), tGoes = w('design', 399, 1), tTape = w('tapeout', 444);
  // layout: A (centre) -> B (plan left, wafer right) -> C (code panel left, plan right) -> D (fold to a card on the wafer)
  const mB = q5(seg(t, tPlans - 2, tPlans + 30)), mC = q5(seg(t, tEng - 8, tEng + 18)), fold = q5(seg(t, tGoes - 6, tGoes + 30)), slide = fold;          // ONE eased path: the plan shrinks into the card as it travels
  let r = mixR(mixR(RA, RB, mB), RC, mC);
  // fold: the plan shrinks into the card's thumbnail (top part of the card)
  const cardX0 = RC.x + (RC.w - CARD.w) / 2, cardY0 = 250, cardX1 = 1055, cardY1 = 372;
  const cx = lerp(cardX0, cardX1, slide), cy = lerp(cardY0, cardY1, slide);
  const thumb: R = {x: cx + 24, y: cy + 24, w: CARD.w - 48};
  r = mixR(r, thumb, fold);
  const h = r.w * 0.625;
  // blueprint fill: base colours at the start (like S02), emptied when the code panel arrives, then filled line by line
  const intro = sm(seg(t, 0, 22));
  const empty = sm(seg(t, tEng - 8, tEng + 6));
  const fill: Record<string, number> = {};
  BLUEPRINT_IDS.forEach((id, i) => { fill[id] = (0.25 + 0.45 * sm(seg(t, 14 + i * 1.6, 26 + i * 1.6)) + 0.3 * win(t, 40 + i * 2.4, 46 + i * 2.4, 4) + 0.2 * sm(seg(t, 40 + i * 2.4, 46 + i * 2.4))) * intro * (1 - empty); });
  const lineAt = (i: number) => tEng + 6 + i * 6.2;
  CODE.forEach(([id], i) => { fill[id] = Math.max(fill[id], sm(seg(t, lineAt(i) + 5, lineAt(i) + 9))); });
  const restAt = lineAt(CODE.length);
  REST.forEach((id, i) => { fill[id] = Math.max(fill[id], sm(seg(t, restAt + 5 + i * 0.8, restAt + 10 + i * 0.8))); });
  // test: ticks one by one, one red cell + its block blinks, then both turn green
  const tBug = lerp(tSim, tAgain2, 0.55), tFix = (tAgain2 + tCheap) / 2 - 6;
  const bugA = sm(seg(t, tBug, tBug + 3)) * (1 - sm(seg(t, tFix, tFix + 5)));
  const blink = bugA * (0.55 + 0.45 * Math.cos((t - tBug) * 0.55));
  const bug: Record<string, number> = {[BUG_BLOCK]: blink};
  const fixedPulse = t > tFix ? Math.exp(-(t - tFix) / 10) : 0;
  // panel in / out
  const pIn = out3(seg(t, tEng - 6, tEng + 12)), pOut = sm(seg(t, tGoes - 6, tGoes + 8));
  const testK = sm(seg(t, tSim - 6, tSim + 4));
  // wafer canvas place: hidden -> right (B) -> off right (C) -> back for the card (D)
  const wIn = sm(seg(t, tPlans + 6, tPlans + 30)), wBack = q5(seg(t, tGoes + 2, tGoes + 36));
  // the wafer returns in place (fades up with a small settle), it does not fly back in from off-frame
  const wx = wBack > 0 ? lerp(390, 330, wBack) : lerp(lerp(520, 470, wIn), 1300, mC), wy = wBack > 0 ? lerp(70, 60, wBack) : lerp(lerp(-40, -60, wIn), 60, mC);
  const wA = Math.max(wIn * (1 - mC), wBack);
  const catchL = sm(seg(t, tGoes + 22, tTape + 6));
  const showW = wA > 0.01;
  const dolly = 1 + 0.025 * (t / 468);
  const s = W / 1920;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${dolly})`, transformOrigin: '50% 46%'}}>
        <Frame W={W}><Backdrop gx={50} gy={44} /></Frame>
        {showW ? (
          <div style={{position: 'absolute', inset: 0, transform: `translate(${wx * s}px, ${wy * s}px)`, opacity: cl(wA * 1.3)}}>
            <Stage3D t={t} W={W} H={H} cam={camAt([{...WCAM[0], dist: lerp(100, 70, wBack)}], t)} fx={{dof: {range: 40, blur: 3}}}>
              <WaferStudio skyYaw={lerp(214, 196, catchL)} skyPitch={31} sky={lerp(0.16, 0.6, catchL)} skySize={[7, 34]} skyFill={lerp(0.9, 0.3, catchL)} main={lerp(0.6, 1, catchL)} />
              <Wafer3D bare spin={t * 0.12} envIntensity={lerp(0.6, 1, catchL)} />
            </Stage3D>
          </div>
        ) : null}
        <Frame W={W}>
          {/* the plan / the folding file card */}
          {/* the card fades out over the last ~12 frames: S08 ends on the bare wafer alone (S09's first frame) */}
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - sm(seg(t, 455, 467))}}>
            {fold > 0.01 ? (
              <g opacity={cl(fold * 1.5)}>
                <rect x={cx + 8} y={cy + 14} width={CARD.w} height={CARD.h} rx={18} fill="#000" opacity={0.45} />
                <rect x={cx} y={cy} width={CARD.w} height={CARD.h} rx={18} fill="rgba(10,13,20,0.9)" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
              </g>
            ) : null}
            <Blueprint x={r.x} y={r.y} w={r.w} id="fabS08bp" fill={fill} bug={bug} labels={(1 - fold) * sm(seg(t, 6, 20))} line={1} />
            {/* fixed: the bug block flashes green once */}
            {fixedPulse > 0.01 ? (() => {
              const b = blueprintBlock('slc'), k = r.w / 1600;
              return <rect x={r.x + b.x * k} y={r.y + b.y * k} width={b.w * k} height={b.h * k} rx={8 * k} fill="none" stroke={GPU} strokeWidth={6} opacity={fixedPulse} />;
            })() : null}
            {fold > 0.01 ? (
              <g opacity={sm(seg(fold, 0.5, 1))}>
                {(() => {
                  const ty = cy + 24 + (CARD.w - 48) * 0.625 + 20, tp = sm(seg(t, tTape - 3, tTape + 4));
                  return (
                    <>
                      <text x={cx + 26} y={ty + 6} fontFamily={MONO} fontWeight={600} fontSize={22} letterSpacing="0.16em" fill={CYAN} opacity={1 - tp}>DESIGN FILE</text>
                      <text x={cx + 26} y={ty + 6} fontFamily={MONO} fontWeight={600} fontSize={22} letterSpacing="0.16em" fill={CYAN} opacity={tp}>SENT TO THE FACTORY</text>
                      <text x={cx + 26} y={ty + 46} fontFamily={FONT} fontWeight={700} fontSize={34} fill={INK} opacity={1 - tp}>The finished design</text>
                      <text x={cx + 26} y={ty + 48} fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing="0.04em" fill={INK} opacity={tp}>TAPE-OUT</text>
                    </>
                  );
                })()}
              </g>
            ) : null}
          </svg>

          {/* code panel -> test grid */}
          {pIn > 0.01 && pOut < 0.99 ? (
            <div style={{position: 'absolute', left: PX0, top: PY0, width: PW, height: PH, transform: `translateX(${(-80 * (1 - pIn)) - 160 * pOut}px)`, opacity: pIn * (1 - pOut),
                         borderRadius: 18, background: 'rgba(10,13,20,0.84)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', padding: '26px 30px', overflow: 'hidden'}}>
              <div style={{position: 'relative', height: 92}}>
                <div style={{position: 'absolute', inset: 0, opacity: 1 - testK}}>
                  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 23, letterSpacing: '0.16em', color: CYAN}}>HARDWARE DESCRIPTION</div>
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, marginTop: 4}}>Every block, in code</div>
                </div>
                <div style={{position: 'absolute', inset: 0, opacity: testK}}>
                  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 23, letterSpacing: '0.16em', color: CYAN}}>SIMULATION</div>
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK, marginTop: 4}}>Check it, again and again</div>
                </div>
              </div>
              <div style={{position: 'relative', marginTop: 18, height: 400}}>
                {/* code lines */}
                <div style={{position: 'absolute', inset: 0, opacity: 1 - testK}}>
                  {[...CODE, ['', '// ... and every other block'] as [string, string]].map(([id, line], i) => {
                    const a = lineAt(i), n = Math.round(line.length * cl((t - a) / 5)), done = t > a + 5;
                    if (t < a) return null;
                    return (
                      <div key={i} style={{display: 'flex', alignItems: 'center', height: 43, fontFamily: MONO, fontSize: 26, color: id ? '#DCE6F5' : MUTE, whiteSpace: 'pre'}}>
                        <div style={{width: 16, height: 16, borderRadius: 4, marginRight: 16, background: id ? blockColour(id) : 'transparent', opacity: done ? 1 : 0.3}} />
                        <span>{line.slice(0, n)}</span>
                        {!done ? <span style={{display: 'inline-block', width: 13, height: 28, background: CYAN, marginLeft: 2}} /> : null}
                      </div>
                    );
                  })}
                </div>
                {/* test grid: 6 x 3 checks */}
                <div style={{position: 'absolute', inset: 0, opacity: testK}}>
                  {Array.from({length: 18}, (_, k) => {
                    const c = k % 6, rw = Math.floor(k / 6), at = tSim + 2 + k * ((tFix - tSim - 12) / 18);
                    const on = sm(seg(t, at, at + 3)), isBug = k === BUG_CELL, red = isBug ? bugA : 0, fixed = isBug ? sm(seg(t, tFix, tFix + 5)) : 1;
                    const col = red > 0.02 ? RED : GPU;
                    return (
                      <div key={k} style={{position: 'absolute', left: c * 112, top: rw * 102, width: 100, height: 88, borderRadius: 12, boxSizing: 'border-box',
                                           background: `rgba(${red > 0.02 ? '255,77,94' : '53,224,138'},${0.05 + 0.12 * on * (isBug ? Math.max(red, fixed) : 1)})`,
                                           border: `2px solid ${on > 0.02 ? col : 'rgba(255,255,255,0.16)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        {isBug && red > 0.02 ? <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: RED, opacity: red}}>bug</span> : null}
                        {(!isBug || fixed > 0.02) && on > 0.02 ? (
                          <svg width={54} height={54} viewBox="0 0 40 40" style={{opacity: isBug ? fixed : on}}><path d="M9 20.5l7 7 15-15" fill="none" stroke={GPU} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
                        ) : null}
                      </div>
                    );
                  })}
                  {/* status line */}
                  <div style={{position: 'absolute', left: 0, top: 322, fontFamily: MONO, fontSize: 26, color: bugA > 0.3 ? RED : MUTE, opacity: sm(seg(t, tSim + 4, tSim + 10)) * (1 - sm(seg(t, tCheap - 5, tCheap + 1))), whiteSpace: 'nowrap'}}>
                    {bugA > 0.3 ? 'system_cache: FAIL' : t > tFix ? 'system_cache: fixed - all checks pass' : 'running checks ...'}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <Plate x={96} y={72} a={sm(seg(t, tTeam - 2, tTeam + 8)) * (1 - sm(seg(t, tEng - 10, tEng)))} eyebrow="designed by" title="Apple silicon team" size={44} />
          <Plate x={1440} y={720} ox={0.5} a={sm(seg(t, tExists - 3, tExists + 6)) * (1 - sm(seg(t, tEng - 10, tEng)))} eyebrow="the chip" title="Not made yet" size={42} color={MUTE} />
          <Plate x={PX0 + 30} y={PY0 + PH - 30} oy={1} a={sm(seg(t, tCheap - 3, tCheap + 6)) * (1 - pOut)} eyebrow="while mistakes are cheap" title="Fix it in code, not in silicon" size={36} color={GPU} />
          <IllTag />
        </Frame>
      </div>
      <Lens W={W} H={H} t={t} seed={81} />
    </div>
  );
};
