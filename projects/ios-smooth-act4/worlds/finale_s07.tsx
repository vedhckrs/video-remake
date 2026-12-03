// S07 (528 design f): "The same chips go further." One wide shot, three subjects on one floor: the real iPhone 18 Pro
// (PhoneShot), the real iPad mini press photo (framed print, "Image: Apple") and the code-built MacBook (MacShot).
// iPhone / iPad / Mac light as they are named | 'Apple silicon': a glass chip slab (stack kit, die pattern) settles under
// each, same block layout, three sizes | 'common architecture': one long glass plate slides in under all three |
// 'one set of tools': a tools card (Swift, Metal, Core ML) and a small copy lands at each device | 'iPhone and iPad apps
// can even run on a Mac': an app card lifts off the iPhone screen and opens as a window on the Mac, same look.
// Camera: ONE eased pan left to right over the whole scene. Two WebGL canvases (phone + slabs, Mac + its slab).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {LayerStack3D, MacDesktop, MacShot, PhoneShot, macView, phoneView, type PoseKey, type StackLayer, type V3, type Px} from '../../../src/kit/cine3d';
import {Img, staticFile} from 'remotion';
import {
  Backdrop, CPU, DL, Eyebrow, Feed, Frame, GPU, GlassCard, IllTag, LOGO, Lens, Logo, Plate, SrcLine, TickMark, Title,
  cl, feedScroll, lerp, mixO, okey, out3, q5, seg, sm, wordAt, type O,
} from './finale_kit';

// ---- the app that moves from the iPhone to the Mac (same look on both) ----------------------------------------------------
export const APP_W = 340, APP_H = 420;
export const AppCard: React.FC<{w: number}> = ({w}) => {
  const s = w / APP_W;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: APP_W, height: APP_H, transform: `scale(${s})`, transformOrigin: '0 0', borderRadius: 26, overflow: 'hidden', background: '#11151E', fontFamily: 'Poppins, sans-serif', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.1)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: APP_W, height: 190, background: 'linear-gradient(140deg, #FFB86B 0%, #FF7A59 45%, #7A2BFF 100%)'}}>
        <div style={{position: 'absolute', left: 190, top: 34, width: 110, height: 110, borderRadius: 55, background: 'rgba(255,255,255,0.82)'}} />
        <div style={{position: 'absolute', left: -30, top: 90, width: 210, height: 160, borderRadius: 60, background: 'rgba(0,0,0,0.18)', transform: 'rotate(-14deg)'}} />
        <div style={{position: 'absolute', left: 22, top: 22, fontSize: 15, fontWeight: 700, letterSpacing: 1.5, color: 'rgba(255,255,255,0.9)'}}>TODAY</div>
      </div>
      <div style={{position: 'absolute', left: 22, top: 206, fontSize: 26, fontWeight: 700, color: '#F4F5F7'}}>Morning ride</div>
      <div style={{position: 'absolute', left: 22, top: 242, fontSize: 15, fontWeight: 500, color: '#8C909A'}}>12.4 km · 41 min</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 22, top: 284 + i * 42, width: APP_W - 44, height: 30, borderRadius: 10, background: 'rgba(255,255,255,0.06)'}}>
          <div style={{position: 'absolute', left: 10, top: 8, width: 14, height: 14, borderRadius: 7, background: ['#35E08A', '#62C8FF', '#FFC766'][i]}} />
          <div style={{position: 'absolute', left: 36, top: 10, width: [150, 120, 170][i], height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.32)'}} />
        </div>
      ))}
    </div>
  );
};
/** the card's place on the phone screen (402 x 874) and in the Mac window (1440 x 900) */
const PH_CARD = {x: 31, y: 168, w: APP_W};
const MAC_WIN = {x: 450, y: 92, w: 540, bar: 36};
const MAC_CARD = {x: MAC_WIN.x, y: MAC_WIN.y + MAC_WIN.bar, w: MAC_WIN.w};

const AppScreen: React.FC<{show: number; slot: number}> = ({show, slot}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 402, height: 874, background: '#0A0B0F', fontFamily: 'Poppins, sans-serif', overflow: 'hidden', opacity: show}}>
    <div style={{position: 'absolute', left: 30, top: 19, fontSize: 16, fontWeight: 700, color: '#fff'}}>9:41</div>
    <div style={{position: 'absolute', left: 31, top: 82, fontSize: 32, fontWeight: 800, color: '#fff'}}>Rides</div>
    <div style={{position: 'absolute', left: PH_CARD.x, top: PH_CARD.y, width: APP_W, height: APP_H, borderRadius: 26, border: '2px dashed rgba(255,255,255,0.18)', boxSizing: 'border-box', opacity: 1 - slot}} />
    <div style={{position: 'absolute', left: PH_CARD.x, top: PH_CARD.y, opacity: slot}}><AppCard w={APP_W} /></div>
    {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 31, top: 612 + i * 86, width: 340, height: 70, borderRadius: 18, background: 'rgba(255,255,255,0.07)'}} />)}
  </div>
);
const MacScreen: React.FC<{t: number; win: number}> = ({t, win}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <MacDesktop t={t} />
    {win > 0.003 ? (
      <div style={{position: 'absolute', left: MAC_WIN.x, top: MAC_WIN.y, width: MAC_WIN.w, height: MAC_WIN.bar + APP_H * (MAC_WIN.w / APP_W), borderRadius: 14, overflow: 'hidden', background: '#1A1E27',
                   boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.14)', opacity: win}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: MAC_WIN.w, height: MAC_WIN.bar, background: '#262B36'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c, i) => <div key={c} style={{position: 'absolute', left: 16 + i * 22, top: 12, width: 13, height: 13, borderRadius: 7, background: c}} />)}
        </div>
        <div style={{position: 'absolute', left: 0, top: MAC_WIN.bar}}><AppCard w={MAC_WIN.w} /></div>
      </div>
    ) : null}
  </div>
);

// ---- the chip slab (one layer of the stack kit) ---------------------------------------------------------------------------
const CHIP: StackLayer[] = [{id: 'chip', label: 'CHIP', tint: '#ADA4EE', logos: ['apple'], pattern: 'die'}];
const COMMON: StackLayer[] = [{id: 'common', label: 'COMMON', tint: '#8FC2FF', pattern: 'grid'}];
/** a slab that settles in from below: rises, grows a little and its glass comes up from clear (never a 1-frame pop) */
const slab = (k: number, pos: V3, scale: number, lit: number, t08 = 0.8, size?: {w?: number; d?: number; t?: number}) => {
  const e = q5(k);
  return {
    layers: CHIP, lit: [lit], scale: scale * lerp(0.82, 1, e), size: {t: t08, ...(size ?? {})},
    pose: {yaw: 0, pitch: 0, roll: 0, pos: [pos[0], pos[1] - 2.2 * (1 - e), pos[2]] as V3},
    glass: {reflect: e, panel: 0.93 * cl(k * 1.6), edgeGlow: 0.35},
  };
};

// ---- world layout (1 unit = 15 mm) ------------------------------------------------------------------------------------------
const PH_POS: V3 = [-14.6, 5.04, 5], PAD_X = -5.1, PAD_Z = 1.5, MAC_POS: V3 = [10.8, 0, -3];
const PH_POSE: PoseKey[] = [{t: 0, yaw: 196, pitch: 0, pos: PH_POS}];
const MAC_POSE: PoseKey[] = [{t: 0, yaw: -16, pitch: 0, pos: MAC_POS}];
const CAM0: O = {yaw: -2, pitch: 13, dist: 80, fov: 22, tgt: [-1.6, 4.6, 0]};
const CAM1: O = {yaw: 3, pitch: 13, dist: 77, fov: 22, tgt: [1.6, 4.6, 0]};
const LID = 108;
/** the top band's plates sit over the iPhone / iPad gap, clear of the MacBook lid */
const BAND_X = 640;

export const S07: React.FC<SceneProps> = ({t, W, H, spec}) => {
  const w = (word: string, d: number, n = 0) => wordAt(spec, word, d, n);
  const tFurther = w('further', 31), tIphone = w('iphone', 64), tIpad = w('ipad', 82), tMac = w('mac', 98), tRun = w('run', 118), tSilicon = w('silicon', 138);
  const tOne = w('one', 160), tFamily = w('family', 169), tChips = w('chips', 184, 1), tCommon = w('common', 241), tProducts = w('products', 285);
  const tSet = w('set', 328), tTools = w('tools', 338), tBuilds = w('builds', 348), tAll = w('all', 362, 1);
  const tIphone2 = w('iphone', 400, 1), tApps = w('apps', 432), tRun2 = w('run', 456, 1), tMac2 = w('mac', 469, 1), tWithout = w('without', 486), tChanges = w('changes', 498);

  // camera: one eased pan over the whole scene
  const o = mixO(CAM0, CAM1, q5(seg(t, -6, 534)));
  const cam = okey(o);
  const pv = phoneView({t, cam, pose: PH_POSE, W, H});
  const wv = phoneView({t, cam, W, H});                       // plain world projection
  const mv = macView({t, cam, pose: MAC_POSE, lid: LID, W, H});

  // each device lights as it is named
  const lP = sm(seg(t, tIphone - 4, tIphone + 10)), lI = sm(seg(t, tIpad - 4, tIpad + 10)), lM = sm(seg(t, tMac - 4, tMac + 10));
  // slabs settle in turn ('all run on Apple silicon'), the blocks light on 'one family of chips'
  const kP = seg(t, tRun - 6, tRun + 18), kI = seg(t, tRun + 8, tRun + 32), kM = seg(t, tSilicon + 4, tSilicon + 28);
  const blocks = 0.3 + 0.45 * sm(seg(t, tOne - 2, tOne + 10)) + 0.3 * sm(seg(t, tChips - 4, tChips + 8)) - 0.25 * sm(seg(t, tCommon + 40, tCommon + 60));
  const kC = q5(seg(t, tCommon - 8, tCommon + 26));            // the long plate slides in from the left
  const litC = 0.15 + 0.55 * sm(seg(t, tCommon + 14, tCommon + 30));

  // the app: shows on the iPhone, lifts off on 'apps', crosses, lands in the Mac window on 'mac'
  const appShow = sm(seg(t, tIphone2 - 12, tIphone2 + 2));
  const lift = seg(t, tApps - 4, tMac2 - 2), fly = q5(lift);
  const landed = sm(seg(t, tMac2 - 4, tMac2 + 4));
  const flying = lift > 0 && landed < 1;
  const bil = (c: Px[], u: number, v: number) => ({x: lerp(lerp(c[0].x, c[1].x, u), lerp(c[3].x, c[2].x, u), v), y: lerp(lerp(c[0].y, c[1].y, u), lerp(c[3].y, c[2].y, u), v)});
  const pc = [pv.point('screenTL'), pv.point('screenTR'), pv.point('screenBR'), pv.point('screenBL')];
  const mc = [mv.point('screenTL'), mv.point('screenTR'), mv.point('screenBR'), mv.point('screenBL')];
  const a0 = bil(pc, PH_CARD.x / 402, PH_CARD.y / 874), a1 = bil(pc, (PH_CARD.x + PH_CARD.w) / 402, PH_CARD.y / 874);
  const b0 = bil(mc, MAC_CARD.x / 1440, MAC_CARD.y / 900), b1 = bil(mc, (MAC_CARD.x + MAC_CARD.w) / 1440, MAC_CARD.y / 900);
  const cw = lerp(Math.hypot(a1.x - a0.x, a1.y - a0.y), Math.hypot(b1.x - b0.x, b1.y - b0.y), fly);
  const cx = lerp(a0.x, b0.x, fly), cy = lerp(a0.y, b0.y, fly) - 150 * Math.sin(Math.PI * fly) - 26 * sm(lift * 6) * (1 - fly);

  // 2D layout from the 3D anchors
  const padBase = wv.point([PAD_X, 0, PAD_Z]), padTop = wv.point([PAD_X, 10.8, PAD_Z]);
  const padH = padBase.y - padTop.y, padW = padH * (2242 / 2796);
  const tagA = (l: number) => l * (1 - sm(seg(t, tSet - 18, tSet - 8)));
  const toolsA = sm(seg(t, tSet - 8, tSet + 4)) * (1 - sm(seg(t, tIphone2 - 14, tIphone2 - 4)));
  const copyK = (i: number) => seg(t, [tBuilds - 6, tBuilds + 6, tAll][i] - 4, [tBuilds - 6, tBuilds + 6, tAll][i] + 12);
  const copyHold = 1 - sm(seg(t, tIphone2 - 14, tIphone2 - 4));
  const sameA = sm(seg(t, tWithout - 4, tWithout + 8));
  const s = W / 1920;
  // name tags and the tools copies sit just above each device (the slab fronts are too close to the caption band)
  const phTop = pv.point('top'), mTop = mv.point('lidTop');
  const dock = [{x: phTop.x, y: phTop.y - 18}, {x: padTop.x, y: padTop.y - 18}, {x: mTop.x, y: mTop.y - 14}];
  const tags: {x: number; y: number; a: number; name: string}[] = [
    {x: dock[0].x, y: dock[0].y, a: lP, name: 'iPhone'},
    {x: dock[1].x, y: dock[1].y, a: lI, name: 'iPad'},
    {x: dock[2].x, y: dock[2].y, a: lM, name: 'Mac'},
  ];
  const ToolIcons: React.FC<{h: number; gap: number}> = ({h, gap}) => (
    <div style={{display: 'flex', alignItems: 'center', gap}}>
      <div style={{width: h, height: h, borderRadius: h * 0.22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Logo src={LOGO('swift')} h={h * 0.62} /></div>
      <Logo src={DL('metal.png')} h={h} />
      <Logo src={DL('coreml.png')} h={h} />
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050A'}}>
      <Frame W={W}><Backdrop gx={lerp(46, 54, q5(seg(t, -6, 534)))} gy={50} /></Frame>
      {/* canvas 1: the iPhone, its slab, the iPad's slab and the long common plate */}
      <PhoneShot t={t} W={W} H={H} cam={cam} pose={PH_POSE} screenGloss={0.35} fx={{dof: false, exposure: lerp(0.5, 1.05, lP)}} light={{main: 1.15, fill: 1.4}}
        screen={
          <div style={{position: 'absolute', inset: 0}}>
            <Feed scroll={200 + feedScroll(t * 0.8)} />
            <div style={{position: 'absolute', inset: 0}}><AppScreen show={appShow} slot={lift > 0 ? 0 : 1} /></div>
            <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * (1 - lP)}} />
          </div>
        }>
        {kP > 0 ? <LayerStack3D {...slab(kP, [PH_POS[0], -0.64, PH_POS[2] + 0.9], 0.8, blocks)} /> : null}
        {kI > 0 ? <LayerStack3D {...slab(kI, [PAD_X, -0.92, PAD_Z + 0.9], 1.15, blocks)} /> : null}
        {kC > 0 ? <LayerStack3D layers={COMMON} lit={[litC]} size={{w: 37, d: 11, t: 0.5}} pose={{yaw: 0, pitch: 0, roll: 0, pos: [-1.8 - 50 * (1 - kC), -1.45, 1.0]}} /> : null}
      </PhoneShot>
      {/* the iPad: Apple's iPad mini cutout (pixels unaltered) standing on its slab as an object - no frame, no plate.
          Drawn over canvas 1 so it stands on the slab; its light level follows the naming like the 3D devices' exposure. */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: padBase.x - padW * 0.47, top: padBase.y - 16, width: padW * 0.94, height: 30, borderRadius: '50%',
                     background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 72%)'}} />
        <Img src={staticFile(DL('ipad_mini_cutout.png'))} style={{position: 'absolute', left: padBase.x - padW / 2, top: padBase.y - padH, width: padW, height: padH, filter: `brightness(${lerp(0.5, 0.88, lI)})`}} />
        <div style={{position: 'absolute', left: padBase.x + padW / 2 + 10, top: padBase.y - 34, opacity: 0.85}}><SrcLine text="Image: Apple" size={16} /></div>
      </div>
      {/* canvas 2: the MacBook and its slab */}
      <MacShot t={t} W={W} H={H} cam={cam} pose={MAC_POSE} lid={LID} screenOn={lerp(0.25, 1, lM)} fx={{dof: false, exposure: lerp(0.5, 1.05, lM)}} floor={false}
        shell={{backlight: 0.4 * lM}} screen={<MacScreen t={t} win={landed} />}>
        {kM > 0 ? <LayerStack3D {...slab(kM, [MAC_POS[0], -0.8, MAC_POS[2] + 0.4], 2.05, blocks, 0.39, {d: 8})} pose={{yaw: -16, pitch: 0, roll: 0, pos: [MAC_POS[0], -0.8 - 2.2 * (1 - q5(kM)), MAC_POS[2] + 0.4]}} /> : null}
      </MacShot>
      {flying ? (
        <div style={{position: 'absolute', left: cx * s, top: cy * s, width: cw * s, height: cw * s * (APP_H / APP_W), transform: `scale(${1 + 0.06 * Math.sin(Math.PI * fly)})`, transformOrigin: '50% 50%',
                     boxShadow: `0 ${30 * s}px ${60 * s}px rgba(0,0,0,${0.55 * sm(lift * 5)})`, borderRadius: 26 * (cw / APP_W) * s, opacity: 1 - landed}}>
          <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${s})`, transformOrigin: '0 0'}}><AppCard w={cw} /></div>
        </div>
      ) : null}
      <Frame W={W}>
        {/* name tags: one per device, as it is named */}
        {tags.map((g) => <Plate key={g.name} x={g.x} y={g.y} ox={0.5} oy={1} a={tagA(g.a)} title={g.name} size={32} />)}
        {/* the top band: one plate per phrase, one at a time */}
        <Plate x={BAND_X} y={56} ox={0.5} a={sm(seg(t, tFurther - 10, tFurther + 2)) * (1 - sm(seg(t, tSilicon - 18, tSilicon - 8)))} eyebrow="the same chips" title="Go further" size={44} color={CPU} />
        <Plate x={BAND_X} y={56} ox={0.5} a={sm(seg(t, tSilicon - 6, tSilicon + 6)) * (1 - sm(seg(t, tCommon - 16, tCommon - 6)))} eyebrow={t < tOne - 2 ? 'all run on' : 'one family of chips'} title="Apple silicon" size={44} color="#ADA4EE" />
        <GlassCard x={BAND_X} y={56} ox={0.5} a={sm(seg(t, tCommon - 4, tCommon + 8)) * (1 - sm(seg(t, tSet - 18, tSet - 8)))} pad="16px 28px 18px">
          <Eyebrow text="across its products" color="#8FC2FF" />
          <Title text="Common architecture" size={44} />
          <div style={{marginTop: 6, opacity: sm(seg(t, tProducts - 10, tProducts))}}><SrcLine text="Apple Newsroom, 22 Jun 2020" /></div>
        </GlassCard>
        <GlassCard x={BAND_X} y={52} ox={0.5} a={toolsA} pad="14px 26px 16px">
          <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
            <div><Eyebrow text="one set of tools" color={GPU} /><Title text="Builds for all" size={42} /></div>
            <ToolIcons h={70} gap={14} />
          </div>
          <div style={{display: 'flex', gap: 18, marginTop: 6, opacity: sm(seg(t, tTools - 6, tTools + 6))}}>
            <SrcLine text="Swift · Metal · Core ML" /><SrcLine text="Images: Apple" />
          </div>
        </GlassCard>
        {/* a small copy of the tools lands at each device */}
        {tags.map((g, i) => {
          const k = copyK(i), a = sm(k * 2) * copyHold;
          if (a <= 0.003) return null;
          const e = out3(k), fx0 = BAND_X, fy0 = 120;
          const x = lerp(fx0, dock[i].x, e), y = lerp(fy0, dock[i].y, e);
          return (
            <div key={g.name} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${lerp(0.7, 1, e)})`, opacity: a, padding: '8px 12px', borderRadius: 12,
                                      background: 'linear-gradient(160deg, rgba(26,34,54,0.94), rgba(6,9,16,0.94))', border: `1.5px solid rgba(53,224,138,${0.55 * e})`, boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>
              <ToolIcons h={40} gap={8} />
            </div>
          );
        })}
        {/* 'same app, no changes' */}
        <GlassCard x={BAND_X} y={56} ox={0.5} a={sameA} pad="14px 26px 16px">
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div><Eyebrow text="iPhone app on a Mac" color={CPU} /><Title text="Same app, no changes" size={42} /></div>
            <TickMark s={56} p={sm(seg(t, tChanges - 4, tChanges + 10))} />
          </div>
        </GlassCard>
        <IllTag a={sm(seg(t, tRun - 4, tRun + 8))} right />
      </Frame>
      <Lens W={W} H={H} t={t} seed={71} />
    </div>
  );
};
