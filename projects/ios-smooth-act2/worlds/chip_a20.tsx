// Act 2 group "chip": S05 A20 Pro. Design frames @30. One eased camera move per phrase + a slow drift.
// The package is the kit's real 3D A20 Pro (PhoneInternals3D); the die floorplan is the 2D silicon-kit DieFloorplan laid
// on the kit's die plane in perspective (illustration tag). Camera yaw 90 for the die shot so the die reads landscape.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {PhoneInternals3D, Stage3D, Studio, camAt, internalsView, poseAt, quadMatrix3d, type InternalsState, type PoseKey} from '../../../src/kit/cine3d';
import {DieFloorplan} from '../../../src/kit/explainer/silicon';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {A20_BLOCKS, AMBER, BLUE, Backdrop, Drum, Frame, GREEN, IlloTag, Lens, NPU, Plate, VIOLET, coreActive, flat, key, lerp, lit, moves, only, place, q5, seg, sm, type O} from './chip_kit';

const FLAT: PoseKey[] = [{t: 0, pitch: -90}];
const DIE = {x: -0.374, y: 0.94, w: 0.533, h: 0.82}, MEM = {x: 0.131, y: 0.94, w: 0.4, h: 0.82};
const pts = (q: {x: number; y: number}[]) => q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
const blk = (id: string) => A20_BLOCKS.find((b) => b.id === id)!;

// camera: start = where S04 ends (above the chip, chamber ghosted) -> hero macro -> over the die -> die + memory -> chamber lowering -> whole chamber
const A0: O = {yaw: 30, pitch: 60, dist: 4.4, fov: 28, tgt: flat([0.2, 0.95, 0])};
const A1: O = {yaw: 60, pitch: 38, dist: 2.6, fov: 28, tgt: flat([-0.159, 0.94, -0.02])};
const A2: O = {yaw: 90, pitch: 58, dist: 1.95, fov: 28, tgt: flat([DIE.x + 0.06, 0.94, -0.036])};
const A3: O = {yaw: 52, pitch: 44, dist: 2.9, fov: 28, tgt: flat([-0.159, 0.94, -0.02])};
const A4: O = {yaw: 30, pitch: 30, dist: 5.6, fov: 28, tgt: flat([0.2, 1.0, 0.3])};
const A5: O = {yaw: 8, pitch: 58, dist: 7.6, fov: 28, tgt: flat([0, 0.42, 0])};
const camA = (t0: number) => { const t = Math.max(0, t0); return key(t, moves(t, A0, [[0, 42, A1], [44, 80, A2], [284, 322, A3], [392, 432, A4], [476, 512, A5]]), 0.008 * t, -0.00006 * t); };
const stA = (t: number): InternalsState => {
  const late = t > 394;
  const vc = late
    ? {opacity: sm(seg(t, 396, 412)), xray: 0.75 * (1 - sm(seg(t, 508, 530))), highlight: 0.5 * lit(t, 450, 0.2) + 0.4 * lit(t, 522, 0.15) + 0.3 * lit(t, 581, 0.3)}
    : {visible: t < 28, opacity: 1 - sm(seg(t, 6, 26)), xray: 0.85};
  return {
    parts: only(['board', 'vaporChamber'], {vaporChamber: vc, a20Pro: {highlight: 0.5 * lit(t, 28, 0.25) * (1 - sm(seg(t, 50, 70))) + 0.45 * lit(t, 400, 0.3) * (1 - sm(seg(t, 470, 490)))}}),
    chamberLower: late ? q5(seg(t, 408, 450)) : 1 - sm(seg(t, 4, 34)),
    lidGlass: sm(seg(t, 48, 70)) * (1 - sm(seg(t, 386, 406))),
  };
};
const viewA = (t: number) => internalsView({t, cam: camA(t), pose: FLAT, W: 1920, H: 1080, state: stA(t)});
type VW = ReturnType<typeof viewA>;
const CPU_IDS = ['p0', 'p1', 'e0', 'e1', 'e2', 'e3'], GPU_IDS = [0, 1, 2, 3, 4, 5, 6].map((i) => `gpu${i}`);

export const S05: React.FC<SceneProps> = ({t, W, H}) => {
  const state = stA(t), v = viewA(t), v2 = viewA(90), v3 = viewA(324), v5 = viewA(516);
  /** die units (u along the die's long side, w across) -> screen */
  const dp = (vw: VW, u: number, w: number, z = -0.034) => vw.on('a20Pro', [DIE.x - DIE.w / 2 + (w / 1000) * DIE.w, DIE.y - DIE.h / 2 + (u / 1600) * DIE.h, z]);
  const dieA = sm(seg(t, 58, 74)) * (1 - sm(seg(t, 382, 396)));
  const quad = [dp(v, 0, 0), dp(v, 1600, 0), dp(v, 1600, 1000), dp(v, 0, 1000)];
  const out2 = 276;
  const act = coreActive(t, 72, 108, 160);
  const [cx, cy] = place(dp(v2, 1090, 70), -100, -206, 620), [gx, gy] = place(dp(v2, 355, 70), -260, -206, 330), [nx, ny] = place(dp(v2, 1600, 560), 44, -150, 380);
  // memory "was on top": a ghost slab over the die slides beside it; the dashed old position lifts away on "not on top"
  const sl = q5(seg(t, 305, 328)), sx = lerp(DIE.x, MEM.x, sl), sz = lerp(0.075, -0.028, sl);
  const rect = (vw: VW, part: 'a20Pro' | 'vaporChamber', x: number, y: number, w: number, h: number, z: number) => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => vw.on(part, [x + (a * w) / 2, y + (b * h) / 2, z]));
  const slabA = sm(seg(t, 294, 300)) * (1 - sm(seg(t, 336, 350))), oldA = sm(seg(t, 296, 302)) * (1 - sm(seg(t, 364, 380))), oldZ = 0.075 + 0.2 * q5(seg(t, 356, 380));
  const oldQ = rect(v, 'a20Pro', DIE.x, MEM.y, MEM.w, MEM.h, oldZ);
  const [px, py] = place(v3.point('a20Die'), -560, -250, 340), [mx, my] = place(v3.point('memory'), 170, 10, 330);
  // chamber area: last year's outline (one third of the area) and the outline that grows to this year's plate
  const g = q5(seg(t, 500, 524)), k3 = Math.sqrt(1 / 3);
  const small = (vw: VW) => rect(vw, 'vaporChamber', -0.159, 0.94, 4.12 * k3, 1.5 * k3, 0.034);
  const grow = rect(v, 'vaporChamber', lerp(-0.159, 0, g), lerp(0.94, 1.0, g), 4.12 * lerp(k3, 1, g), 1.5 * lerp(k3, 1, g), 0.034);
  const sm5 = small(v5), full5 = rect(v5, 'vaporChamber', 0, 1, 4.12, 1.5, 0.034);
  const bot = Math.max(...full5.map((p) => p.y)), rgt = Math.max(...full5.map((p) => p.x));
  const ly = Math.min(bot + 30, 640);
  const vcP = v.on('vaporChamber', [1.3, 1.0, 0.03]);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <Backdrop />
      <Stage3D t={t} W={W} H={H} cam={camAt(camA(t), t)} fx={{dof: {range: 2.4, blur: 6}}}>
        <Studio radius={4} main={1.1} fill={1.5} target={flat([0, 1, 0])} />
        <PhoneInternals3D pose={poseAt(FLAT, t)} {...state} />
      </Stage3D>
      <Frame W={W}>
        {dieA > 0.001 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transformOrigin: '0 0', transform: quadMatrix3d(1600, 1000, quad), opacity: dieA}}>
            <svg width={1600} height={1000} viewBox="0 0 1600 1000">
              <defs>
                <mask id="chipS05veil">
                  <rect x={0} y={0} width={1600} height={1000} fill="#fff" />
                  {[...CPU_IDS, ...GPU_IDS, 'npu0', 'npu1'].map((id) => { const b = blk(id), a = act[id] ?? 0; return a > 0.001 ? <rect key={id} x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill="#000" opacity={Math.min(1, a * 1.5)} /> : null; })}
                </mask>
              </defs>
              <DieFloorplan w={1600} blocks={A20_BLOCKS} id="chipS05die" active={act} dim={0.3 * sm(seg(t, 70, 82))} shift={0.2 + t / 900} />
              <rect x={20} y={20} width={1560} height={960} rx={6} fill="#04060C" opacity={0.6 * sm(seg(t, 70, 80)) * (1 - sm(seg(t, 280, 296)))} mask="url(#chipS05veil)" />
              {NPU.map((b, k) => Array.from({length: 16}, (_, c) => {
                const cw = (b.w - 28) / 4, ch = (b.h - 28) / 4, on = sm(seg(t, 168 + k * 10 + c * 1.1, 172 + k * 10 + c * 1.1));
                return <rect key={`${k}-${c}`} x={b.x + 17 + (c % 4) * cw} y={b.y + 17 + Math.floor(c / 4) * ch} width={cw - 6} height={ch - 6} rx={5} fill={VIOLET} opacity={on * (0.5 + 0.35 * lit(t, 231, 0.3))} />;
              }))}
              {[...CPU_IDS.map((id) => [id, BLUE, id[0].toUpperCase(), id[0] === 'p' ? 120 : 76] as const), ...GPU_IDS.map((id, i) => [id, GREEN, String(i + 1), 84] as const), ['npu0', VIOLET, '', 0] as const, ['npu1', VIOLET, '', 0] as const].map(([id, col, txt, fs]) => {
                const b = blk(id), a = act[id] ?? 0;
                if (a <= 0.001) return null;
                return (
                  <g key={id} opacity={Math.min(1, a * 1.6) * (1 - 0.5 * sm(seg(t, 282, 296)))}>
                    <rect x={b.x + 3} y={b.y + 3} width={b.w - 6} height={b.h - 6} rx={6} fill={col} fillOpacity={txt ? 0.1 + 0.3 * Math.max(0, a - 0.6) / 0.4 : 0} stroke={col} strokeWidth={7} />
                    {txt ? <text x={b.x + b.w / 2} y={b.y + b.h / 2 + fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill="#fff" stroke="rgba(4,6,12,0.55)" strokeWidth={10} paintOrder="stroke">{txt}</text> : null}
                  </g>
                );
              })}
            </svg>
          </div>
        ) : null}
        {slabA > 0.001 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: 820, height: 400, transformOrigin: '0 0', transform: quadMatrix3d(820, 400, rect(v, 'a20Pro', sx, MEM.y, MEM.w, MEM.h, sz)), opacity: slabA}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'linear-gradient(150deg, rgba(40,62,112,0.86), rgba(16,26,52,0.9))', border: '5px solid #8FC2FF', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 84, letterSpacing: '0.2em', color: '#DCE8FF'}}>MEMORY</div>
          </div>
        ) : null}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {oldA > 0.001 ? <polygon points={pts(oldQ)} fill="rgba(201,211,230,0.07)" stroke="#C9D3E6" strokeWidth={4} strokeDasharray="14 11" opacity={0.9 * oldA} /> : null}
          {t >= 487 && t < 566 ? <polygon points={pts(small(v))} fill="rgba(255,255,255,0.16)" stroke="#F1F4FA" strokeWidth={4} strokeDasharray="14 11" opacity={sm(seg(t, 487, 495)) * (1 - sm(seg(t, 556, 566)))} /> : null}
          {t >= 500 && t < 566 ? <polygon points={pts(grow)} fill="rgba(98,200,255,0.10)" stroke={BLUE} strokeWidth={6} strokeLinejoin="round" opacity={sm(seg(t, 500, 506)) * (1 - sm(seg(t, 556, 566)))} /> : null}
        </svg>
        <Plate t={t} at={26} out={out2} x={90} y={400} eyebrow="the chip" title="A20 Pro" titleAt={28} size={56} w={330} />
        <IlloTag t={t} at={80} out={384} x={92} y={586} />
        <Plate t={t} at={70} out={out2} x={cx} y={cy} w={620} eyebrow="2 performance + 4 efficiency" title="6-core CPU" titleAt={72} color={BLUE} leader={[dp(v, 1090, 150).x, dp(v, 1090, 150).y]} />
        <Plate t={t} at={106} out={out2} x={gx} y={gy} w={330} eyebrow="graphics" title="7-core GPU" titleAt={108} color={GREEN} leader={[dp(v, 355, 150).x, dp(v, 355, 150).y]} />
        <Plate t={t} at={158} out={out2} x={nx} y={ny} w={380} eyebrow="dual 16-core" title="Neural Engine" titleAt={188} color={VIOLET} leader={[dp(v, 1540, 640).x, dp(v, 1540, 640).y]} />
        <Plate t={t} at={228} out={out2} x={nx} y={ny + 160} w={380} color={VIOLET}>
          <Drum v={lerp(16, 32, q5(seg(t, 229, 250)))} size={96} color={VIOLET} />
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#F4F6FA', whiteSpace: 'nowrap', opacity: 0.35 + 0.65 * sm(seg(t, 244, 250))}}>cores <span style={{opacity: 0.3 + 0.7 * sm(seg(t, 262, 268))}}>just for AI</span></div>
        </Plate>
        <Plate t={t} at={318} out={384} x={mx} y={my} w={330} eyebrow="beside it" title="Memory" color={BLUE} leader={[v.point('memory').x, v.point('memory').y]} />
        <Plate t={t} at={332} out={384} x={px} y={py} w={340} eyebrow="the processor" title="A20 Pro die" color={AMBER} leader={[v.point('a20Die').x, v.point('a20Die').y]} />
        <Plate t={t} at={356} out={378} x={90} y={640} w={400} eyebrow="last year" title="Stacked on top" titleAt={365} color="#C9D3E6" size={34} leader={[oldQ[0].x, oldQ[0].y]} />
        <Plate t={t} at={438} out={474} x={Math.min(1440, vcP.x + 60)} y={Math.max(70, vcP.y - 270)} w={420} eyebrow="pressed onto the chip" title="Vapor chamber" titleAt={440} color={AMBER} leader={[vcP.x, vcP.y]} />
        <Plate t={t} at={500} out={560} x={Math.min(1500, rgt - 300)} y={ly} w={340} color={BLUE} eyebrow="chamber area" title="3x" titleAt={502} size={84} />
        <Plate t={t} at={534} out={560} x={Math.max(80, sm5[0].x - 60)} y={ly + 20} w={330} eyebrow="outline" title="Last year's" titleAt={536} color="#C9D3E6" size={34} leader={[(sm5[0].x + sm5[3].x) / 2, (sm5[0].y + sm5[3].y) / 2]} />
        <Plate t={t} at={566} x={690} y={ly - 10} w={540} eyebrow="sustained performance" title="Fast for longer" titleAt={579} color={GREEN}>
          <svg width={488} height={74} style={{display: 'block', marginTop: 8}}>
            <rect x={0} y={20} width={488} height={22} rx={11} fill="rgba(255,255,255,0.1)" />
            <rect x={0} y={20} width={488 * (0.08 + 0.92 * seg(t, 570, 612))} height={22} rx={11} fill={GREEN} />
            <text x={0} y={68} fontFamily={MONO} fontSize={26} fill="#9AA6BC" letterSpacing="0.1em">SPEED HELD</text>
            <text x={488} y={68} textAnchor="end" fontFamily={MONO} fontSize={26} fill="#9AA6BC" letterSpacing="0.1em" opacity={sm(seg(t, 593, 600))}>LONGER</text>
          </svg>
        </Plate>
      </Frame>
      <Lens W={W} H={H} t={t} seed={51} />
    </div>
  );
};
