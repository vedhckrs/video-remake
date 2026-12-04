// Group 'chip' - S04 (two brains), S06 (GPU: hardest job), S07 (paints the picture), S08 (33 ms vs a blink).
// The SAME code plays under the English and the Hinglish voice: every event is keyed with cueOr() on both words.
// Helpers: chip_kit.tsx (maths, plates, CSS-3D stage, APU parts), chip_gpu.tsx (S06), chip_frame.tsx (S07), chip_blink.tsx (S08).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp} from '../../../src/kit/explainer/tokens';
import {cueOr} from './cue';
import {APU, Backdrop, Board, CpuHalf, Eyebrow, GpuHalf, IllustrationTag, K, L3, LidTop, Plate, SeamRing, Slab, Stage3D, SubstrateTop, Title,
        World3D, lerp, seg, smooth, smoother} from './chip_kit';

export {S06} from './chip_gpu';
export {S07} from './chip_frame';
export {S08} from './chip_blink';

// ============================================================================================================
// S04 - "That chip is actually two brains. One thinks... one draws."
//   chip -> lid glints | actually -> the lid unseats, its seam lights blue (left) and green (right), block by block
//   brains -> the lid lifts away, camera pushes in, the die divides into two halves
//   one/ek -> the left half takes focus | thinks/sochta -> 8 core blocks light one after another + CPU plate
//   one/ek (2nd) -> the right half takes focus | draws/draw -> 36 compute units light in a ripple + GPU plate
// ============================================================================================================
export const S04: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, p = 's04';
  const tChip = cueOr(b, ['chip'], dur, 0.05), tAct = cueOr(b, ['actually'], dur, 0.14), tBr = cueOr(b, ['brains'], dur, 0.3);
  const tOne1 = cueOr(b, ['one', 'ek'], dur, 0.5, 0), tThinks = cueOr(b, ['thinks', 'sochta'], dur, 0.55);
  const tOne2 = cueOr(b, ['one', 'ek'], dur, 0.72, 1), tDraws = cueOr(b, ['draws', 'draw'], dur, 0.78);

  // camera: slow dolly the whole time + ONE eased push when the lid comes off
  // (round 3: the push eases in-out over 32 design frames and zooms in log space; the board fills the frame edge to edge)
  const m = smoother(seg(t, tBr + 1, 32));
  const s = Math.exp(lerp(Math.log(0.5), Math.log(0.95), m)) * (1 + 0.0009 * t);
  const rx = lerp(36, 15, m), cy = lerp(880, 800, m), ry = -2.5 + 5 * (t / dur);

  // lid
  const pre = sp(t, tAct, 'settle');
  const lp = seg(t, tBr, 20), lift = smooth(lp);
  const lidZ = 46 + pre * 18 + lift * 520, lidX = lp * lp * 1250, lidY = -lp * lp * 520;
  const lidTf = `rotateZ(${lp * lp * 14}deg)`;
  const lidO = 1 - smooth(seg(lp, 0.5, 0.5));
  const glint = smooth(seg(t, tChip, 16));

  // die
  const split = sp(t, tBr + 9, 'settle');
  const fC = sp(t, tOne1, 'settle'), fG = sp(t, tOne2, 'settle'), both = sp(t, tDraws + 16, 'settle');
  const cpuLit = (i: number) => sp(t, tThinks + i * 2.2, 'pop');
  const gDelay = (i: number) => Math.hypot(i % 6, Math.floor(i / 6) - 2.5) * 1.6;
  const gpuLit = (i: number) => sp(t, tDraws + gDelay(i), 'pop');
  const nCores = t < tThinks ? 0 : Math.min(8, Math.floor((t - tThinks) / 2.2) + 1);
  let nCu = 0;
  for (let i = 0; i < 36; i++) if (t >= tDraws + gDelay(i)) nCu++;
  const hx = APU.halfW / 2 + 34 * split, hz = 12 * split;
  // specular sweeps over the bare silicon: once on the reveal, once when both halves are lit
  const sw1 = seg(t, tBr + 12, 22), sw2 = seg(t, tDraws + 16, 26);
  const sw = sw1 > 0 && sw1 < 1 ? sw1 : sw2;

  const chokes = [-920, -460, 0, 460, 920];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
      <Backdrop W={W} H={H} id={p} mood="#0E3A30" />
      <Stage3D W={W} H={H} persp={2600} oy={H * 0.42}>
        <World3D x={W / 2} y={cy} rx={rx} ry={ry} s={s}>
          <L3 w={2600} h={8000} y={-1600}><Board id={`${p}-b`} /></L3>
          {chokes.map((x, i) => (
            <React.Fragment key={i}>
              <Slab w={250} h={250} x={x} y={1500} z0={6} z1={78} n={5} r={34} c0="#0B0D11" c1="#2A2F37" />
              <L3 w={250} h={250} x={x} y={1500} z={84} style={{borderRadius: 34, background: 'linear-gradient(135deg,#474D58 0%,#262A31 55%,#1A1D22 100%)', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.07)'}} />
            </React.Fragment>
          ))}
          <L3 w={1560} h={1560} x={14} y={22} z={1} style={{borderRadius: 40, background: 'rgba(0,0,0,0.6)', filter: 'blur(22px)'}} />
          <Slab w={APU.sub} h={APU.sub} z0={4} z1={16} n={3} r={30} c0="#030A07" c1="#0A1D15" />
          <L3 w={APU.sub} h={APU.sub} z={20}><SubstrateTop id={`${p}-s`} /></L3>
          <L3 w={1140} h={1140} z={21}><SeamRing lit={(d) => sp(t, tAct + d * 10, 'pop')} fade={1 - 0.8 * sp(t, tBr + 18, 'settle')} /></L3>
          {/* the die: two halves */}
          <Slab w={APU.halfW} h={APU.dieH} x={-hx} z0={22} z1={32 + hz + 8 * fC} n={3} r={10} c0="#04070D" c1="#0D1728" />
          <L3 w={APU.halfW} h={APU.dieH} x={-hx} z={35 + hz + 8 * fC}>
            <CpuHalf id={`${p}-c`} lit={cpuLit} aux={sp(t, tThinks + 17, 'settle')} rim={fC} dim={0.42 * fG * (1 - both)} t={t} />
          </L3>
          <Slab w={APU.halfW} h={APU.dieH} x={hx} z0={22} z1={32 + hz + 8 * fG} n={3} r={10} c0="#04090A" c1="#0C1D1A" />
          <L3 w={APU.halfW} h={APU.dieH} x={hx} z={35 + hz + 8 * fG}>
            <GpuHalf id={`${p}-g`} lit={gpuLit} aux={sp(t, tDraws + 12, 'settle')} rim={fG} dim={0.5 * fC * (1 - fG)} t={t} />
          </L3>
          {sw > 0 && sw < 1 ? (
            <L3 w={1040} h={APU.dieH} z={58} style={{overflow: 'hidden', borderRadius: 10}}>
              <div style={{position: 'absolute', left: lerp(-420, 1040, sw), top: -200, width: 300, height: APU.dieH + 400, transform: 'rotate(18deg)', opacity: Math.sin(sw * Math.PI),
                           background: 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.13) 50%,rgba(255,255,255,0) 100%)'}} />
            </L3>
          ) : null}
          {/* the lid, its shadow and its side wall */}
          {lidO > 0.003 ? (
            <>
              <L3 w={APU.lid + 20} h={APU.lid + 20} x={10 + lidX * 0.8} y={18 + lidY * 0.8 + lift * 60} z={36} opacity={0.6 * (1 - lift)} style={{borderRadius: 60, background: '#000', filter: `blur(${14 + lift * 30}px)`}} />
              <Slab w={APU.lid} h={APU.lid} x={lidX} y={lidY} z0={lidZ - 30} z1={lidZ - 3} n={6} r={48} c0="#3B414C" c1="#8C94A1" tf={lidTf} opacity={lidO} />
              <L3 w={APU.lid} h={APU.lid} x={lidX} y={lidY} z={lidZ} tf={lidTf} opacity={lidO}><LidTop id={`${p}-l`} glint={glint} /></L3>
            </>
          ) : null}
        </World3D>
      </Stage3D>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <Plate x={54} y={1240} w={450} h={184} k={sp(t, tThinks + 1, 'settle')} accent={K.cpu}>
          <Eyebrow x={26} y={46} text="THINKS" color={K.cpu} size={30} />
          <Title x={24} y={110} text="CPU" size={62} />
          <Title x={25} y={158} text={`${Math.max(1, nCores)} cores`} size={40} weight={600} color="#DCE6F2" />
        </Plate>
        <Plate x={520} y={1240} w={450} h={184} k={sp(t, tDraws + 1, 'settle')} accent={K.gpu}>
          <Eyebrow x={26} y={46} text="DRAWS" color={K.gpu} size={30} />
          <Title x={24} y={110} text="GPU" size={62} />
          <Title x={25} y={158} text={`${Math.max(1, nCu)} compute units`} size={40} weight={600} color="#DCE6F2" />
        </Plate>
        <IllustrationTag />
      </svg>
    </div>
  );
};
