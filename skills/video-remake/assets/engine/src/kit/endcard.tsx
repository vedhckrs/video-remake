/**
 * Explivolt channel end card (Ved, 3 Dec 2026: "every video you make ends with my Explivolt end card").
 * Spec: references/end-card.md (copy of ~/Downloads/CHANNEL-END-CARD.md) and the two reference sheets in
 * assets/brand/ (instagram-sheet.jpg = KIT card, youtube-sheet.jpg = WEBSITE card). Ported from the Remotion
 * producer's KitEndCard.tsx, self-contained (no lightkit / proplib).
 *
 *   KIT card  (Hinglish film -> Instagram):  @explivolt chip, three reels PLAYING clips of this film, the
 *             Script -> Voice -> Animate -> Render chain on "workflow", a lime plane to a DM icon on "DM", the
 *             comment box lighting on "comment" and typing k-i-t, "kit" stamping + send + the DM bubble on "kit".
 *   SITE card (English film -> YouTube): Explivolt chip, the same reels, the vedikageneration.com address bar on
 *             "website" (lime border, click ripple), the "Link in description" pill + bobbing arrow on "link".
 *
 * Drawn by the engine for any scene whose props carry `endcard: 'kit' | 'site'` (Remake.tsx), so a project needs no
 * scene code for it. Timing comes from the scene's own word cues (plan_timeline "w:<word>"), so every key word lands
 * within a frame of being spoken. The film's captions keep running at the top over the card.
 * props: {endcard, sub?, clips?: [{base, count, fps}] x3 (end_card.py clips), website?, handle?}
 */
import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {SceneProps} from './types';
import {EASE, clamp01 as clamp} from './motion';
import {SANS} from './fonts';
import {textW} from './fit';

export const LIME = '#C8F51E';
const INK = '#0B0E2A';
const LOGO = 'brand/explivolt-logo.png';

const tw = (s: string, size: number, weight = 800) => textW(s, size, {font: SANS, weight});
const fit = (s: string, size: number, maxW: number, weight = 800) => Math.min(size, size * (maxW / Math.max(1, tw(s, size, weight))));
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;

/** '#rrggbb' mix */
export const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

export type ReelClip = {base: string; count: number; fps: number};
const clipFrame = (c: ReelClip, t: number) =>
  staticFile(`${c.base}/f${String(1 + (Math.floor(Math.max(0, t) * c.fps) % Math.max(1, c.count))).padStart(3, '0')}.jpg`);

/** hold the render until a reel frame is decoded, so a playing reel never shows a blank frame */
const useLoaded = (src?: string) => {
  React.useLayoutEffect(() => {
    if (!src || typeof Image === 'undefined') return;
    const h = delayRender(`end-card reel ${src}`);
    const img = new Image();
    const done = () => continueRender(h);
    img.onload = () => (img.decode ? img.decode().then(done, done) : done());
    img.onerror = done;
    img.src = src;
    return () => continueRender(h);
  }, [src]);
};

/** first cue among several spellings of a word (seconds), or undefined */
const cueOf = (cues: Record<string, number> | undefined, fps: number, words: string[]) => {
  for (const w of words) {
    const v = cues?.[`w:${w}`];
    if (v !== undefined) return v / fps;
  }
  return undefined;
};

/* ------------------------------------------------------------------ stage: page, beam, motes, grid floor */
const Stage: React.FC<{t: number; page: string; accent: string}> = ({t, page, accent}) => {
  // light and floor drift slowly so no second of the card is still
  const sway = Math.sin(t * 0.9) * 26;
  const scroll = (t * 40) % 80;
  return (
    <g>
      <defs>
        <linearGradient id="ecBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity={0.25} />
          <stop offset="1" stopColor={accent} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="ecFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixHex(page, '#FFFFFF', 0.07)} />
          <stop offset="1" stopColor={mixHex(page, '#000000', 0.5)} />
        </linearGradient>
        <radialGradient id="ecLime" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={LIME} stopOpacity={0.35} />
          <stop offset="1" stopColor={LIME} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill={page} />
      <path d={`M${380 + sway * 0.3},-100L${700 + sway * 0.3},-100L${1040 + sway},1420L${40 + sway},1420Z`} fill="url(#ecBeam)" />
      {Array.from({length: 30}, (_, i) => {
        const x = (i * 137 + t * (12 + (i % 5) * 4)) % 1080;
        const y = (((i * 263 - t * (10 + (i % 7) * 3)) % 1420) + 1420) % 1420;
        return <circle key={i} cx={x} cy={y} r={2 + (i % 4)} fill="#FFFFFF" opacity={0.1 + (i % 3) * 0.05} />;
      })}
      <rect x={-200} y={1420} width={1480} height={700} fill="url(#ecFloor)" />
      <path d="M-200,1420H1280" stroke={accent} strokeWidth={3} opacity={0.5} />
      {Array.from({length: 15}, (_, i) => (
        <path key={i} d={`M${540 + (i - 7) * 70},1420L${540 + (i - 7) * 260},1920`} stroke={accent} strokeWidth={2} opacity={0.12} />
      ))}
      {Array.from({length: 7}, (_, i) => {
        // horizontal floor lines move toward the viewer (perspective spacing)
        const u = (i * 80 + scroll) / 560;
        const y = 1420 + 500 * u * u;
        return <path key={`h${i}`} d={`M-200,${y}H1280`} stroke={accent} strokeWidth={2} opacity={0.1 * Math.min(1, u * 4)} />;
      })}
    </g>
  );
};

const Chip: React.FC<{t: number; name: string}> = ({t, name}) => {
  const k = EASE.out(clamp((t + 0.25) / 0.5));
  const w = tw(name, 40, 800) + 150;
  const y = 426;
  return (
    <g opacity={k} transform={`translate(0 ${30 * (1 - k)})`}>
      <rect x={540 - w / 2} y={y - 42} width={w} height={84} rx={42} fill="#000000" opacity={0.4} />
      <rect x={540 - w / 2} y={y - 42} width={w} height={84} rx={42} fill="none" stroke={LIME} strokeWidth={3} opacity={0.75} />
      <image href={staticFile(LOGO)} x={540 - w / 2 + 14} y={y - 30} width={60} height={60} />
      <text x={540 - w / 2 + 92} y={y + 14} fontFamily={SANS} fontWeight={800} fontSize={40} fill="#FFFFFF">{name}</text>
    </g>
  );
};

const Reel: React.FC<{i: number; x: number; y: number; w: number; h: number; rot: number; s: number; o: number; src?: string; accent: string; play: number; progress: number}> =
  ({i, x, y, w, h, rot, s, o, src, accent, play, progress}) => {
    const r = w * 0.08;
    const id = `ecReel${i}`;
    useLoaded(src);
    return (
      <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <ellipse cx={0} cy={h / 2 + 26} rx={w * 0.55} ry={20} fill="#000000" opacity={0.45} />
        <path d={rrect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, r + 8)} fill="#1C1926" stroke="#3A3648" strokeWidth={2} />
        <defs>
          <clipPath id={id}><path d={rrect(-w / 2, -h / 2, w, h, r)} /></clipPath>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={accent} stopOpacity={0.5} />
            <stop offset="1" stopColor="#0A0810" stopOpacity={1} />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${id})`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}g)`} />
          {src ? <image href={src} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid slice" /> : null}
          <path d={`M${-w / 2},${-h / 2}L${w / 2},${-h / 2}L${w / 2},${-h * 0.1}Z`} fill="#FFFFFF" opacity={0.07} />
          <rect x={-w / 2} y={h / 2 - 10} width={w} height={10} fill="#000000" opacity={0.45} />
          <rect x={-w / 2} y={h / 2 - 10} width={w * clamp(progress)} height={10} fill={LIME} />
        </g>
        {play > 0 ? (
          <g opacity={play} transform={`scale(${0.8 + 0.2 * play})`}>
            <circle r={w * 0.17} fill="#000000" opacity={0.45} />
            <circle r={w * 0.17} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.85} />
            <path d={`M${-w * 0.05},${-w * 0.08}L${w * 0.09},0L${-w * 0.05},${w * 0.08}Z`} fill="#FFFFFF" />
          </g>
        ) : null}
      </g>
    );
  };

const NODE_X = [205, 428, 652, 875];
const NODE_Y = 760;
const STEPS: {label: string; icon: (c: string) => React.ReactNode}[] = [
  {label: 'Script', icon: (c) => <g fill="none" stroke={c} strokeWidth={6} strokeLinecap="round"><path d="M-20,-28H14L24,-18V28H-20Z" strokeLinejoin="round" /><path d="M-10,-10H12M-10,2H12M-10,14H4" /></g>},
  {label: 'Voice', icon: (c) => <g fill="none" stroke={c} strokeWidth={6} strokeLinecap="round"><rect x={-11} y={-30} width={22} height={38} rx={11} /><path d="M-22,0a22,22 0 0 0 44,0M0,22V32" /></g>},
  {label: 'Animate', icon: (c) => <g fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"><path d="M-12,-20L-28,0L-12,20M12,-20L28,0L12,20" /></g>},
  {label: 'Render', icon: (c) => <g><rect x={-28} y={-22} width={56} height={44} rx={8} fill="none" stroke={c} strokeWidth={6} /><path d="M-8,-11L12,0L-8,11Z" fill={c} /></g>},
];

/** the three playing reels: in from frame 0, middle pushes forward on the make word, all leave at `away` */
const Reels: React.FC<{t: number; accent: string; makeAt: number; away: number; awayTo?: [number, number]; clips: ReelClip[]; flowAt: number}> =
  ({t, accent, makeAt, away, awayTo, clips, flowAt}) => {
    if (away >= 1) return null;
    const push = EASE.back(clamp((t - makeAt) / 0.4));
    const reels = [
      {i: 0, x: 268, y: 770, w: 208, h: 370, rot: -9},
      {i: 2, x: 812, y: 770, w: 208, h: 370, rot: 9},
      {i: 1, x: 540, y: 748, w: 250, h: 444, rot: 0},
    ];
    const to = awayTo ?? [540, NODE_Y];
    return (
      <g>
        {reels.map((c) => {
          const k = EASES_IN(t, c.i);
          const fwd = c.i === 1 ? 1 + 0.07 * push : 1 - 0.04 * push;
          const x = c.x + (to[0] - c.x) * away + (c.i === 1 ? 0 : (c.i === 0 ? -1 : 1) * 30 * push);
          const y = c.y + 220 * (1 - k) + (to[1] - c.y) * away;
          // each reel plays its own clip of THIS film, offset so the three are never in sync
          const src = clips[c.i] ? clipFrame(clips[c.i], t + c.i * 0.37) : undefined;
          return (
            <Reel key={c.i} i={c.i} x={x} y={y} w={c.w} h={c.h} rot={c.rot * (1 - away)} s={fwd * (1 - 0.85 * away)} o={clamp(k) * (1 - away)}
                  src={src} accent={accent} play={c.i === 1 ? push * (1 - away) : 0}
                  progress={c.i === 1 ? clamp(t / Math.max(1, flowAt + 0.3)) : 0.3 + 0.25 * c.i + 0.1 * Math.sin(t * 2 + c.i)} />
          );
        })}
      </g>
    );
  };
const EASES_IN = (t: number, i: number) => EASE.out(clamp(0.35 + (t - (i === 1 ? 0 : 0.08)) / 0.6));

const DownArrow: React.FC<{x: number; y: number; t: number; k: number}> = ({x, y, t, k}) => (
  <g opacity={k} transform={`translate(${x} ${y + Math.sin(t * 5) * 10})`}>
    <path d="M0,-34V26M-26,2L0,30L26,2" fill="none" stroke={LIME} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/* ------------------------------------------------------------------ KIT card (Instagram, Hinglish) */
const KitCard: React.FC<{t: number; dur: number; accent: string; cue: (w: string[]) => number | undefined; sub: string; clips: ReelClip[]; handle: string}> =
  ({t, dur, accent, cue, sub, clips, handle}) => {
    const kitAt = cue(['kit']) ?? dur - 1.2;
    const makeAt = cue(['banana', 'banani', 'seekhna', 'seekhni', 'seekhoge', 'banane']) ?? Math.min(1, kitAt * 0.3);
    const flowAt = cue(['workflow', 'setup', 'process']) ?? kitAt * 0.55;
    const dmAt = cue(['dm']);
    const commentAt = cue(['comment']) ?? kitAt - 0.4;
    const away = EASE.in(clamp((t - flowAt) / 0.38));
    const chainIn = EASE.out(clamp((t - flowAt - 0.22) / 0.3));
    const run = clamp((t - flowAt - 0.3) / 0.8);
    const fly = dmAt !== undefined ? EASE.inOut(clamp((t - dmAt) / 0.45)) : 0;
    const dmIcon = dmAt !== undefined ? EASE.back(clamp((t - dmAt - 0.3) / 0.3)) : 0;
    const boxOn = clamp((t - commentAt) / 0.25);
    const stamp = t >= kitAt ? EASE.back(clamp((t - kitAt) / 0.3)) : 0;
    const typeAt = Math.min(kitAt - 0.3, commentAt + 0.15);
    const typed = t >= typeAt ? Math.min(3, Math.floor((t - typeAt) / 0.09) + 1) : 0;
    const sendAt = kitAt + 0.05;
    const sent = t >= sendAt ? EASE.out(clamp((t - sendAt) / 0.25)) : 0;
    const bubble = t >= sendAt + 0.08 ? EASE.back(clamp((t - sendAt - 0.08) / 0.3)) : 0;
    const chainDim = 1 - clamp(bubble * 2);
    const H = 108;
    const w1 = tw('Comment ', H, 800);
    const w2 = tw('“kit”', H, 800);
    const hs = Math.min(1, 860 / (w1 + w2));
    const hx = 540 - ((w1 + w2) * hs) / 2;
    const dmS = fit(sub, 40, 600);
    const dmW = tw(sub, dmS) + 170;
    const breathe = 1 + 0.012 * Math.sin(t * 2.2);   // the held bubble breathes, never a still frame
    return (
      <g>
        <Chip t={t} name={`@${handle}`} />
        <Reels t={t} accent={accent} makeAt={makeAt} away={away} awayTo={[NODE_X[3], NODE_Y]} clips={clips} flowAt={flowAt} />
        {chainIn > 0 && chainDim > 0 ? (
          <g opacity={chainIn * chainDim}>
            <path d={`M${NODE_X[0]},${NODE_Y}H${NODE_X[3]}`} stroke="#FFFFFF" strokeWidth={8} opacity={0.18} />
            <path d={`M${NODE_X[0]},${NODE_Y}H${NODE_X[0] + (NODE_X[3] - NODE_X[0]) * run}`} stroke={LIME} strokeWidth={8} strokeLinecap="round" />
            {run > 0 && run < 1 ? <circle cx={NODE_X[0] + (NODE_X[3] - NODE_X[0]) * run} cy={NODE_Y} r={16} fill="#FFFFFF" /> : null}
            {STEPS.map((st, i) => {
              const lit = run >= i / 3 - 0.001 ? EASE.out(clamp((run - i / 3) * 6 + 1)) : 0;
              const pop = EASE.back(clamp((t - flowAt - 0.22 - i * 0.06) / 0.3));
              return (
                <g key={st.label} transform={`translate(${NODE_X[i]} ${NODE_Y}) scale(${pop})`}>
                  <ellipse cx={0} cy={86} rx={66} ry={11} fill="#000000" opacity={0.4} />
                  <circle r={74} fill={mixHex('#1A1724', '#FFFFFF', 0.08)} stroke="#3A3648" strokeWidth={3} />
                  {lit > 0 ? <circle r={110} fill="url(#ecLime)" opacity={lit * 0.8} /> : null}
                  {lit > 0 ? <circle r={74} fill="none" stroke={LIME} strokeWidth={7} opacity={lit} /> : null}
                  {st.icon(lit > 0.5 ? LIME : '#FFFFFF')}
                  <text y={128} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill="#FFFFFF" opacity={0.92}>{st.label}</text>
                </g>
              );
            })}
          </g>
        ) : null}
        {fly > 0 && bubble <= 0 ? (
          <g>
            {fly < 1 ? (() => {
              const px = NODE_X[3] + (540 - NODE_X[3]) * fly;
              const py = NODE_Y - 80 + (585 - (NODE_Y - 80)) * fly - Math.sin(Math.PI * fly) * 90;
              return (
                <g>
                  <path d={`M${NODE_X[3]},${NODE_Y - 80}Q${(NODE_X[3] + px) / 2},${Math.min(NODE_Y - 80, py) - 60} ${px},${py}`} fill="none" stroke={LIME} strokeWidth={4} strokeDasharray="10 10" opacity={0.6} />
                  <path d="M-26,-14L28,0L-26,14L-14,0Z" fill={LIME} transform={`translate(${px} ${py}) rotate(${-150 + 40 * fly})`} />
                </g>
              );
            })() : null}
            {dmIcon > 0 ? (
              <g transform={`translate(540 585) scale(${dmIcon})`}>
                <circle r={70} fill="url(#ecLime)" />
                <circle r={52} fill={LIME} />
                <path d="M-24,-4L26,-20L12,26L2,6Z" fill={INK} />
                <circle cx={40} cy={-38} r={14} fill="#FF3B5C" stroke="#FFFFFF" strokeWidth={4} />
              </g>
            ) : null}
          </g>
        ) : null}
        {bubble > 0 ? (
          <g transform={`translate(540 ${NODE_Y}) scale(${bubble * breathe}) translate(-540 ${-NODE_Y})`} opacity={clamp(bubble * 2)}>
            <rect x={540 - dmW / 2} y={NODE_Y - 62} width={dmW} height={124} rx={62} fill="#FFFFFF" />
            <rect x={540 - dmW / 2} y={NODE_Y - 62} width={dmW} height={124} rx={62} fill="none" stroke={LIME} strokeWidth={6} />
            <image href={staticFile(LOGO)} x={540 - dmW / 2 + 22} y={NODE_Y - 40} width={80} height={80} />
            <text x={540 - dmW / 2 + 122} y={NODE_Y + dmS * 0.36} fontFamily={SANS} fontWeight={800} fontSize={dmS} fill={INK}>{sub}</text>
          </g>
        ) : null}
        <g opacity={EASE.out(clamp(0.4 + t / 0.5))} transform={`translate(${hx} 1100) scale(${hs})`}>
          <text x={0} y={0} fontFamily={SANS} fontWeight={800} fontSize={H} fill="#FFFFFF">Comment</text>
          <g transform={`translate(${w1 + w2 / 2} ${-H * 0.36}) scale(${stamp > 0 ? 1 + 0.15 * (1 - clamp(stamp)) : 1})`}>
            {stamp > 0 ? <text x={0} y={H * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={H} fill="none" stroke={LIME} strokeWidth={22} strokeLinejoin="round" opacity={0.22 * clamp(stamp)}>“kit”</text> : null}
            <text x={0} y={H * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={H} fill={LIME} opacity={stamp > 0 ? 1 : 0.4}>“kit”</text>
          </g>
        </g>
        <g opacity={EASE.out(clamp(0.4 + (t - 0.1) / 0.5))}>
          <rect x={150} y={1197} width={780} height={96} rx={48} fill="#FFFFFF" opacity={0.1 + 0.06 * boxOn} />
          <rect x={150} y={1197} width={780} height={96} rx={48} fill="none" stroke={boxOn > 0 ? LIME : '#FFFFFF'} strokeWidth={4} opacity={0.35 + 0.6 * boxOn} />
          <text x={200} y={1261} fontFamily={SANS} fontWeight={800} fontSize={44} fill="#FFFFFF" opacity={typed > 0 ? 1 : 0.5}>{typed > 0 ? 'kit'.slice(0, typed) : 'Add a comment…'}</text>
          {boxOn > 0 && typed === 0 ? <rect x={200 + tw('Add a comment…', 44) + 6} y={1221} width={4} height={48} fill={LIME} opacity={Math.floor(t * 4) % 2 ? 1 : 0.2} /> : null}
          <g transform={`translate(860 1245) scale(${1 + 0.25 * Math.sin(Math.PI * sent)})`}>
            <circle r={38} fill={typed >= 3 ? LIME : '#FFFFFF'} opacity={typed >= 3 ? 1 : 0.25} />
            <path d="M-15,-13L17,0L-15,13L-8,0Z" fill={typed >= 3 ? INK : '#FFFFFF'} />
          </g>
          {sent > 0 && sent < 1 ? <circle cx={860} cy={1245} r={38 + 34 * sent} fill="none" stroke={LIME} strokeWidth={6 * (1 - sent)} /> : null}
        </g>
      </g>
    );
  };

/* ------------------------------------------------------------------ WEBSITE card (YouTube, English) */
const SiteCard: React.FC<{t: number; dur: number; accent: string; cue: (w: string[]) => number | undefined; website: string; sub: string; clips: ReelClip[]}> =
  ({t, dur, accent, cue, website, sub, clips}) => {
    const siteAt = cue(['website']) ?? dur * 0.4;
    const linkAt = cue(['link']) ?? siteAt + 0.6;
    const makeAt = cue(['make', 'build', 'learn']) ?? Math.min(0.5, siteAt * 0.4);
    const away = EASE.in(clamp((t - siteAt + 0.05) / 0.3));
    const bar = EASE.back(clamp((t - siteAt + 0.1) / 0.35));
    const lit = t >= siteAt ? EASE.out(clamp((t - siteAt - 0.25) / 0.3)) : 0;
    const linkK = t >= linkAt ? EASE.back(clamp((t - linkAt) / 0.35)) : 0;
    const subS = fit(sub, 64, 880);
    const urlS = fit(website, 56, 680);
    const barW = Math.max(840, tw(website, urlS) + 170);
    const breathe = 1 + 0.01 * Math.sin(t * 2.2);
    return (
      <g>
        <Chip t={t} name="Explivolt" />
        <Reels t={t} accent={accent} makeAt={makeAt} away={away} clips={clips} flowAt={siteAt} />
        {bar > 0 ? (
          <g transform={`translate(540 ${NODE_Y + 40 * (1 - clamp(bar))}) scale(${bar * (1 + 0.04 * lit) * breathe})`}>
            <rect x={-barW / 2 - 24} y={-87} width={barW + 48} height={174} rx={87} fill="url(#ecLime)" opacity={0.6 * lit} />
            <rect x={-barW / 2} y={-65} width={barW} height={130} rx={65} fill="#FFFFFF" />
            <rect x={-barW / 2} y={-65} width={barW} height={130} rx={65} fill="none" stroke={LIME} strokeWidth={8} opacity={0.4 + 0.6 * lit} />
            <g transform={`translate(${-tw(website, urlS) / 2 - 50} 0)`}>
              <rect x={-16} y={-4} width={32} height={26} rx={6} fill={INK} />
              <path d="M-10,-4V-12A10,10 0 0 1 10,-12V-4" fill="none" stroke={INK} strokeWidth={6} />
            </g>
            <text x={20} y={urlS * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={urlS} fill={INK}>{website}</text>
          </g>
        ) : null}
        {lit > 0 && lit < 1 ? <circle cx={540 + barW / 2 - 90} cy={NODE_Y} r={30 + 50 * lit} fill="none" stroke={LIME} strokeWidth={8 * (1 - lit)} /> : null}
        <text x={540} y={1110} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={subS} fill="#FFFFFF" opacity={EASE.out(clamp(0.4 + t / 0.5))}>{sub}</text>
        <g transform={`translate(540 1205) scale(${linkK > 0 ? linkK : 0.001})`} opacity={clamp(linkK * 3)}>
          <rect x={-290} y={-50} width={580} height={100} rx={50} fill={LIME} />
          <text y={17} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={INK}>Link in description</text>
        </g>
        <DownArrow x={540} y={1296} t={t} k={clamp(linkK)} />
      </g>
    );
  };

/** The end-card scene: drawn by Remake.tsx for a scene with props.endcard ('kit' | 'site'). */
export const EndCardScene: React.FC<SceneProps> = ({t: tf, dur: df, fps, spec, theme, W, H}) => {
  const p = (spec.props ?? {}) as {endcard?: 'kit' | 'site'; sub?: string; clips?: ReelClip[]; website?: string; handle?: string};
  const t = tf / fps;
  const dur = df / fps;
  const cue = (w: string[]) => cueOf(spec.cues, fps, w);
  const page = theme.dark.bg;      // the film's darkest background
  const accent = theme.accent;
  return (
    <svg width={W} height={H} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <Stage t={t} page={page} accent={accent} />
      {p.endcard === 'site' ? (
        <SiteCard t={t} dur={dur} accent={accent} cue={cue} website={p.website ?? 'vedikageneration.com'} sub={p.sub ?? 'Make videos like this'} clips={p.clips ?? []} />
      ) : (
        <KitCard t={t} dur={dur} accent={accent} cue={cue} sub={p.sub ?? 'Get the reel setup in your DM'} clips={p.clips ?? []} handle={p.handle ?? 'explivolt'} />
      )}
    </svg>
  );
};
