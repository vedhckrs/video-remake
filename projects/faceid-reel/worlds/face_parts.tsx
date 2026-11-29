// face_parts - drawing parts for the face worlds: sculpted Head, projector Dots + Cone, the draped Net, the dark Room,
// glass Tags and viewfinder Brackets. All pure functions of their props.
import React from 'react';
import {MONO} from '../../../src/kit/explainer/stage';
import {CELL, clamp01, f1, GH, GW, HS, HX, HY, kit, lerp, NL, outC, RED, REDG, rnd, smooth, SURF_FLOOR, surfZ, toView, viewToWorld, visible, VX0, VY1, WH, WW} from './face_kit';

export const SvgLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}>{children}</svg>
);

const LayerPaths = React.memo(({name}: {name: 'amb' | 'key' | 'ir'}) => (
  <>{kit().layers[name].map((d, i) => (d ? <path key={i} d={d} fillOpacity={i / NL} /> : null))}</>
));
const Sil = React.memo(({fill, stroke}: {fill?: string; stroke?: string}) => <path d={kit().sil} fill={fill ?? 'none'} stroke={stroke} strokeWidth={stroke ? 1.1 : 0} />);

// eyelid / detail curves in head space -> world path (only where the 3/4 camera sees them)
const curve = (pts: (a: number) => [number, number], n = 14) => {
  const k = kit();
  let d = '', pen = false;
  for (let i = 0; i <= n; i++) {
    const [hx, hy] = pts(i / n);
    const z = surfZ(k, hx, hy) + 0.004, v = toView(hx, hy, z);
    if (!visible(k, v[0], v[1], v[2], 0.03)) { pen = false; continue; }
    const w = viewToWorld(v[0], v[1]);
    d += `${pen ? 'L' : 'M'}${f1(w[0])} ${f1(w[1])}`;
    pen = true;
  }
  return d;
};
const Details = React.memo(() => {
  const lid = (s: number, up: number) => curve((a) => [s * (0.31 + 0.135 * Math.cos(Math.PI * a)), -0.07 + up * 0.052 * Math.sin(Math.PI * a)]);
  return (
    <g fill="none" strokeLinecap="round">
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={lid(s, 1)} stroke="#000" strokeOpacity={0.55} strokeWidth={3} />
          <path d={lid(s, -0.75)} stroke="#000" strokeOpacity={0.3} strokeWidth={2} />
          <path d={curve((a) => [s * (0.31 + 0.15 * Math.cos(Math.PI * a)), -0.01 + 0.07 * Math.sin(Math.PI * a)])} stroke="#FFF" strokeOpacity={0.1} strokeWidth={2} />
        </g>
      ))}
      <path d={curve((a) => [lerp(-0.21, 0.21, a), -0.726 - 0.012 * Math.sin(Math.PI * a)], 18)} stroke="#000" strokeOpacity={0.5} strokeWidth={2.6} />
    </g>
  );
});

/** The bust. amb = cool room rim, key = light from the phone (any colour), ir = infrared portrait look. */
export const Head: React.FC<{uid: string; amb: number; key2: number; keyColor: string; ir: number; ambColor?: string; irColor?: string; grain?: number; t?: number}> = ({
  uid, amb, key2, keyColor, ir, ambColor = '#A9B8E8', irColor = '#F3E7D6', grain = 0, t = 0}) => {
  const sc = HS * CELL, ox = HX + HS * VX0, oy = HY - HS * VY1;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-hfade`} gradientUnits="userSpaceOnUse" x1="0" y1={GH * 0.74} x2="0" y2={GH * 0.985}><stop offset="0" stopColor="#FFF" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id={`${uid}-hmask`} maskUnits="userSpaceOnUse" x={0} y={0} width={GW} height={GH}><Sil fill={`url(#${uid}-hfade)`} /></mask>
        <filter id={`${uid}-hblur`} filterUnits="userSpaceOnUse" x={-4} y={-4} width={GW + 8} height={GH + 8}><feGaussianBlur stdDeviation={0.85} /></filter>
        <pattern id={`${uid}-grain`} width={20} height={20} patternUnits="userSpaceOnUse" patternTransform={`translate(${Math.floor(rnd(Math.floor(t)) * 20)},${Math.floor(rnd(Math.floor(t) + 9) * 20)})`}>
          {Array.from({length: 46}).map((_, i) => <rect key={i} x={rnd(i * 3.3) * 19} y={rnd(i * 5.1 + 2) * 19} width={0.7} height={0.7} fill={i % 2 ? '#FFF' : '#000'} opacity={0.5} />)}
        </pattern>
      </defs>
      <g transform={`translate(${f1(ox)},${f1(oy)}) scale(${sc})`} mask={`url(#${uid}-hmask)`}>
        <Sil fill="#06070B" />
        <g filter={`url(#${uid}-hblur)`}>
          <rect width={GW} height={GH} fill="#06070B" />
          {amb > 0.01 ? <g fill={ambColor} opacity={clamp01(amb)}><LayerPaths name="amb" /></g> : null}
          {key2 > 0.01 ? <g fill={keyColor} opacity={clamp01(key2)}><LayerPaths name="key" /></g> : null}
          {ir > 0.01 ? <g fill={irColor} opacity={clamp01(ir)}><LayerPaths name="ir" /></g> : null}
        </g>
        <g opacity={0.1 + 0.25 * clamp01(amb)}><Sil stroke="#DCE6FF" /></g>
      </g>
      <g opacity={0.35 + 0.65 * clamp01(amb + key2 + ir)}><Details /></g>
      {grain > 0.01 ? <g transform={`translate(${f1(ox)},${f1(oy)}) scale(${sc})`} mask={`url(#${uid}-hmask)`} opacity={0.2 * grain}><rect width={GW} height={GH} fill={`url(#${uid}-grain)`} /></g> : null}
    </g>
  );
};

/** Projector dots: a streaming cone from `src` (the camera cut-out) that can wrap onto the face. One path per size. */
export const Dots: React.FC<{t: number; src: [number, number]; t0: number; stream: number; tWrap: number; alpha: number; color?: string; glow?: string;
  band?: number; spread?: number}> = ({t, src, t0, stream, tWrap, alpha, color = RED, glow = REDG, band, spread = 0}) => {
  if (alpha < 0.01) return null;
  const D = kit().dots, cx = HX - 30, cy = HY + 40;
  const p: string[][] = [[], [], [], []];
  const front = (t - t0) / 7;
  for (let i = 0; i < D.n; i++) {
    const fx = D.x[i], fy = D.y[i];
    const e = t >= tWrap ? outC((t - tWrap - (D.hy[i] + 1.22) * 3.2) / 9) : 0;
    let x = fx, y = fy;
    if (e < 0.999) {
      if (stream < 0.01 && e <= 0) continue;
      const u = ((rnd(i * 1.37) + (t - t0) / 24) % 1) * 1.18;
      if (e <= 0 && (u > front || u < 0.02 || rnd(i * 9.1) > stream)) continue;
      const tx = cx + (fx - cx) * 1.5 + (rnd(i * 2.3) - 0.5) * 60, ty = cy + (fy - cy) * 1.32 - 40;
      const q = Math.pow(u, 0.85);
      x = lerp(src[0] + (tx - src[0]) * q, fx, e); y = lerp(src[1] + (ty - src[1]) * q, fy, e);
    }
    if (spread > 0) {
      const k = spread * (1.2 + 2.6 * rnd(i * 4.7));
      x += (fx - cx) * k + Math.sin(t / 17 + i) * 14 * spread; y += (fy - cy) * k - spread * 90 * rnd(i * 6.1);
    }
    const hot = band !== undefined && Math.abs(D.hy[i] - band + 0.25 * D.hx[i]) < 0.13;
    p[hot ? 3 : i % 3].push(`M${f1(x)} ${f1(y)}h.01`);
  }
  return (
    <g fill="none" strokeLinecap="round" opacity={clamp01(alpha)}>
      <path d={p[0].join('')} stroke={glow} strokeWidth={10} opacity={0.2} />
      <path d={p[0].join('')} stroke={color} strokeWidth={4.2} />
      <path d={p[1].join('')} stroke={color} strokeWidth={3.2} opacity={0.9} />
      <path d={p[2].join('')} stroke={glow} strokeWidth={2.4} opacity={0.85} />
      {p[3].length ? <><path d={p[3].join('')} stroke={glow} strokeWidth={13} opacity={0.35} /><path d={p[3].join('')} stroke="#FFFFFF" strokeWidth={5} /></> : null}
    </g>
  );
};

/** Volumetric cone of dense dots from the cut-out towards the face (two zooming pattern layers = endless outward flow). */
export const Cone: React.FC<{uid: string; t: number; src: [number, number]; a: number; color?: string; grow?: number}> = ({uid, t, src, a, color = RED, grow = 1}) => {
  if (a < 0.01) return null;
  const tx = HX - 30, ty = HY - 60, dx = tx - src[0], dy = ty - src[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, hw = 470;
  const g = clamp01(grow), ex = src[0] + dx * 1.25 * g, ey = src[1] + dy * 1.25 * g;
  const poly = `M${f1(src[0])} ${f1(src[1])}L${f1(ex + nx * hw * g)} ${f1(ey + ny * hw * g)}L${f1(ex - nx * hw * g)} ${f1(ey - ny * hw * g)}Z`;
  return (
    <g opacity={a}>
      <defs>
        <linearGradient id={`${uid}-cg`} gradientUnits="userSpaceOnUse" x1={src[0]} y1={src[1]} x2={ex} y2={ey}><stop offset="0" stopColor={color} stopOpacity={0.6} /><stop offset="0.25" stopColor={color} stopOpacity={0.2} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
        <linearGradient id={`${uid}-cm`} gradientUnits="userSpaceOnUse" x1={src[0]} y1={src[1]} x2={ex} y2={ey}><stop offset="0" stopColor="#FFF" /><stop offset="0.7" stopColor="#FFF" stopOpacity={0.7} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></linearGradient>
        <mask id={`${uid}-cmask`} maskUnits="userSpaceOnUse" x={0} y={0} width={WW} height={WH}><path d={poly} fill={`url(#${uid}-cm)`} /></mask>
        {[0, 1].map((k) => {
          const ph = ((t / 26 + k / 2) % 1 + 1) % 1, s = 0.7 * Math.pow(2, ph);
          return (
            <pattern key={k} id={`${uid}-cp${k}`} width={58} height={58} patternUnits="userSpaceOnUse" patternTransform={`translate(${f1(src[0])},${f1(src[1])}) scale(${s.toFixed(3)}) rotate(${k * 37})`}>
              {Array.from({length: 13}).map((_, i) => <circle key={i} cx={rnd(i * 2.7 + k * 31) * 56} cy={rnd(i * 4.9 + k * 17) * 56} r={1.1 + rnd(i + k) * 0.9} fill={i % 4 ? color : '#FFD0D8'} />)}
            </pattern>
          );
        })}
      </defs>
      <path d={poly} fill={`url(#${uid}-cg)`} />
      <g mask={`url(#${uid}-cmask)`}>
        {[0, 1].map((k) => <rect key={k} width={WW} height={WH} fill={`url(#${uid}-cp${k})`} opacity={Math.sin(Math.PI * (((t / 26 + k / 2) % 1 + 1) % 1))} />)}
      </g>
    </g>
  );
};

/** The net of light. fly 0..1 = flat flight from `src` to hovering in front of the face; drop 0..1 = it drapes over the face. */
const NS = 0.035, NI = 61, NJ = 77, NX0 = -1.05, NY0 = -1.47;
let _drape: Float32Array | null = null;
const drape = () => {
  if (_drape) return _drape;
  const k = kit(), d = new Float32Array(NI * NJ);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) d[j * NI + i] = surfZ(k, NX0 + i * NS, NY0 + j * NS) + 0.02;
  for (let it = 0; it < 30; it++) for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) {
    const m = Math.max(d[j * NI + i - 1], d[j * NI + i + 1], d[(j - 1) * NI + i], d[(j + 1) * NI + i]) - NS * 1.5;
    if (m > d[j * NI + i]) d[j * NI + i] = m;
  }
  return (_drape = d);
};
export const Net: React.FC<{t: number; src: [number, number]; fly: number; drop: number; a: number; pulse?: number; color?: string}> = ({t, src, fly, drop, a, pulse = 0, color = RED}) => {
  if (a < 0.01) return null;
  const k = kit(), d = drape(), zp = lerp(1.55, SURF_FLOOR, smooth(drop));
  const f = smooth(fly), sc = lerp(0.16, 1, f), flat = 1 - f;
  const cr = Math.cos(flat * 1.1), sr = Math.sin(flat * 1.1), cz = Math.cos(flat * 2.4), sz = Math.sin(flat * 2.4);
  const arc = Math.sin(Math.PI * f) * 150;
  const P = (i: number, j: number): [number, number, boolean] => {
    const hx = NX0 + i * NS, hy = NY0 + j * NS;
    const wob = flat * 0.05 * Math.sin(hx * 5 + t / 3) + (1 - smooth(drop)) * 0.025 * Math.sin(hx * 4 + hy * 3 + t / 5);
    const z = Math.max(d[j * NI + i], zp) + wob;
    const x1 = (hx * cz - (hy + 0.13) * sz) * sc, y1 = (hx * sz + (hy + 0.13) * cz) * sc;      // spin while flying
    const v = toView(x1, (y1 - 0.13 * sc) * cr - z * sc * sr * 0.6, z * sc * cr);
    const w = viewToWorld(v[0], v[1]);
    return [lerp(src[0], w[0], f) + (1 - f) * (w[0] - HX) * 0.9, lerp(src[1] - 40, w[1], f) + (1 - f) * (w[1] - HY) * 0.9 - arc, drop < 0.6 || visible(k, v[0], v[1], v[2], 0.09)];
  };
  const inNet = (i: number, j: number) => { const hx = NX0 + i * NS, hy = NY0 + j * NS + 0.13; return (hx * hx) / 1.02 + (hy * hy) / 1.72 <= 1; };
  let lines = '', nodes = '', hot = '';
  const run = (n: number, get: (q: number) => [number, number]) => {
    let pen = false;
    for (let q = 0; q < n; q++) {
      const [i, j] = get(q);
      if (!inNet(i, j)) { pen = false; continue; }
      const p = P(i, j);
      if (!p[2]) { pen = false; continue; }
      lines += `${pen ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`;
      pen = true;
    }
  };
  for (let i = 0; i < NI; i += 3) run(NJ, (q) => [i, q]);
  for (let j = 1; j < NJ; j += 3) run(NI, (q) => [q, j]);
  for (let j = 1; j < NJ; j += 3) for (let i = 0; i < NI; i += 3) {
    if (!inNet(i, j)) continue;
    const p = P(i, j);
    if (!p[2]) continue;
    const s = `M${f1(p[0])} ${f1(p[1])}h.01`;
    if (Math.abs(((j * NS + i * NS * 0.3 + t / 9) % 1.6) - 0.3) < 0.09 + pulse * 0.2) hot += s; else nodes += s;
  }
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={a}>
      <path d={lines} stroke={color} strokeWidth={9 + 8 * pulse} opacity={0.16 + 0.2 * pulse} />
      <path d={lines} stroke={REDG} strokeWidth={2.2 + pulse} opacity={0.95} />
      <path d={lines} stroke="#FFE3E8" strokeWidth={0.8} opacity={0.7} />
      <path d={nodes} stroke="#FFD5DC" strokeWidth={5.5} />
      <path d={hot} stroke={color} strokeWidth={22} opacity={0.4} /><path d={hot} stroke="#FFFFFF" strokeWidth={8} />
    </g>
  );
};

/** dark graphite room: wall light slats (each can switch off), scanner rings behind the head, floor grid, light pool */
export const Room: React.FC<{uid: string; t: number; slat: (i: number) => number; pool: string; poolA: number; px: number; py: number; ring?: number}> = ({uid, t, slat, pool, poolA, px, py, ring = 1}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06070C" /><stop offset="0.6" stopColor="#0E1018" /><stop offset="1" stopColor="#05060A" /></linearGradient>
      <linearGradient id={`${uid}-sl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FA2E8" stopOpacity={0} /><stop offset="0.45" stopColor="#8FA2E8" stopOpacity={0.5} /><stop offset="1" stopColor="#8FA2E8" stopOpacity={0.04} /></linearGradient>
      <radialGradient id={`${uid}-pool`}><stop offset="0" stopColor={pool} stopOpacity={0.55} /><stop offset="1" stopColor={pool} stopOpacity={0} /></radialGradient>
      <linearGradient id={`${uid}-fl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141722" /><stop offset="1" stopColor="#05060A" /></linearGradient>
    </defs>
    <rect width={WW} height={WH} fill={`url(#${uid}-bg)`} />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={40 + i * 172} y={300} width={56 + (i % 3) * 26} height={1130} fill={`url(#${uid}-sl)`} opacity={clamp01(slat(i)) * (0.5 + 0.12 * Math.sin(t / 37 + i * 1.9))} />)}
    {Array.from({length: 5}).map((_, i) => <line key={i} x1={0} x2={WW} y1={520 + i * 190} y2={520 + i * 190} stroke="#AFC0FF" strokeWidth={1.5} opacity={0.045} />)}
    <g transform={`translate(${HX - 20},${HY + 30})`} opacity={0.35 + 0.65 * ring}>
      <circle r={505} fill="none" stroke="#9DB0FF" strokeWidth={1.5} opacity={0.22} />
      <circle r={530} fill="none" stroke="#9DB0FF" strokeWidth={18} strokeDasharray="2.5 19.7" opacity={0.3} transform={`rotate(${f1(t * 0.3)})`} />
      <circle r={575} fill="none" stroke={pool} strokeWidth={3} strokeDasharray="240 3373" opacity={0.75} transform={`rotate(${f1(-t * 0.8)})`} strokeLinecap="round" />
      <circle r={455} fill="none" stroke="#9DB0FF" strokeWidth={1.2} strokeDasharray="6 14" opacity={0.25} transform={`rotate(${f1(-t * 0.2)})`} />
    </g>
    <rect x={0} y={1440} width={WW} height={WH - 1440} fill={`url(#${uid}-fl)`} />
    <line x1={0} x2={WW} y1={1440} y2={1440} stroke="#B8C6FF" strokeWidth={2} opacity={0.16} />
    <g stroke="#9DB0FF" strokeWidth={1.4} opacity={0.11}>
      {Array.from({length: 15}).map((_, i) => <line key={i} x1={700 + (i - 7) * 60} y1={1440} x2={700 + (i - 7) * 420} y2={WH} />)}
      {Array.from({length: 8}).map((_, i) => <line key={`h${i}`} x1={0} x2={WW} y1={1440 + 22 * Math.pow(1.62, i)} y2={1440 + 22 * Math.pow(1.62, i)} />)}
    </g>
    <ellipse cx={px} cy={py} rx={760} ry={330} fill={`url(#${uid}-pool)`} opacity={clamp01(poolA)} />
  </g>
);

export const Tag: React.FC<{x: number; y: number; text: string; a: number; color?: string; size?: number; dot?: boolean}> = ({x, y, text, a, color = '#FFFFFF', size = 26, dot}) => {
  if (a < 0.01) return null;
  const w = text.length * size * 0.72 + 44 + (dot ? 26 : 0), h = size * 1.9;
  return (
    <g transform={`translate(${f1(x)},${f1(y + (1 - clamp01(a)) * 16)})`} opacity={clamp01(a)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0A0C12" fillOpacity={0.82} stroke={color} strokeOpacity={0.55} strokeWidth={1.6} />
      <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h * 0.42} rx={h * 0.2} fill="#FFFFFF" opacity={0.05} />
      {dot ? <circle cx={-w / 2 + 26} cy={0} r={6.5} fill={color} /> : null}
      <text x={dot ? 13 : 0} y={size * 0.35} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={size} fill={color} letterSpacing={size * 0.12}>{text}</text>
    </g>
  );
};

export const Brackets: React.FC<{x: number; y: number; w: number; h: number; a: number; color?: string; len?: number; sw?: number}> = ({x, y, w, h, a, color = '#FFFFFF', len = 70, sw = 5}) => {
  if (a < 0.01) return null;
  return (
    <g opacity={clamp01(a)} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], k) => {
        const cx = x + (sx * w) / 2, cy = y + (sy * h) / 2;
        return <path key={k} d={`M${f1(cx - sx * len)} ${f1(cy)}H${f1(cx)}V${f1(cy - sy * len)}`} />;
      })}
    </g>
  );
};
