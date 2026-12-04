// S07 - "It paints the whole picture you see from scratch, 30 times every second. Every street light. Every
// reflection in the rain."  A big portrait game panel (original art) that paints itself.
//   frame 0 -> the panel is ON and rendering: 36 buckets fill centre-out and lay the street's wireframe down block by
//   block | paints/jo -> its 30 frame slots run a boot chase | whole/poori -> corner brackets open to the whole panel
//   picture -> the panel lights BLANK, a clean canvas (then pencil lines and grey blocks are set on it)
//   scratch -> four paint passes: sky, skyline, road, cars | 30/thirty -> the 30 frame slots fill, one per frame,
//   the plate counts to "30 / second" | second -> the plate locks | every/har (2nd) -> camera pushes into the street
//   street -> lamp posts rise | light -> lamps switch on one by one | reflection -> wet-road reflections
//   rain/baarish -> soft rain streaks and ripples
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {sp, mix} from '../../../src/kit/explainer/tokens';
import {cueOr} from './cue';
import {Backdrop, Eyebrow, K, L3, Slab, Stage3D, Title, World3D, clamp01, lerp, seg, smooth, smoother} from './chip_kit';
import {CityDefs, CityPicture, PH, PW, type CityState} from './chip_city';

const PX = 84, PY = 436;                       // picture origin on screen
const TX = 534, TY = 1392, TW = 42, TH = 48, TPX = 46.4, TPY = 54;    // 30 frame slots in the chin: 10 x 3

export const S07: React.FC<SceneProps> = ({t, dur, W, H, spec}) => {
  const b = spec.beats, p = 's07';
  const tBoot = cueOr(b, ['paints', 'jo'], dur, 0.03), tWhole = cueOr(b, ['whole', 'poori'], dur, 0.09), tPic = cueOr(b, ['picture'], dur, 0.14);
  const tScr = cueOr(b, ['scratch'], dur, 0.28), t30 = cueOr(b, ['30', 'thirty'], dur, 0.4), tSec = cueOr(b, ['second'], dur, 0.56);
  const tEv = cueOr(b, ['every', 'har'], dur, 0.64, 1), tStreet = cueOr(b, ['street'], dur, 0.68), tLight = cueOr(b, ['light'], dur, 0.72);
  const tRefl = cueOr(b, ['reflection'], dur, 0.84), tRain = cueOr(b, ['rain', 'baarish'], dur, 0.9);

  // paint passes between 'scratch' and '30'
  const gap = Math.max(3.5, Math.min(9, (t30 - tScr - 3) / 3));
  const tCars = tScr + 3 * gap;
  const fillDur = Math.max(18, Math.min(30, tSec - t30 - 2));
  const nTiles = t < t30 ? 0 : Math.min(30, Math.floor(((t - t30) / fillDur) * 30) + 1);

  const st: CityState = {
    t,
    standby: 1,
    buckets: 36 * seg(t, -7, tPic + 6),      // already rendering at frame 0, finished just before 'picture'
    blank: smooth(seg(t, tPic, 8)),
    sketch: seg(t, tPic + 7, Math.max(8, tScr - tPic - 8)),
    sky: seg(t, tScr, 9), skyline: seg(t, tScr + gap, 11), road: seg(t, tScr + 2 * gap, 9),
    cars: [0, 1, 2].map((i) => sp(t, tCars + i * 2, 'settle')),
    live: Math.max(0, t - tCars),
    posts: seg(t, tStreet, 12),
    lamps: [0, 1, 2, 3, 4, 5].map((i) => sp(t, tLight + i * 3, 'pop')),
    refl: seg(t, tRefl, 18), rain: smooth(seg(t, tRain, 12)),
  };

  // camera: slow dolly + ONE eased push into the street
  const push = smoother(seg(t, tEv - 2, 32));
  // (round 3: zoom in log space, settle over 30 design frames; the push keeps the counter plate inside the safe area)
  const s = Math.exp(Math.log(0.93) * (1 - smoother(seg(t, 0, 30))) + Math.log(1.15) * push) * (1 + 0.0003 * t), fx = 540, fy = 1120;
  const ry = -3.5 + 7 * (t / dur);
  const painted = seg(t, tScr, 3 * gap + 8), lightCol = mix(mix(mix('#131B2E', '#1D3A6E', st.standby), '#AEBBD2', st.blank), '#FF6FA8', painted);
  const kWhole = sp(t, tWhole, 'settle'), brO = kWhole * (1 - smooth(seg(t, tScr - 1, 8)));
  const inset = lerp(310, 22, kWhole);
  const kPlate = sp(t, t30, 'settle'), lock = sp(t, tSec, 'pop'), lockFlash = Math.max(0, 1 - (t - tSec) / 12) * (t >= tSec ? 1 : 0);
  const sig = t >= tScr ? 1 : 0.25;

  const tiles: React.ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const x = TX + (i % 10) * TPX, y = TY + Math.floor(i / 10) * TPY;
    const boot = Math.max(0, 1 - Math.abs(t - tBoot - 3 - i * 0.45) / 3.5);
    const k = t >= t30 ? sp(t, t30 + (i / 30) * fillDur, 'pop') : 0;
    const fresh = Math.max(0, 1 - (t - (t30 + (i / 30) * fillDur)) / 5) * (k > 0 ? 1 : 0);
    tiles.push(
      <g key={i}>
        <rect x={x} y={y} width={TW} height={TH} rx={5} fill="#0A0E17" stroke={mix('#2A3344', K.teal, boot)} strokeWidth={1.5 + boot} />
        {k > 0.01 ? (
          <g transform={`translate(${x + TW / 2} ${y + TH / 2}) scale(${0.55 + 0.45 * k}) translate(${-TW / 2} ${-TH / 2})`} opacity={clamp01(k * 1.6)}>
            <rect width={TW} height={TH} rx={5} fill={`url(#${p}-tile)`} />
            <rect y={TH * 0.6} width={TW} height={TH * 0.4} rx={4} fill="#151027" />
            <rect x={TW * 0.52} y={TH * 0.74} width={TW * 0.28} height={5} rx={1.5} fill={K.pink} />
            <rect width={TW} height={TH} rx={5} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.25 + 0.75 * fresh} />
          </g>
        ) : null}
      </g>,
    );
  }
  // every new picture drops from the panel into its slot: a stream of small frames
  const ghosts: React.ReactNode[] = [];
  if (t >= t30 - 5 && t < t30 + fillDur + 1) {
    for (let i = 0; i < 30; i++) {
      const u = seg(t, t30 + (i / 30) * fillDur - 4.5, 4.5);
      if (u <= 0 || u >= 1) continue;
      const e2 = u * u, gx = lerp(540 + ((i % 5) - 2) * 40, TX + (i % 10) * TPX + TW / 2, e2), gy = lerp(1130, TY + Math.floor(i / 10) * TPY + TH / 2, e2);
      const gw = lerp(150, TW, e2), gh = lerp(206, TH, e2);
      ghosts.push(
        <g key={i} opacity={Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.9}>
          <rect x={gx - gw / 2} y={gy - gh / 2} width={gw} height={gh} rx={6} fill={`url(#${p}-tile)`} stroke="#FFFFFF" strokeWidth={2.5} />
          <rect x={gx - gw / 2} y={gy + gh * 0.1} width={gw} height={gh * 0.4} rx={4} fill="#151027" />
        </g>,
      );
    }
  }
  const brk = (cx: number, cy: number, dx: number, dy: number, key: string) => (
    <g key={key} opacity={brO}>
      <rect x={dx > 0 ? cx : cx - 64} y={dy > 0 ? cy : cy - 10} width={64} height={10} rx={3} fill={K.teal} />
      <rect x={dx > 0 ? cx : cx - 10} y={dy > 0 ? cy : cy - 64} width={10} height={64} rx={3} fill={K.teal} />
    </g>
  );

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
      <Backdrop W={W} H={H} id={p} mood="#2A1552" cy={0.5} strength={0.5} />
      <Stage3D W={W} H={H} persp={3000} oy={H * 0.5}>
        <World3D x={fx + (540 - fx) * s} y={fy + (960 - fy) * s} rx={2} ry={ry} s={s}>
          {/* far wall: dim blocks, real parallax behind the panel */}
          <L3 w={2600} h={3600} z={-700}>
            <svg width={2600} height={3600} style={{display: 'block'}}>
              <defs><pattern id={`${p}-wall`} width={130} height={104} patternUnits="userSpaceOnUse"><rect x={8} y={8} width={114} height={88} rx={10} fill="#0B1428" stroke="#14213C" strokeWidth={2} /></pattern></defs>
              <rect width={2600} height={3600} fill={`url(#${p}-wall)`} opacity={0.8} />
            </svg>
          </L3>
          <Slab w={960} h={1164} y={34} z0={-46} z1={-6} n={5} r={34} c0="#040507" c1="#171A20" />
          <L3 w={1080} h={1920} z={0}>
            <svg width={1080} height={1920} style={{display: 'block', overflow: 'visible'}}>
              <CityDefs id={p} />
              <defs>
                <linearGradient id={`${p}-bez`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#262A33" /><stop offset="0.4" stopColor="#0D0F13" /><stop offset="1" stopColor="#16181D" /></linearGradient>
                <linearGradient id={`${p}-tile`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A1470" /><stop offset="0.45" stopColor={K.pink} /><stop offset="0.62" stopColor={K.orange} /></linearGradient>
                <linearGradient id={`${p}-neck`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0B0C10" /><stop offset="0.3" stopColor="#2A2E37" /><stop offset="1" stopColor="#08090C" /></linearGradient>
                <linearGradient id={`${p}-desk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#131B2E" /><stop offset="1" stopColor="#05070C" /></linearGradient>
                <radialGradient id={`${p}-dpool`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={lightCol} stopOpacity={0.4} /><stop offset="1" stopColor={lightCol} stopOpacity={0} /></radialGradient>
              </defs>
              {/* desk, light the panel throws on it, stand */}
              <rect x={-1400} y={1652} width={3880} height={600} fill={`url(#${p}-desk)`} />
              <rect x={-1400} y={1652} width={3880} height={3} fill="#2A3550" opacity={0.7} />
              <ellipse cx={540} cy={1716} rx={600} ry={64} fill={`url(#${p}-dpool)`} />
              <rect x={486} y={1560} width={108} height={92} fill={`url(#${p}-neck)`} />
              {[0, 1, 2].map((j) => {
                const ph = ((t / 2.4 - j) % 6 + 6) % 6, a = sig * Math.max(0, 1 - Math.abs(ph - 1) / 1.4);
                return <rect key={j} x={510} y={1618 - j * 22} width={60} height={13} rx={3} fill={mix('#141A22', K.gpu, a)} />;
              })}
              <rect x={350} y={1640} width={380} height={30} rx={15} fill="#0E1015" stroke="#2B303A" strokeWidth={2} />
              <rect x={370} y={1643} width={340} height={3} rx={1.5} fill="#FFFFFF" opacity={0.12} />
              {/* panel */}
              <rect x={60} y={412} width={960} height={1164} rx={30} fill={`url(#${p}-bez)`} />
              <rect x={61.5} y={413.5} width={957} height={1161} rx={29} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.14} />
              <rect x={78} y={430} width={PW + 12} height={PH + 12} rx={10} fill="#000" />
              <g transform={`translate(${PX} ${PY})`}><CityPicture id={p} st={st} /></g>
              {brO > 0.01 ? [brk(PX + inset, PY + inset, 1, 1, 'a'), brk(PX + PW - inset, PY + inset, -1, 1, 'b'), brk(PX + inset, PY + PH - inset, 1, -1, 'c'), brk(PX + PW - inset, PY + PH - inset, -1, -1, 'd')] : null}
              {/* chin: vents, the counter plate (kept clear of the frame edge during the push) and 30 frame slots */}
              {[0, 1, 2, 3, 4, 5].map((j) => <rect key={`v${j}`} x={88 + (j % 2) * 16} y={1404 + Math.floor(j / 2) * 48} width={9} height={36} rx={4} fill="#05070A" stroke="#2A2F39" strokeWidth={1} />)}
              {tiles}
              {ghosts}
              {/* lifted 40 px (4 Dec): its bottom edge touched the Shorts bottom zone (OCR safe_check) */}
              <g transform="translate(0 -40)">
                <rect x={128} y={1388} width={390} height={164} rx={14} fill="rgba(10,14,22,0.82)" stroke="#FFFFFF" strokeOpacity={0.18 + 0.6 * lockFlash} strokeWidth={1.5 + lockFlash * 1.5} />
                <rect x={128.75} y={1408} width={5} height={124} rx={2.5} fill={K.pink} opacity={0.3 + 0.7 * kPlate} />
                <Eyebrow x={154} y={1432} text="NEW PICTURES" size={31} color={mix('#6C7A92', K.pink, kPlate)} />
                <Title x={252} y={1528} text={String(nTiles)} size={80} anchor="end" spacing={-2} color={mix('#6C7A92', '#FFFFFF', kPlate)} />
                <Title x={266} y={1526} text="/ second" size={44} weight={600} color={mix('#6C7A92', mix('#DCE6F2', '#FFFFFF', lock), kPlate)} />
              </g>
            </svg>
          </L3>
        </World3D>
      </Stage3D>
    </div>
  );
};
