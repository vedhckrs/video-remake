// Thumbnail / Reel cover (Ved, 4 Dec 2026: "I don't want human in thumbnail, only real GTA poster with PS5 attached ...
// or create from existing elements we have: PS5 and the poster"). Built from the video's own parts: the real GTA VI poster
// (unaltered, framed print), the real PS5 game case (unaltered cover), the code-drawn PS5 console and the room.
// Headline = the hook's paradox. Rendered as one still (composition ps5-gta6-cover, frame 0).
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {Backdrop, COL, Credit, FONT, GameCase, MONO, PS5, mix} from './console_parts';

const Headline: React.FC<{y: number; text: string; size: number; fill: string; glow: string; width: number}> = ({y, text, size, fill, glow, width}) => {
  const tp = {x: 540, y, textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 800, fontSize: size, textLength: width, lengthAdjust: 'spacingAndGlyphs' as const};
  return (
    <g>
      <text {...tp} fill="none" stroke={glow} strokeWidth={size * 0.2} strokeLinejoin="round" opacity={0.35} filter="url(#cv-glow)">{text}</text>
      <text {...tp} fill="none" stroke="#02030A" strokeWidth={size * 0.13} strokeLinejoin="round">{text}</text>
      <text {...tp} fill={fill}>{text}</text>
    </g>
  );
};

export const Cover: React.FC<SceneProps> = ({W, H}) => {
  const strip = (u: number) => 0.7 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(u * 6), 2);
  // Ved (4 Dec): the case already carries the poster art - no second copy of the poster on the wall.
  // Two heroes only: the real GTA 6 PS5 game case leaning on the PS5 console.
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, background: COL.bg1}}>
      <defs>
        <filter id="cv-glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="cv-back"><stop offset="0" stopColor={COL.pink} stopOpacity="0.30" /><stop offset="0.5" stopColor={COL.ps} stopOpacity="0.16" /><stop offset="1" stopColor={COL.ps} stopOpacity="0" /></radialGradient>
      </defs>
      <Backdrop id="cv" t={40} W={W} H={H} accent={mix(COL.pink, COL.ps, 0.45)} accent2={COL.ps} floorY={1500} pool={{x: 600, y: 1660, rx: 680, ry: 140, o: 0.95}} ceilY={150} />
      {/* a soft wash of the case's colours on the wall behind the two objects */}
      <ellipse cx={560} cy={1100} rx={620} ry={560} fill="url(#cv-back)" />
      {/* the console, big, on the right */}
      <PS5 id="cv-ps5" cx={790} cy={1176} k={2.35} yaw={30} pitch={-2} strip={strip} load={0.6} sweep={0.42} shadow={1} />
      {/* the game, big, leaning against the console */}
      <GameCase id="cv-case" cx={350} cy={1210} w={560} rot={-6} sweep={0.34} />
      <Credit x={40} y={1590} />
      {/* headline: the hook's paradox */}
      <Headline y={392} text="200GB GAME" size={158} fill="#FFFFFF" glow={COL.pink} width={960} />
      <Headline y={552} text="16GB RAM?" size={158} fill={COL.teal} glow={COL.teal} width={830} />
      <text x={540} y={1890} textAnchor="middle" fontFamily={MONO} fontSize={1} fill="#000">.</text>
    </svg>
  );
};
