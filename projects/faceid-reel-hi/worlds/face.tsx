// face worlds (agent A): S01 hook "dot storm", S02 "knows it's you / darkness", S03 "net of light", S11 payoff, S12 CTA.
// One place - a dark graphite room, the premium phone lying face-up, one sculpted head above it - re-lit per word.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {World, type WorldDef, type WorldDrawProps} from '../../../src/kit/explainer/world';
import {FONT, MONO} from '../../../src/kit/explainer/stage';
import {mix, sp} from '../../../src/kit/explainer/tokens';
import {at, clamp01, COOL, f1, flash, GRN, HX, HY, lerp, outC, ramp, RED, REDG, smooth, WH, WW} from './face_kit';
import {Brackets, Cone, Dots, Head, Net, Room, SvgLayer, Tag} from './face_parts';
import {mixPose, notchOf, Phone, phonePoint, type Pose, type Screen} from './face_phone';

const LIE: Pose = {x: 680, y: 1730, rx: 56, ry: 0, rz: -7, s: 1.1};
const FLY0: Pose = {x: 1000, y: 560, rx: -28, ry: 36, rz: 32, s: 1.4};
const HERO: Pose = {x: 700, y: 1185, rx: 10, ry: -10, rz: -5, s: 0.84};
const HOLD: Pose = {x: 505, y: 1400, rx: 8, ry: 24, rz: -4, s: 0.64};
const LIFT: Pose = {x: 690, y: 1650, rx: 40, ry: 0, rz: -5, s: 1.1};
const IRDOT = '#FFF4E4';
const FBOX = {x: HX - 25, y: HY + 25, w: 660, h: 840};

type St = {
  uid: string; t: number; slat: (i: number) => number; pool: string; poolA: number; ring?: number;
  amb: number; key: number; keyColor: string; ir: number;
  pose: Pose; scr: Screen; phoneDim?: number;
  cone?: number; coneColor?: string;
  dots?: {t0: number; stream: number; tWrap: number; alpha: number; color?: string; glow?: string; band?: number; spread?: number};
  net?: {fly: number; drop: number; a: number; pulse: number};
  irView: number; over?: React.ReactNode;
};
const Scene: React.FC<{s: St}> = ({s}) => {
  const src = notchOf(s.pose), g = clamp01(s.irView);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, filter: g > 0.01 ? `grayscale(${g.toFixed(2)}) sepia(${(0.3 * g).toFixed(2)}) contrast(${(1 + 0.12 * g).toFixed(2)})` : undefined}}>
      <SvgLayer>
        <Room uid={s.uid} t={s.t} slat={s.slat} pool={s.pool} poolA={s.poolA} px={s.pose.x} py={1500} ring={s.ring ?? 1} />
        <Head uid={s.uid} amb={s.amb} key2={s.key} keyColor={s.keyColor} ir={s.ir} grain={g} t={s.t} />
      </SvgLayer>
      <div style={{position: 'absolute', left: 0, top: 0, filter: (s.phoneDim ?? 0) > 0.01 ? `brightness(${(1 - 0.88 * (s.phoneDim ?? 0)).toFixed(2)})` : undefined}}>
        <Phone uid={`${s.uid}p`} pose={s.pose} scr={s.scr} t={s.t} />
      </div>
      <SvgLayer>
        <Cone uid={s.uid} t={s.t} src={src} a={s.cone ?? 0} color={s.coneColor ?? RED} />
        {s.dots ? <Dots t={s.t} src={src} {...s.dots} /> : null}
        {s.net ? <Net t={s.t} src={src} {...s.net} /> : null}
        {s.over}
      </SvgLayer>
    </div>
  );
};

const Ring: React.FC<{t: number; at: number; x: number; y: number; r: number; color: string; len?: number}> = ({t, at: a, x, y, r, color, len = 14}) => {
  if (t < a || t > a + len) return null;
  const q = (t - a) / len;
  return <circle cx={x} cy={y} r={r * outC(q)} fill="none" stroke={color} strokeWidth={10 * (1 - q)} opacity={1 - q} />;
};
const Counter: React.FC<{t: number; a: number; t0: number; dur: number; x: number; y: number}> = ({t, a, t0, dur, x, y}) => {
  if (a < 0.01) return null;
  const q = clamp01((t - t0) / dur), v = Math.round(30000 * (1 - Math.pow(1 - q, 2.2)));
  const txt = v >= 1000 ? `${Math.floor(v / 1000)},${String(v % 1000).padStart(3, '0')}` : String(v);
  const land = flash(t, t0 + dur, 6) * (q >= 1 ? 1 : 0);
  return (
    <g transform={`translate(${x},${f1(y + (1 - a) * 40)}) scale(${(0.8 + 0.2 * a + 0.06 * land).toFixed(3)})`} opacity={clamp01(a * 1.5)}>
      <rect x={-235} y={-140} width={470} height={280} rx={40} fill="#0A0C12" fillOpacity={0.84} stroke={RED} strokeOpacity={0.5 + 0.5 * land} strokeWidth={2} />
      <rect x={-229} y={-134} width={458} height={100} rx={34} fill="#FFF" opacity={0.05} />
      <text y={-80} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={30} fill={REDG} letterSpacing={10}>OVER</text>
      <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={124} fill={RED} opacity={0.35 + 0.4 * land} stroke={RED} strokeWidth={10} strokeLinejoin="round" style={{fontVariantNumeric: 'tabular-nums'}}>{txt}</text>
      <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={124} fill="#FFFFFF" style={{fontVariantNumeric: 'tabular-nums'}}>{txt}</text>
      <text y={98} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={27} fill="#FFFFFF" opacity={0.5 + 0.5 * q} letterSpacing={5}>INFRARED DOTS</text>
    </g>
  );
};

// ---- S01 --------------------------------------------------------------------------------------------------------
const D01: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tNow = at(beats, 'now', 0, 6.5), tPhone = at(beats, 'phone', 0, 24.5), tYour = tPhone - 4.5, tFire = at(beats, 'firing', 0, 34.5), tThirty = at(beats, 'thirty', 0, 51);
  const tOver = tThirty - 5.5, tThou = at(beats, 'thousand', 0, 59), tInv = at(beats, 'invisible', 0, 69.5), tSnap = tInv + 7.5, tDots = at(beats, 'dots', 0, 82.5), tFace = at(beats, 'face', 0, 97.5);
  const p2 = ramp(t, tYour - 2, 13);
  const pose = mixPose(mixPose(FLY0, HERO, outC(t / 9)), LIE, p2);
  pose.y += 6 * Math.sin(t / 21);
  const on = smooth((t - 1) / 5), irv = clamp01((t - tSnap) / 1.5);
  const vis = t < tInv ? 1 : t < tSnap ? 1 - clamp01((t - tInv) / 3) : 1, fired = t >= tFire ? 1 : 0;
  const red = fired * vis * (1 - irv), wrap = smooth((t - tFace) / 10);
  const keyColor = mix(COOL, RED, 0.9 * red), src = notchOf(pose);
  const bx = lerp(700, FBOX.x, wrap), by = lerp(1180, FBOX.y, wrap), bw = lerp(1120, FBOX.w, wrap), bh = lerp(1330, FBOX.h, wrap);
  const s: St = {
    uid: 's01', t, slat: (i) => (0.35 + 0.65 * p2) * (1 - 0.7 * irv) + 0.6 * flash(t, tFire + i * 0.4, 5), pool: keyColor, poolA: 0.3 * on + 0.5 * flash(t, tFire, 7) + 0.25 * red, ring: p2,
    amb: (0.3 + 0.5 * p2) * (1 - 0.8 * irv), key: (on * (0.2 + 0.5 * p2) + 0.35 * red + 0.4 * flash(t, tFire, 6)) * (1 - irv), keyColor, ir: irv,
    pose, scr: {on, open: 0, slide: 0, green: 0, glare: t / 16, fire: Math.max(0.8 * flash(t, tPhone, 9), fired * (0.75 + 0.25 * flash(t, tFire, 5)) * (0.4 + 0.6 * vis))},
    cone: sp(t, tFire, 'pop') * vis * (1 - 0.65 * wrap), coneColor: irv > 0.5 ? IRDOT : RED,
    dots: {t0: tFire, stream: fired, tWrap: tFace, alpha: fired * vis, color: irv > 0.5 ? IRDOT : RED, glow: irv > 0.5 ? '#FFFFFF' : REDG, band: t >= tDots && t < tFace ? -1.5 + (t - tDots) / 3.2 : undefined},
    irView: irv,
    over: (
      <>
        <Ring t={t} at={tNow} x={pose.x} y={pose.y} r={760} color="#BFD0FF" />
        <Ring t={t} at={tFire} x={src[0]} y={src[1]} r={520} color={RED} len={12} />
        <Ring t={t} at={tDots} x={src[0]} y={src[1]} r={420} color={IRDOT} len={12} />
        {t >= tPhone && t < tFire + 9 ? <line x1={470} y1={1318} x2={src[0] - 14} y2={src[1] - 10} stroke="#FFF" strokeWidth={2.5} opacity={0.7 * sp(t, tPhone + 2) * (1 - smooth((t - tFire - 3) / 5))} /> : null}
        <Tag x={340} y={1300} text="TRUEDEPTH CAMERA" a={sp(t, tPhone) * (1 - smooth((t - tFire - 3) / 5))} size={28} dot color={REDG} />
        <Counter t={t} a={sp(t, tOver, 'settle') * (1 - smooth((t - tDots - 2) / 6))} t0={tThirty - 1} dur={tThou - tThirty + 7} x={356} y={1262} />
        <Tag x={800} y={1335} text="INVISIBLE TO YOUR EYE" a={t >= tInv && t < tSnap ? clamp01((t - tInv - 0.5) / 2) : 0} size={28} />
        <Brackets x={bx} y={by} w={bw} h={bh} a={irv} color={IRDOT} len={90} sw={6} />
        <Tag x={lerp(940, 760, wrap)} y={lerp(1330, 1345, wrap)} text="INFRARED VIEW" a={irv} size={25} dot={Math.floor(t / 5) % 2 === 0} color={IRDOT} />
      </>
    ),
  };
  return <Scene s={s} />;
};
const W01: WorldDef = {id: 'face-S01', home: 'room', anchors: {room: {x: 700, y: 1000, zoom: 1}, face: {x: 740, y: 950, zoom: 1.2}},
  palette: {bg0: '#05060A', bg1: '#12141C', particles: '#FF8A9B', glow: '#FF2E4D'}, Draw: D01};

// ---- S02 --------------------------------------------------------------------------------------------------------
const D02: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tHow = at(beats, 'how', 0, 12), tThats = tHow - 6, tFaceW = at(beats, 'face', 0, 16.5), tId = at(beats, 'id', 0, 23.5), tKnows = at(beats, 'knows', 0, 31.5);
  const tIts = tKnows + 7, tYou = tKnows + 11.5, tEven = at(beats, 'even', 0, 59), tTotal = at(beats, 'total', 0, 69), tDark = at(beats, 'darkness', 0, 76);
  const irv = t < tDark ? 1 - smooth((t - tThats + 3) / 6) : clamp01((t - tDark - 2.5) / 1.5);
  const dark = clamp01((t - tDark) / 2), room = (1 - (t < tDark ? irv : 0)) * (1 - dark);
  const pose = mixPose(mixPose(LIE, HOLD, ramp(t, tHow - 3, 10)), LIE, ramp(t, tEven - 14, 50))  /* v5: phone lowers over ~1.7 s (was 0.43 s: read as a camera jump at 5.9 s) */;
  pose.y += 6 * Math.sin((t + 116) / 21);
  const on = 1 - smooth((t - tTotal) / 6), open = sp(t, tIts, 'bouncy'), green = smooth((t - tYou) / 3), gl = flash(t, tYou, 16) * green;
  const slat = (i: number) => (t >= tEven + (((i * 3) % 8) + 1) * ((tDark - tEven) / 8.6) ? 0 : 1) * room;
  const lit = clamp01(1 - (t - tEven) / (tDark - tEven)) * 0.6 + 0.4;
  const scan = t >= tId && t < tId + 9, lock = phonePoint(pose, 0, -330), bc = t >= tKnows ? GRN : '#FFFFFF', bs = sp(t, tFaceW, 'pop');
  const sy = lerp(HY - 360, HY + 400, (t - tId) / 9);
  const s: St = {
    uid: 's02', t, slat, pool: mix(COOL, GRN, gl), poolA: (0.3 + 0.4 * gl) * on * room, ring: room,
    amb: 0.8 * room * lit, key: (0.6 + 0.3 * gl) * on * room, keyColor: mix(COOL, GRN, 0.85 * gl), ir: irv,
    pose, scr: {on, open, slide: ramp(t, tYou + 5, 9), green, glare: 0.3 + t / 60, fire: t < tDark ? 0.5 * flash(t, tId, 8) : 0.7 * irv}, phoneDim: dark,
    dots: {t0: -99, stream: 0, tWrap: -99, alpha: t < tDark ? Math.max(1 - smooth((t - tThats) / 9), scan ? 0.5 : 0) : 0.5 * irv, color: irv > 0.5 ? IRDOT : RED, glow: irv > 0.5 ? '#FFFFFF' : REDG,
      band: scan ? 1.25 - ((t - tId) / 9) * 2.6 : t >= tDark ? -1.4 + ((t - tDark) % 26) / 8 : undefined},
    irView: irv,
    over: (
      <>
        <Brackets x={FBOX.x} y={FBOX.y} w={FBOX.w + 90 * (1 - bs)} h={FBOX.h + 90 * (1 - bs)} a={t < tThats + 4 ? 1 - smooth((t - tThats) / 4) : bs * (1 - smooth((t - tEven - 4) / 6))} color={t < tThats + 4 ? IRDOT : bc} len={90} sw={6} />
        {scan ? <g><rect x={FBOX.x - 330} y={sy - 60} width={660} height={60} fill="#FFF" opacity={0.07} /><line x1={FBOX.x - 330} x2={FBOX.x + 330} y1={sy} y2={sy} stroke="#FFF" strokeWidth={4} /></g> : null}
        <Tag x={860} y={1335} text={t >= tYou ? "IT'S YOU" : 'FACE ID'} a={sp(t, tFaceW + 2) * (1 - smooth((t - tEven - 2) / 5))} size={28} dot color={t >= tYou ? GRN : '#FFFFFF'} />
        <Ring t={t} at={tYou} x={lock[0]} y={lock[1]} r={560} color={GRN} len={16} />
        <Ring t={t} at={tKnows} x={FBOX.x} y={FBOX.y} r={520} color={GRN} len={12} />
        <Brackets x={FBOX.x} y={FBOX.y} w={FBOX.w} h={FBOX.h} a={t >= tDark ? irv : 0} color={IRDOT} len={90} sw={6} />
        <Tag x={760} y={1345} text="INFRARED VIEW" a={t >= tDark ? irv : t < tThats + 3 ? 1 - smooth((t - tThats) / 3) : 0} size={25} dot={Math.floor(t / 5) % 2 === 0} color={IRDOT} />
        <Tag x={760} y={1412} text="TOTAL DARKNESS" a={t >= tDark ? sp(t, tDark + 6) : 0} size={22} color="#B9B2A6" />
      </>
    ),
  };
  return <Scene s={s} />;
};
const W02: WorldDef = {id: 'face-S02', home: 'face', anchors: {face: {x: 740, y: 950, zoom: 1.2}}, palette: {bg0: '#05060A', bg1: '#11131B', particles: '#AEBBFF', glow: '#34E89E'}, Draw: D02};

// ---- S03 --------------------------------------------------------------------------------------------------------
const D03: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tThink = at(beats, 'think', 0, 8), tThrow = at(beats, 'throwing', 0, 24.5), tNet = at(beats, 'net', 0, 37), tLight = at(beats, 'light', 0, 46), tFace = at(beats, 'face', 0, 61.5);
  const irv = 1 - smooth((t - tThink + 3) / 6), k = smooth((t - tNet) / 4), drop = clamp01((t - tLight) / (tFace - tLight + 4));
  const pose = {...LIE, y: LIE.y + 6 * Math.sin((t + 217) / 21)};
  const s: St = {
    uid: 's03', t, slat: () => 0.4 * (1 - irv), pool: RED, poolA: 0.25 * (1 - irv) + 0.3 * flash(t, tThrow, 8), ring: 1 - irv,
    amb: 0.6 * (1 - irv), key: (0.3 + 0.35 * k + 0.3 * flash(t, tFace, 9)) * (1 - irv), keyColor: mix(COOL, RED, 0.25 + 0.6 * k), ir: irv,
    pose, scr: {on: 0.7 * (1 - irv), open: 0, slide: 0, green: 0, glare: 0.4 + t / 70, fire: (1 - irv) * (0.55 + 0.45 * flash(t, tThrow, 6))}, phoneDim: irv,
    dots: {t0: -99, stream: 0, tWrap: -99, alpha: 0.5 * irv, color: IRDOT, glow: '#FFFFFF'},
    net: {a: sp(t, tThink + 1), fly: 0.13 * smooth((t - tThink) / 9) + 0.87 * clamp01((t - tThrow + 8) / 40) /* v5: net thrown over ~1.3 s, single ease (Net applies smooth) - was ~0.1 s (was ~0.1 s) */, drop, pulse: flash(t, tNet, 6) + flash(t, tFace, 8) + 0.6 * flash(t, tThrow, 5)},
    irView: irv,
    over: (
      <>
        <Brackets x={FBOX.x} y={FBOX.y} w={FBOX.w} h={FBOX.h} a={irv} color={IRDOT} len={90} sw={6} />
        <Ring t={t} at={tThrow} x={notchOf(pose)[0]} y={notchOf(pose)[1]} r={460} color={RED} len={12} />
        <Ring t={t} at={tFace} x={FBOX.x} y={FBOX.y} r={620} color={REDG} len={14} />
        <Tag x={760} y={1345} text="A NET OF LIGHT" a={sp(t, tNet)} size={26} dot color={REDG} />
        <Tag x={760} y={1412} text="illustration" a={smooth((t - tNet - 4) / 6) * 0.85} size={21} color="#A9AFBD" />
      </>
    ),
  };
  return <Scene s={s} />;
};
const W03: WorldDef = {id: 'face-S03', home: 'face', anchors: {face: {x: 740, y: 950, zoom: 1.2}}, palette: {bg0: '#05060A', bg1: '#14121A', particles: '#FF8A9B', glow: '#FF2E4D'}, Draw: D03};

// ---- S11 --------------------------------------------------------------------------------------------------------
const D11: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tNext = at(beats, 'next', 0, 12.5), tTime = at(beats, 'time', 0, 17), tPhone = at(beats, 'phone', 0, 27), tUnl = at(beats, 'unlocks', 0, 33.5), tDark = at(beats, 'dark', 0, 50);
  const tThirty = at(beats, 'thirty', 0, 70), tThou = at(beats, 'thousand', 0, 79), tDots = at(beats, 'dots', 0, 88), tSaid = at(beats, 'said', 0, 99.5), tHello = at(beats, 'hello', 0, 104.5), tRe = tDark + 7;
  const pose = mixPose(LIE, LIFT, ramp(t, tPhone - 3, 10) - ramp(t, tDark + 3, 12));
  pose.y += 6 * Math.sin(t / 21);
  const on = smooth((t - tTime) / 4) * (1 - 0.3 * smooth((t - tDark) / 8)), green = smooth((t - tUnl) / 3), gl = flash(t, tUnl, 14) * green;
  const out = smooth((t - tHello - 6) / 12), red = smooth((t - tRe) / 4) * (1 - out), wrap = smooth((t - tThirty - 1) / 10), room = 1 - smooth((t - tDark) / 5);
  const src = notchOf(pose), lock = phonePoint(pose, 0, -330), keyColor = mix(mix(COOL, GRN, 0.85 * gl), RED, 0.5 * red);
  const s: St = {
    uid: 's11', t, slat: (i) => 0.4 * room * (t >= tDark - 2 + i * 0.5 ? 0.3 : 1), pool: keyColor, poolA: 0.3 * on + 0.4 * gl + 0.2 * red, ring: 0.3 + 0.7 * on,
    amb: 0.3 + 0.3 * on * room, key: on * 0.75 + 0.3 * flash(t, tNext, 7) + 0.25 * flash(t, tHello, 8), keyColor, ir: 0,
    pose, scr: {on, open: sp(t, tUnl, 'bouncy'), slide: ramp(t, tUnl + 7, 9), green, glare: t / 30, fire: Math.max(flash(t, tNext, 7), red)},
    cone: 0.6 * flash(t, tNext, 6) + 0.85 * red * (1 - 0.6 * wrap),
    dots: {t0: tRe, stream: t >= tRe ? 1 : 0, tWrap: tThirty + 1, alpha: (t >= tRe ? 1 : 0) * (1 - out), color: t >= tHello && t < tHello + 3 ? '#FFFFFF' : RED,
      band: t >= tDots && t < tDots + 12 ? -1.5 + (t - tDots) / 3.6 : undefined},
    irView: 0,
    over: (
      <>
        <Ring t={t} at={tNext} x={src[0]} y={src[1]} r={380} color={RED} len={12} />
        <Ring t={t} at={tTime} x={pose.x} y={pose.y - 200} r={700} color="#BFD0FF" />
        <Brackets x={FBOX.x} y={FBOX.y} w={FBOX.w + 90 * (1 - sp(t, tPhone))} h={FBOX.h + 90 * (1 - sp(t, tPhone))} a={sp(t, tPhone) * (1 - smooth((t - tDark) / 6))} color={t >= tUnl ? GRN : '#FFFFFF'} len={90} sw={6} />
        <Ring t={t} at={tUnl} x={lock[0]} y={lock[1]} r={600} color={GRN} len={16} />
        <Tag x={340} y={1300} text="UNLOCKED" a={sp(t, tUnl + 2) * (1 - smooth((t - tDark - 2) / 6))} size={28} dot color={GRN} />
        <Ring t={t} at={tRe} x={src[0]} y={src[1]} r={520} color={RED} len={12} />
        <Counter t={t} a={sp(t, tThirty, 'settle') * (1 - smooth((t - tSaid) / 6))} t0={tThirty} dur={tThou - tThirty + 5} x={356} y={1262} />
        <Ring t={t} at={tHello} x={FBOX.x} y={FBOX.y} r={640} color="#FFFFFF" len={16} />
      </>
    ),
  };
  return <Scene s={s} />;
};
const W11: WorldDef = {id: 'face-S11', home: 'room', anchors: {room: {x: 700, y: 1000, zoom: 1}}, palette: {bg0: '#05060A', bg1: '#101218', particles: '#FF8A9B', glow: '#34E89E'}, Draw: D11};

// ---- S12 --------------------------------------------------------------------------------------------------------
const D12: React.FC<WorldDrawProps> = ({t, beats}) => {
  const tFollow = at(beats, 'follow', 0, 4), tNext = at(beats, 'next', 0, 18.5), tOne = at(beats, 'one', 0, 24);
  const a = sp(t, tFollow, 'settle'), done = t >= tNext + 1.5, press = flash(t, tNext, 3), bob = 8 * Math.sin(t / 17), bc = done ? GRN : RED;
  const sheen = ((t - tFollow) % 34) / 34;
  const s: St = {
    uid: 's12', t, slat: () => 0.12, pool: COOL, poolA: 0.2, ring: 0.5, amb: 0.3, key: 0.3 + 0.3 * flash(t, tOne, 9), keyColor: mix(COOL, GRN, done ? 0.5 : 0), ir: 0,
    pose: {...LIE, y: LIE.y + 6 * Math.sin((t + 123) / 21)}, scr: {on: 0.6, open: 1, slide: 1, green: 0, glare: 0.2 + t / 50, fire: 0.3}, phoneDim: 0.35 * a,
    dots: {t0: -99, stream: 0, tWrap: -99, alpha: 0.95 - 0.7 * smooth((t - 14) / 58), spread: 0.25 * smooth(t / 9) + t / 190, band: t >= tOne && t < tOne + 12 ? -1.5 + (t - tOne) / 3.6 : undefined},
    irView: 0,
    over: (
      <>
        <rect width={WW} height={WH} fill="#05060A" opacity={0.38 * a} />
        <Ring t={t} at={tOne} x={700} y={1150} r={760} color={GRN} len={16} />
        <g transform={`translate(700,${f1(1130 + bob + (1 - a) * 120)}) scale(${(0.94 + 0.2 * a).toFixed(3)})`} opacity={clamp01(a * 1.6)}>
          <defs>
            <clipPath id="s12-card"><rect x={-450} y={-250} width={900} height={500} rx={56} /></clipPath>
            <linearGradient id="s12-cardg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1B1E2A" /><stop offset="1" stopColor="#090A10" /></linearGradient>
            <linearGradient id="s12-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity={0} /><stop offset="0.5" stopColor="#FFF" stopOpacity={0.14} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></linearGradient>
          </defs>
          <rect x={-450} y={-226} width={900} height={500} rx={56} fill="#000" opacity={0.5} />
          <rect x={-450} y={-250} width={900} height={500} rx={56} fill="url(#s12-cardg)" fillOpacity={0.93} stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={2} />
          <g clipPath="url(#s12-card)">
            <rect x={-450} y={-250} width={900} height={170} fill="#FFF" opacity={0.04} />
            <polygon points={`${-700 + sheen * 1500},-250 ${-520 + sheen * 1500},-250 ${-660 + sheen * 1500},250 ${-840 + sheen * 1500},250`} fill="url(#s12-sheen)" />
            {Array.from({length: 30}).map((_, i) => <circle key={i} cx={-406 + i * 28} cy={-196} r={3} fill={RED} opacity={0.25 + 0.75 * clamp01(Math.sin(t / 4 - i * 0.5))} />)}
          </g>
          <text y={-112} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={30} fill={REDG} letterSpacing={8}>MORE TECH, DECODED</text>
          <text y={2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill="#FFFFFF" letterSpacing={-2}>Follow for more</text>
          <g transform={`translate(0,128) scale(${(1 - 0.07 * press + 0.05 * flash(t, tNext + 1.5, 5)).toFixed(3)})`}>
            <rect x={-215} y={-58} width={430} height={116} rx={58} fill={bc} opacity={0.3} transform="scale(1.07)" />
            <rect x={-215} y={-58} width={430} height={116} rx={58} fill={bc} />
            <rect x={-205} y={-50} width={410} height={46} rx={23} fill="#FFF" opacity={0.18} />
            <text x={done ? 26 : 0} y={17} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill={done ? '#04140D' : '#FFFFFF'}>{done ? 'Following' : '+ Follow'}</text>
            {done ? <path d="M-150 0 l18 18 l34 -38" fill="none" stroke="#04140D" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </g>
        </g>
      </>
    ),
  };
  return <Scene s={s} />;
};
const W12: WorldDef = {id: 'face-S12', home: 'room', anchors: {room: {x: 700, y: 1000, zoom: 1}}, palette: {bg0: '#05060A', bg1: '#101218', particles: '#FF8A9B', glow: '#FF2E4D'}, Draw: D12};

const mk = (def: WorldDef): React.FC<SceneProps> => {
  const C: React.FC<SceneProps> = ({t, dur, W, H, spec}) => <World def={def} t={t} dur={dur} beats={spec.beats ?? []} W={W} H={H} />;
  return C;
};
export const faceScenes: Record<string, React.FC<SceneProps>> = {S01: mk(W01), S02: mk(W02), S03: mk(W03), S11: mk(W11), S12: mk(W12)};
