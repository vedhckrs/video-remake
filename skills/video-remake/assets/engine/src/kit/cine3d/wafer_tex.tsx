// cine3d wafer kit, part 2: the generated textures. One die cell (die + half a street on every side) is drawn once
// and tiles over the whole wafer with mipmaps + anisotropic filtering, so a die reads as a die at every distance and
// never moires. Everything is seeded; nothing is loaded.
import * as THREE from 'three';
import {drawTexture, seeded} from './core';
import {PX, PZ, WAFER} from './wafer_parts';

const TEX = new Map<string, THREE.Texture>();
const memo = <T extends THREE.Texture>(key: string, make: () => T): T => { let t = TEX.get(key) as T | undefined; if (!t) { t = make(); TEX.set(key, t); } return t; };
const data = (t: THREE.Texture, srgb = false) => { t.flipY = false; t.anisotropy = 16; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };

export type Rect = {x: number; y: number; w: number; h: number};
export type Block = Rect & {type: 'mem' | 'logic' | 'analog'; orient: 0 | 1; hue: number; v: number; subs: (Rect & {v: number})[]};
const split = (r: Rect, rnd: () => number, minSide: number, maxArea: number, gap: number, out: Rect[]) => {
  const big = r.w * r.h > maxArea * (0.6 + 0.8 * rnd());
  if (!big || (r.w < minSide * 2 + gap && r.h < minSide * 2 + gap)) { out.push(r); return; }
  const alongX = r.w / r.h > 0.75 + 0.5 * rnd() && r.w >= minSide * 2 + gap, k = 0.34 + 0.32 * rnd();
  if (alongX || r.h < minSide * 2 + gap) {
    const w = Math.max(minSide, Math.min(r.w - gap - minSide, (r.w - gap) * k));
    split({x: r.x, y: r.y, w, h: r.h}, rnd, minSide, maxArea, gap, out); split({x: r.x + w + gap, y: r.y, w: r.w - w - gap, h: r.h}, rnd, minSide, maxArea, gap, out);
  } else {
    const h = Math.max(minSide, Math.min(r.h - gap - minSide, (r.h - gap) * k));
    split({x: r.x, y: r.y, w: r.w, h}, rnd, minSide, maxArea, gap, out); split({x: r.x, y: r.y + h + gap, w: r.w, h: r.h - h - gap}, rnd, minSide, maxArea, gap, out);
  }
};
/** bond pads round the die edge, cell coordinates in mm (origin = the cell corner) */
export const PAD = {size: 0.1, pitch: 0.21, inset: 0.2};
export const diePads = (): [number, number][] => {
  const s2 = WAFER.street / 2, x0 = s2 + PAD.inset, x1 = PX - s2 - PAD.inset, z0 = s2 + PAD.inset, z1 = PZ - s2 - PAD.inset, out: [number, number][] = [];
  const nx = Math.floor((x1 - x0 - 0.5) / PAD.pitch), nz = Math.floor((z1 - z0 - 0.5) / PAD.pitch);
  for (let i = 0; i <= nx; i++) { const x = (x0 + x1) / 2 + (i - nx / 2) * PAD.pitch; out.push([x, z0], [x, z1]); }
  for (let j = 0; j <= nz; j++) { const z = (z0 + z1) / 2 + (j - nz / 2) * PAD.pitch; out.push([x0, z], [x1, z]); }
  return out;
};
let FP: Block[] | null = null;
/** the seeded floorplan of one die (mm, cell coordinates): blocks with their sub-blocks */
export const dieFloorplan = (): Block[] => {
  if (FP) return FP;
  const rnd = seeded(8123), s2 = WAFER.street / 2, m = 0.46, raw: Rect[] = [];
  split({x: s2 + m, y: s2 + m, w: WAFER.dieW - 2 * m, h: WAFER.dieH - 2 * m}, rnd, 1.25, 7.5, 0.13, raw);
  FP = raw.map((r) => {
    const q = rnd(), type = q < 0.4 ? 'mem' : q < 0.86 ? 'logic' : 'analog', subs: Rect[] = [];
    split({x: r.x + 0.05, y: r.y + 0.05, w: r.w - 0.1, h: r.h - 0.1}, rnd, type === 'mem' ? 0.5 : 0.36, type === 'mem' ? 1.1 : type === 'logic' ? 0.5 : 1.6, 0.05, subs);
    return {...r, type, orient: rnd() < 0.5 ? 0 : 1, hue: rnd(), v: 0.35 + 0.65 * rnd(), subs: subs.map((s) => ({...s, v: 0.25 + 0.75 * rnd()}))} as Block;
  });
  return FP;
};

const TW = 1024, TH = 1536, KX = TW / PX, KZ = TH / PZ;
const hsl = (h: number, s: number, l: number) => `hsl(${(h * 360).toFixed(1)},${(s * 100).toFixed(1)}%,${(l * 100).toFixed(1)}%)`;
/** final-look colour of the die (used as the metal tint of the top layers): near-monochrome dark metal - steel and
 *  gunmetal greys, a few blocks with a faint warm copper cast. The floorplan reads through value, not hue. */
export const dieColorTex = () => memo('waferDieColor', () => data(drawTexture((g) => {
  const rnd = seeded(551), s2 = WAFER.street / 2, R = (x: number, y: number, w: number, h: number) => g.fillRect(x * KX, y * KZ, w * KX, h * KZ);
  g.fillStyle = '#121418'; g.fillRect(0, 0, TW, TH);
  // scribe-line test structures in the street (tiny monitors), kept clear of the saw line
  for (let i = 0; i < 26; i++) { g.fillStyle = hsl(0.6, 0.06, 0.16 + 0.1 * rnd()); const a = rnd() * PZ; R(0.02, a, 0.045, 0.12 + 0.3 * rnd()); R(rnd() * PX, PZ - 0.065, 0.12 + 0.3 * rnd(), 0.045); }
  g.fillStyle = '#25282E'; R(s2, s2, WAFER.dieW, WAFER.dieH);
  g.fillStyle = '#8C9097'; R(s2 + 0.03, s2 + 0.03, WAFER.dieW - 0.06, WAFER.dieH - 0.06);          // seal ring
  g.fillStyle = '#1E2126'; R(s2 + 0.09, s2 + 0.09, WAFER.dieW - 0.18, WAFER.dieH - 0.18);
  for (const b of dieFloorplan()) {
    // [hue, saturation, lightness]: memory = lighter cool steel, logic = darker gunmetal, analog / some logic = copper cast
    const copper = b.type === 'analog' || (b.type === 'logic' && b.hue > 0.78);
    const base = copper ? [0.07, 0.26, 0.3] : b.type === 'mem' ? [0.6, 0.07, 0.36 + 0.05 * b.hue] : [0.6 + 0.04 * b.hue, 0.05, 0.25 + 0.06 * b.hue];
    g.fillStyle = hsl(base[0], base[1] * 0.8, base[2] * 0.7); R(b.x, b.y, b.w, b.h);
    for (const s of b.subs) { g.fillStyle = hsl(base[0], base[1], base[2] * (0.8 + 0.34 * s.v)); R(s.x, s.y, s.w, s.h); }
  }
  for (const [x, z] of diePads()) { g.fillStyle = '#8E949C'; R(x - PAD.size / 2 - 0.012, z - PAD.size / 2 - 0.012, PAD.size + 0.024, PAD.size + 0.024); g.fillStyle = '#C9CDD3'; R(x - PAD.size / 2, z - PAD.size / 2, PAD.size, PAD.size); }
}, TW, TH, true), true));

const ch = (g: CanvasRenderingContext2D, c: 0 | 1 | 2, v: number) => { const q = Math.round(255 * Math.max(0, Math.min(1, v))); g.fillStyle = `rgb(${c === 0 ? q : 0},${c === 1 ? q : 0},${c === 2 ? q : 0})`; };
/** masks A: R = layer 1 (coarse wells, whole blocks), G = layer 2 (sub-blocks), B = layer 3 (wiring bars) */
export const dieMaskATex = () => memo('waferMaskA', () => data(drawTexture((g) => {
  const rnd = seeded(907), R = (x: number, y: number, w: number, h: number) => g.fillRect(x * KX, y * KZ, w * KX, h * KZ);
  g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.globalCompositeOperation = 'lighter';
  for (const b of dieFloorplan()) {
    ch(g, 0, b.v); R(b.x, b.y, b.w, b.h);
    for (const s of b.subs) {
      ch(g, 1, s.v); R(s.x, s.y, s.w, s.h);
      const pitch = 0.56 + 0.2 * rnd(), wd = pitch * 0.5, horiz = (b.orient === 0) !== (rnd() < 0.2);
      for (let a = 0.04; a + wd < (horiz ? s.h : s.w) - 0.03; a += pitch) {
        let p = 0.03; const len = horiz ? s.w : s.h;
        while (p < len - 0.1) { const l = Math.min(len - 0.03 - p, 0.5 + 2.2 * rnd()); ch(g, 2, 0.55 + 0.45 * rnd()); if (horiz) R(s.x + p, s.y + a, l, wd); else R(s.x + a, s.y + p, wd, l); p += l + 0.12 + 0.14 * rnd(); }
      }
    }
  }
  for (const [x, z] of diePads()) { ch(g, 2, 1); R(x - PAD.size / 2, z - PAD.size / 2, PAD.size, PAD.size); }
}, TW, TH, false)));
/** masks B: R = layer 4 (the finest, EUV: small cells), G / B = share of regular structure running along x / z
 *  (what diffracts: memory arrays strongly in one direction, logic weakly in both) */
export const dieMaskBTex = () => memo('waferMaskB', () => data(drawTexture((g) => {
  const rnd = seeded(4409), R = (x: number, y: number, w: number, h: number) => g.fillRect(x * KX, y * KZ, w * KX, h * KZ);
  g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.globalCompositeOperation = 'lighter';
  for (const b of dieFloorplan()) for (const s of b.subs) {
    const mem = b.type === 'mem', px = mem ? 0.16 : 0.18, pz = mem ? 0.125 : 0.14, flip = b.orient === 1;
    const cw = (flip ? pz : px), chh = (flip ? px : pz);
    for (let y = s.y + 0.03; y + chh * 0.62 < s.y + s.h - 0.02; y += chh) for (let x = s.x + 0.03; x + cw * 0.62 < s.x + s.w - 0.02; x += cw) {
      if (mem ? (Math.round((x - s.x) / cw) % 9 === 8 || Math.round((y - s.y) / chh) % 13 === 12) : rnd() < 0.34) continue;
      ch(g, 0, mem ? 0.8 + 0.2 * rnd() : 0.45 + 0.55 * rnd()); R(x, y, cw * 0.62, chh * 0.62);
    }
    const k = mem ? 0.82 + 0.18 * s.v : b.type === 'logic' ? 0.34 + 0.12 * s.v : 0.12;
    ch(g, 1, mem ? (flip ? 0.06 : k) : k * (flip ? 0.45 : 0.8)); R(s.x, s.y, s.w, s.h);
    ch(g, 2, mem ? (flip ? k : 0.06) : k * (flip ? 0.8 : 0.45)); R(s.x, s.y, s.w, s.h);
  }
}, TW, TH, false)));
/** micro tile (repeats every DETAIL_MM): R = metal tracks along x, G = finer tracks along z, B = dummy-fill squares */
export const DETAIL_MM = 1.6;
export const detailTex = () => memo('waferDetail', () => data(drawTexture((g, w) => {
  const rnd = seeded(77);
  g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'lighter';
  for (let y = 0; y < w; y += 16) { let x = 0; while (x < w) { const l = 24 + Math.floor(rnd() * 150); ch(g, 0, 0.6 + 0.4 * rnd()); g.fillRect(x, y + 2, Math.min(l, w - x - 4), 8); x += l + 8; } }
  for (let x = 0; x < w; x += 8) { let y = 0; while (y < w) { const l = 16 + Math.floor(rnd() * 90); ch(g, 1, 0.6 + 0.4 * rnd()); g.fillRect(x + 1, y, 4, Math.min(l, w - y - 3)); y += l + 6; } }
  for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) if (rnd() < 0.82) { ch(g, 2, 0.7 + 0.3 * rnd()); g.fillRect(x + 6, y + 6, 20, 20); }
}, 512, 512, false)));

// ---- the rest of the set ------------------------------------------------------------------------------------------
export const tapeTex = () => memo('waferTape', () => { const t = drawTexture((g, w, h) => {
  const rnd = seeded(31);
  g.fillStyle = '#566C88'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r), a = 0.035 + 0.04 * rnd(); gr.addColorStop(0, rnd() < 0.5 ? `rgba(200,212,228,${a})` : `rgba(40,50,66,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${rnd() < 0.5 ? '210,220,235' : '40,48,62'},${0.01 + 0.02 * rnd()})`; g.fillRect(0, y, w, 1 + Math.floor(rnd() * 2)); }
  // under the wafer the film sits in the shade of the dies: what shows through a kerf or between parted dies is dark
  { const r0 = (w / 2) * (WAFER.R / WAFER.tapeR), gr = g.createRadialGradient(w / 2, h / 2, r0 * 0.9, w / 2, h / 2, r0 * 1.035); gr.addColorStop(0, 'rgba(14,18,26,0.72)'); gr.addColorStop(1, 'rgba(14,18,26,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}, 1024, 1024, true); t.anisotropy = 16; return t; });
export const steelTex = () => memo('waferSteel', () => { const t = drawTexture((g, w, h) => {
  const rnd = seeded(12);
  g.fillStyle = '#B9BDC4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const y = rnd() * h, x = rnd() * w, l = 40 + rnd() * 380; g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '40,44,52'},${0.03 + 0.07 * rnd()})`; g.fillRect(x, y, l, 1); if (x + l > w) g.fillRect(0, y, x + l - w, 1); }
}, 512, 512, true); t.anisotropy = 16; t.repeat.set(1 / 70, 1 / 70); return t; });
export const legendTex = () => memo('waferLegend', () => { const t = drawTexture((g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(38,42,50,0.92)'; g.font = `600 ${Math.round(h * 0.4)}px Arial, Helvetica, sans-serif`; g.textBaseline = 'middle';
  const s = 'DIAMOND HUB BLADE     56 x 0.03 mm     MESH 3500     ';
  for (let i = 0; i < 3; i++) g.fillText(s, 20 + (i * w) / 3, h / 2, w / 3 - 40);
  for (let i = 0; i < 3; i++) g.fillRect((i * w) / 3 + 2, h * 0.3, 6, h * 0.4);
}, 2048, 96, true); t.anisotropy = 16; return t; });
/** soft panel for the mirror to reflect: bright core, long soft fall-off */
export const softboxTex = () => memo('waferSoftbox', () => drawTexture((g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const gx = g.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 24; i++) { const u = i / 24, k = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 1.32)), 1.6), q = Math.round(255 * Math.pow(k, 1 / 2.2)); gx.addColorStop(u, `rgb(${q},${q},${q})`); }
  g.fillStyle = gx; g.fillRect(0, 0, w, h);
  const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(0,0,0,1)'); gy.addColorStop(0.3, 'rgba(0,0,0,0.25)'); gy.addColorStop(0.55, 'rgba(0,0,0,0)'); gy.addColorStop(0.8, 'rgba(0,0,0,0.3)'); gy.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gy; g.fillRect(0, 0, w, h);
}, 256, 256, true));
