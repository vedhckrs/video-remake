// cine3d stack kit, part 1 (2 Dec 2026): geometry and generated textures for LayerStack3D (Act 4 "Why nobody copies
// it"). No clocks, no Math.random (seeded), every texture drawn once in code and cached by its key.
// Slab space: the slab lies flat, centred on the origin, x = width, y = thickness (up), z = depth, the FRONT edge
// (where the maker marks sit) faces +z. Units are world units (the slab is 8 x 8 x 0.8 by default).
import * as SI from 'simple-icons';
import * as THREE from 'three';
import {drawTexture, seeded} from './core';

export const STACK = {
  /** slab width (x), depth (z), thickness (y) */
  w: 8, d: 8, t: 0.8,
  /** plan corner radius and the rounded edge (bevel) radius */
  rc: 0.95, rb: 0.16,
  /** frosted inner panel: inset from the glass edge, its corner radius, its height inside the slab */
  inset: 0.55, panelR: 0.42, panelY: 0,
  /** gaps (clear space between two slabs): normal, exploded, merged into one block */
  gap: 0.9, explodeGap: 2.5, mergeGap: 0.05,
};
export type StackSize = {w: number; d: number; t: number; rc: number; rb: number};

// ---------------------------------------------------------------------------------------------------------------
// Geometry: a rounded slab with smooth normals everywhere (no faceted corners in the reflections).
// The side is a quarter-round bevel at the top, a straight wall, a quarter-round at the bottom.

const geoCache = new Map<string, THREE.BufferGeometry>();
export const slabGeo = (s: StackSize, cornerSeg = 18, bevelSeg = 8): THREE.BufferGeometry => {
  const key = `${s.w}|${s.d}|${s.t}|${s.rc}|${s.rb}|${cornerSeg}|${bevelSeg}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const rb = Math.min(s.rb, s.t * 0.45), rc = Math.max(s.rc, rb + 0.01);
  const hw = s.w / 2 - rb, hd = s.d / 2 - rb, rci = rc - rb;
  // inner perimeter (at inset rb) with outward normals, counter-clockwise seen from +y
  const per: {x: number; z: number; nx: number; nz: number}[] = [];
  const corners: [number, number, number][] = [[hw - rci, hd - rci, 0], [hw - rci, -(hd - rci), -Math.PI / 2], [-(hw - rci), -(hd - rci), -Math.PI], [-(hw - rci), hd - rci, -Math.PI * 1.5]];
  // walk +x+z -> +x-z -> -x-z -> -x+z, angles measured from +x toward +z
  for (const [cx, cz, a0] of corners) {
    for (let i = 0; i <= cornerSeg; i++) {
      const a = a0 + Math.PI / 2 - (i / cornerSeg) * (Math.PI / 2);
      per.push({x: cx + Math.cos(a) * rci, z: cz + Math.sin(a) * rci, nx: Math.cos(a), nz: Math.sin(a)});
    }
  }
  const prof: {c: number; y: number; s: number}[] = [];
  for (let i = 0; i <= bevelSeg; i++) { const th = -Math.PI / 2 + (i / bevelSeg) * (Math.PI / 2); prof.push({c: Math.cos(th), s: Math.sin(th), y: -(s.t / 2 - rb) + rb * Math.sin(th)}); }
  for (let i = 0; i <= bevelSeg; i++) { const th = (i / bevelSeg) * (Math.PI / 2); prof.push({c: Math.cos(th), s: Math.sin(th), y: s.t / 2 - rb + rb * Math.sin(th)}); }
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const P = per.length, R = prof.length;
  for (const q of per) for (const p of prof) {
    pos.push(q.x + q.nx * rb * p.c, p.y, q.z + q.nz * rb * p.c);
    nor.push(q.nx * p.c, p.s, q.nz * p.c);
  }
  for (let j = 0; j < P; j++) {
    const j1 = (j + 1) % P;
    for (let r = 0; r < R - 1; r++) idx.push(j * R + r, j1 * R + r, j1 * R + r + 1, j * R + r, j1 * R + r + 1, j * R + r + 1);
  }
  // caps (fan; the plan is convex)
  for (const top of [1, -1]) {
    const c0 = pos.length / 3;
    pos.push(0, (top * s.t) / 2, 0); nor.push(0, top, 0);
    for (const q of per) { pos.push(q.x, (top * s.t) / 2, q.z); nor.push(0, top, 0); }
    for (let j = 0; j < P; j++) idx.push(c0, c0 + 1 + j, c0 + 1 + ((j + 1) % P));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  // make every triangle face outward (its winding agrees with the vertex normals)
  const v = (i: number) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const n = (i: number) => new THREE.Vector3(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
  for (let k = 0; k < idx.length; k += 3) {
    const a = v(idx[k]), b = v(idx[k + 1]), c = v(idx[k + 2]);
    const fn = b.clone().sub(a).cross(c.clone().sub(a));
    if (fn.lengthSq() < 1e-14) continue;
    if (fn.dot(n(idx[k]).add(n(idx[k + 1])).add(n(idx[k + 2]))) < 0) { const tmp = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = tmp; }
  }
  g.setIndex(idx);
  g.computeBoundingSphere();
  g.computeBoundingBox();
  geoCache.set(key, g);
  return g;
};

/** small machined shim block (unit size, rounded; scaled per use) */
let shimG: THREE.BufferGeometry | null = null;
export const shimGeo = () => (shimG ??= slabGeo({w: 1, d: 1, t: 1, rc: 0.12, rb: 0.06}, 6, 3));

// ---------------------------------------------------------------------------------------------------------------
// Panel patterns (1024 px, drawn once). Mostly neutral values: the layer tint colours them when they light up.

export type StackPattern = 'die' | 'ui' | 'grid' | 'blocks' | 'none';
const texCache = new Map<string, THREE.Texture>();
const cached = (key: string, make: () => THREE.Texture) => { const h = texCache.get(key); if (h) return h; const t = make(); texCache.set(key, t); return t; };

const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath();
};
/** frosted base: a soft, slightly uneven grey with fine grain */
const frost = (g: CanvasRenderingContext2D, w: number, h: number, base: [number, number, number], seed: number) => {
  g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
  const r = seeded(seed);
  const gr = g.createRadialGradient(w * 0.32, h * 0.28, 0, w * 0.5, h * 0.5, w * 0.75);
  gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.06)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
};
const hair = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };

/** the chip: an A20-class floorplan look - CPU cores, GPU array, neural engine, cache, memory PHYs, pad ring */
const drawDie = (g: CanvasRenderingContext2D, W: number) => {
  frost(g, W, W, [40, 41, 52], 11);
  const r = seeded(77), m = W * 0.06, s = W - 2 * m;
  // pad ring
  g.fillStyle = 'rgba(150,156,176,0.5)';
  for (let i = 0; i < 46; i++) { const k = m + (i + 0.5) * (s / 46); for (const [x, y] of [[k, m * 0.45], [k, W - m * 0.45], [m * 0.45, k], [W - m * 0.45, k]]) g.fillRect(x - 3, y - 3, 6, 6); }
  g.strokeStyle = 'rgba(160,166,190,0.35)'; g.lineWidth = 2; rrect(g, m, m, s, s, 10); g.stroke();
  const blk = (x: number, y: number, w: number, h: number, fill: string, cells: [number, number] = [0, 0], line = 'rgba(190,196,220,0.32)') => {
    const X = m + x * s, Y = m + y * s, Wd = w * s, Hd = h * s;
    g.fillStyle = fill; rrect(g, X, Y, Wd, Hd, 4); g.fill();
    g.strokeStyle = 'rgba(210,214,235,0.45)'; g.lineWidth = 1.6; rrect(g, X, Y, Wd, Hd, 4); g.stroke();
    g.strokeStyle = line; g.lineWidth = 1;
    for (let i = 1; i < cells[0]; i++) hair(g, X + (Wd * i) / cells[0], Y + 3, X + (Wd * i) / cells[0], Y + Hd - 3);
    for (let i = 1; i < cells[1]; i++) hair(g, X + 3, Y + (Hd * i) / cells[1], X + Wd - 3, Y + (Hd * i) / cells[1]);
  };
  // performance cores (2, big), efficiency cores (4)
  blk(0.02, 0.03, 0.2, 0.26, '#4A4466', [2, 3]); blk(0.23, 0.03, 0.2, 0.26, '#4A4466', [2, 3]);
  for (let i = 0; i < 4; i++) blk(0.02 + i * 0.105, 0.31, 0.095, 0.12, '#3E3C56', [1, 2]);
  // GPU: 6 cores
  for (let i = 0; i < 6; i++) blk(0.47 + (i % 3) * 0.17, 0.03 + Math.floor(i / 3) * 0.2, 0.16, 0.19, '#383E58', [4, 4], 'rgba(170,180,215,0.28)');
  // system cache: a big block of fine cells
  blk(0.02, 0.46, 0.43, 0.25, '#30343F', [24, 10], 'rgba(170,176,200,0.22)');
  // neural engine: 16 tiles
  for (let i = 0; i < 16; i++) blk(0.47 + (i % 8) * 0.064, 0.44 + Math.floor(i / 8) * 0.1, 0.058, 0.09, '#46405E', [0, 0]);
  // media, display, ISP, secure enclave - assorted logic
  const spots: [number, number, number, number][] = [[0.47, 0.65, 0.16, 0.14], [0.64, 0.65, 0.12, 0.14], [0.77, 0.65, 0.21, 0.14], [0.02, 0.73, 0.2, 0.16], [0.23, 0.73, 0.22, 0.16]];
  for (const [x, y, w, h] of spots) blk(x, y, w, h, r() > 0.5 ? '#373A48' : '#3C3950', [Math.floor(2 + r() * 5), Math.floor(1 + r() * 3)]);
  // memory interfaces along the bottom
  for (let i = 0; i < 8; i++) blk(0.02 + i * 0.12, 0.91, 0.11, 0.07, '#2C303A', [6, 1]);
  // fine standard-cell rows over the logic
  g.strokeStyle = 'rgba(200,205,230,0.07)'; g.lineWidth = 1;
  for (let y = m; y < W - m; y += 5) hair(g, m, y, W - m, y);
};

/** iOS: a fine engineering grid, the system as nested rounded frames and service tiles */
const drawGrid = (g: CanvasRenderingContext2D, W: number) => {
  frost(g, W, W, [40, 44, 54], 12);
  g.strokeStyle = 'rgba(200,215,240,0.12)'; g.lineWidth = 1;
  for (let i = 1; i < 32; i++) { const k = (i * W) / 32; hair(g, k, 0, k, W); hair(g, 0, k, W, k); }
  g.strokeStyle = 'rgba(210,225,250,0.26)'; g.lineWidth = 1.4;
  for (let i = 1; i < 8; i++) { const k = (i * W) / 8; hair(g, k, 0, k, W); hair(g, 0, k, W, k); }
  const m = W * 0.08;
  g.strokeStyle = 'rgba(225,235,255,0.6)'; g.lineWidth = 3; rrect(g, m, m, W - 2 * m, W - 2 * m, 46); g.stroke();
  g.lineWidth = 2; rrect(g, m * 2.1, m * 2.1, W - 4.2 * m, W - 4.2 * m, 34); g.stroke();
  // core in the middle
  g.fillStyle = 'rgba(205,222,255,0.55)'; rrect(g, W * 0.39, W * 0.39, W * 0.22, W * 0.22, 26); g.fill();
  g.strokeStyle = 'rgba(240,246,255,0.8)'; g.lineWidth = 2.5; rrect(g, W * 0.39, W * 0.39, W * 0.22, W * 0.22, 26); g.stroke();
  // services round the core
  const r = seeded(31);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26, rad = W * 0.255, cx = W / 2 + Math.cos(a) * rad, cy = W / 2 + Math.sin(a) * rad, s = W * (0.065 + r() * 0.02);
    g.fillStyle = `rgba(190,210,245,${0.22 + r() * 0.2})`; rrect(g, cx - s / 2, cy - s / 2, s, s, 12); g.fill();
    g.strokeStyle = 'rgba(225,236,255,0.55)'; g.lineWidth = 1.6; rrect(g, cx - s / 2, cy - s / 2, s, s, 12); g.stroke();
    g.strokeStyle = 'rgba(215,228,255,0.22)'; g.lineWidth = 1.2; hair(g, cx, cy, W / 2 + Math.cos(a) * W * 0.12, W / 2 + Math.sin(a) * W * 0.12);
  }
};

/** frameworks: rows of module tiles (the toolkits developers build with) */
const drawBlocks = (g: CanvasRenderingContext2D, W: number) => {
  frost(g, W, W, [34, 44, 46], 13);
  const r = seeded(53), m = W * 0.07;
  let y = m;
  const rows = [5, 3, 4, 2, 4];
  for (let ri = 0; ri < rows.length; ri++) {
    const n = rows[ri], h = (W - 2 * m - (rows.length - 1) * 16) / rows.length;
    const ws = Array.from({length: n}, () => 0.6 + r());
    const tot = ws.reduce((a, b) => a + b, 0);
    let x = m;
    for (let i = 0; i < n; i++) {
      const w = ((W - 2 * m - (n - 1) * 16) * ws[i]) / tot;
      g.fillStyle = `rgba(150,215,205,${0.16 + r() * 0.22})`; rrect(g, x, y, w, h, 18); g.fill();
      g.strokeStyle = 'rgba(190,240,232,0.55)'; g.lineWidth = 2; rrect(g, x, y, w, h, 18); g.stroke();
      // a few "API" lines inside each module
      g.fillStyle = 'rgba(210,245,240,0.35)';
      const lines = 2 + Math.floor(r() * 3);
      for (let k = 0; k < lines; k++) { const lw = w * (0.3 + r() * 0.45); rrect(g, x + 18, y + 22 + k * 20, lw, 7, 3.5); g.fill(); }
      g.fillStyle = 'rgba(220,250,245,0.6)'; rrect(g, x + 18, y + h - 34, 16, 16, 5); g.fill();
      x += w + 16;
    }
    y += h + 16;
  }
};

/** apps: a tiny home-screen icon grid with a dock */
const drawUi = (g: CanvasRenderingContext2D, W: number) => {
  frost(g, W, W, [46, 44, 42], 14);
  const r = seeded(91), cols = 6, rowsN = 5, m = W * 0.09, gap = W * 0.035;
  const s = (W - 2 * m - (cols - 1) * gap) / cols;
  const hues = [[255, 214, 170], [255, 236, 214], [236, 226, 255], [214, 236, 255], [255, 222, 222], [226, 246, 226]];
  for (let rr2 = 0; rr2 < rowsN; rr2++) for (let c = 0; c < cols; c++) {
    const x = m + c * (s + gap), y = m + rr2 * (s + gap * 1.25);
    const h = hues[Math.floor(r() * hues.length)], a = 0.3 + r() * 0.35;
    const gr = g.createLinearGradient(x, y, x + s, y + s);
    gr.addColorStop(0, `rgba(${h.join(',')},${a + 0.15})`); gr.addColorStop(1, `rgba(${h.join(',')},${a * 0.6})`);
    g.fillStyle = gr; rrect(g, x, y, s, s, s * 0.24); g.fill();
    g.strokeStyle = 'rgba(255,246,236,0.5)'; g.lineWidth = 1.6; rrect(g, x, y, s, s, s * 0.24); g.stroke();
    // a simple glyph per icon
    g.fillStyle = 'rgba(255,250,244,0.55)';
    const k = Math.floor(r() * 3);
    if (k === 0) { g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.2, 0, Math.PI * 2); g.fill(); }
    else if (k === 1) { rrect(g, x + s * 0.28, y + s * 0.3, s * 0.44, s * 0.4, s * 0.06); g.fill(); }
    else { rrect(g, x + s * 0.25, y + s * 0.44, s * 0.5, s * 0.12, s * 0.06); g.fill(); }
  }
  // dock
  const dy = W - m - s * 1.2;
  g.fillStyle = 'rgba(255,240,226,0.14)'; rrect(g, m * 0.7, dy, W - 1.4 * m, s * 1.32, s * 0.36); g.fill();
  g.strokeStyle = 'rgba(255,244,232,0.4)'; g.lineWidth = 1.6; rrect(g, m * 0.7, dy, W - 1.4 * m, s * 1.32, s * 0.36); g.stroke();
  for (let c = 0; c < 4; c++) { const x = W / 2 - 2 * s - 1.5 * gap + c * (s + gap); g.fillStyle = 'rgba(255,236,214,0.45)'; rrect(g, x, dy + s * 0.16, s, s, s * 0.24); g.fill(); }
};

export const patternTex = (p: StackPattern) => cached(`pat:${p}`, () => drawTexture((g, w) => {
  if (p === 'die') drawDie(g, w);
  else if (p === 'grid') drawGrid(g, w);
  else if (p === 'blocks') drawBlocks(g, w);
  else if (p === 'ui') drawUi(g, w);
  else frost(g, w, w, [40, 42, 48], 15);
}, 1024, 1024));

// ---------------------------------------------------------------------------------------------------------------
// Maker marks: Simple Icons paths drawn white into a strip that covers the slab's front wall (alpha = the mark).

type Icon = {path: string; title: string};
const ICONS = SI as unknown as Record<string, Icon | undefined>;
/** `apple`, `android`, `qualcomm`... -> the Simple Icons entry (`siApple`...), or null if the package has none */
export const iconOf = (name: string): Icon | null => {
  const k = 'si' + name.charAt(0).toUpperCase() + name.slice(1);
  const i = ICONS[k];
  return i && typeof i.path === 'string' ? i : null;
};
/** the drawn bounds of an icon inside its 24 x 24 box (measured once on a small canvas) */
const boxCache = new Map<string, {x: number; y: number; w: number; h: number}>();
const iconBox = (ic: Icon) => {
  const hit = boxCache.get(ic.path);
  if (hit) return hit;
  const N = 240, c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d')!; g.scale(N / 24, N / 24); g.fill(new Path2D(ic.path));
  const d = g.getImageData(0, 0, N, N).data;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const b = x1 >= x0 ? {x: (x0 * 24) / N, y: (y0 * 24) / N, w: ((x1 - x0 + 1) * 24) / N, h: ((y1 - y0 + 1) * 24) / N} : {x: 0, y: 0, w: 24, h: 24};
  boxCache.set(ic.path, b);
  return b;
};
/** the strip spans the wall: x across the width (w world units), y across the thickness (t). `mark` = icon height
 *  as a share of the thickness; marks are centred as a row with even spacing. */
export const edgeTex = (logos: string[], w: number, t: number, mark = 0.38) => cached(`edge:${logos.join(',')}|${w}|${t}|${mark}`, () => {
  const H = 256, Wpx = Math.round((H * w) / t);
  return drawTexture((g) => {
    g.clearRect(0, 0, Wpx, H);
    const icons = logos.map(iconOf).filter((i): i is Icon => !!i).map((ic) => ({ic, b: iconBox(ic)}));
    // each mark keeps its own aspect: square marks are `mark` tall, wordmarks are capped in width
    const s = H * mark, sizes = icons.map(({b}) => { const a = b.w / b.h; const h = a > 2.2 ? Math.min(s * 0.5, (s * 2.4) / a) : a > 1.3 ? s * 0.78 : s; return {h, w: h * a}; });
    const gap = s * 0.75, tot = sizes.reduce((q, z) => q + z.w, 0) + Math.max(0, icons.length - 1) * gap;
    let x = Wpx / 2 - tot / 2;
    g.fillStyle = '#FFFFFF';
    icons.forEach(({ic, b}, i) => {
      const z = sizes[i], k = z.h / b.h;
      g.save(); g.translate(x, H / 2 - z.h / 2); g.scale(k, k); g.translate(-b.x, -b.y); g.fill(new Path2D(ic.path)); g.restore();
      x += z.w + gap;
    });
  }, Wpx, H);
});
