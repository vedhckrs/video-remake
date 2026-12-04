// GROUP city - shared world: one original neon night city seen from above with a 2.5D tilt.
// World units = px at zoom 1. x = east, y = south (the player drives north = up the screen).
// Projection: the ground plane is affine (scale z, z * TILT); anything with height h is scaled away from a fixed
// vanishing point by 1 + h * z / DCAM and lifted by h * z * LIFT -> roofs lean and parallax as the camera moves.
// Everything is a pure function of the camera + t. Ids are prefixed with the scene id.
import React from 'react';
import {alpha, mix, shade, tint} from '../../../src/kit/explainer/tokens';

export const SW = 1080, SH = 1920;
export const BG0 = '#04060B', BG1 = '#0A1222';
export const COL = {ps: '#2F8CFF', cpu: '#62C8FF', gpu: '#35E08A', mem: '#8FA3B8', ssd: '#B79BFF', amber: '#FF9A3D', red: '#FF4D3D',
  pink: '#FF4FA3', orange: '#FFB03D', teal: '#2EE6D6'} as const;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const smoother = (x: number) => { const c = clamp01(x); return c * c * c * (c * (c * 6 - 15) + 10); };
/** integral of smoother from 0 to x (x in ramp units): distance of a car that eases up to speed 1 over 1 unit */
export const smootherInt = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 0.5 + (x - 1); return x * x * x * x * (x * x - 3 * x + 2.5); };
export const rnd = (s: number) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const f1 = (n: number) => n.toFixed(1);

// ---- camera / projection ------------------------------------------------------------------------------------
export type Cam = {x: number; y: number; z: number; fx: number; fy: number};
export const TILT = 0.82, LIFT = 0.5, DCAM = 1250, VPX = 540, VPY = 1250;
export const gX = (c: Cam, x: number) => c.fx + (x - c.x) * c.z;
export const gY = (c: Cam, y: number) => c.fy + (y - c.y) * c.z * TILT;
export const pH = (c: Cam, x: number, y: number, h: number): [number, number] => {
  const X = gX(c, x), Y = gY(c, y), k = 1 + (h * c.z) / DCAM;
  return [VPX + (X - VPX) * k, VPY + (Y - VPY) * k - h * c.z * LIFT];
};

// ---- city layout -------------------------------------------------------------------------------------------------
export const BW = 620, BD = 760, AVE = 620, ST = 360, PX = BW + AVE, PY = BD + ST, NCOL = 4, NROW = 7;
export const AX = [930, 2170, 3410, 4650];          // avenue centre lines (the last one is the ocean drive)
export const LAND = {x: -170, y: -170, w: 5320, h: 7820};   // island: x -170..5150, y -170..7650
export const PROM_X = 4890, BEACH_X = 5010, SHORE_X = 5150;
export const streetY = (r: number) => r * PY + BD + ST / 2;   // centre line of the street south of block row r

type Sty = {wall: string; side: string; roof: string; acc: string};
const STY: Sty[] = [
  {wall: '#2E1D40', side: '#1C1129', roof: '#1B1A2C', acc: COL.pink},
  {wall: '#12333F', side: '#0A1F28', roof: '#15222E', acc: COL.teal},
  {wall: '#3A2A22', side: '#231813', roof: '#221E22', acc: COL.orange},
  {wall: '#1F2B4A', side: '#131B31', roof: '#182136', acc: '#8FC2FF'},
  {wall: '#3D2134', side: '#261421', roof: '#211827', acc: COL.orange},
  {wall: '#1B2F3A', side: '#101D25', roof: '#1A2530', acc: COL.pink},
  {wall: '#2A2440', side: '#19152A', roof: '#1E1D30', acc: COL.teal},
];
const WARM = '#FFD79A';

export type Bld = {i: number; x: number; y: number; w: number; d: number; h: number; st: number; seed: number; cx: number; cy: number;
  c: number; r: number; face: -1 | 1; roof: number; trim: boolean; sign: boolean};
export const BLDS: Bld[] = (() => {
  const out: Bld[] = [];
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) {
    if (c === 0 && (r === 3 || r === 5)) continue;      // stadium + park (only ever seen on the map)
    const bx = c * PX, by = r * PY, s = c * 17.3 + r * 31.7 + 3;
    const split = Math.round(BW * (0.42 + 0.16 * rnd(s)));
    const cols: [number, number, -1 | 1][] = [[bx + 12, bx + split - 10, -1], [bx + split + 10, bx + BW - 12, 1]];
    cols.forEach(([x0, x1, face], ci) => {
      const n = rnd(s + ci * 3.3 + 1) > 0.42 ? 3 : 2;
      const cuts = n === 2 ? [0, 0.4 + 0.2 * rnd(s + ci * 5.1), 1] : [0, 0.28 + 0.09 * rnd(s + ci * 5.1), 0.62 + 0.1 * rnd(s + ci * 7.9), 1];
      for (let k = 0; k < n; k++) {
        const y0 = by + 12 + cuts[k] * (BD - 24) + (k ? 10 : 0), y1 = by + 12 + cuts[k + 1] * (BD - 24) - (k < n - 1 ? 10 : 0);
        const seed = s * 7.1 + ci * 13.7 + k * 29.3;
        const tower = rnd(seed + 9) > 0.86;
        const h = Math.round(110 + 250 * Math.pow(rnd(seed + 1), 1.3) + (tower ? 190 : 0));
        out.push({i: out.length, x: x0, y: y0, w: x1 - x0, d: y1 - y0, h, st: Math.floor(rnd(seed + 2) * STY.length), seed, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2,
          c, r, face, roof: ((v) => (v === 2 && !tower ? 0 : v))(Math.floor(rnd(seed + 3) * 10)), trim: rnd(seed + 4) > 0.38, sign: rnd(seed + 5) > 0.45});
      }
    });
  }
  return out;
})();

// palms + lamps along the avenue sidewalks (both sides of every block)
export type Prop = {x: number; y: number; kind: 'palm' | 'lamp'; side: -1 | 1; seed: number; c: number};
export const PROPS: Prop[] = (() => {
  const out: Prop[] = [];
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) for (const side of [-1, 1] as const) {
    if (side === -1 && c === 0) continue;
    const bx = c * PX, by = r * PY, ex = side === 1 ? bx + BW : bx;
    [95, 285, 475, 665].forEach((o, k) => out.push({x: ex + side * 40, y: by + o, kind: 'palm', side, seed: c * 11 + r * 7 + k * 3 + side, c}));
    [190, 570].forEach((o, k) => out.push({x: ex + side * 24, y: by + o, kind: 'lamp', side, seed: c * 5 + r * 3 + k + side, c}));
  }
  // promenade palms (ocean side)
  for (let y = 60; y < 7480; y += 210) out.push({x: PROM_X + 62, y, kind: 'palm', side: -1, seed: y * 0.37, c: 9});
  return out;
})();

// pedestrians: small dots walking along the avenue sidewalks
export type Ped = {x: number; y: number; v: number; col: string; i: number};
const PEDCOL = ['#F2E6D8', COL.orange, COL.pink, '#9FD8FF', '#FFE08A', '#C9F5EE'];
export const PEDS: Ped[] = (() => {
  const out: Ped[] = [];
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) for (const side of [-1, 1] as const) {
    if (side === -1 && c === 0) continue;
    const bx = c * PX, by = r * PY, ex = side === 1 ? bx + BW : bx;
    for (let k = 0; k < 4; k++) {
      const s = c * 13.1 + r * 5.7 + side * 2.3 + k * 9.1;
      out.push({x: ex + side * (14 + 44 * rnd(s)), y: by + 40 + (BD - 80) * ((k + rnd(s + 1)) / 4), v: (rnd(s + 2) > 0.5 ? 1 : -1) * (0.7 + 0.9 * rnd(s + 3)),
        col: PEDCOL[Math.floor(rnd(s + 4) * PEDCOL.length)], i: out.length});
    }
  }
  return out;
})();
export const pedPos = (p: Ped, t: number): [number, number] => [p.x + 3 * Math.sin(t * 0.11 + p.i), p.y + p.v * t];

// ---- small art ---------------------------------------------------------------------------------------------------
const frond = (n: number, half: number, rr: number, seed: number) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.25 * rnd(i + seed), r = rr * (0.8 + 0.2 * rnd(i * 3 + seed));
    d += `M0 0L${f1(Math.cos(a - half) * r * 0.55 * 100)} ${f1(Math.sin(a - half) * r * 0.55 * 100)}L${f1(Math.cos(a) * r * 100)} ${f1(Math.sin(a) * r * 100)}L${f1(Math.cos(a + half) * r * 0.55 * 100)} ${f1(Math.sin(a + half) * r * 0.55 * 100)}Z`;
  }
  return d;
};
const FROND = frond(9, 0.34, 1, 1), FROND_HI = frond(9, 0.13, 0.9, 1);   // in units of 1/100 (scale by r / 100)

export type CarKind = 'player' | 'sedan' | 'van' | 'taxi' | 'police';
export type CarDraw = {key: string; x: number; y: number; a: number; kind: CarKind; col: string; o?: number; streak?: number; lights?: number; brake?: number; /** draw scale (hero car on the map scenes) */ s?: number};
export const CARCOLS = ['#E9EEF5', COL.orange, COL.pink, '#3D5BFF', '#F6D25C', '#9AA7B8', '#39445C', COL.teal];

const BODY: Record<CarKind, string> = {
  player: 'M0 -116C26 -116 44 -112 48 -92C53 -76 53 -60 50 -30C48 -5 50 20 54 52C56 78 54 100 46 110C30 116 -30 116 -46 110C-54 100 -56 78 -54 52C-50 20 -48 -5 -50 -30C-53 -60 -53 -76 -48 -92C-44 -112 -26 -116 0 -116Z',
  sedan: 'M0 -110C30 -110 46 -106 48 -84L50 84C50 102 40 110 0 110C-40 110 -50 102 -50 84L-48 -84C-46 -106 -30 -110 0 -110Z',
  taxi: 'M0 -110C30 -110 46 -106 48 -84L50 84C50 102 40 110 0 110C-40 110 -50 102 -50 84L-48 -84C-46 -106 -30 -110 0 -110Z',
  police: 'M0 -114C30 -114 46 -110 49 -86L51 86C51 104 40 112 0 112C-40 112 -51 104 -51 86L-49 -86C-46 -110 -30 -114 0 -114Z',
  van: 'M-40 -120L40 -120C50 -120 54 -112 54 -100L54 104C54 114 48 120 38 120L-38 120C-48 120 -54 114 -54 104L-54 -100C-54 -112 -50 -120 -40 -120Z',
};
const GLASS: Record<CarKind, string> = {
  player: 'M-36 -34C-20 -46 20 -46 36 -34L40 30C38 58 30 70 24 74L-24 74C-30 70 -38 58 -40 30Z',
  sedan: 'M-38 -46C-20 -54 20 -54 38 -46L41 58C30 68 -30 68 -41 58Z',
  taxi: 'M-38 -46C-20 -54 20 -54 38 -46L41 58C30 68 -30 68 -41 58Z',
  police: 'M-39 -48C-20 -56 20 -56 39 -48L42 60C30 70 -30 70 -42 60Z',
  van: 'M-46 -100C-30 -106 30 -106 46 -100L46 -66L-46 -66Z',
};

/** One car, drawn in ground space (y squashed by TILT), cabin lifted a little so it reads as a volume. */
export const CarEl: React.FC<{id: string; cam: Cam; c: CarDraw; t: number}> = ({id, cam, c, t}) => {
  const z = cam.z * (c.s ?? 1), X = gX(cam, c.x), Y = gY(cam, c.y), o = c.o ?? 1;
  if (o <= 0.01 || Y < -180 || Y > SH + 180 || X < -180 || X > SW + 180) return null;
  const k = c.kind, col = c.col, lift = k === 'van' ? 20 : 11, pl = k === 'player';
  const gid = `${id}-cb-${col.replace('#', '')}`;
  const lights = c.lights ?? 1, st = c.streak ?? 0;
  const flashA = Math.floor(t / 4) % 2 === 0, chase = Math.floor(t / 1.34) % 3;
  return (
    <g transform={`translate(${f1(X)} ${f1(Y)}) scale(${z.toFixed(4)} ${(z * TILT).toFixed(4)})`} opacity={o}>
      <g transform={`rotate(${c.a})`}>
        {/* light pools on the wet road */}
        {lights > 0.02 ? <ellipse cx={0} cy={-232} rx={120} ry={150} fill={`url(#${id}-pool-w)`} opacity={0.5 * lights} /> : null}
        <ellipse cx={0} cy={150} rx={74} ry={46} fill={`url(#${id}-pool-${pl ? 'p' : 'a'})`} opacity={0.42 + 0.3 * (c.brake ?? 0)} />
        {k === 'police' ? (
          <g>
            <rect x={-200} y={-90} width={140} height={190} rx={40} fill={`url(#${id}-pool-r)`} opacity={flashA ? 0.5 : 0.08} />
            <rect x={60} y={-90} width={140} height={190} rx={40} fill={`url(#${id}-pool-b)`} opacity={flashA ? 0.08 : 0.5} />
          </g>
        ) : null}
        {st > 0.02 ? [-44, -24, 0, 24, 44, -60, 60].map((sx, i) => {
          const len = (150 + 330 * rnd(i * 3.7)) * st * (0.72 + 0.28 * Math.sin(t * 1.1 + i * 2.1)), w = i > 4 ? 6 : 8 + 5 * rnd(i);
          return <rect key={i} x={sx - w / 2} y={112 + 16 * rnd(i * 9)} width={w} height={Math.max(1, len)} rx={w / 2} fill={`url(#${id}-streak)`} opacity={(i > 4 ? 0.35 : 0.6) * st} />;
        }) : null}
        <path d={BODY[k]} transform="translate(11 15) scale(1.03)" fill="#000" opacity={0.5} />
        <path d="M-60 -92h14v42h-14zM46 -92h14v42h-14zM-61 46h14v46h-14zM47 46h14v46h-14z" fill="#05070B" />
        <path d={BODY[k]} fill={`url(#${gid})`} stroke={shade(col, 0.35)} strokeWidth={1.5} />
        {pl ? <path d="M-26 -88h13v28h-13zM13 -88h13v28h-13z" fill={shade(col, 0.32)} /> : null}
        {pl ? <path d="M-3 -110L3 -110L5 -50L-5 -50Z" fill="#FFFFFF" opacity={0.2} /> : null}
        {/* head lights + tail lights (emissive parts) */}
        <path d={pl ? 'M-45 -102L-22 -111L-22 -103L-43 -95ZM45 -102L22 -111L22 -103L43 -95Z' : k === 'van' ? 'M-48 -119h22v7h-22zM26 -119h22v7h-22z' : 'M-44 -104L-24 -109L-24 -102L-44 -97ZM44 -104L24 -109L24 -102L44 -97Z'}
          fill="#F5FBFF" opacity={0.55 + 0.45 * lights} />
        {pl ? <rect x={-50} y={88} width={100} height={11} rx={5} fill={shade(col, 0.38)} /> : null}
        <path d={pl ? 'M-42 104h84v7h-84z' : k === 'van' ? 'M-50 112h20v7h-20zM30 112h20v7h-20z' : 'M-46 101h26v7h-26zM20 101h26v7h-26z'} fill={pl ? COL.pink : COL.amber} />
        {k === 'taxi' ? <path d="M-50 -20h100v8h-100zM-50 30h100v8h-100z" fill="#12151C" opacity={0.7} /> : null}
        {k === 'police' ? <path d="M-47 -100C-44 -110 -30 -113 0 -113C30 -113 44 -110 47 -100L48 -54L-48 -54ZM-50 68L50 68L50 86C50 103 40 110 0 110C-40 110 -50 103 -50 86Z" fill="#11151D" /> : null}
        <ellipse cx={-57} cy={-30} rx={8} ry={5} fill={shade(col, 0.6)} />
        <ellipse cx={57} cy={-30} rx={8} ry={5} fill={shade(col, 0.6)} />
      </g>
      {/* cabin, lifted */}
      <g transform={`translate(0 ${-lift}) rotate(${c.a})`}>
        {k === 'van' ? <rect x={-48} y={-70} width={96} height={182} rx={10} fill={tint(col, 0.12)} stroke={shade(col, 0.5)} strokeWidth={1.5} /> : null}
        <path d={GLASS[k]} fill={`url(#${id}-glass)`} stroke="#02060A" strokeWidth={1.5} />
        {k !== 'van' ? <rect x={-31} y={pl ? -12 : -22} width={62} height={pl ? 54 : 62} rx={10} fill={k === 'police' ? '#F4F7FB' : shade(col, 0.82)} /> : null}
        {k !== 'van' ? <rect x={-25} y={pl ? -8 : -18} width={16} height={pl ? 46 : 54} rx={7} fill="#FFFFFF" opacity={0.22} /> : null}
        <path d={k === 'van' ? 'M-40 -98L-12 -102L-22 -72L-42 -70Z' : 'M-32 -34L-6 -42L-16 -18L-34 -16Z'} fill="#FFFFFF" opacity={0.2} />
        {k === 'taxi' ? <rect x={-14} y={2} width={28} height={12} rx={3} fill="#FFE9A8" /> : null}
        {k === 'police' ? (
          <g transform="translate(0 -6)">
            <rect x={-48} y={-6} width={96} height={26} rx={6} fill="#0A0D13" stroke="#3A4354" strokeWidth={1.5} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const left = i < 3, on = left === flashA, hot = on && (left ? i : i - 3) === chase;
              return <rect key={i} x={-44 + i * 15} y={-2} width={13} height={18} rx={3} fill={left ? COL.red : COL.ps} opacity={hot ? 1 : on ? 0.8 : 0.18} />;
            })}
          </g>
        ) : null}
      </g>
    </g>
  );
};

// ---- buildings ---------------------------------------------------------------------------------------------------
const q = (a: [number, number], b: [number, number], c: [number, number], d: [number, number]) =>
  `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}L${f1(c[0])} ${f1(c[1])}L${f1(d[0])} ${f1(d[1])}Z`;

const RoofBits: React.FC<{b: Bld; s: Sty; id: string; t: number; on: number}> = ({b, s, id, t, on}) => {
  const w = b.w, d = b.d, v = b.roof, r = (n: number) => rnd(b.seed + n);
  const bits: React.ReactNode[] = [];
  bits.push(<rect key="mb" x={0} y={0} width={w} height={d} fill={`url(#${id}-roofpat)`} opacity={0.5} />,
    <rect key="in" x={12} y={12} width={w - 24} height={d - 24} fill="none" stroke="#000" strokeOpacity={0.36} strokeWidth={5} />);
  // stair head + vents on most roofs
  const sx = r(60) > 0.5 ? 24 : w - 78, sy = r(61) > 0.5 ? 24 : d - 66;
  if (v !== 2 && v !== 4 && v !== 7) bits.push(<path key="sh" d={`M${f1(sx + 8)} ${f1(sy + 10)}h54v42h-54z`} fill="#000" opacity={0.4} />, <rect key="st" x={sx} y={sy} width={54} height={42} rx={3} fill="#465166" stroke="#1A2130" strokeWidth={3} />,
    <rect key="sd" x={sx + 6} y={sy + 6} width={20} height={30} fill="#262E3E" />);
  if (v === 0 || v === 8) {       // AC plant + ducts
    const n = 3 + Math.floor(r(11) * 3);
    let dd = '', ff = '', sh = '';
    for (let i = 0; i < n; i++) { const x = 30 + r(i + 20) * (w - 120), y = 30 + r(i + 30) * (d - 110); sh += `M${f1(x + 7)} ${f1(y + 9)}h58v46h-58z`; dd += `M${f1(x)} ${f1(y)}h58v46h-58z`; ff += `M${f1(x + 8)} ${f1(y + 8)}h18v30h-18zM${f1(x + 32)} ${f1(y + 8)}h18v30h-18z`; }
    bits.push(<path key="acs" d={sh} fill="#000" opacity={0.4} />, <path key="ac" d={dd} fill="#6A768C" stroke="#1A2130" strokeWidth={3} />, <path key="acf" d={ff} fill="#232B3A" />,
      <path key="dct" d={`M${f1(w * 0.2)} ${f1(d * 0.5)}H${f1(w * 0.8)}v12H${f1(w * 0.2)}z`} fill="#3D485C" opacity={0.9} />);
  }
  if (v === 8) {                  // water tanks
    [0, 1].forEach((i) => { const x = w * (0.3 + 0.4 * i), y = d * (0.3 + 0.4 * r(70 + i)); bits.push(<circle key={`ts${i}`} cx={x + 8} cy={y + 10} r={30} fill="#000" opacity={0.4} />, <circle key={`tk${i}`} cx={x} cy={y} r={30} fill="#7A6652" stroke="#2A2018" strokeWidth={3} />, <circle key={`tc${i}`} cx={x - 7} cy={y - 8} r={13} fill="#A58C70" opacity={0.7} />); });
  }
  if (v === 1) {                  // pool deck
    const pw = Math.min(w - 70, 170), pd = Math.min(d - 70, 110), x = (w - pw) / 2, y = 36 + r(12) * (d - pd - 72);
    bits.push(<rect key="dk" x={x - 18} y={y - 18} width={pw + 36} height={pd + 36} rx={14} fill="#4A4152" stroke="#2A2430" strokeWidth={3} />,
      <rect key="pl" x={x} y={y} width={pw} height={pd} rx={18} fill={`url(#${id}-poolw)`} stroke="#E9FFFD" strokeOpacity={0.5} strokeWidth={3} />,
      <path key="pr" d={`M${f1(x + 14)} ${f1(y + pd * 0.3 + 4 * Math.sin(t * 0.2 + b.i))}h${f1(pw * 0.4)}v5h-${f1(pw * 0.4)}zM${f1(x + pw * 0.45)} ${f1(y + pd * 0.66 + 4 * Math.cos(t * 0.17 + b.i))}h${f1(pw * 0.4)}v5h-${f1(pw * 0.4)}z`} fill="#E6FFFC" opacity={0.65} />,
      <path key="lg" d={[0, 1, 2, 3].map((i) => `M${f1(x + 6 + i * 34)} ${f1(y - 16)}h20v10h-20z`).join('')} fill={COL.pink} opacity={0.85} />);
  }
  if (v === 2) {                  // helipad (towers only)
    const R = Math.min(w, d) * 0.3, cx = w / 2, cy = d / 2;
    bits.push(<circle key="hp" cx={cx} cy={cy} r={R} fill="#262C3A" stroke={COL.orange} strokeWidth={7} />,
      <path key="hh" d={`M${f1(cx - R * 0.36)} ${f1(cy - R * 0.45)}v${f1(R * 0.9)}M${f1(cx + R * 0.36)} ${f1(cy - R * 0.45)}v${f1(R * 0.9)}M${f1(cx - R * 0.36)} ${f1(cy)}h${f1(R * 0.72)}`} stroke="#E9EEF5" strokeWidth={9} fill="none" />,
      <path key="hl" d={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return `M${f1(cx + (R + 16) * Math.cos(a) - 5)} ${f1(cy + (R + 16) * Math.sin(a) - 5)}h10v10h-10z`; }).join('')} fill={COL.orange} opacity={0.3 + 0.7 * (Math.floor(t / 8) % 2)} />);
  }
  if (v === 3) {                  // skylights (emissive)
    let dd = '';
    const n = Math.max(2, Math.floor((w - 60) / 62));
    for (let i = 0; i < n; i++) dd += `M${f1(34 + i * 62)} ${f1(d * 0.3)}h34v${f1(d * 0.4)}h-34z`;
    bits.push(<path key="sk" d={dd} fill={WARM} opacity={0.25 + 0.6 * on} stroke="#1A1410" strokeWidth={3} />);
  }
  if (v === 4) {                  // solar field
    bits.push(<rect key="so" x={28} y={28} width={w - 56} height={d - 56} fill={`url(#${id}-solar)`} stroke="#0B1220" strokeWidth={4} />,
      <path key="sg" d={`M${f1(w * 0.2)} 28L${f1(w * 0.42)} 28L${f1(w * 0.2)} ${f1(d - 28)}L28 ${f1(d - 28)}L28 ${f1(d * 0.7)}Z`} fill="#FFFFFF" opacity={0.07} />);
  }
  if (v === 5) {                  // roof garden with small palms
    bits.push(<rect key="gd" x={26} y={26} width={w - 52} height={d - 52} rx={16} fill="#14352C" stroke="#0A1F1A" strokeWidth={3} />);
    [0, 1, 2, 3].forEach((i) => bits.push(<path key={`gp${i}`} d={FROND} transform={`translate(${f1(54 + r(i + 40) * (w - 108))} ${f1(54 + r(i + 50) * (d - 108))}) scale(0.34)`} fill="#2BA583" />));
  }
  if (v === 6) {                  // big rooftop neon: bars in a frame (no text)
    const fw = w - 70, fh = Math.min(d - 70, 130), x = 35, y = (d - fh) / 2, n = Math.max(3, Math.floor(fw / 44));
    let dd = '';
    for (let i = 0; i < n; i++) { const bh = fh * (0.3 + 0.55 * rnd(b.seed + i * 3.3)); dd += `M${f1(x + 14 + i * ((fw - 28) / n))} ${f1(y + fh - 12 - bh)}h${f1((fw - 28) / n - 10)}v${f1(bh)}h-${f1((fw - 28) / n - 10)}z`; }
    bits.push(<rect key="nf" x={x} y={y} width={fw} height={fh} rx={8} fill="#0B0E16" stroke={s.acc} strokeWidth={5} opacity={0.3 + 0.7 * on} />, <path key="nb" d={dd} fill={s.acc} opacity={(0.25 + 0.7 * on) * (0.85 + 0.15 * Math.sin(t * 0.5 + b.i))} />);
  }
  if (v === 7) {                  // sports court
    const cw2 = w - 60, cd = d - 60;
    bits.push(<rect key="ct" x={30} y={30} width={cw2} height={cd} rx={6} fill="#1E5C66" stroke="#E6F2F5" strokeWidth={4} />,
      <path key="cl" d={`M30 ${f1(30 + cd / 2)}h${f1(cw2)}M${f1(30 + cw2 * 0.25)} 30v${f1(cd)}M${f1(30 + cw2 * 0.75)} 30v${f1(cd)}`} stroke="#E6F2F5" strokeWidth={3.5} fill="none" opacity={0.85} />,
      <circle key="cc" cx={30 + cw2 / 2} cy={30 + cd / 2} r={Math.min(cw2, cd) * 0.14} fill="none" stroke={COL.orange} strokeWidth={4} />);
  }
  if (v === 9) {                  // rooftop bar: deck, tables, a string of lamps
    let tb = '', lm = '';
    for (let i = 0; i < 5; i++) { const x = 44 + r(i + 80) * (w - 88), y = 44 + r(i + 90) * (d - 88); tb += `M${f1(x - 11)} ${f1(y)}a11 11 0 1 0 22 0a11 11 0 1 0 -22 0`; }
    const n = Math.floor((w - 40) / 26);
    for (let i = 0; i < n; i++) lm += `M${f1(20 + i * 26)} ${f1(d * 0.5 + 10 * Math.sin(i * 0.9))}h9v9h-9z`;
    bits.push(<rect key="bd" x={24} y={24} width={w - 48} height={d - 48} rx={8} fill="#4A3628" stroke="#221810" strokeWidth={3} />, <path key="bt" d={tb} fill="#E9DFD0" stroke="#1B1410" strokeWidth={2} />,
      <path key="bl" d={lm} fill={WARM} opacity={0.3 + 0.7 * on} />);
  }
  if (b.trim) bits.push(<rect key="tr" x={4} y={4} width={w - 8} height={d - 8} fill="none" stroke={s.acc} strokeWidth={6} opacity={0.2 + 0.75 * on} />);
  return <>{bits}</>;
};

export const BuildingEl: React.FC<{b: Bld; cam: Cam; L: number; id: string; t: number; hi?: number}> = ({b, cam, L, id, t, hi = 0}) => {
  const z = cam.z, e = smooth(L), hh = b.h * (0.46 + 0.54 * e), s = STY[b.st];
  const X0 = gX(cam, b.x), X1 = gX(cam, b.x + b.w), Y0 = gY(cam, b.y), Y1 = gY(cam, b.y + b.d);
  const P = (X: number, Y: number, v: number): [number, number] => { const k = 1 + (v * hh * z) / DCAM; return [VPX + (X - VPX) * k, VPY + (Y - VPY) * k - v * hh * z * LIFT]; };
  const [RX0, RY0] = P(X0, Y0, 1), [RX1, RY1] = P(X1, Y1, 1);
  if (Math.max(X1, RX1) < -20 || Math.min(X0, RX0) > SW + 20 || Y1 < -10 || RY0 > SH + 10) return null;
  const showS = RY1 < Y1 - 0.5, side = RX1 < X1 - 0.5 ? 1 : RX0 > X0 + 0.5 ? -1 : 0, XE = side === 1 ? X1 : X0, RXE = side === 1 ? RX1 : RX0;
  const dOp = smooth((L - 0.3) / 0.5), wOp = 1 - smooth((L - 0.15) / 0.5);
  const sPoly = q([X0, Y1], [X1, Y1], [RX1, RY1], [RX0, RY1]);
  const ePoly = side ? q([XE, Y0], [XE, Y1], [RXE, RY1], [RXE, RY0]) : '';
  const rw = RX1 - RX0, rd = RY1 - RY0;
  const els: React.ReactNode[] = [];
  if (wOp > 0.01) {
    const nF = Math.max(2, Math.round(b.h / 60)), vs = 3.6 * Math.min(1, z / 0.7);
    let fl = '';
    if (showS && z > 0.26) for (let f = 1; f < nF; f++) { const [ax0, ay0] = P(X0, Y1, f / nF), [ax1, ay1] = P(X1, Y1, f / nF); fl += `M${f1(ax0)} ${f1(ay0)}L${f1(ax1)} ${f1(ay1)}`; }
    els.push(
      <g key="w" opacity={wOp}>
        {side ? <path d={ePoly} fill="#111927" stroke={alpha(COL.mem, 0.4 + 0.5 * hi)} strokeWidth={1.3} strokeLinejoin="round" /> : null}
        {showS ? <path d={sPoly} fill={mix('#1A2436', '#34455F', hi)} stroke={alpha(COL.mem, 0.5 + 0.5 * hi)} strokeWidth={1.3} strokeLinejoin="round" /> : null}
        {fl ? <path d={fl} stroke={alpha(COL.mem, 0.2)} strokeWidth={1} fill="none" /> : null}
        <path d={`M${f1(RX0)} ${f1(RY0)}h${f1(rw)}v${f1(rd)}h${f1(-rw)}Z`} fill={mix(mix('#1F2A3D', '#3D4D6A', rnd(b.seed + 7)), '#5A7096', hi)} stroke={alpha(COL.mem, 0.9 + 0.1 * hi)} strokeWidth={1.8} strokeLinejoin="round" />
        <path d={`M${f1(RX0)} ${f1(RY0)}L${f1(RX1)} ${f1(RY1)}M${f1(RX1)} ${f1(RY0)}L${f1(RX0)} ${f1(RY1)}`} stroke={alpha(COL.mem, 0.3 + 0.4 * hi)} strokeWidth={1.1} fill="none" />
        {/* wireframe vertices: small bright handles on the roof corners */}
        {z > 0.3 ? <path d={[[RX0, RY0], [RX1, RY0], [RX1, RY1], [RX0, RY1]].map(([vx, vy]) => `M${f1(vx - vs)} ${f1(vy - vs)}h${f1(vs * 2)}v${f1(vs * 2)}h${f1(-vs * 2)}z`).join('')} fill="#C6D6EA" stroke="#0A0F18" strokeWidth={1} /> : null}
      </g>,
    );
  }
  if (dOp > 0.01) {
    const fine = z > 0.3, on = smooth((L - 0.8) / 0.2);
    const S = (u: number, v: number) => P(lerp(X0, X1, u), Y1, v), E = (u: number, v: number) => P(XE, lerp(Y0, Y1, u), v);
    const nF = Math.max(2, Math.round(b.h / 46)), nC = Math.max(2, Math.round(b.w / 44)), nD = Math.max(2, Math.round(b.d / 48));
    let strips = '', warm = '', acc = '', eWarm = '', eStrips = '';
    if (showS) {
      acc += q(S(0.04, 0.04), S(0.96, 0.04), S(0.96, 0.72 / nF), S(0.04, 0.72 / nF));           // lit shop front
      for (let f = 1; f < nF; f++) {
        const v0 = (f + 0.26) / nF, v1 = (f + 0.8) / nF;
        strips += q(S(0.04, v0), S(0.96, v0), S(0.96, v1), S(0.04, v1));
        if (fine) for (let c = 0; c < nC; c++) {
          const h = rnd(b.seed + f * 13.1 + c * 7.7);
          if (h > 0.6) { const p = q(S((c + 0.18) / nC, v0), S((c + 0.82) / nC, v0), S((c + 0.82) / nC, v1), S((c + 0.18) / nC, v1)); if (h > 0.9) acc += p; else warm += p; }
        }
      }
      if (b.sign && fine) acc += q(S(0.12, 1 - 0.5 / nF), S(0.88, 1 - 0.5 / nF), S(0.88, 1 - 0.14 / nF), S(0.12, 1 - 0.14 / nF));
    }
    if (side) {
      for (let f = 1; f < nF; f++) {
        const v0 = (f + 0.26) / nF, v1 = (f + 0.8) / nF;
        eStrips += q(E(0.04, v0), E(0.96, v0), E(0.96, v1), E(0.04, v1));
        if (fine) for (let c = 0; c < nD; c++) if (rnd(b.seed + f * 3.9 + c * 17.3 + 5) > 0.68 && !(b.sign && c === Math.floor(nD / 2))) eWarm += q(E((c + 0.2) / nD, v0), E((c + 0.8) / nD, v0), E((c + 0.8) / nD, v1), E((c + 0.2) / nD, v1));
      }
    }
    els.push(
      <g key="d" opacity={dOp}>
        {side ? <path d={ePoly} fill={s.side} stroke="#05080D" strokeWidth={1} /> : null}
        {side && eStrips ? <path d={eStrips} fill="#060A12" opacity={0.75} /> : null}
        {eWarm ? <path d={eWarm} fill={WARM} opacity={0.2 + 0.5 * on} /> : null}
        {side && b.sign && fine ? <path d={q(E((Math.floor(nD / 2) + 0.15) / nD, 0.2), E((Math.floor(nD / 2) + 0.85) / nD, 0.2), E((Math.floor(nD / 2) + 0.85) / nD, 0.94), E((Math.floor(nD / 2) + 0.15) / nD, 0.94))} fill={s.acc} stroke="#05080D" strokeWidth={1.5} opacity={0.25 + 0.7 * on} /> : null}
        {showS ? <path d={sPoly} fill={`url(#${id}-ws${b.st})`} stroke="#05080D" strokeWidth={1} /> : null}
        {strips ? <path d={strips} fill="#070B13" opacity={0.8} /> : null}
        {warm ? <path d={warm} fill={WARM} opacity={0.25 + 0.65 * on} /> : null}
        {acc ? <path d={acc} fill={s.acc} opacity={0.25 + 0.7 * on} /> : null}
        <rect x={RX0} y={RY0} width={rw} height={rd} fill={`url(#${id}-rf${b.st})`} stroke={mix(s.roof, '#B9C8E0', 0.42)} strokeWidth={1.6} />
        {z > 0.24 ? (
          <g transform={`translate(${f1(RX0)} ${f1(RY0)}) scale(${(rw / b.w).toFixed(4)} ${(rd / b.d).toFixed(4)})`}>
            <RoofBits b={b} s={s} id={id} t={t} on={on} />
          </g>
        ) : b.trim ? <rect x={RX0 + 1} y={RY0 + 1} width={rw - 2} height={rd - 2} fill="none" stroke={s.acc} strokeWidth={1.4} opacity={0.2 + 0.7 * on} /> : null}
      </g>,
    );
  }
  return <>{els}</>;
};

// ---- palms, lamps, signals ---------------------------------------------------------------------------------------
const PalmEl: React.FC<{p: Prop; cam: Cam; t: number; o: number}> = ({p, cam, t, o}) => {
  const z = cam.z, hT = 118, [TX, TY] = pH(cam, p.x, p.y, hT), GX = gX(cam, p.x), GY = gY(cam, p.y);
  if (GY < -40 || TY > SH + 70 || TX < -80 || TX > SW + 80) return null;
  const k = 1 + (hT * z) / DCAM, R = (62 + 14 * rnd(p.seed)) * z * k, rot = p.seed * 47 + 3.5 * Math.sin(t * 0.09 + p.seed);
  const warmLit = rnd(p.seed + 2) > 0.5;
  return (
    <g opacity={o}>
      <path d={FROND} transform={`translate(${f1(GX + 22 * z)} ${f1(GY + 26 * z)}) scale(${(R / 100).toFixed(4)} ${((R * TILT) / 100).toFixed(4)}) rotate(${f1(rot)})`} fill="#000" opacity={0.3} />
      <path d={`M${f1(GX)} ${f1(GY)}L${f1(TX)} ${f1(TY)}`} stroke="#4A382E" strokeWidth={Math.max(2, 10 * z)} strokeLinecap="round" />
      <g transform={`translate(${f1(TX)} ${f1(TY)}) scale(${(R / 100).toFixed(4)} ${((R * 0.9) / 100).toFixed(4)}) rotate(${f1(rot)})`}>
        <path d={FROND} fill="#0F4A3E" stroke="#072A24" strokeWidth={2.5} />
        <path d={FROND_HI} fill={warmLit ? '#49C49A' : '#2FB7A0'} />
        <circle r={9} fill="#6B4A32" />
      </g>
    </g>
  );
};
const LampEl: React.FC<{p: Prop; cam: Cam; o: number}> = ({p, cam, o}) => {
  const z = cam.z, [BX, BY] = [gX(cam, p.x), gY(cam, p.y)], [TX, TY] = pH(cam, p.x, p.y, 130), [HX, HY] = pH(cam, p.x + p.side * 74, p.y, 130);
  if (BY < -30 || TY > SH + 30 || TX < -60 || TX > SW + 60) return null;
  return (
    <g opacity={o}>
      <path d={`M${f1(BX)} ${f1(BY)}L${f1(TX)} ${f1(TY)}L${f1(HX)} ${f1(HY)}`} stroke="#3C4658" strokeWidth={Math.max(1.5, 5 * z)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={HX - 13 * z} y={HY - 6 * z} width={26 * z} height={12 * z} rx={4 * z} fill="#FFF0CF" stroke="#2A3140" strokeWidth={1} />
    </g>
  );
};
/** signal mast on the far side of an intersection of the avenue `ax`; go: 0 = stop (pink), 0.5 = amber, 1 = go (teal) */
const SignalEl: React.FC<{ax: number; r: number; cam: Cam; go: number}> = ({ax, r, cam, go}) => {
  const z = cam.z, y = r * PY + BD + 28, h = 150;
  const [PX0, PY0] = [gX(cam, ax + 268), gY(cam, y)], [TX, TY] = pH(cam, ax + 268, y, h), [AX1, AY1] = pH(cam, ax + 30, y, h);
  if (PY0 < -40 || TY > SH) return null;
  const st = go < 0.25 ? 0 : go < 0.75 ? 1 : 2, bw = 38 * z, bh = 92 * z;
  return (
    <g>
      <path d={`M${f1(PX0)} ${f1(PY0)}L${f1(TX)} ${f1(TY)}L${f1(AX1)} ${f1(AY1)}`} stroke="#05080D" strokeWidth={Math.max(3, 12 * z)} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
      <path d={`M${f1(PX0)} ${f1(PY0)}L${f1(TX)} ${f1(TY)}L${f1(AX1)} ${f1(AY1)}`} stroke="#77839A" strokeWidth={Math.max(2, 7 * z)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[60, 180].map((dx) => {
        const [HX, HY] = pH(cam, ax + dx, y, h);
        return (
          <g key={dx} transform={`translate(${f1(HX - bw / 2)} ${f1(HY - 4 * z)})`}>
            <rect width={bw} height={bh} rx={6 * z} fill="#0B0E15" stroke="#8A96AC" strokeWidth={1.6} />
            {[COL.pink, COL.orange, COL.teal].map((c, i) => <rect key={i} x={bw * 0.2} y={bh * (0.08 + i * 0.31)} width={bw * 0.6} height={bh * 0.24} rx={3 * z} fill={c} opacity={i === st ? 1 : 0.14} />)}
          </g>
        );
      })}
    </g>
  );
};

// ---- ground ------------------------------------------------------------------------------------------------------
const ASPH = '#0E141F';
type View = {x0: number; x1: number; y0: number; y1: number};
const viewOf = (cam: Cam): View => ({x0: cam.x + (-80 - cam.fx) / cam.z, x1: cam.x + (SW + 80 - cam.fx) / cam.z,
  y0: cam.y + (-70 - cam.fy) / (cam.z * TILT), y1: cam.y + (SH + 70 - cam.fy) / (cam.z * TILT)});

const groundDetail = (id: string, v: View, t: number, go: number, sigAve: number, sigRow: number): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  const ya = Math.max(LAND.y, v.y0), yb = Math.min(LAND.y + LAND.h, v.y1), xa = Math.max(LAND.x, v.x0), xb = Math.min(4410, v.x1);
  const off = (a: number, p: number) => ((a % p) + p) % p;
  out.push(<rect key="land" x={LAND.x} y={LAND.y} width={LAND.w} height={LAND.h} rx={210} fill={ASPH} />, <rect key="wet" x={LAND.x} y={LAND.y} width={LAND.w} height={LAND.h} rx={210} fill={`url(#${id}-wet)`} />);
  if (v.x1 > PROM_X) {
    out.push(<rect key="beach" x={BEACH_X - 10} y={LAND.y + 60} width={SHORE_X - BEACH_X + 10} height={LAND.h - 120} rx={60} fill={`url(#${id}-sand)`} />,
      <rect key="prom" x={PROM_X} y={LAND.y + 90} width={BEACH_X - PROM_X} height={LAND.h - 180} fill={`url(#${id}-prom)`} stroke="#4A4458" strokeWidth={4} />);
  }
  // roads: sheen + markings
  AX.forEach((ax, i) => {
    if (ax + 330 < v.x0 || ax - 330 > v.x1) return;
    out.push(<rect key={`sh${i}`} x={ax - 240} y={ya} width={480} height={yb - ya} fill={`url(#${id}-sheen)`} />,
      <path key={`ld${i}`} d={`M${ax - 120} ${f1(ya)}V${f1(yb)}M${ax + 120} ${f1(ya)}V${f1(yb)}`} stroke="#5E6B84" strokeWidth={5} strokeDasharray="46 74" strokeDashoffset={off(ya, 120)} fill="none" />,
      <path key={`lc${i}`} d={`M${ax - 6} ${f1(ya)}V${f1(yb)}M${ax + 6} ${f1(ya)}V${f1(yb)}`} stroke="#A9842E" strokeWidth={3.5} fill="none" />);
  });
  for (let r = 0; r < NROW - 1; r++) {
    const sy = streetY(r);
    if (sy + 200 < v.y0 || sy - 200 > v.y1) continue;
    out.push(<path key={`sc${r}`} d={`M${f1(xa)} ${sy}H${f1(xb)}`} stroke="#A9842E" strokeWidth={4} strokeDasharray="40 50" strokeDashoffset={off(xa, 90)} fill="none" />);
  }
  // blocks: paved sidewalk pad + dark lot base
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) {
    const bx = c * PX, by = r * PY;
    if (bx - 80 > v.x1 || bx + BW + 80 < v.x0 || by - 70 > v.y1 || by + BD + 70 < v.y0) continue;
    out.push(<rect key={`pad${c}-${r}`} x={bx - 70} y={by - 60} width={BW + 140} height={BD + 120} rx={52} fill={`url(#${id}-pave)`} stroke="#3B4862" strokeWidth={5} />,
      <rect key={`lot${c}-${r}`} x={bx + 4} y={by + 4} width={BW - 8} height={BD - 8} fill="#080C14" />);
  }
  // intersections: clean asphalt, zebra crossings, stop lines, lane arrows
  AX.forEach((ax, i) => {
    if (ax + 330 < v.x0 || ax - 330 > v.x1) return;
    for (let r = 0; r < NROW; r++) {
      const by = r * PY;
      if (r < NROW - 1 && !(by + BD - 40 > v.y1 || by + PY + 40 < v.y0)) {
        const y0 = by + BD, lit = i === sigAve && (sigRow < 0 || r === sigRow) ? (go < 0.25 ? COL.pink : go < 0.75 ? COL.orange : COL.teal) : null;
        out.push(<rect key={`ix${i}-${r}`} x={ax - 240} y={y0 - 4} width={480} height={ST + 8} fill={ASPH} />, <rect key={`iw${i}-${r}`} x={ax - 240} y={y0 - 4} width={480} height={ST + 8} fill={`url(#${id}-wet)`} />,
          <rect key={`za${i}-${r}`} x={ax - 236} y={y0 + 4} width={472} height={50} fill={`url(#${id}-zx)`} />,
          <rect key={`zb${i}-${r}`} x={ax - 236} y={y0 + ST - 54} width={472} height={50} fill={`url(#${id}-zx)`} />,
          <path key={`sl${i}-${r}`} d={`M${ax + 8} ${y0 + ST + 10}h228v9h-228zM${ax - 236} ${y0 - 19}h228v9h-228z`} fill="#8793A8" />);
        if (i < 3 || true) out.push(<rect key={`zc${i}-${r}`} x={ax - 304} y={y0 + 62} width={50} height={ST - 124} fill={`url(#${id}-zy)`} />);
        if (i < 3) out.push(<rect key={`zd${i}-${r}`} x={ax + 254} y={y0 + 62} width={50} height={ST - 124} fill={`url(#${id}-zy)`} />);
        if (lit) out.push(<path key={`sg${i}-${r}`} d={`M${ax + 38} ${y0 + 60}h44v240h-44zM${ax + 158} ${y0 + 60}h44v240h-44z`} fill={`url(#${id}-sig-${go < 0.25 ? 'p' : go < 0.75 ? 'o' : 't'})`} />);
      }
      if (!(by > v.y1 || by + BD < v.y0)) {
        const my = by + BD * 0.5;
        const up = (x: number, y: number) => `M${x} ${y - 46}l20 30h-13v58h-14v-58h-13z`, dn = (x: number, y: number) => `M${x} ${y + 46}l20 -30h-13v-58h-14v58h-13z`;
        out.push(<path key={`ar${i}-${r}`} d={up(ax + 60, my) + up(ax + 180, my + 120) + dn(ax - 60, my) + dn(ax - 180, my - 120)} fill="#3C485E" />);
      }
    }
  });
  // neon reflections on the wet road + lamp pools
  for (const b of BLDS) {
    if (b.y > v.y1 || b.y + b.d < v.y0) continue;
    const bx = b.c * PX, ex = b.face === 1 ? bx + BW + 70 : bx - 70;
    if (b.face === -1 && b.c === 0) continue;
    if (ex - 200 > v.x1 || ex + 200 < v.x0) continue;
    const s = STY[b.st], key = s.acc === COL.pink ? 'p' : s.acc === COL.teal ? 't' : s.acc === COL.orange ? 'o' : 'c';
    out.push(<rect key={`rf${b.i}`} x={b.face === 1 ? ex : ex - 190} y={b.y + 14} width={190} height={b.d - 28} fill={`url(#${id}-ref-${key}${b.face === 1 ? 'r' : 'l'})`} opacity={0.55 + 0.1 * Math.sin(t * 0.13 + b.i)} />);
  }
  for (const p of PROPS) {
    if (p.kind !== 'lamp' || p.y - 160 > v.y1 || p.y + 160 < v.y0 || p.x - 260 > v.x1 || p.x + 260 < v.x0) continue;
    out.push(<ellipse key={`lp${p.x}-${p.y}`} cx={p.x + p.side * 100} cy={p.y + 10} rx={150} ry={128} fill={`url(#${id}-pool-w)`} opacity={0.55} />);
  }
  // beach furniture (top-down parasols) on the ocean side
  if (v.x1 > BEACH_X) {
    for (let y = Math.ceil(Math.max(0, v.y0) / 124) * 124; y < Math.min(7480, v.y1); y += 124) {
      const s = y * 0.071, x = BEACH_X + 44 + rnd(s) * 56, c = [COL.pink, COL.orange, COL.teal, '#F2E6D8'][Math.floor(rnd(s + 1) * 4)], y2 = y + 30 * rnd(s + 2);
      let wd = '';
      for (let k = 0; k < 4; k++) { const a0 = (k / 4) * Math.PI * 2 + s, a1 = a0 + Math.PI / 4; wd += `M${f1(x)} ${f1(y2)}L${f1(x + 34 * Math.cos(a0))} ${f1(y2 + 34 * Math.sin(a0))}A34 34 0 0 1 ${f1(x + 34 * Math.cos(a1))} ${f1(y2 + 34 * Math.sin(a1))}Z`; }
      out.push(<circle key={`us${y}`} cx={x + 12} cy={y2 + 16} r={34} fill="#000" opacity={0.35} />, <circle key={`ub${y}`} cx={x} cy={y2} r={34} fill={c} stroke="#1B1620" strokeWidth={3} />,
        <path key={`uw${y}`} d={wd} fill={shade(c, 0.55)} />, <path key={`ul${y}`} d={`M${f1(x + 48)} ${f1(y2 - 22)}h17v48h-17zM${f1(x - 62)} ${f1(y2 + 4)}h17v48h-17z`} fill="#D9D2C6" opacity={0.75} />);
    }
  }
  return out;
};

/** the unloaded look: grey island, outlined block pads, grey road centre lines, no colour */
const groundWire = (v: View, hi: number): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  const ya = Math.max(LAND.y, v.y0), yb = Math.min(LAND.y + LAND.h, v.y1), xa = Math.max(LAND.x, v.x0), xb = Math.min(4410, v.x1);
  // shallows + bridges + piers, then the land
  out.push(<rect key="sh" x={LAND.x - 130} y={LAND.y - 130} width={LAND.w + 260} height={LAND.h + 260} rx={320} fill="#0C394B" opacity={0.8} />,
    <rect key="sh2" x={LAND.x - 60} y={LAND.y - 60} width={LAND.w + 120} height={LAND.h + 120} rx={260} fill="#125468" opacity={0.6} />,
    <path key="br" d={`M${LAND.x - 5600} ${streetY(1) - 90}h5640v180h-5640zM${LAND.x - 5600} ${streetY(4) - 90}h5640v180h-5640zM${AX[1] - 110} ${LAND.y - 6000}h220v6040h-220z`} fill="#1F2A3C" stroke={alpha(COL.mem, 0.75)} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />,
    <path key="pier" d={`M${SHORE_X - 20} ${streetY(2) - 40}h620v80h-620zM${SHORE_X - 20} ${streetY(4) - 40}h460v80h-460zM${SHORE_X + 560} ${streetY(2) - 130}h130v260h-130z`} fill="#1B2332" stroke={alpha(COL.mem, 0.5)} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />,
    <rect key="wl" x={LAND.x} y={LAND.y} width={LAND.w} height={LAND.h} rx={210} fill="#0C131F" stroke={alpha('#9FE8F0', 0.55 + 0.45 * hi)} strokeWidth={2.2} vectorEffect="non-scaling-stroke" />,
    <rect key="wb" x={BEACH_X} y={LAND.y + 60} width={SHORE_X - BEACH_X - 6} height={LAND.h - 120} rx={60} fill="#2A2C36" />,
    <rect key="wpr" x={PROM_X} y={LAND.y + 90} width={BEACH_X - PROM_X} height={LAND.h - 180} fill="#161D2A" />);
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) {
    const bx = c * PX, by = r * PY;
    if (bx - 80 > v.x1 || bx + BW + 80 < v.x0 || by - 70 > v.y1 || by + BD + 70 < v.y0) continue;
    out.push(<rect key={`wp${c}-${r}`} x={bx - 70} y={by - 60} width={BW + 140} height={BD + 120} rx={52} fill="#172031" stroke={alpha(COL.mem, 0.6)} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />);
  }
  // landmarks on the map: a stadium and a park
  const sy0 = 3 * PY + BD / 2, py0 = 5 * PY;
  out.push(<ellipse key="sd0" cx={310} cy={sy0} rx={296} ry={366} fill="#2A364B" stroke={alpha(COL.mem, 0.8)} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />,
    <ellipse key="sd1" cx={310} cy={sy0} rx={236} ry={300} fill="#1A2436" stroke={alpha(COL.mem, 0.55)} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />,
    <path key="sd2" d={`M190 ${sy0 - 200}h240v400h-240zM190 ${sy0}h240M370 ${sy0}a60 60 0 1 0 -120 0a60 60 0 1 0 120 0`} fill="#222D40" stroke={alpha(COL.mem, 0.6)} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />,
    <rect key="pk0" x={10} y={py0 + 10} width={BW - 20} height={BD - 20} rx={60} fill="#16242C" stroke={alpha(COL.mem, 0.5)} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />,
    <ellipse key="pk1" cx={330} cy={py0 + 420} rx={170} ry={120} fill="#0F3442" stroke={alpha('#9FE8F0', 0.5)} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />,
    <path key="pk2" d={Array.from({length: 16}).map((_, i) => { const x = 70 + rnd(i * 3.3) * 480, y = py0 + 70 + rnd(i * 7.7) * 620; return `M${f1(x - 34)} ${f1(y)}a34 34 0 1 0 68 0a34 34 0 1 0 -68 0`; }).join('')} fill="#22343A" stroke={alpha(COL.mem, 0.55)} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />);
  // road centre lines in grey
  let d = '';
  AX.forEach((ax) => { if (ax + 330 > v.x0 && ax - 330 < v.x1) d += `M${ax} ${f1(ya)}V${f1(yb)}`; });
  for (let r = 0; r < NROW - 1; r++) { const sy = streetY(r); if (sy + 200 > v.y0 && sy - 200 < v.y1) d += `M${f1(xa)} ${sy}H${f1(xb)}`; }
  out.push(<path key="wr" d={d} stroke={alpha(COL.mem, 0.6)} strokeWidth={13} strokeDasharray="70 70" fill="none" />);
  return out;
};

// ---- defs --------------------------------------------------------------------------------------------------------
const CityDefs: React.FC<{id: string; t: number}> = ({id, t}) => (
  <defs>
    <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={BG0} /><stop offset="1" stopColor={BG1} /></linearGradient>
    {STY.map((s, i) => (
      <React.Fragment key={i}>
        <linearGradient id={`${id}-ws${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(s.wall, 0.82)} /><stop offset="0.6" stopColor={s.wall} /><stop offset="1" stopColor={mix(s.wall, s.acc, 0.42)} /></linearGradient>
        <linearGradient id={`${id}-rf${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={tint(s.roof, 0.1)} /><stop offset="1" stopColor={shade(s.roof, 0.78)} /></linearGradient>
      </React.Fragment>
    ))}
    {CARCOLS.map((c) => (
      <linearGradient key={c} id={`${id}-cb-${c.replace('#', '')}`} gradientUnits="userSpaceOnUse" x1={-56} y1={0} x2={56} y2={0}>
        <stop offset="0" stopColor={shade(c, 0.42)} /><stop offset="0.2" stopColor={shade(c, 0.9)} /><stop offset="0.36" stopColor={tint(c, 0.5)} /><stop offset="0.52" stopColor={c} /><stop offset="0.85" stopColor={shade(c, 0.62)} /><stop offset="1" stopColor={shade(c, 0.36)} />
      </linearGradient>
    ))}
    <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2A4658" /><stop offset="0.45" stopColor="#0A131C" /><stop offset="1" stopColor="#05090E" /></linearGradient>
    <linearGradient id={`${id}-streak`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DFFFFB" stopOpacity={0.95} /><stop offset="0.35" stopColor={COL.teal} stopOpacity={0.55} /><stop offset="1" stopColor={COL.teal} stopOpacity={0} /></linearGradient>
    <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7FA2D8" stopOpacity={0} /><stop offset="0.3" stopColor="#7FA2D8" stopOpacity={0.07} /><stop offset="0.5" stopColor="#7FA2D8" stopOpacity={0.02} /><stop offset="0.7" stopColor="#7FA2D8" stopOpacity={0.07} /><stop offset="1" stopColor="#7FA2D8" stopOpacity={0} /></linearGradient>
    <linearGradient id={`${id}-poolw`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7CF3E8" /><stop offset="1" stopColor="#1297A8" /></linearGradient>
    <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6A5648" /><stop offset="0.55" stopColor="#4A3F3C" /><stop offset="1" stopColor="#2C2B34" /></linearGradient>
    {([['w', '#FFE6BC', 0.5], ['p', COL.pink, 0.6], ['a', COL.amber, 0.5], ['r', COL.red, 0.7], ['b', COL.ps, 0.7]] as const).map(([k, c, a]) => (
      <radialGradient key={k} id={`${id}-pool-${k}`}><stop offset="0" stopColor={c} stopOpacity={a} /><stop offset="0.6" stopColor={c} stopOpacity={a * 0.35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    ))}
    {([['p', COL.pink], ['t', COL.teal], ['o', COL.orange], ['c', '#8FC2FF']] as const).map(([k, c]) => (
      <React.Fragment key={k}>
        <linearGradient id={`${id}-ref-${k}r`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c} stopOpacity={0.4} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}-ref-${k}l`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={c} stopOpacity={0.4} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
      </React.Fragment>
    ))}
    <pattern id={`${id}-roofpat`} width={64} height={48} patternUnits="userSpaceOnUse"><path d="M0 0H64M0 24H64M0 0V24M32 24V48" stroke="#000" strokeOpacity={0.3} strokeWidth={2.5} fill="none" /><path d="M0 2H64M0 26H64" stroke="#FFF" strokeOpacity={0.05} strokeWidth={2} fill="none" /></pattern>
    {([['p', COL.pink], ['o', COL.orange], ['t', COL.teal]] as const).map(([k, c]) => (
      <linearGradient key={k} id={`${id}-sig-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0.5} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
    ))}
    <pattern id={`${id}-wave2`} width={1400} height={820} patternUnits="userSpaceOnUse" patternTransform={`translate(${f1(30 * Math.sin(t * 0.04))} ${f1((t * 3) % 820)})`}>
      <path d="M60 120h380v34h-380zM760 380h470v34h-470zM240 640h300v34h-300zM980 90h260v30h-260zM90 420h230v30h-230z" fill="#2E8A9C" opacity={0.5} /><path d="M620 700h340v30h-340z" fill={COL.pink} opacity={0.25} /><path d="M520 240h220v30h-220z" fill={COL.orange} opacity={0.22} />
    </pattern>
    <pattern id={`${id}-wet`} width={170} height={230} patternUnits="userSpaceOnUse"><path d="M20 10v70M96 120v90M140 30v46M60 150v40" stroke="#9FC3F0" strokeOpacity={0.07} strokeWidth={7} fill="none" /><path d="M118 96v60M34 100v34" stroke="#FF8FC6" strokeOpacity={0.05} strokeWidth={7} fill="none" /></pattern>
    <pattern id={`${id}-pave`} width={56} height={56} patternUnits="userSpaceOnUse"><rect width={56} height={56} fill="#1B2332" /><path d="M0 0H56M0 0V56M28 28H56" stroke="#2A3448" strokeWidth={3} fill="none" /></pattern>
    <pattern id={`${id}-prom`} width={60} height={60} patternUnits="userSpaceOnUse"><rect width={60} height={60} fill="#2B2437" /><path d="M0 0h30v30h-30zM30 30h30v30h-30z" fill="#3A2F47" /></pattern>
    <pattern id={`${id}-zx`} width={36} height={50} patternUnits="userSpaceOnUse"><rect x={8} y={0} width={18} height={50} fill="#8D99AE" /></pattern>
    <pattern id={`${id}-zy`} width={50} height={36} patternUnits="userSpaceOnUse"><rect x={0} y={8} width={50} height={18} fill="#8D99AE" /></pattern>
    <pattern id={`${id}-solar`} width={40} height={30} patternUnits="userSpaceOnUse"><rect width={40} height={30} fill="#0E1A33" /><rect x={3} y={3} width={34} height={24} fill="#1C3566" /><path d="M20 3V27" stroke="#0E1A33" strokeWidth={2} /></pattern>
    <pattern id={`${id}-wave`} width={220} height={130} patternUnits="userSpaceOnUse" patternTransform={`translate(${f1(8 * Math.sin(t * 0.05))} ${f1((t * 1.6) % 130)})`}>
      <path d="M10 20h70v7h-70zM120 60h84v7h-84zM40 100h50v7h-50z" fill="#2E7C8C" opacity={0.5} /><path d="M150 14h40v6h-40zM14 66h36v6h-36z" fill={COL.pink} opacity={0.22} /><path d="M100 104h60v6h-60z" fill={COL.orange} opacity={0.2} />
    </pattern>
  </defs>
);

// ---- the city ----------------------------------------------------------------------------------------------------
export type LoadFn = (x: number, y: number, seed: number) => number;
export const City: React.FC<{
  id: string; cam: Cam; t: number; cars: CarDraw[]; peds?: boolean; pedDots?: {x: number; y: number; col: string}[];
  /** load state per world point (1 = detailed, 0 = unloaded grey wireframe). Leave out = everything loaded. */
  load?: LoadFn; clip?: React.ReactNode; wireHi?: (x: number, y: number) => number; coastHi?: number;
  go?: number; sigAve?: number; sigRow?: number; water?: boolean; groundOver?: React.ReactNode; children?: React.ReactNode;
}> = ({id, cam, t, cars, peds = true, pedDots, load, clip, wireHi, coastHi = 0, go = 1, sigAve = -1, sigRow = -1, water = false, groundOver, children}) => {
  const z = cam.z, v = viewOf(cam);
  const gT = `translate(${f1(cam.fx - cam.x * z)} ${f1(cam.fy - cam.y * z * TILT)}) scale(${z.toFixed(5)} ${(z * TILT).toFixed(5)})`;
  const vpWX = cam.x + (VPX - cam.fx) / z;
  const L = (x: number, y: number, s: number) => (load ? load(x, y, s) : 1);
  // buildings: painter's order = block row, then far-from-centre first, then north first
  const vis = BLDS.filter((b) => b.x < v.x1 + 300 && b.x + b.w > v.x0 - 300 && b.y < v.y1 + 200 && b.y + b.d > v.y0 - 500);
  vis.sort((a, b) => (a.r - b.r) || (Math.abs(b.c * PX + BW / 2 - vpWX) - Math.abs(a.c * PX + BW / 2 - vpWX)) || (Math.abs(b.cx - vpWX) - Math.abs(a.cx - vpWX)) || (a.y - b.y));
  const props = PROPS.filter((p) => p.x > v.x0 - 150 && p.x < v.x1 + 150 && p.y > v.y0 - 100 && p.y < v.y1 + 320 && (z > 0.3 || L(p.x, p.y, p.seed) > 0.05));
  const behind = (p: Prop) => (p.c === 9 ? false : p.side === 1 ? vpWX < p.x : vpWX > p.x);
  const propEl = (p: Prop, i: number) => {
    const o = smooth((L(p.x, p.y, p.seed) - 0.4) / 0.4);
    if (o <= 0.01) return null;
    return p.kind === 'palm' ? <PalmEl key={`p${i}`} p={p} cam={cam} t={t} o={o} /> : <LampEl key={`p${i}`} p={p} cam={cam} o={o} />;
  };
  const pedR = Math.max(3.2, 10.5 * z);
  return (
    <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{position: 'absolute', left: 0, top: 0}}>
      <CityDefs id={id} t={t} />
      {load ? <clipPath id={`${id}-ld`}>{clip}</clipPath> : null}
      <rect width={SW} height={SH} fill={`url(#${id}-bg)`} />
      <g transform={gT}>
        {water ? <g><rect x={-14000} y={-14000} width={34000} height={36000} fill="#08222F" /><rect x={-14000} y={-14000} width={34000} height={36000} fill={`url(#${id}-wave${z < 0.42 ? '2' : ''})`} opacity={0.9} />
          {z < 0.42 ? [[-900, 1500, 1, 3], [6100, 5200, -1, 4], [5900, 1100, 1, 2.5], [-1200, 6000, -1, 3.5], [2600, 8500, 1, 2]].map(([bx, by, dir, v], i) => (
            <g key={i} transform={`translate(${f1(bx)} ${f1(by - dir * v * t)}) scale(1 ${dir})`}>
              <path d="M-70 60L0 -40L70 60L110 620L-110 620Z" fill="#CFEFF2" opacity={0.12} /><path d="M0 -150C60 -90 66 60 50 130L-50 130C-66 60 -60 -90 0 -150Z" fill="#E9EEF5" stroke="#0B1220" strokeWidth={10} /><path d="M-30 -20h60v90h-60z" fill={[COL.pink, COL.orange, COL.teal][i % 3]} />
            </g>
          )) : null}</g> : null}
        {load ? groundWire(v, coastHi) : null}
        <g clipPath={load ? `url(#${id}-ld)` : undefined}>{groundDetail(id, v, t, go, sigAve, sigRow)}</g>
        {groundOver}
        {water && z > 0.42 ? <path d={`M${SHORE_X - 4} ${f1(Math.max(LAND.y + 200, v.y0))}V${f1(Math.min(LAND.y + LAND.h - 200, v.y1))}M${SHORE_X + 26} ${f1(Math.max(LAND.y + 200, v.y0))}V${f1(Math.min(LAND.y + LAND.h - 200, v.y1))}`} stroke="#CFEFF2" strokeOpacity={0.45} strokeWidth={9} strokeDasharray="90 34 40 60" strokeDashoffset={f1(t * 2.2)} fill="none" /> : null}
        {water && z <= 0.42 ? <rect x={LAND.x - 30} y={LAND.y - 30} width={LAND.w + 60} height={LAND.h + 60} rx={236} fill="none" stroke="#CFEFF2" strokeOpacity={0.4} strokeWidth={16} strokeDasharray="150 110 60 90" strokeDashoffset={f1(t * 4)} /> : null}
      </g>
      {/* pedestrians: small dots with a shadow */}
      {peds ? PEDS.map((p) => {
        const [wx, wy] = pedPos(p, t);
        if (wy < v.y0 || wy > v.y1 || wx < v.x0 || wx > v.x1) return null;
        const o = smooth((L(wx, wy, p.i) - 0.5) / 0.3);
        if (o <= 0.01) return null;
        const X = gX(cam, wx), Y = gY(cam, wy);
        return <g key={p.i} opacity={o}><ellipse cx={X + 4 * z} cy={Y + 5 * z} rx={pedR} ry={pedR * 0.7} fill="#000" opacity={0.5} /><circle cx={X} cy={Y - 5 * z} r={pedR} fill={p.col} stroke="#0B0F17" strokeWidth={1.2} /></g>;
      }) : null}
      {pedDots ? pedDots.map((p, i) => { const X = gX(cam, p.x), Y = gY(cam, p.y); return <g key={`pd${i}`}><ellipse cx={X + 4 * z} cy={Y + 5 * z} rx={pedR} ry={pedR * 0.7} fill="#000" opacity={0.5} /><circle cx={X} cy={Y - 5 * z} r={pedR} fill={p.col} stroke="#0B0F17" strokeWidth={1.2} /></g>; }) : null}
      {cars.map((c) => <CarEl key={c.key} id={id} cam={cam} c={c} t={t} />)}
      {props.filter(behind).map(propEl)}
      {vis.map((b) => <BuildingEl key={b.i} b={b} cam={cam} L={L(b.cx, b.cy, b.seed)} id={id} t={t} hi={wireHi ? wireHi(b.cx, b.cy) : 0} />)}
      {props.filter((p) => !behind(p)).map(propEl)}
      {sigAve >= 0 ? [0, 1, 2, 3, 4, 5].filter((r) => sigRow < 0 || r === sigRow).map((r) => <SignalEl key={r} ax={AX[sigAve]} r={r} cam={cam} go={go} />) : null}
      {children}
    </svg>
  );
};

/** screen-locked finish: only a light side vignette - the city runs edge to edge, top to bottom (round 3) */
export const Fades: React.FC<{id: string}> = ({id}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sf`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={BG0} stopOpacity={0.32} /><stop offset="0.1" stopColor={BG0} stopOpacity={0} /><stop offset="0.9" stopColor={BG0} stopOpacity={0} /><stop offset="1" stopColor={BG0} stopOpacity={0.32} /></linearGradient>
    </defs>
    <rect width={SW} height={SH} fill={`url(#${id}-sf)`} />
  </g>
);
