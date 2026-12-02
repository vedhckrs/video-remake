// The blueprint floorplan (S08, S11 tile), rebuilt as a proper chip-design plan (Ved, 2 Dec 2026).
// Same districts and colours as S02's floorplan (GPU left, 2 P-cores + L2 centre-top, 4 E-cores + L2 right-top, system
// cache centre, Neural Engine right, display + video bottom-right, memory I/O centre-bottom), laid out as a clean tiling in
// plan units (1600 x 1000) with EVERY street exactly G wide. Look: deep navy sheet, a faint two-level grid, translucent
// district fills with thin light outlines, sub-cells as fine inner lines, registration marks, a ticked die boundary and a
// small title block. Labels are mono caps, measured and sized (or wrapped) to fit inside their block.
import React from 'react';
import {MONO, RED, blockColour, cl} from './fab_kit';

export type BPBlock = {id: string; label: string; x: number; y: number; w: number; h: number; cells?: 'gpu' | 'pcore' | 'ecore' | 'npu' | 'bank4' | 'bank6' | 'phy'; neutral?: boolean};
const G = 20;                                                          // the street width, plan units (~11 px in S08)
// columns: A 70-630, B 650-1090, C 1110-1530; rows inside each column step by G
export const BP_BLOCKS: BPBlock[] = [
  {id: 'gpu', label: 'GPU', x: 70, y: 70, w: 560, h: 460, cells: 'gpu'},
  {id: 'isp', label: 'ISP', x: 70, y: 550, w: 230, h: 210, neutral: true},
  {id: 'sep', label: 'SECURE ENCLAVE', x: 320, y: 550, w: 310, h: 210, neutral: true},
  {id: 'aon', label: 'ALWAYS ON', x: 70, y: 780, w: 270, h: 150, neutral: true},
  {id: 'usb', label: 'USB / PCIe', x: 360, y: 780, w: 270, h: 150, neutral: true},
  {id: 'pcore1', label: 'P-CORE', x: 650, y: 70, w: 210, h: 330, cells: 'pcore'},
  {id: 'pcore2', label: 'P-CORE', x: 880, y: 70, w: 210, h: 330, cells: 'pcore'},
  {id: 'l2p', label: 'L2 CACHE', x: 650, y: 420, w: 440, h: 80, cells: 'bank6'},
  {id: 'slc', label: 'SYSTEM CACHE', x: 650, y: 520, w: 440, h: 180, cells: 'bank4'},
  {id: 'ddr', label: 'MEMORY I/O', x: 650, y: 720, w: 440, h: 110, cells: 'phy'},
  {id: 'pll', label: 'PLL / CLOCK', x: 650, y: 850, w: 440, h: 80, neutral: true},
  {id: 'ecores', label: 'E-CORES', x: 1110, y: 70, w: 420, h: 270, cells: 'ecore'},
  {id: 'l2e', label: 'L2', x: 1110, y: 360, w: 420, h: 80, cells: 'bank4'},
  {id: 'npu', label: 'NEURAL ENGINE', x: 1110, y: 460, w: 420, h: 290, cells: 'npu'},
  {id: 'media', label: 'DISPLAY + VIDEO', x: 1110, y: 770, w: 420, h: 160},
];

// dev check (no visual): no two blocks touch or cross; neighbours sit at least one street apart
const tooClose = (a: BPBlock, b: BPBlock) => a.x < b.x + b.w + G - 0.01 && b.x < a.x + a.w + G - 0.01 && a.y < b.y + b.h + G - 0.01 && b.y < a.y + a.h + G - 0.01;
BP_BLOCKS.forEach((a, i) => BP_BLOCKS.slice(i + 1).forEach((b) => { if (tooClose(a, b)) console.warn(`fab_blueprint: ${a.id} and ${b.id} are closer than one street`); }));

// ---- label fitting (mono caps: advance ~0.62 em + tracking) -------------------------------------------------------------
const ADV = 0.62, TRACK = 0.05, PAD = 14, PADX = 24, MAXF = 58, MINF = 40;
const widthOf = (s: string, fs: number) => s.length * fs * (ADV + TRACK) - fs * TRACK;
const fitLabel = (b: BPBlock) => {
  const room = b.w - 2 * PADX, roomH = b.h - 2 * PAD;
  let lines = [b.label], fs = Math.min(MAXF, roomH * 0.8, room / widthOf(b.label, 1));
  if (fs < MINF && b.label.includes(' ')) {
    const words = b.label.split(' '), mid = Math.ceil(words.length / 2);
    lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
    const longest = Math.max(...lines.map((l) => widthOf(l, 1)));
    fs = Math.min(MAXF, room / longest, (roomH / lines.length) * 0.8);
  }
  return {lines, fs: Math.floor(fs)};
};

const inner = (b: BPBlock, col: string, o: number) => {
  const L: React.ReactNode[] = [], m = 16, x0 = b.x + m, y0 = b.y + m, w = b.w - 2 * m, h = b.h - 2 * m;
  const ln = (k: string, x1: number, y1: number, x2: number, y2: number) => L.push(<line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeOpacity={o} strokeWidth={1.8} />);
  const box = (k: string, x: number, y: number, ww: number, hh: number) => L.push(<rect key={k} x={x} y={y} width={ww} height={hh} rx={4} fill="none" stroke={col} strokeOpacity={o} strokeWidth={1.8} />);
  const grid = (cx: number, cy: number) => {
    const cw = (w - (cx - 1) * 10) / cx, ch = (h - (cy - 1) * 10) / cy;
    for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) box(`c${i}-${j}`, x0 + i * (cw + 10), y0 + j * (ch + 10), cw, ch);
  };
  switch (b.cells) {
    case 'gpu': grid(3, 2); break;
    case 'ecore': grid(2, 2); break;
    case 'npu': grid(4, 4); break;
    case 'pcore': box('core', x0, y0, w, h * 0.66); ln('l2', x0, y0 + h * 0.8, x0 + w, y0 + h * 0.8); ln('v', x0 + w / 2, y0 + h * 0.66 + 8, x0 + w / 2, y0 + h); break;
    case 'bank4': case 'bank6': { const n = b.cells === 'bank4' ? 4 : 6; for (let i = 1; i < n; i++) ln(`b${i}`, b.x + (b.w * i) / n, b.y + 10, b.x + (b.w * i) / n, b.y + b.h - 10); break; }
    case 'phy': for (let i = 0; i < 22; i++) ln(`p${i}`, x0 + 6 + (i * (w - 12)) / 21, b.y + b.h - 26, x0 + 6 + (i * (w - 12)) / 21, b.y + b.h - 10); break;
    default: break;
  }
  return L;
};

const Reg: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g stroke="#8FB2EE" strokeOpacity={0.55} strokeWidth={2} fill="none">
    <circle cx={x} cy={y} r={11} /><line x1={x - 20} y1={y} x2={x + 20} y2={y} /><line x1={x} y1={y - 20} x2={x} y2={y + 20} />
  </g>
);

/** draws into (x, y, w) of the current svg user space (aspect 1.6). `fill` 0..1 per block id; `bug` 0..1 per block id
 *  turns it red (the one failing check); `line` 0..1 outline strength; `labels` 0..1; `base` a floor for every fill */
export const Blueprint: React.FC<{x: number; y: number; w: number; id: string; fill?: Record<string, number>; bug?: Record<string, number>; line?: number; labels?: number; base?: number}> = ({x, y, w, id, fill = {}, bug = {}, line = 1, labels = 1, base = 0}) => {
  const s = w / 1600;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <pattern id={`${id}-g1`} patternUnits="userSpaceOnUse" x={-40} y={-40} width={25} height={25}><path d="M25 0H0V25" fill="none" stroke="#9CC0FF" strokeOpacity={0.045} strokeWidth={1.2} /></pattern>
        <pattern id={`${id}-g2`} patternUnits="userSpaceOnUse" x={-40} y={-40} width={100} height={100}><path d="M100 0H0V100" fill="none" stroke="#9CC0FF" strokeOpacity={0.075} strokeWidth={1.6} /></pattern>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0C1D44" /><stop offset="1" stopColor="#07132E" /></linearGradient>
      </defs>
      {/* the sheet, its two-level grid, registration marks */}
      <rect x={-40} y={-40} width={1680} height={1080} rx={22} fill={`url(#${id}-paper)`} stroke="#2E4E86" strokeWidth={2.5} />
      <rect x={-40} y={-40} width={1680} height={1080} rx={22} fill={`url(#${id}-g1)`} />
      <rect x={-40} y={-40} width={1680} height={1080} rx={22} fill={`url(#${id}-g2)`} />
      {[[-12, -12], [1612, -12], [-12, 1012], [1612, 1012]].map(([a, b], i) => <Reg key={i} x={a} y={b} />)}
      {/* the die boundary with tick marks */}
      <rect x={40} y={40} width={1520} height={920} rx={6} fill="#081634" fillOpacity={0.55} stroke="#7FA3E0" strokeOpacity={0.6} strokeWidth={2.2} />
      <g stroke="#7FA3E0" strokeOpacity={0.45} strokeWidth={1.6}>
        {Array.from({length: 31}, (_, i) => { const tx = 40 + i * (1520 / 30), L = i % 5 === 0 ? 16 : 8; return <g key={`t${i}`}><line x1={tx} y1={40} x2={tx} y2={40 - L} /><line x1={tx} y1={960} x2={tx} y2={960 + L} /></g>; })}
        {Array.from({length: 19}, (_, i) => { const ty = 40 + i * (920 / 18), L = i % 3 === 0 ? 16 : 8; return <g key={`u${i}`}><line x1={40} y1={ty} x2={40 - L} y2={ty} /><line x1={1560} y1={ty} x2={1560 + L} y2={ty} /></g>; })}
      </g>
      {BP_BLOCKS.map((b) => {
        const col = b.neutral ? '#8C9AB6' : blockColour(b.id), f = cl(Math.max(base, fill[b.id] ?? 0)), r = cl(bug[b.id] ?? 0);
        const c = r > 0.5 ? RED : col;
        return (
          <g key={b.id}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill={c} fillOpacity={(b.neutral ? 0.04 + 0.1 * f : 0.05 + 0.21 * f) + 0.22 * r} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill="none" stroke={c} strokeOpacity={(0.32 + 0.5 * Math.max(f, r)) * line} strokeWidth={2.7} />
            {inner(b, c, (0.12 + 0.3 * f) * line)}
          </g>
        );
      })}
      {labels > 0.01 ? (
        <g opacity={labels}>
          {BP_BLOCKS.map((b) => {
            const {lines, fs} = fitLabel(b), lh = fs * 1.12, y0 = b.y + b.h / 2 - ((lines.length - 1) * lh) / 2 + fs * 0.36;
            return lines.map((l, i) => (
              <text key={`${b.id}${i}`} x={b.x + b.w / 2} y={y0 + i * lh} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={fs} letterSpacing={fs * TRACK}
                    fill={b.neutral ? '#B4C2DC' : '#EEF4FF'} fillOpacity={b.neutral ? 0.75 : 0.95} stroke="#07132E" strokeOpacity={0.8} strokeWidth={6} paintOrder="stroke">{l}</text>
            ));
          })}
        </g>
      ) : null}
      {/* title block, bottom right of the sheet */}
      <g>
        <rect x={1180} y={976} width={420} height={44} rx={4} fill="#07132E" stroke="#7FA3E0" strokeOpacity={0.5} strokeWidth={1.6} />
        <line x1={1290} y1={976} x2={1290} y2={1020} stroke="#7FA3E0" strokeOpacity={0.5} strokeWidth={1.6} />
        <text x={1235} y={1005} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={19} letterSpacing={2} fill="#9FB8E6">A20 PRO</text>
        <text x={1300} y={1005} fontFamily={MONO} fontWeight={600} fontSize={17} letterSpacing={2} fill="#7E95C2">FLOORPLAN - ILLUSTRATION</text>
      </g>
    </g>
  );
};
export const BLUEPRINT_IDS = BP_BLOCKS.map((b) => b.id);
export const blueprintBlock = (id: string) => BP_BLOCKS.find((b) => b.id === id)!;
