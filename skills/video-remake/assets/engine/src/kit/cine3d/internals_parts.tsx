// cine3d internals - parts (1 Dec 2026): geometry, texture and material helpers for PhoneInternals3D, and the part
// registry (one record per addressable part: its group, its materials, its ghost twin, its shader uniforms).
// Everything is built in PHONE SPACE (Apple's model: 10 units tall, 1 unit = 15 mm, y up, back = +z), so a part's
// group matrix is only its explode / lift / hinge offset. No clocks, no Math.random (seeded), textures drawn once.
import {siApple} from 'simple-icons';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {drawTexture, seeded} from './core';

export type P2 = [number, number];
export type Rect = {x: number; y: number; w: number; h: number};
const PI = Math.PI;

// ---------------------------------------------------------------------------------------------------------------
// Shapes and solids

export const rr = (w: number, h: number, r: number, cx = 0, cy = 0) => {
  const s = new THREE.Shape();
  const x = cx - w / 2, y = cy - h / 2;
  const q = Math.max(0.0005, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4));
  s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.absarc(x + w - q, y + q, q, -PI / 2, 0, false);
  s.lineTo(x + w, y + h - q); s.absarc(x + w - q, y + h - q, q, 0, PI / 2, false);
  s.lineTo(x + q, y + h); s.absarc(x + q, y + h - q, q, PI / 2, PI, false);
  s.lineTo(x, y + q); s.absarc(x + q, y + q, q, PI, PI * 1.5, false);
  return s;
};
/** closed polygon with every corner rounded by `r` (counter-clockwise points) */
export const poly = (pts: P2[], r: number) => {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const q = Math.min(r, la / 2, lc / 2);
    const p0: P2 = [b[0] + ((a[0] - b[0]) / la) * q, b[1] + ((a[1] - b[1]) / la) * q];
    const p1: P2 = [b[0] + ((c[0] - b[0]) / lc) * q, b[1] + ((c[1] - b[1]) / lc) * q];
    if (i === 0) s.moveTo(p0[0], p0[1]); else s.lineTo(p0[0], p0[1]);
    s.quadraticCurveTo(b[0], b[1], p1[0], p1[1]);
  }
  s.closePath();
  return s;
};
export const circle = (r: number, cx = 0, cy = 0) => { const s = new THREE.Shape(); s.absarc(cx, cy, r, 0, PI * 2, false); return s; };
export const withHoles = (s: THREE.Shape, holes: THREE.Shape[]) => { s.holes.push(...holes); return s; };

/** a plate z0..z1 of `shape` with a chamfered / filleted edge (`bevel`); groups: 0 = faces, 1 = wall */
export const slab = (shape: THREE.Shape, z0: number, z1: number, bevel = 0.006, seg = 2, curve = 10) => {
  const b = Math.min(bevel, (z1 - z0) * 0.45);
  const g = new THREE.ExtrudeGeometry(shape, {depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve});
  g.translate(0, 0, z0 + b);
  return g;
};
export const box = (cx: number, cy: number, w: number, h: number, z0: number, z1: number, r = 0.01, bevel = 0.005) => slab(rr(w, h, r, cx, cy), z0, z1, bevel, 2, 5);
export const cyl = (cx: number, cy: number, r: number, z0: number, z1: number, seg = 32) => {
  const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg);
  g.rotateX(PI / 2); g.translate(cx, cy, (z0 + z1) / 2);
  return g;
};
/** revolve a [radius, z] profile round the z axis at (cx, cy); list the points bottom-outer -> up -> inward */
export const lathe = (profile: P2[], cx = 0, cy = 0, seg = 56) => {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(Math.max(r, 1e-4), z)), seg);
  g.rotateX(PI / 2); g.translate(cx, cy, 0);
  return g;
};
export const face = (shape: THREE.Shape, z: number, back = false) => {
  const g = new THREE.ShapeGeometry(shape, 10);
  if (back) g.rotateY(PI); // (mirrors x: use for shapes symmetric about x = 0)
  g.translate(0, 0, z);
  return g;
};
export const quadAt = (cx: number, cy: number, w: number, h: number, z: number, back = false) => {
  const g = new THREE.PlaneGeometry(w, h);
  if (back) g.rotateY(PI);
  g.translate(cx, cy, z);
  return g;
};
/** planar uv over the rectangle x0..x1, y0..y1 (u to +x, v to +y) */
export const uvBox = <G extends THREE.BufferGeometry>(g: G, x0: number, y0: number, x1: number, y1: number): G => {
  const p = g.getAttribute('position'), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - x0) / (x1 - x0); uv[i * 2 + 1] = (p.getY(i) - y0) / (y1 - y0); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
};
export const merge = (gs: THREE.BufferGeometry[]) => {
  const m = mergeGeometries(gs.map((g) => { const k = g.index ? g.toNonIndexed() : g; k.clearGroups(); return k; }), false);
  if (!m) throw new Error('internals: merge failed');
  return m;
};
export const mat4 = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rotZ = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rotZ), new THREE.Vector3(sx, sy, sz));

// ---------------------------------------------------------------------------------------------------------------
// Textures (drawn once, memoised by key)

const TEX = new Map<string, THREE.Texture>();
export const tex = (key: string, make: () => THREE.Texture) => {
  let t = TEX.get(key);
  if (!t) { t = make(); t.anisotropy = 16; TEX.set(key, t); }
  return t;
};
const SANS = 'Arial, Helvetica, sans-serif', MONO = 'Consolas, "Courier New", monospace';
const appleOn = (g: CanvasRenderingContext2D, cx: number, cy: number, h: number, mode: 'fill' | 'stroke', lw = 2) => {
  g.save(); g.translate(cx - h / 2, cy - h / 2); g.scale(h / 24, h / 24);
  const p = new Path2D(siApple.path);
  if (mode === 'fill') g.fill(p); else { g.lineWidth = (lw * 24) / h; g.stroke(p); }
  g.restore();
};

export const grainTex = () => tex('grain', () => {
  const t = drawTexture((g, w, h) => {
    const r = seeded(77), d = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = 110 + r() * 60; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    g.putImageData(d, 0, 0);
  }, 256, 256, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14);
  return t;
});
/** fine parallel streaks: brushed metal (used as a light albedo / roughness variation) */
export const brushTex = (key = 'brush', rep: P2 = [1, 1]) => tex(key, () => {
  const t = drawTexture((g, w, h) => {
    g.fillStyle = '#E6E6E6'; g.fillRect(0, 0, w, h);
    const r = seeded(31);
    for (let i = 0; i < 1500; i++) { const y = r() * h, v = r(); g.strokeStyle = v > 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.3})` : `rgba(0,0,0,${0.04 + r() * 0.14})`; g.lineWidth = 0.6 + r(); const x = r() * w, l = 60 + r() * 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); if (x + l > w) { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + l - w, y); g.stroke(); } }
  }, 512, 512);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  return t;
});

/** black solder-mask board face: mottled mask, trace bundles, vias, gold pad rows and baked contact shadow round
 *  each footprint, tiny generic silk-screen. Covers x0..x1, y0..y1 at `ppu` px per unit. */
export const pcbTex = (key: string, x0: number, y0: number, x1: number, y1: number, ppu: number, seed: number, fps: (Rect & {pads?: boolean; ao?: number})[], ring = false) => tex(key, () =>
  drawTexture((g, w, h) => {
    const r = seeded(seed), X = (x: number) => (x - x0) * ppu, Y = (y: number) => (y1 - y) * ppu;
    g.fillStyle = '#090B0E'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, q = 60 + r() * 260; const gr = g.createRadialGradient(x, y, 0, x, y, q); const c = r() > 0.5 ? '40,56,74' : '0,0,0'; gr.addColorStop(0, `rgba(${c},0.10)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
    // trace bundles with a 45 degree jog
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 170; i++) {
      const n = 2 + Math.floor(r() * 8), pitch = 5 + Math.floor(r() * 3), horiz = r() > 0.45;
      const x = r() * w, y = r() * h, l1 = 40 + r() * 320, l2 = 30 + r() * 240, jog = (r() > 0.5 ? 1 : -1) * (20 + r() * 90);
      g.strokeStyle = r() > 0.82 ? 'rgba(122,96,48,0.55)' : `rgba(${28 + r() * 16},${38 + r() * 18},${50 + r() * 20},0.9)`;
      g.lineWidth = 1.6 + r() * 0.8;
      for (let k = 0; k < n; k++) {
        const o = k * pitch;
        g.beginPath();
        if (horiz) { g.moveTo(x, y + o); g.lineTo(x + l1, y + o); g.lineTo(x + l1 + Math.abs(jog), y + o + jog); g.lineTo(x + l1 + Math.abs(jog) + l2, y + o + jog); }
        else { g.moveTo(x + o, y); g.lineTo(x + o, y + l1); g.lineTo(x + o + jog, y + l1 + Math.abs(jog)); g.lineTo(x + o + jog, y + l1 + Math.abs(jog) + l2); }
        g.stroke();
      }
    }
    for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, q = 1.6 + r() * 1.6; g.fillStyle = '#1C232B'; g.beginPath(); g.arc(x, y, q + 1.4, 0, 7); g.fill(); g.fillStyle = r() > 0.6 ? '#8C733A' : '#05070A'; g.beginPath(); g.arc(x, y, q * 0.6, 0, 7); g.fill(); }
    // test points
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h; g.fillStyle = '#C9A45A'; g.beginPath(); g.arc(x, y, 3.2 + r() * 2.5, 0, 7); g.fill(); }
    g.font = `${Math.round(ppu * 0.022)}px ${MONO}`; g.fillStyle = 'rgba(214,220,228,0.5)';
    const pre = ['C', 'R', 'L', 'U', 'FL', 'TP', 'D'];
    for (let i = 0; i < 60; i++) g.fillText(pre[Math.floor(r() * pre.length)] + Math.floor(10 + r() * 890), r() * w, r() * h);
    if (ring) {
      // landing pads of the interposer ring: two rows round the edge
      g.fillStyle = '#AEB3BB';
      for (const off of [0.032, 0.068]) {
        const a = off * ppu, q = 0.011 * ppu, pt = 0.036 * ppu;
        for (let x = a + 0.05 * ppu; x <= w - a - 0.05 * ppu; x += pt) for (const y of [a, h - a]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
        for (let y = a + 0.05 * ppu; y <= h - a - 0.05 * ppu; y += pt) for (const x of [a, w - a]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
      }
    }
    for (const f of fps) {
      const fx = X(f.x - f.w / 2), fy = Y(f.y + f.h / 2), fw = f.w * ppu, fh = f.h * ppu, ao = f.ao ?? 1;
      g.save(); g.shadowColor = `rgba(0,0,0,${0.95 * ao})`; g.shadowBlur = ppu * 0.05; g.fillStyle = '#06080A'; g.fillRect(fx, fy, fw, fh); g.fillRect(fx, fy, fw, fh); g.restore();
      if (f.pads) {
        g.fillStyle = '#C6A257';
        const p = ppu * 0.017, m = ppu * 0.016;
        for (let x = fx + p; x < fx + fw - p; x += p * 1.9) { g.fillRect(x, fy - m - p * 0.9, p, p * 0.9); g.fillRect(x, fy + fh + m, p, p * 0.9); }
        for (let y = fy + p; y < fy + fh - p; y += p * 1.9) { g.fillRect(fx - m - p * 0.9, y, p * 0.9, p); g.fillRect(fx + fw + m, y, p * 0.9, p); }
      }
      g.strokeStyle = 'rgba(214,220,228,0.32)'; g.lineWidth = 1.5; g.strokeRect(fx - ppu * 0.012, fy - ppu * 0.012, fw + ppu * 0.024, fh + ppu * 0.024);
    }
  }, Math.round((x1 - x0) * ppu), Math.round((y1 - y0) * ppu)));

/** laser marking on a package: generic lines, optional Apple mark (outline or faint fill), optional data matrix */
export const markTex = (key: string, o: {w: number; h: number; lines?: string[]; logo?: 'outline' | 'faint'; matrix?: boolean; ink?: string; logoH?: number; edge?: string; dot?: boolean; fs?: number}) => tex(key, () =>
  drawTexture((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const ink = o.ink ?? 'rgba(205,212,222,0.62)', u = Math.min(w, h);
    g.fillStyle = ink; g.strokeStyle = ink;
    if (o.logo) { const lh = u * (o.logoH ?? 0.34); if (o.logo === 'outline') appleOn(g, w / 2, h * 0.47, lh, 'stroke', u * 0.008); else { g.globalAlpha = 0.5; appleOn(g, w / 2, h * 0.42, lh, 'fill'); g.globalAlpha = 1; } }
    const fs = o.fs ?? 0.075;
    if (o.lines) { g.font = `${Math.round(u * fs)}px ${MONO}`; g.textAlign = o.logo ? 'center' : 'left'; o.lines.forEach((l, i) => g.fillText(l, o.logo ? w / 2 : w * 0.1, (o.logo ? h * 0.72 : h * 0.3) + i * u * fs * 1.4)); }
    if (o.edge) { g.font = `${Math.round(u * 0.04)}px ${MONO}`; g.textAlign = 'left'; g.fillText(o.edge, w * 0.07, h * 0.94); }
    if (o.dot) { g.beginPath(); g.arc(w * 0.09, h - u * 0.16, u * 0.03, 0, 7); g.stroke(); }
    if (o.matrix) { const r = seeded(o.w * 977 + 5), n = 14, s = (u * 0.3) / n, mx = w - u * 0.12 - n * s, my = h - u * 0.14 - n * s; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i === 0 || j === n - 1 || r() > 0.52) g.fillRect(mx + i * s, my + j * s, s * 0.86, s * 0.86); }
  }, Math.round(512 * Math.max(1, o.w / o.h)), Math.round(512 * Math.max(1, o.h / o.w))));

/** the battery's printed label (matte black film, light print): generic text and marks only - no capacity, no maker */
export const batteryTex = (w0: number, h0: number) => tex('batteryLabel', () =>
  drawTexture((g, w, h) => {
    const k = w / w0, r = seeded(9), ink = (a: number) => `rgba(222,227,235,${a})`;
    g.fillStyle = '#0D0E11'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.018})`; g.fillRect(r() * w, r() * h, 20 + r() * 120, 1); }
    const mx = 0.14 * k;
    // top: three spaced code lines (letters only) and a data matrix
    g.fillStyle = ink(0.78); g.font = `${0.085 * k}px ${MONO}`;
    ['C E L L   A S S Y', 'L I T H I U M - I O N', 'S E R I E S   A'].forEach((l, i) => g.fillText(l, mx, (0.3 + i * 0.13) * k));
    const s = 0.017 * k, qx = w - mx - 16 * s; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if (i === 0 || j === 15 || r() > 0.5) g.fillRect(qx + i * s, 0.2 * k + j * s, s * 0.88, s * 0.88);
    // generic marks: ring, triangle, crossed bin, double arrow ring
    g.strokeStyle = ink(0.75); g.lineWidth = 0.014 * k; g.lineJoin = 'round';
    const row = (n: number, draw: (cx: number, i: number) => void) => { for (let i = 0; i < n; i++) draw(mx + ((i + 0.5) * (w - 2 * mx)) / n, i); };
    const y1 = 0.92 * k, q = 0.1 * k;
    row(4, (cx, i) => {
      g.beginPath();
      if (i === 0) { g.arc(cx, y1, q, 0.5, 5.8); }
      else if (i === 1) { g.moveTo(cx - q, y1 + q * 0.85); g.lineTo(cx, y1 - q * 0.9); g.lineTo(cx + q, y1 + q * 0.85); g.closePath(); g.moveTo(cx, y1 - q * 0.3); g.lineTo(cx, y1 + q * 0.3); }
      else if (i === 2) { g.rect(cx - q * 0.6, y1 - q * 0.6, q * 1.2, q * 1.5); g.moveTo(cx - q * 0.85, y1 - q * 0.6); g.lineTo(cx + q * 0.85, y1 - q * 0.6); g.moveTo(cx - q, y1 - q); g.lineTo(cx + q, y1 + q); g.moveTo(cx + q, y1 - q); g.lineTo(cx - q, y1 + q); }
      else { g.arc(cx, y1, q, 0.3, 2.7); g.moveTo(cx - q, y1); g.arc(cx, y1, q, 3.45, 5.85); }
      g.stroke();
    });
    g.fillStyle = ink(0.8); g.font = `600 ${0.1 * k}px ${SANS}`; g.textAlign = 'center'; g.fillText('Li-ion', w / 2, 1.3 * k);
    const y2 = 1.62 * k, q2 = 0.14 * k;
    g.lineWidth = 0.02 * k;
    row(3, (cx, i) => { g.beginPath(); if (i === 0) g.arc(cx, y2, q2, 0.9, 5.4); else if (i === 1) { g.arc(cx, y2, q2, 0, 7); g.moveTo(cx - q2 * 0.5, y2); g.lineTo(cx + q2 * 0.5, y2); } else { g.rect(cx - q2, y2 - q2, q2 * 2, q2 * 2); g.moveTo(cx - q2 * 0.5, y2 + q2 * 0.4); g.lineTo(cx, y2 - q2 * 0.5); g.lineTo(cx + q2 * 0.5, y2 + q2 * 0.4); } g.stroke(); });
    // the small print
    g.textAlign = 'left'; g.fillStyle = ink(0.62); g.font = `${0.062 * k}px ${SANS}`;
    const words = 'Rechargeable lithium-ion battery. Caution: do not disassemble, puncture, crush, bend, heat or burn. Do not use if swollen or after contact with water. Replace only with the same type. Service by authorised technicians only. Keep away from children. Recycle or dispose of according to local regulations. See the device manual for safety information. Designed for this device only.'.split(' ');
    let line = '', y = 2.0 * k;
    for (const wd of words) { if (g.measureText(line + wd).width > w - 2 * mx) { g.fillText(line, mx, y); y += 0.082 * k; line = ''; } line += wd + ' '; }
    g.fillText(line, mx, y);
    g.fillStyle = ink(0.4); g.font = `${0.06 * k}px ${MONO}`; g.fillText('+  /  -   SEE MANUAL', mx, h - 0.16 * k);
  }, 640, Math.round((640 * h0) / w0)));

/** the dot projector's emitter seen through its window: a small die with a fine hexagonal dot array (no glow) */
export const emitterTex = () => tex('emitter', () =>
  drawTexture((g, w, h) => {
    const gr = g.createRadialGradient(w * 0.45, h * 0.42, 0, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#2A1B45'); gr.addColorStop(0.6, '#140C22'); gr.addColorStop(1, '#07050C');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1B1326'; g.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
    g.strokeStyle = 'rgba(190,160,110,0.55)'; g.lineWidth = 2; g.strokeRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
    const r = seeded(41), p = w * 0.036;
    for (let j = 0; j * p * 0.87 < h * 0.52; j++) for (let i = 0; i * p < w * 0.52; i++) { if (r() < 0.18) continue; g.fillStyle = `rgba(206,184,255,${0.5 + r() * 0.4})`; g.beginPath(); g.arc(w * 0.24 + i * p + (j % 2) * p * 0.5, h * 0.24 + j * p * 0.87, p * 0.2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(210,170,90,0.8)'; for (const [x, y] of [[0.12, 0.3], [0.12, 0.7], [0.88, 0.3], [0.88, 0.7]]) g.fillRect(w * x - 5, h * y - 9, 10, 18);
  }, 256));

/** vapor chamber: dimple grid as height (bump) */
export const dimpleTex = () => tex('dimple', () => {
  const t = drawTexture((g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (const [cx, cy] of [[w / 4, h / 4], [(3 * w) / 4, (3 * h) / 4]]) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.17); gr.addColorStop(0, '#101010'); gr.addColorStop(0.7, '#5a5a5a'); gr.addColorStop(1, '#808080'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, w * 0.17, 0, 7); g.fill(); }
  }, 128, 128, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
});
export const lensTex = (key: string, tint: [string, string]) => tex(key, () =>
  drawTexture((g) => {
    const gr = g.createRadialGradient(236, 232, 0, 256, 256, 256);
    gr.addColorStop(0, tint[0]); gr.addColorStop(0.5, tint[1]); gr.addColorStop(0.86, '#05060C'); gr.addColorStop(1, '#010102');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    [0.92, 0.74, 0.57, 0.4, 0.22].forEach((q, i) => { g.strokeStyle = i % 2 ? '#5A86A8' : '#8478C4'; g.globalAlpha = 0.16; g.lineWidth = 3; g.beginPath(); g.arc(256, 256, 256 * q, 0, 7); g.stroke(); });
    g.globalAlpha = 0.2; g.strokeStyle = '#CBD4F2'; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 168, PI * 1.08, PI * 1.4); g.stroke();
  }, 512));
/** back of the display: graphite sheet, copper foil patch, steel stiffeners (printed, flat) */
export const displayBackTex = (w0: number, h0: number) => tex('dispBack', () =>
  drawTexture((g, w, h) => {
    const k = w / w0, r = seeded(4);
    g.fillStyle = '#15171B'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.022})`; g.fillRect(r() * w, r() * h, 2 + r() * 50, 1); }
    g.fillStyle = '#1D2026'; g.beginPath(); g.roundRect(0.18 * k, 0.5 * k, w - 0.36 * k, h - 1.6 * k, 0.1 * k); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2; g.stroke();
    const cu = g.createLinearGradient(0, 0, w, 0); cu.addColorStop(0, '#8A5A34'); cu.addColorStop(0.5, '#B77B48'); cu.addColorStop(1, '#8A5A34');
    g.fillStyle = cu; g.beginPath(); g.roundRect(0.5 * k, h - 1.02 * k, w - 1.0 * k, 0.62 * k, 0.05 * k); g.fill();
    g.fillStyle = '#0B0C0F'; g.fillRect(1.2 * k, h - 0.9 * k, 0.9 * k, 0.2 * k);
    g.fillStyle = 'rgba(214,220,230,0.3)'; g.font = `${0.06 * k}px ${MONO}`; g.fillText('DISPLAY ASSEMBLY', 0.34 * k, 0.72 * k);
  }, 1024, Math.round((1024 * h0) / w0)));
/** OLED face: black glass with the faintest wallpaper sheen (emissive map; lit by `highlight`) */
export const oledTex = () => tex('oled', () =>
  drawTexture((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2B1B5C'); gr.addColorStop(0.45, '#6A2E6E'); gr.addColorStop(0.75, '#B4513F'); gr.addColorStop(1, '#231A4A');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const g2 = g.createRadialGradient(w * 0.3, h * 0.7, 0, w * 0.3, h * 0.7, h * 0.5); g2.addColorStop(0, 'rgba(255,170,90,0.7)'); g2.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = g2; g.fillRect(0, 0, w, h);
  }, 256, 512));
export const chassisTex = (x0: number, y0: number, x1: number, y1: number, shadows: Rect[]) => tex('chassis', () =>
  drawTexture((g, w, h) => {
    const k = w / (x1 - x0), r = seeded(12), X = (x: number) => (x - x0) * k, Y = (y: number) => (y1 - y) * k;
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2A2D33'); gr.addColorStop(0.5, '#1B1D22'); gr.addColorStop(1, '#25282E');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.03})`; g.fillRect(r() * w, r() * h, 1, 10 + r() * 80); }
    for (const s of shadows) { g.save(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 0.12 * k; g.fillStyle = '#0A0B0D'; g.fillRect(X(s.x - s.w / 2), Y(s.y + s.h / 2), s.w * k, s.h * k); g.restore(); }
    // adhesive strips under the battery
    g.fillStyle = 'rgba(235,238,242,0.1)'; for (const x of [-1.3, -0.1, 1.1]) g.fillRect(X(x), Y(-0.8), 0.6 * k, 2.6 * k);
  }, 1024, Math.round((1024 * (y1 - y0)) / (x1 - x0))));

// ---------------------------------------------------------------------------------------------------------------
// Part registry: materials with the highlight / lit / active hook, solid meshes and their ghost twins

export type Uni = {uHi: {value: number}; uHiC: {value: THREE.Color}; uLit: {value: number}; uAct: {value: number}};
export type MatRec = {m: THREE.Material; o: number; tr: boolean; dw: boolean; casing: boolean; e: number};
export type PartRec = {
  id: string; group: THREE.Group; mats: MatRec[]; u: Uni; rim: THREE.ShaderMaterial; ghosts: {g: THREE.Object3D; casing: boolean}[];
  hasCasing: boolean; anim?: (act: number) => void;
};
const RIM_VERT = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;\n#ifdef USE_INSTANCING\np = instanceMatrix * p; n = mat3(instanceMatrix) * n;\n#endif\nvec4 mv = modelViewMatrix * p; vV = normalize(-mv.xyz); vN = normalize(normalMatrix * n); gl_Position = projectionMatrix * mv; }';
const RIM_FRAG = 'uniform vec3 uC; uniform vec3 uT; uniform float uO; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4); float veil = 0.06 * uO; vec3 c = uT * veil + uC * f * 1.25 * uO; gl_FragColor = vec4(c, veil); }';
export const rimMat = () => new THREE.ShaderMaterial({
  uniforms: {uC: {value: new THREE.Color('#A9CCFF')}, uT: {value: new THREE.Color('#1B2A44')}, uO: {value: 0}},
  vertexShader: RIM_VERT, fragmentShader: RIM_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
});
export const newPart = (id: string): PartRec => {
  const group = new THREE.Group();
  group.matrixAutoUpdate = false;
  group.name = id;
  return {id, group, mats: [], u: {uHi: {value: 0}, uHiC: {value: new THREE.Color('#8FC2FF')}, uLit: {value: 1}, uAct: {value: 0}}, rim: rimMat(), ghosts: [], hasCasing: false};
};
export type MatOpts = (THREE.MeshPhysicalMaterialParameters) & {casing?: boolean; frag?: string; hi?: number};
/** a material of part `p`: physical, with the part's own rim-light highlight (`uHi`: fresnel emissive on the surface
 *  itself), the `lit` dimmer, object-space position for part-specific effects (`frag`, GLSL added to the emissive) */
export const mat = (p: PartRec, o: MatOpts): THREE.MeshPhysicalMaterial => {
  const {casing = false, frag = '', hi = 1, ...params} = o;
  const m = new THREE.MeshPhysicalMaterial({roughness: 0.5, metalness: 0, envMapIntensity: 1.25, ...params});
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, p.u);
    sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = 'uniform float uHi; uniform vec3 uHiC; uniform float uLit; uniform float uAct; varying vec3 vObj;\n' + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ float c3f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0); totalEmissiveRadiance += uHiC * uHi * ${hi.toFixed(2)} * (0.07 + 0.95 * c3f); ${frag} }`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb *= uLit;');
  };
  m.customProgramCacheKey = () => `c3int|${hi}|${frag}`;
  p.mats.push({m, o: m.opacity, tr: m.transparent, dw: m.depthWrite, casing, e: m.envMapIntensity / 1.25});
  if (casing) p.hasCasing = true;
  return m;
};
type AddOpts = {casing?: boolean; into?: THREE.Object3D; shadow?: boolean; order?: number; ghost?: boolean};
export const add = (p: PartRec, g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], o: AddOpts = {}) => {
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = o.shadow !== false; mesh.receiveShadow = true;
  if (o.order) mesh.renderOrder = o.order;
  (o.into ?? p.group).add(mesh);
  if (o.ghost !== false) { const gh = new THREE.Mesh(g, p.rim); gh.visible = false; gh.renderOrder = 6; (o.into ?? p.group).add(gh); p.ghosts.push({g: gh, casing: !!o.casing}); }
  return mesh;
};
export const addInst = (p: PartRec, g: THREE.BufferGeometry, m: THREE.Material, ms: THREE.Matrix4[], colors?: THREE.Color[], o: AddOpts = {}) => {
  if (!ms.length) return null;
  const im = new THREE.InstancedMesh(g, m, ms.length);
  ms.forEach((x, i) => { im.setMatrixAt(i, x); if (colors) im.setColorAt(i, colors[i]); });
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.computeBoundingSphere();
  im.castShadow = o.shadow !== false; im.receiveShadow = true;
  (o.into ?? p.group).add(im);
  if (o.ghost) { const gh = new THREE.InstancedMesh(g, p.rim, ms.length); ms.forEach((x, i) => gh.setMatrixAt(i, x)); gh.visible = false; gh.renderOrder = 6; (o.into ?? p.group).add(gh); p.ghosts.push({g: gh, casing: !!o.casing}); }
  return im;
};
/** a flat printed mark laid just above a face (transparent texture) */
export const decal = (p: PartRec, t: THREE.Texture, cx: number, cy: number, w: number, h: number, z: number, o: {back?: boolean; opacity?: number; rot?: number; into?: THREE.Object3D; metal?: number; rough?: number; color?: string} = {}) => {
  const g = new THREE.PlaneGeometry(w, h);
  if (o.rot) g.rotateZ(o.rot);
  if (o.back) g.rotateY(PI);
  g.translate(cx, cy, z + (o.back ? -0.0012 : 0.0012));
  const m = mat(p, {map: t, transparent: true, opacity: o.opacity ?? 1, depthWrite: false, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0, color: o.color ?? '#FFFFFF', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  return add(p, g, m, {shadow: false, ghost: false, into: o.into});
};

// ---------------------------------------------------------------------------------------------------------------
// Seeded micro detail

const inRect = (x: number, y: number, r: Rect, pad = 0) => Math.abs(x - r.x) < r.w / 2 + pad && Math.abs(y - r.y) < r.h / 2 + pad;
/** rows of two-terminal passives inside `area`, clear of `keep` rects: matrices for body and terminals + body colours */
export type Footprint = {x: number; y: number; hx: number; hy: number};
export const passives = (seed: number, area: Rect[], keep: Rect[], rows: number, z: number, back = false, placed: Footprint[] = []) => {
  const r = seeded(seed), body: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
  const pal = ['#B49A72', '#8E7655', '#C7B693', '#2A2C31', '#1B1D21', '#6D5B45'];
  // `placed`: footprints already on this board face (shared across calls); parts never overlap (overlapping tops at one height z-fight and blink on camera moves)
  const GAP = 0.008;
  let guard = 0, run = 0;
  while (body.length < rows * 4 && guard++ < rows * 40) {
    const a = area[Math.floor(r() * area.length)];
    const x0 = a.x + (r() - 0.5) * a.w, y0 = a.y + (r() - 0.5) * a.h;
    const horiz = r() > 0.5, n = 1 + Math.floor(r() * 7), big = r() > 0.8 ? 1.6 : 1, L = 0.062 * big, Wd = 0.034 * big;
    // each run a slightly different height, so no two tops (even touching ones) share a depth
    const H = 0.026 * big * (1 + 0.035 * (run++ % 7) / 6);
    const pitch = Wd + 0.016, col = new THREE.Color(pal[Math.floor(r() * pal.length)]);
    // horiz: part length along x, run steps along y; otherwise rotated 90 degrees
    const hx = (horiz ? L : Wd) / 2, hy = (horiz ? Wd : L) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + (horiz ? 0 : i * pitch), y = y0 + (horiz ? i * pitch : 0);
      if (!area.some((q) => inRect(x, y, q, -0.05)) || keep.some((q) => inRect(x, y, q, 0.06))) continue;
      if (placed.some((q) => Math.abs(q.x - x) < q.hx + hx + GAP && Math.abs(q.y - y) < q.hy + hy + GAP)) continue;
      placed.push({x, y, hx, hy});
      body.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, back ? z - H : z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), horiz ? 0 : PI / 2), new THREE.Vector3(L, Wd, H)));
      cols.push(col);
    }
  }
  return {body, cols};
};
/** unit passive: body (x -0.3..0.3) and the two end terminals, z 0..1 */
export const passiveGeo = () => {
  const b = new THREE.BoxGeometry(0.62, 0.92, 0.94); b.translate(0, 0, 0.47);
  const t1 = new THREE.BoxGeometry(0.2, 1, 1); t1.translate(-0.4, 0, 0.5);
  const t2 = new THREE.BoxGeometry(0.2, 1, 1); t2.translate(0.4, 0, 0.5);
  return {body: b, term: merge([t1, t2])};
};
export const screwGeo = (r = 0.05, h = 0.016) => lathe([[r, 0], [r, h * 0.55], [r * 0.82, h], [0.0001, h]], 0, 0, 24);
export {inRect};
