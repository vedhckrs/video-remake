// kit/cine3d/ios.tsx - code-drawn iOS UI for phone2d.tsx: lock screen (status bar, date + 9:41, Face ID in the Dynamic
// Island, flashlight/camera, home indicator), the unlock slide, and a home screen with widgets and GENERIC tiles
// (no Apple icons, logos or app names). Transparent where the model's real wallpaper shows. Added 29 Nov 2026.
// face_ios - a real-looking iOS display drawn in code for the 3D iPhone (402 x 874 pt box, mapped onto the glass by
// face_phone.tsx). Lock screen (wallpaper, status bar, padlock, date, clock, flashlight + camera, home indicator),
// Face ID in the Dynamic Island (lock -> scanning glyph -> unlocked padlock), the unlock slide-up and a home screen of
// GENERIC tiles (no Apple icons, logos or trademarks). Pure function of t and the Screen state.
import React from 'react';
import {SANS} from '../fonts';
import type {Screen} from './phone2d';
// local helpers (kept here so the kit part has no project imports)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (q: number) => { const x = clamp01(q); return x * x * (3 - 2 * x); };
const GRN = '#34E89E';


export const SW = 402, SH = 874;
const ISL = {x: 201, y: 30, w: 96, h: 30};    // the Dynamic Island (matches the model's pill)

// ---------------------------------------------------------------------------------------------------- glyphs
const Signal: React.FC = () => (
  <svg width={18} height={12} viewBox="0 0 18 12">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.8} y={9 - i * 3} width={3.2} height={3 + i * 3} rx={0.9} fill="#FFF" />)}</svg>
);
const Wifi: React.FC = () => (
  <svg width={16} height={12} viewBox="0 0 16 12">
    <path d="M8 11.6 L5.6 9 A3.5 3.5 0 0 1 10.4 9 Z" fill="#FFF" />
    <path d="M3.6 6.9 A6.4 6.4 0 0 1 12.4 6.9 L11.1 8.3 A4.5 4.5 0 0 0 4.9 8.3 Z" fill="#FFF" />
    <path d="M1.4 4.6 A9.6 9.6 0 0 1 14.6 4.6 L13.3 6 A7.7 7.7 0 0 0 2.7 6 Z" fill="#FFF" />
  </svg>
);
const Battery: React.FC = () => (
  <svg width={27} height={13} viewBox="0 0 27 13">
    <rect x={0.6} y={0.6} width={22.6} height={11.8} rx={3.6} fill="none" stroke="#FFF" strokeOpacity={0.4} strokeWidth={1.1} />
    <rect x={2.4} y={2.4} width={16} height={8.2} rx={2} fill="#FFF" />
    <path d="M24.6 4.3 a2.2 2.2 0 0 1 0 4.4 z" fill="#FFF" fillOpacity={0.45} />
  </svg>
);
const StatusBar: React.FC<{time: boolean}> = ({time}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: 54}}>
    {time ? <div style={{position: 'absolute', left: 46, top: 17, width: 60, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 16.5, color: '#FFF', letterSpacing: -0.2}}>9:41</div> : null}
    <div style={{position: 'absolute', right: 30, top: 20, display: 'flex', gap: 6, alignItems: 'center'}}><Signal /><Wifi /><Battery /></div>
  </div>
);
/** padlock: o = 0 closed .. 1 open (shackle springs up and swings) */
const Padlock: React.FC<{o: number; color: string; size?: number}> = ({o, color, size = 1}) => (
  <svg width={22 * size} height={30 * size} viewBox="-11 -17 22 30" style={{overflow: 'visible'}}>
    <g transform={`translate(${(4.5 * o).toFixed(2)},${(-3 * o).toFixed(2)}) translate(5,0) scale(${(1 - 2 * clamp01(o)).toFixed(3)},1) translate(-5,0)`}>
      <path d="M-5 -1 V-6.5 A5 5 0 0 1 5 -6.5 V-1" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </g>
    <rect x={-8.5} y={-1.5} width={17} height={13} rx={3} fill={color} />
  </svg>
);
/** the Face ID glyph: corner brackets, eyes, nose, smile */
const FaceGlyph: React.FC<{color: string; t: number; k: number}> = ({color, t, k}) => {
  const p = 0.5 + 0.5 * Math.sin(t / 3.2);
  return (
    <svg width={64} height={64} viewBox="-32 -32 64 64">
      <g fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
        {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
          <path key={i} d={`M${sx * 28} ${sy * 12} V${sy * 22} A6 6 0 0 ${sx * sy > 0 ? 1 : 0} ${sx * 22} ${sy * 28} H${sx * 12}`} />
        ))}
        <path d="M-9 -9 V-4 M9 -9 V-4" />
        <path d="M1 -9 V4 H-2" />
        <path d={`M-9 11 Q0 ${(17 + 2 * k * p).toFixed(1)} 9 11`} />
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------- wallpaper
// The wallpaper is Apple's own, on the model's display (3D). This layer only tints it: the green Face ID wash, and
// the iOS dim behind the home screen.
const WallTint: React.FC<{green: number; home: number}> = ({green, home}) => (
  <>
    {home > 0.005 ? <div style={{position: 'absolute', inset: 0, background: `rgba(6,8,20,${(0.3 * home).toFixed(3)})`}} /> : null}
    {green > 0.005 ? <div style={{position: 'absolute', left: -100, top: -60, width: 600, height: 520, borderRadius: '50%', opacity: green * 0.55, background: `radial-gradient(circle, ${GRN} 0%, rgba(52,232,158,0) 65%)`}} /> : null}
  </>
);

// ------------------------------------------------------------------------------------------------ lock screen
const Round: React.FC<{x: number; children: React.ReactNode}> = ({x, children}) => (
  <div style={{position: 'absolute', left: x - 25, top: 766, width: 50, height: 50, borderRadius: 25, background: 'rgba(20,22,40,0.42)', boxShadow: 'inset 0 0 0 0.6px rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
);
const Flashlight: React.FC = () => (
  <svg width={22} height={26} viewBox="0 0 22 26" fill="none" stroke="#FFF" strokeWidth={1.8} strokeLinejoin="round">
    <path d="M5 2 H17 V6 L14 11 V23 A1.5 1.5 0 0 1 12.5 24.5 H9.5 A1.5 1.5 0 0 1 8 23 V11 L5 6 Z" />
    <path d="M5 6 H17" /><circle cx={11} cy={15} r={1.4} fill="#FFF" />
  </svg>
);
const CameraGlyph: React.FC = () => (
  <svg width={26} height={22} viewBox="0 0 26 22" fill="none" stroke="#FFF" strokeWidth={1.8} strokeLinejoin="round">
    <path d="M3 6.5 A2 2 0 0 1 5 4.5 H8.5 L10.5 2 H15.5 L17.5 4.5 H21 A2 2 0 0 1 23 6.5 V17.5 A2 2 0 0 1 21 19.5 H5 A2 2 0 0 1 3 17.5 Z" />
    <circle cx={13} cy={12} r={4.4} />
  </svg>
);
const LockScreen: React.FC<{s: Screen; t: number}> = ({s, t}) => {
  const o = clamp01(s.open), g = clamp01(s.green), col = g > 0.02 ? `rgba(${Math.round(255 - 203 * g)},${Math.round(255 - 23 * g)},${Math.round(255 - 97 * g)},1)` : '#FFF';
  const hint = smooth((o - 0.4) / 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: SANS, color: '#FFF'}}>
      <StatusBar time={false} />
      <div style={{position: 'absolute', left: SW / 2 - 11, top: 62}}><Padlock o={o} color={col} /></div>
      <div style={{position: 'absolute', left: 0, top: 104, width: SW, textAlign: 'center', fontWeight: 600, fontSize: 20, opacity: 0.88, letterSpacing: 0.1}}>Sunday, 29 November</div>
      <div style={{position: 'absolute', left: 0, top: 118, width: SW, textAlign: 'center', fontWeight: 700, fontSize: 108, letterSpacing: -4, lineHeight: '120px', opacity: 0.94,
        textShadow: '0 2px 18px rgba(0,0,0,0.18)'}}>9:41</div>
      {s.label ? <div style={{position: 'absolute', left: 0, top: 262, width: SW, textAlign: 'center', fontWeight: 500, fontSize: 17, opacity: 0.8}}>{s.label}</div> : null}
      <Round x={70}><Flashlight /></Round>
      <Round x={SW - 70}><CameraGlyph /></Round>
      <div style={{position: 'absolute', left: 0, top: 828, width: SW, textAlign: 'center', fontWeight: 500, fontSize: 14.5, opacity: 0.85 * hint, transform: `translateY(${(4 * Math.sin(t / 9)) * hint}px)`}}>Swipe up to open</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ home screen
const TILES: {a: string; b: string; g: number; n: string}[] = [
  {a: '#5AC8FA', b: '#1F6FE5', g: 0, n: 'Orbit'}, {a: '#FFD36B', b: '#FF9F1C', g: 1, n: 'Tempo'}, {a: '#7BE38B', b: '#1DB954', g: 2, n: 'Relay'}, {a: '#FF8A80', b: '#E5394D', g: 3, n: 'Pulse'},
  {a: '#B79CFF', b: '#6E4BEA', g: 4, n: 'Prism'}, {a: '#F5F6FA', b: '#C9CDD8', g: 5, n: 'Ledger'}, {a: '#5EF0E0', b: '#0FA3B1', g: 6, n: 'Drift'}, {a: '#FFB4D0', b: '#F0569A', g: 7, n: 'Bloom'},
  {a: '#3A3D4A', b: '#15161C', g: 2, n: 'Lumen'}, {a: '#9BE15D', b: '#00B36B', g: 0, n: 'Nimbus'}, {a: '#FFC371', b: '#FF5F6D', g: 6, n: 'Spark'}, {a: '#6DD5FA', b: '#2980B9', g: 3, n: 'Atlas'},
  {a: '#F7971E', b: '#E8590C', g: 4, n: 'Quill'}, {a: '#C3CFE2', b: '#7F8CA6', g: 1, n: 'Vault'}, {a: '#A18CD1', b: '#FBC2EB', g: 7, n: 'Echo'}, {a: '#43E97B', b: '#14A085', g: 5, n: 'Haven'},
];
const DOCK = [{a: '#7BE38B', b: '#1DB954', g: 8}, {a: '#5AC8FA', b: '#1F6FE5', g: 9}, {a: '#F5F6FA', b: '#C9CDD8', g: 10}, {a: '#FF8A80', b: '#E5394D', g: 11}];
const Glyph: React.FC<{g: number; dark: boolean}> = ({g, dark}) => {
  const c = dark ? '#2A2D38' : '#FFF', p = {fill: 'none', stroke: c, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const k = g % 12;
  return (
    <svg width={64} height={64} viewBox="-32 -32 64 64">
      {k === 0 ? <><circle r={13} {...p} /><ellipse rx={20} ry={7} {...p} transform="rotate(-25)" /></> : null}
      {k === 1 ? <path d="M-14 8 V-4 M-5 8 V-14 M4 8 V-8 M13 8 V0" {...p} strokeWidth={4.5} /> : null}
      {k === 2 ? <path d="M-15 -8 H9 L4 -13 M15 8 H-9 L-4 13" {...p} /> : null}
      {k === 3 ? <path d="M-17 2 H-9 L-4 -10 L3 13 L8 2 H17" {...p} /> : null}
      {k === 4 ? <path d="M0 -15 L14 10 H-14 Z" {...p} /> : null}
      {k === 5 ? <><rect x={-13} y={-14} width={26} height={28} rx={4} {...p} /><path d="M-7 -5 H7 M-7 2 H7 M-7 9 H2" {...p} strokeWidth={2.4} /></> : null}
      {k === 6 ? <path d="M-16 -2 Q-8 -10 0 -2 T16 -2 M-16 7 Q-8 -1 0 7 T16 7" {...p} /> : null}
      {k === 7 ? <path d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z" fill={c} /> : null}
      {k === 8 ? <path d="M-12 -12 H12 A4 4 0 0 1 16 -8 V5 A4 4 0 0 1 12 9 H-2 L-9 15 V9 H-12 A4 4 0 0 1 -16 5 V-8 A4 4 0 0 1 -12 -12 Z" fill={c} /> : null}
      {k === 9 ? <><circle r={15} {...p} /><path d="M6 -6 L-3 -3 L-6 6 L3 3 Z" fill={c} /></> : null}
      {k === 10 ? <><circle cx={-9} cy={-9} r={5} fill={c} /><circle cx={9} cy={-9} r={5} fill={c} /><circle cx={-9} cy={9} r={5} fill={c} /><circle cx={9} cy={9} r={5} fill={c} /></> : null}
      {k === 11 ? <path d="M-6 -14 V8 A5 5 0 1 1 -11 3 M-6 -14 L12 -17 V5 A5 5 0 1 1 7 0" {...p} /> : null}
    </svg>
  );
};
const Tile: React.FC<{a: string; b: string; g: number; x: number; y: number; n?: string}> = ({a, b, g, x, y, n}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 64}}>
    <div style={{width: 64, height: 64, borderRadius: 15, background: `linear-gradient(160deg,${a},${b})`, boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.25), 0 2px 6px rgba(0,0,0,0.25)', overflow: 'hidden'}}>
      <Glyph g={g} dark={a === '#F5F6FA' || a === '#C3CFE2'} />
    </div>
    {n ? <div style={{marginTop: 5, width: 64, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 11.5, color: '#FFF', opacity: 0.95, textShadow: '0 1px 3px rgba(0,0,0,0.35)'}}>{n}</div> : null}
  </div>
);
const COLX = [27, 120, 218, 311];   // 4-column iOS grid
const HomeScreen: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, fontFamily: SANS, color: '#FFF'}}>
    <StatusBar time />
    {/* two widgets on the first row */}
    <div style={{position: 'absolute', left: 27, top: 72, width: 157, height: 157, borderRadius: 22, background: 'rgba(250,250,255,0.92)', color: '#16171D', padding: '14px 16px', boxSizing: 'border-box'}}>
      <div style={{fontWeight: 700, fontSize: 13, color: '#E5394D', letterSpacing: 0.4}}>SUNDAY</div>
      <div style={{fontWeight: 400, fontSize: 52, lineHeight: '58px', letterSpacing: -2}}>29</div>
      <div style={{marginTop: 8, fontWeight: 600, fontSize: 12.5}}>Design review</div>
      <div style={{fontWeight: 400, fontSize: 12, opacity: 0.55}}>10:30 - 11:15</div>
    </div>
    <div style={{position: 'absolute', left: 218, top: 72, width: 157, height: 157, borderRadius: 22, background: 'linear-gradient(170deg,#3E7BE8,#1C3F99)', padding: '14px 16px', boxSizing: 'border-box'}}>
      <div style={{fontWeight: 600, fontSize: 14}}>Bengaluru</div>
      <div style={{fontWeight: 300, fontSize: 46, lineHeight: '52px', letterSpacing: -1}}>21°</div>
      <svg width={26} height={20} viewBox="0 0 26 20" style={{marginTop: 10}}><circle cx={9} cy={8} r={6} fill="#FFD36B" /><path d="M8 18 H21 A4.5 4.5 0 0 0 19 9.6 A6 6 0 0 0 8 12 A3 3 0 0 0 8 18 Z" fill="#FFF" /></svg>
      <div style={{fontWeight: 600, fontSize: 12}}>Partly cloudy</div>
    </div>
    {TILES.map((d, i) => <Tile key={i} {...d} x={COLX[i % 4]} y={258 + Math.floor(i / 4) * 98} />)}
    {/* page dots + search pill + dock */}
    <div style={{position: 'absolute', left: SW / 2 - 44, top: 664, width: 88, height: 28, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 12.5, fontWeight: 600}}>
      <svg width={11} height={11} viewBox="0 0 11 11"><circle cx={4.6} cy={4.6} r={3.6} fill="none" stroke="#FFF" strokeWidth={1.6} /><path d="M7.4 7.4 L10 10" stroke="#FFF" strokeWidth={1.6} strokeLinecap="round" /></svg>Search
    </div>
    <div style={{position: 'absolute', left: 0, top: 702, width: SW, display: 'flex', justifyContent: 'center', gap: 8}}>
      {[1, 0.4, 0.4].map((a, i) => <div key={i} style={{width: 6.5, height: 6.5, borderRadius: 4, background: '#FFF', opacity: a}} />)}
    </div>
    <div style={{position: 'absolute', left: 12, top: 760, width: SW - 24, height: 92, borderRadius: 36, background: 'rgba(255,255,255,0.2)', boxShadow: 'inset 0 0 0 0.6px rgba(255,255,255,0.2)'}} />
    {DOCK.map((d, i) => <Tile key={i} {...d} x={COLX[i]} y={774} />)}
  </div>
);

// ---------------------------------------------------------------------------------------------- the display
export const IOSScreen: React.FC<{s: Screen; t: number}> = ({s, t}) => {
  const on = clamp01(s.on), sl = clamp01(s.slide), g = clamp01(s.green), o = clamp01(s.open);
  const lockY = -sl * SH * 0.9, homeK = smooth(sl);
  // Face ID in the island: scanning while the dots fire, the unlocked padlock once it knows you
  const scan = clamp01(s.fire * 1.6) * (1 - g), done = clamp01(4 * g * (1 - g)) * (1 - sl);
  const e = smooth(Math.max(scan, done) * 1.4);
  const iw = ISL.w + (122 - ISL.w) * e, ih = ISL.h + (80 - ISL.h) * e;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, overflow: 'hidden'}}>
      {/* display brightness: 0 = black glass over the model's wallpaper */}
      {on < 0.999 ? <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 1 - on}} /> : null}
      <div style={{position: 'absolute', inset: 0, opacity: on}}>
        <WallTint green={g * (1 - homeK)} home={homeK} />
        {homeK > 0.005 ? (
          <div style={{position: 'absolute', inset: 0, opacity: homeK, transform: `scale(${(1.12 - 0.12 * homeK).toFixed(4)})`, transformOrigin: '50% 60%'}}><HomeScreen /></div>
        ) : null}
        {sl < 0.995 ? (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - smooth(sl / 0.8), transform: `translateY(${lockY.toFixed(2)}px)`}}><LockScreen s={s} t={t} /></div>
        ) : null}
        {/* the island (the 3D model draws its own pill on top; this is the expansion under it) */}
        {e > 0.01 ? (
          <div style={{position: 'absolute', left: ISL.x - iw / 2, top: ISL.y - ISL.h / 2, width: iw, height: ih, borderRadius: Math.min(ih, iw) / 2 - 8 * e, background: '#000'}}>
            <div style={{position: 'absolute', left: iw / 2 - 32, top: ih - 58, transform: 'scale(0.66)', opacity: smooth((e - 0.6) / 0.4) * (1 - smooth(done * 2 + g)) * (0.75 + 0.25 * Math.sin(t / 2.4))}}><FaceGlyph color="#FFF" t={t} k={1} /></div>
            <div style={{position: 'absolute', left: iw / 2 - 11, top: ih - 38, opacity: smooth((e - 0.6) / 0.4) * smooth(done * 2 + g), transform: 'scale(1.1)', transformOrigin: '50% 50%'}}><Padlock o={o} color={GRN} /></div>
          </div>
        ) : null}
        <div style={{position: 'absolute', left: SW / 2 - 70, top: SH - 9, width: 140, height: 5, borderRadius: 3, background: '#FFF', opacity: 0.92}} />
      </div>
    </div>
  );
};
