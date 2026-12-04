// S08 (636 design f): "And Apple has a head start."
// A (0..~262): a timeline track of SOLID glass plates (no line), one plate per year; 'head start' plate | 'designed its own
// phone chips for over 15 years': a chip silhouette lights in each plate in turn, counter rolls to '15+ years' | 'Swift and
// Metal arrived 12 years ago': the Swift logo plate and the Metal icon plate drop onto the track at one point, the 12 plates
// from there on are bracketed by a solid bar, readout '12 years'. 2D camera: one eased move per phrase.
// B (hard cut before 'gets'): the TSMC wordmark on a white plate, the 3D wafer turning slowly behind | A17 Pro: a code-drawn
// chip package + quote card "industry's first 3 nm chip" - Apple | '2 nm': plate 'A20 family' | 'reportedly booked a large
// share of TSMC's first output': a capacity bar filling a large part in Apple's colour, card with 'reportedly', no percentage.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {Stage3D, Wafer3D, WaferStudio, camAt, type OrbitKey} from '../../../src/kit/cine3d';
import {
  Backdrop, CPU, DL, Eyebrow, FONT, Frame, GPU, GlassCard, INK, IllTag, LOGO, Lens, Logo, MONO, MUTE, Plate, SrcLine, Title,
  cl, lerp, out3, q5, roll, seg, sm, wordAt,
} from './finale_kit';

const APPLE_C = '#CFE2FF';
const N = 16, X0 = 119, PITCH = 106, SZ = 92, TY = 446;
const px = (i: number) => X0 + i * PITCH;

/** one solid year plate with a plain chip silhouette (package + die): a soft base light when unlit (about 45 %),
 *  the die lights fully in CPU blue in turn */
const YearPlate: React.FC<{x: number; y: number; a: number; lit: number; hi: number}> = ({x, y, a, lit, hi}) => a <= 0.003 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: SZ, height: SZ, opacity: Math.min(1, a * 1.8), borderRadius: 14, boxSizing: 'border-box',
               background: `linear-gradient(160deg, rgba(${lerp(44, 46, hi)},${lerp(56, 62, hi)},${lerp(82, 92, hi)},0.96), rgba(12,16,26,0.96))`,
               border: `1.5px solid rgba(${hi > 0.5 ? '98,200,255' : '255,255,255'},${0.24 + 0.24 * hi})`, boxShadow: '0 12px 26px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.2)'}}>
    <svg width={SZ} height={SZ} viewBox="0 0 88 88" style={{position: 'absolute', inset: 0}}>
      <rect x={20} y={20} width={48} height={48} rx={7} fill="#1C2230" stroke={`rgba(200,214,240,${0.45 + 0.3 * lit})`} strokeWidth={1.5} />
      <rect x={30} y={30} width={28} height={28} rx={3} fill={lit > 0.01 ? CPU : '#7D8FAE'} fillOpacity={0.42 + 0.43 * lit} stroke={CPU} strokeOpacity={0.6 * lit} strokeWidth={1.5} />
      {[0, 1, 2].map((k) => <rect key={k} x={33 + k * 8.5} y={34} width={5} height={20} rx={1} fill="#FFFFFF" opacity={0.35 * lit} />)}
    </svg>
  </div>
);

/** the A17 Pro as a plain code-drawn package (no photo) */
const A17Art: React.FC<{lit: number}> = ({lit}) => (
  <div style={{position: 'relative', width: 236, height: 236, flex: 'none'}}>
    <svg width={236} height={236} viewBox="0 0 236 236" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="finS08pk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A414E" /><stop offset="0.5" stopColor="#1C2028" /><stop offset="1" stopColor="#101319" /></linearGradient>
        <linearGradient id="finS08sw" x1="0" y1="0" x2="1" y2="1"><stop offset={lerp(-0.4, 1.1, lit)} stopColor="#FFFFFF" stopOpacity={0} /><stop offset={lerp(-0.25, 1.25, lit)} stopColor="#FFFFFF" stopOpacity={0.16} /><stop offset={lerp(-0.1, 1.4, lit)} stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={10} y={10} width={216} height={216} rx={18} fill="#0B3B2E" stroke="#2F6B58" strokeWidth={2} />
      {Array.from({length: 13}).map((_, k) => <g key={k}><rect x={24 + k * 15.2} y={14} width={7} height={4} rx={1} fill="#C9A85A" opacity={0.8} /><rect x={24 + k * 15.2} y={218} width={7} height={4} rx={1} fill="#C9A85A" opacity={0.8} /></g>)}
      <rect x={30} y={30} width={176} height={176} rx={12} fill="url(#finS08pk)" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
      <rect x={30} y={30} width={176} height={176} rx={12} fill="url(#finS08sw)" />
    </svg>
    <Logo src={LOGO('apple', true)} h={40} style={{position: 'absolute', left: 98, top: 66, opacity: 0.75 + 0.25 * lit}} />
    <div style={{position: 'absolute', left: 0, top: 124, width: 236, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: `rgba(235,240,248,${0.7 + 0.3 * lit})`, letterSpacing: '0.04em'}}>A17 PRO</div>
    <div style={{position: 'absolute', left: 0, top: 164, width: 236, textAlign: 'center', fontFamily: MONO, fontSize: 12, letterSpacing: '0.2em', color: 'rgba(200,210,225,0.45)'}}>ILLUSTRATION</div>
  </div>
);

const WCAM: OrbitKey[] = [{t: 0, yaw: 18, pitch: 36, dist: 92, fov: 22, tgt: [0, 0, 0]}];

export const S08: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tHead = w('head', 36), tDesigned = w('designed', 76), tChips = w('chips', 108), t15 = w('15', 129), tYears = w('years', 144);
  const tSwift = w('swift', 178), tMetal = w('metal', 196), t12 = w('12', 222), tAgo = w('ago', 238);
  const tGets = w('gets', 272), tEarly = w('early', 284), tFactory = w('factory', 306);
  const tApple2 = w('apple', 342, 1), tA17 = w('a17', 367), tInd = w('industry\'s', 401), t3 = w('3', 428), tChip = w('chip', 450);
  const t2 = w('2', 486), tNm2 = w('nanometers', 493), tRep = w('reportedly', 528), tBooked = w('booked', 544), tLarge = w('large', 554), tShare = w('share', 565), tTsmc = w('tsmc\'s', 577), tOutput = w('output', 612);
  const CUT = tGets - 12;
  const s = W / 1920;

  if (t < CUT) {
    // ---- A: the timeline -------------------------------------------------------------------------------------------------
    const m1 = q5(seg(t, tDesigned - 10, tYears + 4)), m2 = q5(seg(t, tSwift - 8, tAgo + 10));
    const zoom = lerp(lerp(1.14, 1.0, m1), 1.05, m2);
    const fx = lerp(lerp(560, 960, m1), 1120, m2), fy = lerp(470, 500, m2);
    const cam = `translate(${960 - fx * zoom}px, ${540 - fy * zoom}px) scale(${zoom})`;
    // frame 0 already shows a clear picture after the hard cut: the first plates and the 'head start' plate are settled,
    // the rest of the track joins on the right with a short eased slide
    const inA = (i: number) => (i < 8 ? 1 : out3(seg(t, (i - 8) * 3, 20 + (i - 8) * 3)));
    const litI = (i: number) => sm(seg(t, tDesigned + 2 + i * 4.3, tDesigned + 10 + i * 4.3));
    const SW = 4;                                                     // the plate where Swift + Metal arrive
    const brk = q5(seg(t, t12 - 8, t12 + 14));
    const hiI = (i: number) => (i >= SW ? sm(seg(t, t12 - 8 + (i - SW) * 1.6, t12 + (i - SW) * 1.6)) : 0);
    const dropS = out3(seg(t, tSwift - 8, tSwift + 8)), dropM = out3(seg(t, tMetal - 8, tMetal + 8));
    const n15 = roll(t, t15 - 14, t15 + 6, 15);
    const headA = 1 - sm(seg(t, tSwift - 22, tSwift - 12));
    const cntA = sm(seg(t, tChips - 8, tChips + 4));
    const bx0 = px(SW), bx1 = px(N - 1) + SZ;
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
        <Frame W={W}>
          <Backdrop gx={50} gy={48} />
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: cam}}>
            {/* the track: solid plates, one per year (no dates) */}
            {Array.from({length: N}).map((_, i) => {
              const a = inA(i);
              return <div key={i} style={{position: 'absolute', left: 0, top: 0, transform: `translateX(${-70 * (1 - a)}px)`}}><YearPlate x={px(i)} y={TY} a={a} lit={litI(i)} hi={hiI(i)} /></div>;
            })}
            {/* 12 years: a solid bar under the plates from Swift + Metal on */}
            <div style={{position: 'absolute', left: bx0, top: TY + SZ + 14, width: (bx1 - bx0) * brk, height: 22, borderRadius: 8, background: `linear-gradient(90deg, ${GPU}, ${CPU})`, opacity: cl(brk * 3)}} />
            <Plate x={(bx0 + bx1) / 2} y={TY + SZ + 52} ox={0.5} a={sm(seg(t, t12 - 4, t12 + 8))} eyebrow="Swift + Metal" title={`${roll(t, t12 - 6, t12 + 8, 12)} years ago`} size={40} color={GPU} />
            {/* Swift and Metal drop onto the track at one point */}
            <div style={{position: 'absolute', left: px(SW) + SZ / 2 - 118, top: TY - 128 - 90 * (1 - dropS), opacity: cl(dropS * 2), width: 108, height: 108, borderRadius: 20, background: '#FFFFFF', boxShadow: '0 16px 30px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Logo src={LOGO('swift')} h={66} />
            </div>
            <div style={{position: 'absolute', left: px(SW) + SZ / 2 + 10, top: TY - 128 - 90 * (1 - dropM), opacity: cl(dropM * 2), width: 108, height: 108, borderRadius: 20, overflow: 'hidden', boxShadow: '0 16px 30px rgba(0,0,0,0.5)'}}>
              <Logo src={DL('metal.png')} h={108} />
            </div>
            <div style={{position: 'absolute', left: px(SW) + SZ / 2 - 118, top: TY - 172, width: 236, display: 'flex', justifyContent: 'space-between', opacity: sm(seg(t, tMetal, tMetal + 10))}}>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, color: INK, width: 108, textAlign: 'center'}}>Swift</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, color: INK, width: 108, textAlign: 'center'}}>Metal</div>
            </div>
            <div style={{position: 'absolute', left: px(SW) + SZ / 2 + 10, top: TY - 14, width: 108, textAlign: 'center', opacity: sm(seg(t, tMetal, tMetal + 10))}}><SrcLine text="Image: Apple" size={14} /></div>
          </div>
          {/* screen-space plates */}
          <Plate x={96} y={92} a={headA} eyebrow="Apple has" title="A head start" size={50} color={CPU} from="left" />
          <GlassCard x={1824} y={92} ox={1} a={cntA} pad="14px 28px 16px">
            <Eyebrow text="own phone chips" color={CPU} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: INK, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{n15}{t > t15 + 6 ? '+' : ''} <span style={{fontSize: 36, fontWeight: 700, color: MUTE, opacity: sm(seg(t, tYears - 6, tYears + 4))}}>years</span></div>
          </GlassCard>
          <IllTag a={1} />
        </Frame>
        <Lens W={W} H={H} t={t} seed={81} />
      </div>
    );
  }

  // ---- B: the factory ------------------------------------------------------------------------------------------------------
  const dolly = 1 + 0.035 * q5(seg(t, CUT, 640));
  const wA = 0.55 + 0.45 * sm(seg(t, tFactory - 10, tFactory + 6));
  const tsA = sm(seg(t, CUT + 2, CUT + 14)), wM = q5(seg(t, tFactory - 16, tFactory + 22));
  const aA = sm(seg(t, tApple2 - 6, tApple2 + 6)), aLit = sm(seg(t, tA17 - 4, tA17 + 14));
  const qA = sm(seg(t, tInd - 6, tInd + 6)), n3 = sm(seg(t, t3 - 4, t3 + 6)), srcA = sm(seg(t, tChip - 6, tChip + 6));
  const bA = sm(seg(t, t2 - 6, t2 + 6)), b2 = sm(seg(t, tNm2 - 2, tNm2 + 8));
  const cA = sm(seg(t, tRep - 8, tRep + 4)), fill = q5(seg(t, tBooked - 4, tShare + 8)) * 0.64;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${dolly})`, transformOrigin: '30% 46%'}}>
        <Frame W={W}><Backdrop gx={72} gy={44} /></Frame>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${lerp(640, 520, wM) * s}px, ${lerp(50, -10, wM) * s}px)`, opacity: wA}}>
          <Stage3D t={t} W={W} H={H} cam={camAt(WCAM, t)} fx={{dof: {range: 40, blur: 3}, exposure: lerp(0.7, 1, wA)}}>
            <WaferStudio sky={0.5} skyYaw={200} skyPitch={31} skySize={[7, 34]} skyFill={0.3} />
            <Wafer3D layers={4} sheen={1} ring spin={(t - CUT) * 0.1} />
          </Stage3D>
        </div>
        <Frame W={W}>
          {/* TSMC: its own red wordmark on a white plate */}
          <GlassCard x={96} y={64} a={tsA} pad="14px 22px 18px">
            <Eyebrow text={t < tEarly - 2 ? 'it gets in' : 'early at the factory'} color={CPU} />
            <div style={{marginTop: 10, padding: '12px 22px', borderRadius: 10, background: '#FFFFFF', display: 'inline-block'}}><Logo src={DL('tsmc_wordmark.svg')} h={54} /></div>
          </GlassCard>
          {/* A17 Pro: chip + quote, in one card */}
          <GlassCard x={96} y={286} w={820} h={290} a={aA} pad="26px 28px">
            <div style={{display: 'flex', gap: 30, alignItems: 'center', height: '100%'}}>
              <A17Art lit={aLit} />
              <div>
                <Eyebrow text="Apple, Sep 2023" color={CPU} />
                <div style={{opacity: 0.35 + 0.65 * aLit}}><Title text="A17 Pro" size={52} /></div>
                <div style={{marginTop: 14, opacity: qA, fontFamily: FONT, fontWeight: 600, fontSize: 32, color: INK, lineHeight: 1.25, whiteSpace: 'nowrap'}}>
                  “industry's first<br />
                  <span style={{color: n3 > 0.5 ? CPU : INK, fontWeight: 800, fontSize: lerp(32, 40, n3)}}>3 nm</span> chip”
                </div>
                <div style={{marginTop: 8, opacity: srcA, fontFamily: FONT, fontWeight: 500, fontSize: 26, color: MUTE}}>— Apple</div>
              </div>
            </div>
          </GlassCard>
          {/* 2 nm */}
          <GlassCard x={950} y={286} w={380} h={290} a={bA} pad="30px 30px">
            <Eyebrow text="next" color={APPLE_C} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 92, color: INK, lineHeight: 1.05}}>2 nm</div>
            <div style={{opacity: b2}}><Title text="A20 family" size={38} color={MUTE} /></div>
          </GlassCard>
          {/* capacity: reportedly a large share of TSMC's first 2 nm output (no percentage) */}
          <GlassCard x={96} y={594} w={1234} h={186} a={cA} pad="20px 28px">
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <div style={{padding: '4px 16px 6px', borderRadius: 10, border: '1.5px solid rgba(255,255,255,0.55)', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK}}>reportedly</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: INK, opacity: sm(seg(t, tTsmc - 8, tTsmc + 4))}}>TSMC's first 2 nm output</div>
            </div>
            <div style={{position: 'relative', marginTop: 20, height: 40, borderRadius: 10, background: '#1E2636', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 10, background: `linear-gradient(90deg, ${APPLE_C}AA, ${APPLE_C})`}} />
              {fill > 0.12 ? <div style={{position: 'absolute', left: 16, top: 4, fontFamily: FONT, fontWeight: 700, fontSize: 24, color: '#0A1020', opacity: sm(seg(t, tLarge - 4, tLarge + 6))}}>Apple</div> : null}
            </div>
            <div style={{marginTop: 12, opacity: sm(seg(t, tOutput - 14, tOutput))}}><SrcLine text="DigiTimes, Commercial Times (2025) · press reports" size={22} /></div>
          </GlassCard>
          <IllTag a={1} right />
        </Frame>
      </div>
      <Lens W={W} H={H} t={t} seed={83} />
    </div>
  );
};
