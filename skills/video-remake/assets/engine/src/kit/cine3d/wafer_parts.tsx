// cine3d wafer kit, part 1: real dimensions (mm), the seeded die / field layout, the saw path and the geometry.
// Model space of the wafer kit is MILLIMETRES: the wafer lies in the XZ plane, top face +y, bottom on y = 0, the
// notch at +z. `Wafer3D` scales it by WAFER.unit (1/15, the same 15 mm per unit as the phone kit: 300 mm = 20 units).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {clamp, seeded, smooth} from './core';

export const WAFER = {
  unit: 1 / 15, R: 150, T: 0.775, bevel: 0.25, ebr: 3, notchDepth: 1.0, notchR: 1.5,
  /** A20 Pro estimate 8.0 x 12.3 mm; the street (0.5 vs ~0.08 mm), the kerf and the blade (0.3 vs ~0.03 mm) are drawn wider than real so it reads on screen */
  dieW: 8.0, dieH: 12.3, street: 0.5, kerf: 0.36, fieldCols: 3, fieldRows: 2, layers: 4,
  frameIn: 175, frameOut: 200, frameFlat: 190, frameT: 1.5, tapeR: 187, tapeT: 0.09, tapeY: -0.012,
  bladeR: 28, bladeT: 0.3, hubR: 24.6, stretch: 0.085, pickHeight: 34,
};
export const PX = WAFER.dieW + WAFER.street, PZ = WAFER.dieH + WAFER.street;
/** columns run -C0 .. C0-1 along x, rows -R0 .. R0-1 along z; cell (c, r) spans x c*PX .. (c+1)*PX */
export const C0 = Math.ceil(WAFER.R / PX), R0 = Math.ceil(WAFER.R / PZ);
export const FC0 = Math.ceil(C0 / WAFER.fieldCols), FR0 = Math.ceil(R0 / WAFER.fieldRows);
export type Cell = {col: number; row: number; cx: number; cz: number; kind: 0 | 1 | 2; fail: boolean; rnd: number; order: number};
export type Field = {fc: number; fr: number; idx: number; cx: number; cz: number; flip: boolean};

let LAYOUT: ReturnType<typeof build> | null = null;
const build = () => {
  const rnd = seeded(20261), cells: Cell[] = [], byKey = new Map<string, Cell>();
  const Ru = WAFER.R - WAFER.ebr, Rg = WAFER.R - WAFER.bevel, s2 = WAFER.street / 2;
  for (let row = -R0; row < R0; row++) for (let col = -C0; col < C0; col++) {
    const x0 = col * PX, z0 = row * PZ, x1 = x0 + PX, z1 = z0 + PZ;
    const far = Math.hypot(Math.max(Math.abs(x0 + s2), Math.abs(x1 - s2)), Math.max(Math.abs(z0 + s2), Math.abs(z1 - s2)));
    const near = Math.hypot(Math.max(x0, Math.min(0, x1)), Math.max(z0, Math.min(0, z1)));
    const kind = far <= Ru ? 2 : near < Rg - 0.05 ? 1 : 0;
    const cx = x0 + PX / 2, cz = z0 + PZ / 2, rr = Math.hypot(cx, cz) / Ru, r = rnd(), r2 = rnd();
    const c: Cell = {col, row, cx, cz, kind, fail: kind === 2 && r < 0.035 + 0.3 * Math.pow(rr, 7), rnd: r2, order: 0};
    cells.push(c); byKey.set(col + ',' + row, c);
  }
  const whole = cells.filter((c) => c.kind === 2).sort((a, b) => a.row - b.row || ((a.row & 1) ? b.col - a.col : a.col - b.col));
  whole.forEach((c, i) => { c.order = (i + 0.5) / whole.length; });
  const fields: Field[] = [], fieldAt = new Map<string, Field>();
  for (let fr = -FR0; fr < FR0; fr++) {
    const rowF: Field[] = [];
    for (let fc = -FC0; fc < FC0; fc++) {
      let any = false;
      for (let j = 0; j < WAFER.fieldRows; j++) for (let i = 0; i < WAFER.fieldCols; i++) if ((byKey.get((fc * WAFER.fieldCols + i) + ',' + (fr * WAFER.fieldRows + j))?.kind ?? 0) > 0) any = true;
      const x0 = fc * WAFER.fieldCols * PX, z0 = fr * WAFER.fieldRows * PZ, x1 = x0 + WAFER.fieldCols * PX, z1 = z0 + WAFER.fieldRows * PZ;
      if (any && Math.hypot(Math.max(x0, Math.min(0, x1)), Math.max(z0, Math.min(0, z1))) < Ru) rowF.push({fc, fr, idx: 0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, flip: false});
    }
    if ((fr + FR0) & 1) rowF.reverse();
    for (const f of rowF) { f.idx = fields.length; f.flip = (f.idx & 1) === 1; fields.push(f); fieldAt.set(f.fc + ',' + f.fr, f); }
  }
  return {cells, byKey, whole, fields, fieldAt};
};
/** the seeded layout: every cell of the grid, the whole dies in prober order, the exposure fields in serpentine order */
export const waferLayout = () => (LAYOUT ??= build());
export const cellAt = (col: number, row: number) => waferLayout().byKey.get(col + ',' + row);

/** per-die and per-field data for the shader (nearest, float): die = [kind/2, fail, random, test order],
 *  field = [serpentine index or 9999, scan direction] */
export const layoutTextures = () => {
  const L = waferLayout(), dw = 2 * C0, dh = 2 * R0, fw = 2 * FC0, fh = 2 * FR0;
  const d = new Float32Array(dw * dh * 4), f = new Float32Array(fw * fh * 4).fill(9999);
  for (const c of L.cells) d.set([c.kind / 2, c.fail ? 1 : 0, c.rnd, c.order], ((c.row + R0) * dw + c.col + C0) * 4);
  for (const q of L.fields) f.set([q.idx, q.flip ? 1 : 0, 0, 0], ((q.fr + FR0) * fw + q.fc + FC0) * 4);
  const mk = (a: Float32Array, w: number, h: number) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  return {die: mk(d, dw, dh), field: mk(f, fw, fh)};
};

// ---- the saw: pass A cuts the streets z = k * PZ (blade travels along x), pass B the streets x = k * PX --------------
export const KA = Math.floor((WAFER.R - 1) / PZ), KB = Math.floor((WAFER.R - 1) / PX);
export const NA = 2 * KA + 1, NB = 2 * KB + 1, NS = NA + NB;
/** share of a street's time spent cutting (the rest: lift, step over to the next street), run-out past the rim (mm),
 *  and how far ahead of the hub centre the blade meets the wafer's top face */
export const SAW = {cut: 0.86, over: 5, reach: Math.sqrt(2 * WAFER.bladeR * (WAFER.T + 0.04)), lift: 7};
const halfLen = (coord: number) => Math.sqrt(Math.max(0, WAFER.R * WAFER.R - coord * coord)) + SAW.over + SAW.reach;
const street = (i: number) => {
  const passB = i >= NA, k = passB ? i - NA - KB : i - KA, coord = k * (passB ? PX : PZ), dir = i % 2 === 0 ? 1 : -1, L = halfLen(coord);
  const at = (a: number): [number, number] => (passB ? [coord, a] : [a, coord]);
  return {passB, k, coord, dir, L, start: at(-dir * L), end: at(dir * L), at};
};
/** Where the blade is for `dice` 0..1 (mm, wafer space): hub centre x / z, heading (0 = travels along x, 90 = along
 *  z), lift above the cut height, the street index and whether it is in the cut. Pure function. */
export const sawAt = (dice: number) => {
  const s = clamp(dice) * NS, i = Math.min(NS - 1, Math.floor(s)), f = s - i, S = street(i);
  const cf = clamp(f / SAW.cut), a = S.dir * (-S.L + 2 * S.L * cf);
  let [x, z] = S.at(a), heading = S.passB ? 90 : 0, lift = 0;
  if (f > SAW.cut && i < NS - 1) {
    const N = street(i + 1), u = smooth((f - SAW.cut) / (1 - SAW.cut));
    x = S.end[0] + (N.start[0] - S.end[0]) * u; z = S.end[1] + (N.start[1] - S.end[1]) * u;
    heading = (S.passB ? 90 : 0) + ((N.passB ? 90 : 0) - (S.passB ? 90 : 0)) * u;
    lift = Math.sin(Math.PI * u) * (N.passB !== S.passB ? 2.2 : 1);
  }
  if (dice >= 1) lift = 1;
  return {x, z, heading, lift, index: i, passB: S.passB, dir: S.dir, cutting: f <= SAW.cut && dice > 0 && dice < 1, contact: [x + (S.passB ? 0 : S.dir * SAW.reach * 0.5), z + (S.passB ? S.dir * SAW.reach * 0.5 : 0)] as [number, number]};
};

// ---- geometry (mm) -----------------------------------------------------------------------------------------------
const flat = (g: THREE.BufferGeometry) => { g.rotateX(-Math.PI / 2); return g; };
/** the whole wafer: disc with the orientation notch and a rounded bevel, bottom on y = 0 */
export const waferSolidGeo = () => {
  const b = WAFER.bevel, R = WAFER.R - b, s = new THREE.Shape(), nr = WAFER.notchR, half = Math.asin(nr / R);
  // shape y = -z (after the turn), so the notch (+z) sits at shape angle -90 deg
  s.absarc(0, 0, R, -Math.PI / 2 + half, -Math.PI / 2 - half + Math.PI * 2, false);
  s.absarc(0, -R - nr * 0.15 + WAFER.notchDepth - nr, nr, Math.PI * 0.86, Math.PI * 0.14, true);
  const g = new THREE.ExtrudeGeometry(s, {depth: WAFER.T - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 220});
  g.translate(0, 0, b);
  return flat(g);
};

type Pt = {x: number; z: number; sx: number; sz: number; arc: boolean; kind?: 'in' | 'out'};
const hit = (a: Pt, b: Pt, Rc: number): Pt => {
  // canonical order, so the two cells that share this edge get the very same point (no cracks)
  const sw = a.x > b.x || (a.x === b.x && a.z > b.z), lo = sw ? b : a, hi = sw ? a : b;
  const dx = hi.x - lo.x, dz = hi.z - lo.z, A = dx * dx + dz * dz, B = 2 * (lo.x * dx + lo.z * dz), C = lo.x * lo.x + lo.z * lo.z - Rc * Rc;
  const D = Math.sqrt(Math.max(0, B * B - 4 * A * C)), t1 = (-B - D) / (2 * A), t2 = (-B + D) / (2 * A), t = t1 >= 0 && t1 <= 1 ? t1 : t2;
  return {x: lo.x + dx * t, z: lo.z + dz * t, sx: a.sx === b.sx ? a.sx : 0, sz: a.sz === b.sz ? a.sz : 0, arc: true};
};
/** The diced wafer as ONE mesh: every cell of the grid (whole dies and the rim pieces) is its own closed-top prism.
 *  Attributes: aCen (cell centre x, z), aCell (col, row), aSt (which street sides the vertex lies on: -1 / 0 / +1 in x
 *  and z). The kerfs, the tape stretch and the picked die are all moved in the vertex shader. */
export const waferDicedGeo = () => {
  const L = waferLayout(), T = WAFER.T, b = WAFER.bevel, R = WAFER.R, Rc = R - b, NXs = 4, NZs = 6;
  const pos: number[] = [], nor: number[] = [], cen: number[] = [], cel: number[] = [], st: number[] = [];
  let cur: Cell;
  const v = (x: number, y: number, z: number, n: [number, number, number], p: Pt) => { pos.push(x, y, z); nor.push(...n); cen.push(cur.cx, cur.cz); cel.push(cur.col, cur.row); st.push(p.sx, p.sz); };
  type Vx = [number, number, number, Pt];
  const tri = (a: Vx, b2: Vx, c: Vx, n: [number, number, number]) => {
    const ux = b2[0] - a[0], uy = b2[1] - a[1], uz = b2[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    const d = (uy * wz - uz * wy) * n[0] + (uz * wx - ux * wz) * n[1] + (ux * wy - uy * wx) * n[2];
    for (const q of d >= 0 ? [a, b2, c] : [a, c, b2]) v(q[0], q[1], q[2], n, q[3]);
  };
  const quad = (a: Vx, b2: Vx, c: Vx, d: Vx, n: [number, number, number]) => { tri(a, b2, c, n); tri(a, c, d, n); };
  for (const c of L.cells) {
    if (!c.kind) continue;
    cur = c;
    const ring: Pt[] = [], X = (i: number) => (c.col * NXs + i) * (PX / NXs), Z = (j: number) => (c.row * NZs + j) * (PZ / NZs);
    const P = (i: number, j: number): Pt => ({x: X(i), z: Z(j), sx: i === 0 ? -1 : i === NXs ? 1 : 0, sz: j === 0 ? -1 : j === NZs ? 1 : 0, arc: false});
    for (let i = 0; i < NXs; i++) ring.push(P(i, 0));
    for (let j = 0; j < NZs; j++) ring.push(P(NXs, j));
    for (let i = NXs; i > 0; i--) ring.push(P(i, NZs));
    for (let j = NZs; j > 0; j--) ring.push(P(0, j));
    const inside = (p: Pt) => p.x * p.x + p.z * p.z <= Rc * Rc;
    let out: Pt[] = [];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], q = ring[(i + 1) % ring.length], ia = inside(a), iq = inside(q);
      if (ia) out.push(a);
      if (ia !== iq) out.push({...hit(a, q, Rc), kind: ia ? 'out' : 'in'});
    }
    if (out.length < 3) continue;
    // fill the arc between an exit and the next entry
    const filled: Pt[] = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i], q = out[(i + 1) % out.length];
      filled.push(a);
      if (a.kind === 'out' && q.kind === 'in') {
        const a0 = Math.atan2(a.z, a.x); let a1 = Math.atan2(q.z, q.x);
        while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
        const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.012));
        for (let k = 1; k < n; k++) { const an = a0 + ((a1 - a0) * k) / n; filled.push({x: Rc * Math.cos(an), z: Rc * Math.sin(an), sx: 0, sz: 0, arc: true}); }
      }
    }
    out = filled;
    let mx = 0, mz = 0; for (const p of out) { mx += p.x; mz += p.z; } mx /= out.length; mz /= out.length;
    const mid: Pt = {x: mx, z: mz, sx: 0, sz: 0, arc: false};
    for (let i = 0; i < out.length; i++) {
      const a = out[i], q = out[(i + 1) % out.length];
      tri([mx, T, mz, mid], [a.x, T, a.z, a], [q.x, T, q.z, q], [0, 1, 0]);
      if (a.arc && q.arc) {
        const k = R / Rc, na = Math.hypot(a.x, a.z), nx = a.x / na, nz = a.z / na, h = Math.SQRT1_2;
        quad([a.x, T, a.z, a], [q.x, T, q.z, q], [q.x * k, T - b, q.z * k, q], [a.x * k, T - b, a.z * k, a], [nx * h, h, nz * h]);
        quad([a.x * k, T - b, a.z * k, a], [q.x * k, T - b, q.z * k, q], [q.x * k, 0, q.z * k, q], [a.x * k, 0, a.z * k, a], [nx, 0, nz]);
      } else {
        let nx = q.z - a.z, nz = -(q.x - a.x); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
        if (nx * ((a.x + q.x) / 2 - mx) + nz * ((a.z + q.z) / 2 - mz) < 0) { nx = -nx; nz = -nz; }
        quad([a.x, T, a.z, a], [q.x, T, q.z, q], [q.x, 0, q.z, q], [a.x, 0, a.z, a], [nx, 0, nz]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aCen', new THREE.Float32BufferAttribute(cen, 2));
  g.setAttribute('aCell', new THREE.Float32BufferAttribute(cel, 2));
  g.setAttribute('aSt', new THREE.Float32BufferAttribute(st, 2));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), R * 1.3 + WAFER.pickHeight);
  return g;
};

/** one die cut free (the picked die): cell minus the kerf, centred on x / z, y 0..T */
export const dieGeo = () => { const g = new THREE.BoxGeometry(PX - WAFER.kerf, WAFER.T, PZ - WAFER.kerf); g.translate(0, WAFER.T / 2, 0); return g; };

/** steel film frame: ring with four flats and two locating notches, lying on the tape (y 0..frameT) */
export const frameGeo = () => {
  const {frameOut: Ro, frameFlat: F, frameIn: Ri, frameT: T} = WAFER, s = new THREE.Shape(), N = 360;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
    let r = Math.min(Ro, F / Math.max(1e-6, Math.abs(c)), F / Math.max(1e-6, Math.abs(sn)));
    // two notches in the flat that faces +z (shape -y)
    if (sn < 0) for (const nx of [-62, 62]) { const x = r * c, d = Math.abs(x - nx); if (d < 5) r -= (5 - d) * 1.1; }
    if (i === 0) s.moveTo(r * c, r * sn); else s.lineTo(r * c, r * sn);
  }
  const h = new THREE.Path(); h.absarc(0, 0, Ri, 0, Math.PI * 2, true); s.holes.push(h);
  const b = 0.22, g = new THREE.ExtrudeGeometry(s, {depth: T - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 160});
  g.translate(0, 0, b);
  return flat(g);
};
export const tapeGeo = () => { const g = new THREE.CylinderGeometry(WAFER.tapeR, WAFER.tapeR, WAFER.tapeT, 160, 1); g.translate(0, WAFER.tapeY - WAFER.tapeT / 2, 0); return g; };

/** the dicing blade, built round the z axis with the hub centre at the origin: the thin diamond rim, the aluminium
 *  hub, the flange nut, and the spindle (shaft + housing) on the -z side */
export const bladeGeos = () => {
  const lathe = (pts: [number, number][], seg = 96) => { const g = new THREE.LatheGeometry(pts.slice().reverse().map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateX(Math.PI / 2); return g; };
  const R = WAFER.bladeR, hr = WAFER.hubR, t = WAFER.bladeT / 2;
  const rim = lathe([[hr - 2, t], [R - 0.05, t], [R, 0], [R - 0.05, -t], [hr - 2, -t]], 160);
  const hub = lathe([[9.5, 3.4], [12.2, 3.4], [13.2, 2.7], [hr - 1.2, 0.95], [hr, 0.6], [hr, -0.6], [hr - 1.2, -0.95], [13.2, -2.7], [12.2, -3.4], [9.5, -3.4]]);
  const nut = lathe([[0.001, 6.2], [5.2, 6.2], [5.8, 5.7], [5.8, 5.0], [10.6, 5.0], [11.2, 4.5], [11.2, 3.4], [9.4, 3.4]], 64);
  const shaft = lathe([[9.4, -3.4], [9.4, -6], [7, -6.4], [7, -15]], 48);
  // six socket-head screws clamping the flange nut to the hub (sunk 0.02 into the step face: never coplanar)
  const bolts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, head = lathe([[0.001, 5.5], [0.36, 5.5], [0.36, 5.62], [0.62, 5.62], [0.82, 5.48], [0.82, 4.98]], 20);
    head.translate(8.1 * Math.cos(a), 8.1 * Math.sin(a), 0); bolts.push(head);
  }
  // the spindle: a machined steel nose with chamfers, the anodised housing in stepped sections with grooves, and
  // bright clamp collars (each collar's ends sit on the housing surface; their faces are never shared)
  const nose = lathe([[7.2, -14.6], [13.3, -14.6], [14.1, -15.4], [14.1, -17.0], [14.6, -17.0], [14.6, -17.6], [16.7, -17.6], [17.3, -18.2], [17.3, -19.0]], 96);
  const housing = lathe([[17.3, -19.0], [19.2, -19.0], [19.8, -19.6], [19.8, -26.6], [19.25, -27.0], [19.25, -28.2], [19.8, -28.6], [19.8, -40.6], [19.25, -41.0], [19.25, -42.2], [19.8, -42.6],
    [19.8, -47.0], [20.6, -47.8], [23.0, -47.8], [23.6, -48.4], [23.6, -78.0], [23.1, -78.4], [23.1, -79.6], [23.6, -80.0], [23.6, -112.0], [23.0, -112.6], [17.0, -112.6], [17.0, -115.0], [0.001, -115.0]], 96);
  const collar = (z0: number, z1: number, r: number, R2: number) => lathe([[r, z0], [R2 - 0.35, z0], [R2, z0 - 0.35], [R2, z1 + 0.35], [R2 - 0.35, z1], [r, z1]], 96);
  const collars = mergeGeometries([collar(-32.0, -37.5, 19.8, 21.0), collar(-58.0, -66.0, 23.6, 24.9), collar(-92.0, -97.0, 23.6, 24.6)])!;
  // coolant: a nozzle block bolted to the nose (on the -z side, clear of the blade and hub), with two nozzle pipes
  // that arch over the blade's rim and run down both faces of the blade to just above the cut
  const blockG = new THREE.BoxGeometry(12, 9, 16.1); blockG.translate(16, 17.5, -12.95);
  // arm forward along the blade's travel to a nozzle block that straddles the rim ahead of the blade (all of it
  // stays outside r = 29, clear of the 28 mm blade), two nozzles from its underside aiming at the cut
  const armG = new THREE.BoxGeometry(12, 4.4, 5.6); armG.translate(26.5, 17.2, -7.6);
  const nb = new THREE.BoxGeometry(6.4, 15, 9.6); nb.translate(33.6, 11.5, -0.4);
  const cap = new THREE.BoxGeometry(7.0, 1.0, 10.2); cap.translate(33.6, 19.4, -0.4);
  const cyl = (a: [number, number, number], b: [number, number, number], r0: number, r1: number) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.CylinderGeometry(r1, r0, d.length(), 18, 1, false);
    q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); q.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return q;
  };
  const noz = [-2.6, 2.6].flatMap((z) => [cyl([33.0, 4.4, z], [31.0, -11.5, z], 1.05, 1.05), cyl([31.0, -11.5, z], [30.5, -14.6, z], 1.05, 0.55)]);
  const fit = [-2.6, 2.6].map((z) => cyl([33.2, 4.6, z], [33.1, 3.4, z], 1.6, 1.6));
  const nozzle = mergeGeometries([blockG, armG, nb, cap, ...noz, ...fit].map((q) => q.toNonIndexed()))!;
  /** the etched legend ring on the hub's front cone (its own surface, lifted off the cone: never coplanar) */
  const k = (0.95 - 2.7) / (hr - 1.2 - 13.2), legend = lathe([[14.4, 2.7 + k * (14.4 - 13.2) + 0.03], [22.2, 2.7 + k * (22.2 - 13.2) + 0.03]], 128);
  return {rim, hub, steel: mergeGeometries([nut, shaft, ...bolts])!, nose, housing, collars, nozzle, legend};
};
