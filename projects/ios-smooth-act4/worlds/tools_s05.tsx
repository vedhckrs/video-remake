// S05 "the tools speak the same chip" (design frames @30, 555 f). The Apple glass stack, opened up (wide gaps), the camera
// rising from the chip to the frameworks slab. The chip slab is clear glass with the coloured floorplan inside it (Act 3
// colours: CPU blue, GPU green, Neural Engine amber, cache violet); the 2D plan lies UNDER the canvas, so the frosted
// slabs above hide it where they should. Three cards stand on the frameworks slab: Swift (Simple Icons, own orange),
// Metal and Core ML (Apple's icons). Each sends its work down through the glass as blocks lighting in turn - never a line.
// Swift: a code card (illustration) squeezes into one block that drops onto the CPU. Metal: the iOS slab opens a window
// under it, the blocks go straight through to the GPU. 'Apple's own A7': the real A7 photo as a framed print.
// Core ML: one model block, three landings in the order spoken - CPU, GPU, Neural Engine.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, Stage3D, camAt, stackView, type StackState, type V3} from '../../../src/kit/cine3d';
import {Backdrop, CPU, Frame, GPU, IllTag, Lens, MONO, NPU, Plate, lerp, lit, q5, seg, sm, wordAt} from './fab_kit';
import {APPLE_CHIP, APPLE_UP} from './tools_s04';
import {Logo} from './tools_s03kit';
import {Blocks, Floorplan, IconCard, OnPlane, PAN, Print, StackLight, districtCentre, key, moves, planeQuad, polyClip, projectW, type O} from './tools_kit';

const G = 2.6, T = 0.8;
const UP_LAYERS = APPLE_UP.slice(0, 2);
const UP_Y = T + G;
const RISE0: O = {yaw: 18, pitch: 15, dist: 46, fov: 22, tgt: [1.7, 2.0, 0]};
const RISE1: O = {yaw: 12, pitch: 32, dist: 46, fov: 22, tgt: [1.9, 3.75, 0]};
const HOLD: O = {yaw: 8, pitch: 33, dist: 44, fov: 22, tgt: [1.8, 3.7, 0]};
/** cards on the front of the frameworks slab (slab x, z) */
const CARD_Z = -0.6;
const SWIFT_X = 0.125, METAL_X = -2.075, ML_X = 2.2;

export const S05: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tTools = w('tools', 14), tChip = w('chip', 49), tSwift = w('swift', 78), tProg = w('programming', 106), tTurns = w('turns', 146), tMach = w('machine', 187);
  const tMetal = w('metal', 238), tDirect = w('direct', 264), tGpu = w('gpu', 296), tBuilt = w('built', 345), tCore = w('core', 404), tRuns = w('runs', 424);
  const tCpu = w('cpu', 470), tGpu2 = w('gpu', 496, 1), tNeural = w('neural', 524);

  const o = moves(t, RISE0, [[0, 70, RISE1], [72, 553, HOLD]]);
  const cam = key(o);

  const fwLit = 0.35 + 0.4 * sm(seg(t, tTools - 4, tTools + 10));
  const chipLit = 0.15 + 0.3 * sm(seg(t, tChip - 6, tChip + 6));
  const chipS: StackState = {layers: APPLE_CHIP, lit: [chipLit], glass: {panel: 0, reflect: 0.85}};
  const upS: StackState = {layers: UP_LAYERS, gap: G, lit: [0.3, fwLit], pose: {yaw: 0, pitch: 0, roll: 0, pos: [0, UP_Y, 0]}};
  const vC = stackView({t, cam, W: 1920, H: 1080, state: chipS});
  const vU = stackView({t, cam, W: 1920, H: 1080, state: upS});

  // district light
  const fl: Record<string, number> = {
    cpu: Math.max(lit(t, tMach + 37, 0.6), 0.9 * lit(t, tCpu, 0.6)),
    gpu: Math.max(lit(t, tGpu, 0.6), 0.9 * lit(t, tGpu2, 0.6)),
    npu: lit(t, tNeural, 0.65),
  };
  const base = 0.25 + 0.2 * sm(seg(t, tChip - 6, tChip + 8));
  const plan = planeQuad(vC, 'chip', -PAN, PAN, -PAN, PAN, 0);

  // card anchors and the blocks' paths (world: fw top -> the district on the chip's plan plane)
  const fwTop = (x: number): V3 => vU.world('fw', [x, T / 2, CARD_Z]);
  const onChip = (id: string): V3 => { const [x, z] = districtCentre(id); return vC.world('chip', [x, 0, z]); };
  const chain = (a: V3, b: V3, n = 10) => Array.from({length: n}, (_, i) => { const k = (i + 0.5) / n; return projectW(vU, [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]); });
  const card = (x: number) => projectW(vU, fwTop(x));
  const cS = card(SWIFT_X), cM0 = card(METAL_X), cL0 = card(ML_X);
  // keep the three cards apart in the picture (they stand on the slab's back half, so perspective packs them)
  const cM = {...cM0, x: Math.min(cM0.x, cS.x - 168)}, cL = {...cL0, x: Math.max(cL0.x, cS.x + 168)};

  // Swift: code card -> dense block -> chain to CPU
  const codeA = sm(seg(t, tProg + 4, tProg + 16));
  const squeeze = q5(seg(t, tTurns, tTurns + 24));
  const drop = q5(seg(t, tTurns + 20, tMach));
  const codeGone = sm(seg(t, tMach - 4, tMach + 2));
  const swiftP = seg(t, tMach, tMach + 36);
  const chainA = (a: number, b: number) => sm(seg(t, a - 2, a + 2)) * (1 - sm(seg(t, b + 8, b + 22)));
  // Metal: window in the iOS slab directly under the card
  const metalPath: [V3, V3] = [fwTop(METAL_X), onChip('gpu')];
  const yIos = vU.world('ios', [0, T / 2, 0])[1];
  const kW = (metalPath[0][1] - yIos) / (metalPath[0][1] - metalPath[1][1]);
  const winC: V3 = [lerp(metalPath[0][0], metalPath[1][0], kW), yIos, lerp(metalPath[0][2], metalPath[1][2], kW)];
  const open = q5(seg(t, tDirect - 6, tDirect + 14));
  const hs = 0.95 * open;
  const winQ = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]].map(([dx, dz]) => projectW(vU, [winC[0] + dx, yIos, winC[2] + dz]));
  const metalP = seg(t, tGpu - 26, tGpu);
  // Core ML: one model block, three landings
  const mlA = sm(seg(t, tRuns - 4, tRuns + 12));
  const ml = (land: number) => ({p: seg(t, land - 18, land), a: chainA(land - 18, land)});

  const tagAt = (id: string) => { const [x, z] = districtCentre(id); return vC.at('chip', [x + (id === 'npu' ? 0.15 : 0), 0, z + (id === 'cpu' ? -0.4 : id === 'npu' ? 1.25 : 1.1)]); };
  const dTag = (id: string, name: string, col: string, a: number) => {
    if (a <= 0.003) return null;
    const p = tagAt(id);
    return <div key={id} style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: a, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.12em', color: '#05070C', background: col, padding: '3px 10px', borderRadius: 7, whiteSpace: 'nowrap'}}>{name}</div>;
  };

  const a7A = sm(seg(t, tBuilt - 8, tBuilt + 10)) * (1 - sm(seg(t, tCore - 10, tCore)));
  const cardIn = (i: number) => sm(seg(t, tTools + 4 + i * 6, tTools + 16 + i * 6));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}>
        <Backdrop gx={44} gy={50} />
        <OnPlane q={plan} w={1000} h={1000}><Floorplan id="t5fp" lit={fl} base={base} /></OnPlane>
      </Frame>
      <Stage3D t={t} W={W} H={H} cam={camAt(cam, t)} fx={{dof: {range: 26, blur: 4}}}>
        <StackLight o={o} target={[0, 4.5, 0]} radius={14} />
        <LayerStack3D {...chipS} />
        <LayerStack3D {...upS} />
      </Stage3D>
      <Frame W={W}>
        {/* white Apple marks on the front edges, as S03 / S04 */}
        {[vC.layer('chip').front, vU.layer('ios').front, vU.layer('fw').front].map((q, i) => <div key={i} style={{position: 'absolute', left: q.x - 12, top: q.y - 15, opacity: 0.92}}><Logo name="apple" h={30} /></div>)}
        {/* Metal's window: the iOS slab opens, the plan below shows straight through */}
        {open > 0.003 ? (
          <>
            <OnPlane q={plan} w={1000} h={1000} clip={polyClip(winQ)}><Floorplan id="t5fpw" lit={fl} base={base} /></OnPlane>
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
              <polygon points={winQ.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#CFE2FF" strokeOpacity={0.8 * open} strokeWidth={3} strokeLinejoin="round" />
            </svg>
          </>
        ) : null}
        {dTag('cpu', 'CPU', CPU, Math.min(1, fl.cpu * 1.6))}
        {dTag('gpu', 'GPU', GPU, Math.min(1, fl.gpu * 1.6))}
        {dTag('npu', 'NEURAL ENGINE', NPU, Math.min(1, fl.npu * 1.6))}
        {/* signals */}
        <Blocks pts={chain(fwTop(SWIFT_X), onChip('cpu'))} p={swiftP} col={CPU} a={chainA(tMach, tMach + 36)} />
        <Blocks pts={chain(metalPath[0], metalPath[1])} p={metalP} col={GPU} a={chainA(tGpu - 26, tGpu)} />
        <Blocks pts={chain(fwTop(ML_X), onChip('cpu'))} p={ml(tCpu).p} col={CPU} a={ml(tCpu).a} />
        <Blocks pts={chain(fwTop(ML_X), onChip('gpu'))} p={ml(tGpu2).p} col={GPU} a={ml(tGpu2).a} />
        <Blocks pts={chain(fwTop(ML_X), onChip('npu'))} p={ml(tNeural).p} col={NPU} a={ml(tNeural).a} />
        {/* the cards */}
        <IconCard x={cS.x} y={cS.y} a={cardIn(0)} lit={lit(t, tSwift, 0.55)} src="ios-smooth-act4/logo/swift.svg" name="Swift" col="#F05138" />
        <IconCard x={cM.x} y={cM.y} a={cardIn(1)} lit={lit(t, tMetal, 0.55)} src="ios-smooth-act4/dl/metal.png" name="Metal" col={GPU} credit="Image: Apple" />
        <IconCard x={cL.x} y={cL.y} a={cardIn(2)} lit={lit(t, tCore, 0.55)} src="ios-smooth-act4/dl/coreml.png" name="Core ML" col={NPU} credit="Image: Apple" />
        {/* Swift's code card: three neutral lines that squeeze into one dense block, which drops onto the card */}
        {codeA > 0.003 && codeGone < 0.997 ? (() => {
          const cx = lerp(cS.x - 440, cS.x, drop), cy = lerp(cS.y - 70, cS.y - 95, drop);
          const wv = lerp(250, 30, squeeze), hv = lerp(130, 30, squeeze);
          return (
            <div style={{position: 'absolute', left: cx - wv / 2, top: cy - hv / 2, width: wv, height: hv, opacity: codeA * (1 - codeGone), borderRadius: lerp(14, 6, squeeze), boxSizing: 'border-box',
                         background: squeeze > 0.6 ? CPU : 'rgba(12,16,26,0.92)', border: `1.5px solid ${squeeze > 0.6 ? '#FFFFFF' : 'rgba(255,255,255,0.22)'}`, overflow: 'hidden'}}>
              {squeeze < 0.6 ? (
                <div style={{position: 'absolute', left: 18, top: 16, opacity: 1 - squeeze * 1.6}}>
                  {[150, 196, 110].map((lw, i) => <div key={i} style={{width: lw * lerp(1, 0.2, squeeze), height: 12, borderRadius: 6, marginBottom: 14, background: i === 1 ? 'rgba(98,200,255,0.55)' : 'rgba(200,210,228,0.5)', marginLeft: i === 1 ? 22 : 0}} />)}
                </div>
              ) : null}
            </div>
          );
        })() : null}
        {codeA > 0.003 && squeeze < 0.5 ? <div style={{position: 'absolute', left: cS.x - 440 - 125, top: cS.y - 70 - 65 - 34, opacity: codeA * (1 - squeeze * 2), fontFamily: MONO, fontWeight: 600, fontSize: 20, letterSpacing: '0.14em', color: '#8C99AE'}}>ILLUSTRATION</div> : null}
        {/* Core ML's model block */}
        {mlA > 0.003 ? <div style={{position: 'absolute', left: cL.x - 17, top: cL.y - 17, width: 34, height: 34, borderRadius: 7, background: NPU, border: '1.5px solid #FFFFFF', opacity: mlA * (1 - sm(seg(t, tNeural - 4, tNeural + 6)))}} /> : null}
        {/* the label column (right) */}
        <Plate x={1330} y={96} a={sm(seg(t, tMach - 16, tMach))} eyebrow="Swift - Apple" title="Code to machine code" size={36} color={CPU} from="right" />
        <Plate x={1330} y={232} a={sm(seg(t, tDirect - 6, tDirect + 12))} eyebrow="Metal - Apple" title="Direct GPU access" size={36} color={GPU} from="right" />
        <Plate x={1330} y={368} a={sm(seg(t, tRuns - 4, tRuns + 14))} eyebrow="Core ML - Apple" title="CPU + GPU + Neural Engine" size={36} color={NPU} from="right" />
        {/* the A7 */}
        <Plate x={76} y={96} a={a7A} eyebrow="Metal, 2014 - Apple" title="Made for the A7" size={38} color={GPU} from="left" />
        <Print x={76} y={226} w={420} aspect={1268 / 1402} src="ios-smooth-act4/dl/apple_a7.jpg" credit="Photo: Henriok / Wikimedia Commons" a={a7A} side="left" push={seg(t, tBuilt, tCore)} />
        <IllTag />
      </Frame>
      <Lens W={W} H={H} t={t} seed={505} />
    </div>
  );
};
