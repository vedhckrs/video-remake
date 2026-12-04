// S08 - "That's one picture every 33 milliseconds. Faster than you can blink."
//   one/ek -> brackets land on the empty frame of a film strip | picture -> that frame paints itself; from here a
//   new frame paints every cycle and the strip moves on | 33/thirtythree -> the big "33 ms" timer lights and drains
//   once per frame (each refill = one new frame) | milliseconds -> the unit spells out
//   first of faster|fast / blink -> the waiting time-scale plate fills in: "1 frame 33 ms" against
//   "a blink 100-400 ms" on ONE scale | second of them -> a clean check mark on the frame bar.  No eye is drawn.
//   Round 3: ONE fixed layout (film strip / timer / time scale) - nothing folds or slides, so the picture never
//   reads as a camera move; the far wall is still, the strip only steps frame by frame.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp, mix} from '../../../src/kit/explainer/tokens';
import {cueOr} from './cue';
import {Backdrop, Eyebrow, K, L3, Plate, Stage3D, Title, World3D, clamp01, lerp, outC, seg, smooth, smoother} from './chip_kit';
import {MiniCity, MiniCityDefs} from './chip_city';

const TW = 300, TH = 392, PITCH = 340, CY = 8;     // frame tile, strip pitch, design frames per cycle
const AX = 820;                                    // px for 400 ms on the compare scale

export const S08: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, p = 's08';
  const tOne = cueOr(b, ['one', 'ek'], dur, 0.06), tPic = cueOr(b, ['picture'], dur, 0.12), t33 = cueOr(b, ['33', 'thirtythree'], dur, 0.3);
  const tMs = cueOr(b, ['milliseconds'], dur, 0.5), tFast = cueOr(b, ['faster', 'fast'], dur, 0.7), tBlink = cueOr(b, ['blink'], dur, 0.8);
  const tCmp = Math.min(tFast, tBlink), tCheck = Math.max(tFast, tBlink);

  // frame clock: a new frame every CY design frames from 'picture'
  const ct = Math.max(0, t - tPic) / CY, n = t < tPic ? 0 : Math.floor(ct), ph = t < tPic ? 0 : ct - n;
  const P = n + smoother(seg(ph, 0.62, 0.38));
  const paint = t < tPic ? 0 : seg(ph, 0, 0.68);
  const on = sp(t, t33, 'pop');
  const remain = 1 - seg(ph, 0, 0.78), refill = seg(ph, 0.8, 0.2);
  const num = Math.round(33 * outC(seg(t, t33, 9)));

  const kOne = sp(t, tOne, 'settle');
  const kCmp = sp(t, tCmp, 'settle');
  const standby = (i: number) => (1 - on) * Math.max(0, 1 - Math.abs((((t * 1.3 - i) % 33) + 33) % 33 - 3) / 3);
  const frameBar = outC(seg(t, tCmp + 3, 7));
  const blink = seg(t, tCmp + 7, 11), blinkLen = AX * (1 - Math.pow(1 - blink, 2.2));
  const kCheck = sp(t, tCheck, 'settle'), chk = seg(t, tCheck + 2, 7);
  const msW = sp(t, tMs, 'settle');

  const tiles: React.ReactNode[] = [];
  for (let m = n - 4; m <= n + 4; m++) {
    const d = m - P, x = d * PITCH, near = Math.max(0, 1 - Math.abs(d));
    const done = m < n, cur = m === n;
    tiles.push(
      <L3 key={m} w={TW + 16} h={TH + 16} x={x} z={46 * near}>
        <svg width={TW + 16} height={TH + 16} style={{display: 'block'}}>
          <rect x={4} y={10} width={TW + 8} height={TH + 6} rx={12} fill="#000" opacity={0.5} />
          <g transform="translate(8 8)">
            <MiniCity id={p} uid={`m${m - n + 5}`} w={TW} h={TH} f={m + 400} paint={done ? 1 : cur ? paint : 0} />
            <rect width={TW} height={TH} rx={6} fill="none" stroke={mix('#39445A', '#FFFFFF', done ? 0.25 + 0.55 * near : cur ? 0.6 : 0)} strokeWidth={2.5}
                  strokeDasharray={done || cur ? undefined : '10 8'} />
            {done ? <rect width={TW} height={TH} rx={6} fill="#04060B" opacity={0.3 * clamp01(Math.abs(d) - 0.6)} /> : null}
          </g>
        </svg>
      </L3>,
    );
  }
  const bx = TW / 2 + 24, by = TH / 2 + 24, bs = lerp(1.35, 1, kOne);
  const corner = (sx: number, sy: number, key: string) => (
    <g key={key} transform={`translate(${sx * bx * bs} ${sy * by * bs})`}>
      <rect x={sx > 0 ? -62 : 0} y={sy > 0 ? -11 : 0} width={62} height={11} rx={3} fill="#FFFFFF" />
      <rect x={sx > 0 ? -11 : 0} y={sy > 0 ? -62 : 0} width={11} height={62} rx={3} fill="#FFFFFF" />
    </g>
  );

  // timer plate geometry
  const nSize = 190, nBase = 222;
  const bx0 = 26, bw = 814, byy = 252, bh = 52, pitch = bw / 33;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
      <Backdrop W={W} H={H} id={p} mood="#10294E" cy={0.5} strength={0.6} />
      <Stage3D W={W} H={H} persp={2400} oy={628}>
        <World3D x={540} y={628} rx={3} ry={-12 + 4 * (t / dur)} s={0.66 * (1 + 0.0002 * t)}>
          {/* far wall of older frames: it only moves with the slow stage rotation (round 3: it used to step with the strip, which read as camera jiggle) */}
          <L3 w={4200} h={4200} z={-900}>
            <svg width={4200} height={4200} style={{display: 'block'}}>
              <defs><pattern id={`${p}-wall`} width={150} height={196} patternUnits="userSpaceOnUse"><rect x={10} y={10} width={130} height={176} rx={10} fill="#0A1326" stroke="#16264A" strokeWidth={2} /><rect x={10} y={10} width={130} height={96} rx={10} fill="#0F1C38" /></pattern></defs>
              <rect width={4200} height={4200} fill={`url(#${p}-wall)`} opacity={0.6} />
            </svg>
          </L3>
          {/* film base with perforations */}
          <L3 w={3400} h={TH + 124} z={-6}>
            <svg width={3400} height={TH + 124} style={{display: 'block'}}>
              <defs><pattern id={`${p}-perf`} width={PITCH / 4} height={30} patternUnits="userSpaceOnUse" patternTransform={`translate(${-((P * PITCH) % (PITCH / 4))} 0)`}><rect x={26} y={7} width={32} height={16} rx={4} fill="#04060B" /></pattern></defs>
              <rect width={3400} height={TH + 124} rx={8} fill="#0C111C" stroke="#222C40" strokeWidth={2} />
              <rect x={0} y={9} width={3400} height={30} fill={`url(#${p}-perf)`} />
              <rect x={0} y={TH + 85} width={3400} height={30} fill={`url(#${p}-perf)`} />
            </svg>
          </L3>
          <L3 w={2} h={2} z={-7}><svg width={2} height={2}><MiniCityDefs id={p} /></svg></L3>
          {tiles}
          {kOne > 0.01 ? (
            <L3 w={TW + 160} h={TH + 160} z={52} opacity={clamp01(kOne * 1.5)}>
              <svg width={TW + 160} height={TH + 160} viewBox={`${-(TW + 160) / 2} ${-(TH + 160) / 2} ${TW + 160} ${TH + 160}`} style={{display: 'block'}}>
                {[corner(-1, -1, 'a'), corner(1, -1, 'b'), corner(-1, 1, 'c'), corner(1, 1, 'd')]}
              </svg>
            </L3>
          ) : null}
        </World3D>
      </Stage3D>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <pattern id={`${p}-hat`} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={9} height={18} fill={K.pink} opacity={0.5} /></pattern>
          <clipPath id={`${p}-bl`}><rect x={26} y={282} width={blinkLen} height={50} rx={8} /></clipPath>
        </defs>
        {/* the timer */}
        <Plate x={54} y={812} w={972} h={328} k={1} accent={mix('#2A3344', K.gpu, on)}>
          <Eyebrow x={26} y={58} text="ONE PICTURE EVERY" size={30} color={mix('#55627A', '#9FB2CC', on)} />
          <Title x={20} y={nBase} text={String(num).padStart(2, '0')} size={nSize} spacing={-nSize * 0.028} color={mix('#2A3344', '#FFFFFF', on)} />
          <Title x={20 + nSize * 1.33} y={nBase} text="ms" size={nSize * 0.46} spacing={-1} color={mix('#2A3344', K.gpu, on)} />
          {msW > 0.01 ? (
            <g opacity={clamp01(msW * 1.5)} transform={`translate(${500 + (1 - msW) * -30} ${150}) scale(0.9)`}>
              <rect x={0} y={-42} width={356} height={58} rx={12} fill={K.gpu} opacity={0.16} />
              <Eyebrow x={18} y={0} text="MILLISECONDS" size={32} color={K.gpu} />
            </g>
          ) : null}
          {Array.from({length: 33}).map((_, i) => {
            const a = on * (i < 33 * remain || i < 33 * refill ? 1 : 0), edge = on * clamp01(1 - Math.abs(33 * remain - i - 0.5)) * (ph < 0.78 ? 1 : 0);
            return <rect key={i} x={bx0 + i * pitch} y={byy} width={pitch * 0.78} height={bh} rx={Math.min(4, pitch * 0.2)} fill={mix(mix(mix('#1A2230', '#3B4D6B', standby(i)), K.gpu, a), '#EFFFF6', edge * 0.8)} />;
          })}
        </Plate>
        {/* one time scale: a frame against a blink */}
        <Plate x={54} y={1160} w={972} h={440} k={1}>
          <Eyebrow x={26} y={52} text="ON ONE TIME SCALE" size={28} color={mix('#55627A', '#9FB2CC', kCmp)} />
          <rect x={26} y={142} width={AX} height={50} rx={8} fill="#141B28" opacity={1 - frameBar} />
          <Title x={26 - (1 - kCmp) * 24} y={122} text="1 frame" size={42} weight={700} opacity={clamp01(kCmp * 1.5)} />
          {frameBar > 0.01 ? <rect x={26} y={142} width={Math.max(2, (33 / 400) * AX * frameBar)} height={50} rx={8} fill={K.gpu} /> : null}
          {frameBar > 0.01 ? <rect x={26} y={142} width={Math.max(2, (33 / 400) * AX * frameBar)} height={16} rx={8} fill="#FFFFFF" opacity={0.3} /> : null}
          <Title x={118} y={184} text="33 ms" size={46} color={K.gpu} opacity={frameBar} />
          {kCheck > 0.01 ? (
            <g transform={`translate(${306} ${167}) scale(${0.6 + 0.4 * kCheck})`} opacity={clamp01(kCheck * 1.6)}>
              <rect x={-30} y={-30} width={60} height={60} rx={14} fill={K.gpu} />
              <path d="M-14 1 L-4 12 L15 -11" fill="none" stroke="#04140C" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - chk} />
            </g>
          ) : null}
          <Title x={26 - (1 - sp(t, tCmp + 4, 'settle')) * 24} y={262} text="a blink" size={42} weight={700} opacity={clamp01(sp(t, tCmp + 4, 'settle') * 1.5)} />
          <Title x={26 + AX} y={262} text="100–400 ms" size={42} weight={700} anchor="end" color={K.pink} opacity={smooth(seg(blink, 0.25, 0.4))} />
          <rect x={26} y={282} width={AX} height={50} rx={8} fill="#141B28" />
          <g clipPath={`url(#${p}-bl)`}>
            <rect x={26} y={282} width={AX} height={50} fill={`url(#${p}-hat)`} />
            <rect x={26} y={282} width={AX / 4} height={50} fill={K.pink} />
            <rect x={26} y={282} width={AX / 4} height={16} fill="#FFFFFF" opacity={0.25} />
          </g>
          {/* scale: one block per frame-length, lighting in turn under the blink */}
          {Array.from({length: 12}).map((_, i) => {
            const x0 = 26 + i * (33 / 400) * AX, a = clamp01((blinkLen - (x0 - 26)) / 50);
            return <rect key={i} x={x0 + 2} y={346} width={(33 / 400) * AX - 4} height={12} rx={3} fill={i === 0 ? mix('#263042', K.gpu, frameBar) : mix('#263042', '#C9D6E6', a * 0.8)} />;
          })}
          <Eyebrow x={26} y={406} text="0" size={28} />
          <Eyebrow x={26 + AX / 4} y={406} text="100 MS" size={28} anchor="middle" opacity={smooth(seg(blink, 0.1, 0.3))} />
          <Eyebrow x={26 + AX} y={406} text="400 MS" size={28} anchor="end" opacity={smooth(seg(blink, 0.7, 0.3))} />
        </Plate>
      </svg>
    </div>
  );
};
