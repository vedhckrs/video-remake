// cine3d wafer kit, part 3: the wafer surface material. A physical (PBR) material - mirror silicon, F0 of real
// silicon - whose top face is patterned in the fragment shader from the wafer-space position: the die grid, the
// layer-by-layer exposure (field by field, serpentine, the slit scanning inside a field), a view-dependent
// diffraction term (grating equation, per block orientation), the pass / fail tint, the die's own rim light. The
// same shader runs on the whole wafer, on the diced wafer (one mesh, cells moved in the vertex shader) and on the
// picked die, so the three always match.
import * as THREE from 'three';
import {C0, FC0, FR0, KA, KB, NA, PX, PZ, R0, SAW, WAFER, layoutTextures, waferLayout} from './wafer_parts';
import {DETAIL_MM, detailTex, dieColorTex, dieMaskATex, dieMaskBTex} from './wafer_tex';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const VERT_PARS = `
varying vec3 vWp; varying vec3 vWw; varying vec3 vGx; varying vec3 vGz; varying float vTop;
#ifdef W_DIE
uniform vec2 uRest;
#endif
#ifdef W_DICED
attribute vec2 aCen; attribute vec2 aCell; attribute vec2 aSt;
uniform float uSaw; uniform float uSep; uniform vec2 uPickCell;
float wCut(float idx, float a, float coord){
  float fr = uSaw - idx;
  if (fr <= 0.0) return 0.0;
  if (fr >= ${f(SAW.cut)}) return 1.0;
  float L = sqrt(max(${f(WAFER.R * WAFER.R)} - coord * coord, 0.0)) + ${f(SAW.over + SAW.reach)};
  float dir = mod(idx, 2.0) < 0.5 ? 1.0 : -1.0;
  float along = dir * (-L + 2.0 * L * fr / ${f(SAW.cut)});
  return clamp(dir * (along + dir * ${f(SAW.reach)} - a) / 0.5, 0.0, 1.0);
}
#endif
`;
const VERT_MAIN = `
vec3 transformed = vec3(position);
vWp = position; vTop = normal.y;
#ifdef W_DIE
vWp.xz += uRest;
#endif
#ifdef W_DICED
{
  float kz = aCell.y + step(0.5, aSt.y), kx = aCell.x + step(0.5, aSt.x);
  float cz = abs(aSt.y) * step(abs(kz), ${f(KA + 0.5)}) * wCut(kz + ${f(KA)}, position.x, kz * ${f(PZ)});
  float cx = abs(aSt.x) * step(abs(kx), ${f(KB + 0.5)}) * wCut(${f(NA + KB)} + kx, position.z, kx * ${f(PX)});
  transformed.z -= aSt.y * cz * ${f(WAFER.kerf / 2)}; transformed.x -= aSt.x * cx * ${f(WAFER.kerf / 2)};
  transformed.xz += aCen * uSep;
  if (abs(aCell.x - uPickCell.x) < 0.5 && abs(aCell.y - uPickCell.y) < 0.5) transformed = vec3(0.0, -1.0, 0.0);
}
#endif
vWw = (modelMatrix * vec4(transformed, 1.0)).xyz;
vGx = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0)); vGz = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
`;
const FRAG_PARS = `
varying vec3 vWp; varying vec3 vWw; varying vec3 vGx; varying vec3 vGz; varying float vTop;
uniform sampler2D uColor; uniform sampler2D uMaskA; uniform sampler2D uMaskB; uniform sampler2D uDetail;
uniform highp sampler2D uDieTex; uniform highp sampler2D uFieldTex;
uniform float uLayers; uniform vec2 uExpose; uniform float uNF; uniform float uSheen; uniform float uBare; uniform float uTest;
uniform vec3 uHi; uniform vec3 uHiC; uniform float uBump; uniform float uGlow; uniform float uMacro;
uniform vec3 uLp[3]; uniform vec3 uLc[3]; uniform vec2 uPitch; uniform float uSheenGain; uniform float uBand;
vec3 wSpec(float l){
  float x = (l - 400.0) / 300.0;
  vec3 c = clamp(vec3(1.5 - abs(4.0 * x - 3.0), 1.5 - abs(4.0 * x - 2.0), 1.5 - abs(4.0 * x - 1.0)), 0.0, 1.0);
  c.r += 0.55 * (1.0 - smoothstep(0.02, 0.22, x));   // violet end
  return c * smoothstep(-0.04, 0.26, x) * (1.0 - smoothstep(0.68, 1.04, x));
}
// grating equation: d * (sum of the tangential direction cosines) = m * lambda; u = that product in nm
vec3 wGrat(float u){
  u = abs(u); vec3 c = vec3(0.0);
  for (int m = 1; m <= 2; m++) c += wSpec(u / float(m)) / float(m * m);
  return c;
}
// analytic shadows in the sheen (the wafer is a mirror: a shadow map shows on the tape but not on the dies, so the
// saw and the lifted die would float): the spindle (a capsule), the blade (a disc) and the picked die (a rectangle)
// block the three sheen lights. All in wafer space, mm.
uniform mat4 uInv; uniform vec3 uLpL[3]; uniform vec3 uSawA; uniform vec3 uSawB; uniform vec3 uSawC; uniform float uSawOn; uniform vec4 uDieO;
float wSegRay(vec3 O, vec3 D, vec3 A, vec3 B){
  vec3 u = B - A, w = O - A; float b = dot(D, u), c = dot(u, u), d = dot(D, w), e = dot(u, w), den = c - b * b;
  float sgm = den > 1e-4 ? clamp((e - b * d) / den, 0.0, 1.0) : 0.0;
  float t = max(0.0, dot(A + u * sgm - O, D));
  sgm = clamp(dot(O + D * t - A, u) / c, 0.0, 1.0);
  return length(O + D * t - (A + u * sgm));
}
float wShade(vec3 O, vec3 Lp){
  vec3 D = normalize(Lp - O); float sh = 1.0;
  if (uSawOn > 0.5) {
    sh *= smoothstep(${f(WAFER.hubR * 0.74)}, ${f(WAFER.hubR * 1.05)}, wSegRay(O, D, uSawA, uSawB));
    vec3 n = normalize(uSawB - uSawA); float dn = dot(D, n);
    if (abs(dn) > 1e-4) { float t = dot(uSawC - O, n) / dn; if (t > 0.0) sh *= smoothstep(${f(WAFER.bladeR - 1.6)}, ${f(WAFER.bladeR + 1.2)}, length(O + D * t - uSawC)); }
  }
#ifndef W_DIE
  if (uDieO.w > 0.001 && O.y < uDieO.y - 0.02 && D.y > 0.01) {
    float t = (uDieO.y - O.y) / D.y; vec2 q = abs((O + D * t).xz - uDieO.xz) - vec2(${f(WAFER.dieW / 2)}, ${f(WAFER.dieH / 2)});
    float soft = 0.25 + 0.035 * (uDieO.y - O.y);
    sh *= mix(1.0, smoothstep(-soft, soft, max(q.x, q.y)), uDieO.w);
  }
#endif
  return sh;
}
vec3 wPerturb(vec3 sp, vec3 sn, vec2 dH, float fd){
  vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp));
  vec3 r1 = cross(sy, sn), r2 = cross(sn, sx);
  float det = dot(sx, r1) * fd;
  return normalize(abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2));
}
`;
const FRAG_MAIN = `
{
  vec2 p = vWp.xz; float rr = length(p); float top = step(0.9, vTop);
#ifdef W_DICED
  if (length(p - vec2(0.0, ${f(WAFER.R - WAFER.notchDepth + WAFER.notchR - 0.02)})) < ${f(WAFER.notchR)}) discard;
#endif
  vec2 gc = p / vec2(${f(PX)}, ${f(PZ)}); vec2 cell = floor(gc);
  vec4 di = texelFetch(uDieTex, clamp(ivec2(cell) + ivec2(${C0}, ${R0}), ivec2(0), ivec2(${2 * C0 - 1}, ${2 * R0 - 1})), 0);
  vec2 fcell = floor(cell / vec2(${f(WAFER.fieldCols)}, ${f(WAFER.fieldRows)}));
  vec4 fi = texelFetch(uFieldTex, clamp(ivec2(fcell) + ivec2(${FC0}, ${FR0}), ivec2(0), ivec2(${2 * FC0 - 1}, ${2 * FR0 - 1})), 0);
  float fw = max(fwidth(p.x), fwidth(p.y));
  float inPrint = top * (1.0 - smoothstep(${f(WAFER.R - WAFER.ebr)} - fw, ${f(WAFER.R - WAFER.ebr)} + fw, rr)) * (1.0 - uBare);
  // exposure: the field with serpentine index floor(progress * N) is printing; the slit scans across it
  float q = uExpose.y * uNF - fi.r;
  float fz = fract(gc.y / ${f(WAFER.fieldRows)}); float sp = mix(fz, 1.0 - fz, fi.g);
  float rev = smoothstep(0.0, 0.16, q * 1.18 - sp);
  float act = clamp(q * 4.0, 0.0, 1.0) * (1.0 - smoothstep(1.0, 3.2, q)) * (1.0 - smoothstep(0.975, 1.0, uExpose.y));
  #define WL(n) (uLayers > n - 0.5 ? 1.0 : (abs(uExpose.x - n) < 0.5 ? rev : 0.0))
  float w1 = WL(1.0) * inPrint, w2 = WL(2.0) * inPrint, w3 = WL(3.0) * inPrint, w4 = WL(4.0) * inPrint;
  float printed = max(max(w1, w2), max(w3, w4));
  vec3 colT = texture2D(uColor, gc).rgb; vec4 mA = texture2D(uMaskA, gc); vec4 mB = texture2D(uMaskB, gc);
  vec3 dt = texture2D(uDetail, p / ${f(DETAIL_MM)}).rgb;
  vec3 si = vec3(0.33, 0.36, 0.44);
  vec3 c = si;
  // near-monochrome stack: oxide (cool grey), poly (neutral grey), copper wiring (muted warm), top metal (steel /
  // gunmetal from the floorplan). The pattern reads through value and relief; the colour comes from the light (sheen).
  c = mix(c, vec3(0.17, 0.19, 0.23) * (0.55 + 0.75 * mA.r), w1 * 0.9);
  c = mix(c, mix(vec3(0.27, 0.26, 0.29), colT, 0.25) * (0.5 + 0.9 * mA.g), w2 * 0.8);
  c = mix(c, mix(vec3(0.46, 0.36, 0.28), colT * 1.2, 0.3) * (0.3 + 1.1 * mA.b * (0.75 + 0.25 * dt.r)), w3 * 0.8);
  c = mix(c, colT * 1.1 * (0.5 + 0.75 * mB.r * (0.7 + 0.3 * dt.g)), w4 * 0.86);
  // top metal of the last layer: power straps (analytic, fading to their mean when a pixel is wider than a strap)
  vec2 fc = fract(gc) * vec2(${f(PX)}, ${f(PZ)});
  vec2 sq = abs(fract(fc / vec2(0.42, 0.84)) - 0.5); float aw = fw / 0.42;
  float strap = max(1.0 - smoothstep(0.12 - aw, 0.12 + aw, sq.x), 0.6 * (1.0 - smoothstep(0.06 - aw * 0.5, 0.06 + aw * 0.5, sq.y)));
  strap = mix(strap, 0.3, smoothstep(0.06, 0.24, fw)) * smoothstep(0.05, 0.2, mA.g) * w4;
  c = mix(c, vec3(0.6, 0.57, 0.53) * (0.55 + 0.9 * dot(c, vec3(0.3, 0.5, 0.2))), strap * 0.5);
  c *= mix(1.0, 0.78 + 0.5 * dt.r, w4 * uMacro * (1.0 - smoothstep(0.02, 0.08, fw)));
  c *= mix(1.0, 0.62, w4 * clamp(uSheen, 0.0, 1.0) * (1.0 - 0.6 * uMacro));
  // die interior (not the street), for the per-die states
  float dEdge = min(min(fc.x, ${f(PX)} - fc.x), min(fc.y, ${f(PZ)} - fc.y)) - ${f(WAFER.street / 2)};
  float inDie = smoothstep(0.0, 0.06 + fw, dEdge) * top;
  float lum = dot(c, vec3(0.3, 0.5, 0.2));
  float tested = step(di.a, uTest) * step(0.75, di.r) * step(0.0001, uTest) * inDie * printed;
  vec3 passC = mix(c, vec3(0.1, 0.42, 0.34) * (0.5 + lum), 0.16), failC = vec3(lum) * 0.42 + vec3(0.04, 0.035, 0.04);
  c = mix(c, mix(passC, failC, di.g), tested);
  float front = tested * (1.0 - smoothstep(0.0, 0.03, uTest - di.a)) * (1.0 - di.g) * step(uTest, 0.999);
  if (top > 0.5) {
    diffuseColor.rgb = c;
    roughnessFactor = mix(roughnessFactor, 0.05 + 0.03 * (w2 + w3) + w4 * (0.05 + 0.13 * (1.0 - mA.g) * (1.0 - 0.5 * mB.r)), printed);
    metalnessFactor = mix(1.0, 0.9, printed);
    // relief of the upper layers, only while a pixel is finer than the pattern (no sparkle at distance)
    float bk = uBump * (1.0 - smoothstep(0.03, 0.2, fw)) * printed;
    if (bk > 0.001) {
      #define WH(ma, mb, md) (ma.g * w2 * 0.25 + ma.b * w3 * 0.6 + mb.r * w4 * (0.6 + 0.4 * md.g) + md.b * w4 * 0.2)
      vec2 gx = dFdx(gc), gy = dFdy(gc), px2 = dFdx(p) / ${f(DETAIL_MM)}, py2 = dFdy(p) / ${f(DETAIL_MM)}, du = p / ${f(DETAIL_MM)};
      float h0 = WH(mA, mB, dt);
      vec4 ax = texture2D(uMaskA, gc + gx), bx = texture2D(uMaskB, gc + gx); vec3 dx = texture2D(uDetail, du + px2).rgb;
      vec4 ay = texture2D(uMaskA, gc + gy), by = texture2D(uMaskB, gc + gy); vec3 dy = texture2D(uDetail, du + py2).rgb;
      normal = wPerturb(-vViewPosition, normal, clamp(vec2(WH(ax, bx, dx) - h0, WH(ay, by, dy) - h0) * bk, -0.35, 0.35), faceDirection);
    }
    float ex = act * rev * inPrint * step(uLayers + 0.5, uExpose.x);
    totalEmissiveRadiance += c * ex * uGlow;
    totalEmissiveRadiance += tested * mix(vec3(0.002, 0.014, 0.011), vec3(0.0), di.g) + front * vec3(0.015, 0.08, 0.06);
    float isHi = uHi.z * step(abs(cell.x - uHi.x), 0.5) * step(abs(cell.y - uHi.y), 0.5) * inDie;
    totalEmissiveRadiance += uHiC * isHi * (0.85 * (1.0 - smoothstep(0.0, 0.5, dEdge)) + 0.05);
    float S = uSheen * (w1 * 0.06 + w2 * 0.1 + w3 * 0.15 + w4 * 0.69) * (1.0 - 0.9 * tested * di.g) * (1.0 - 0.35 * tested);
    if (S > 0.001) {
      vec3 V = normalize(cameraPosition - vWw); vec3 dif = vec3(0.0);
      // ONE grating pitch for the whole wafer (the die repeats), so the colour depends only on where the light and the
      // eye are: smooth bands that sweep across many dies at once, dark metal where no order lands in the visible.
      // The block structure only scales the strength a little (memory arrays diffract more than logic).
      float ax = 0.3 + 0.7 * mB.g, az = 0.3 + 0.7 * mB.b;
      vec3 Pl = (uInv * vec4(vWw, 1.0)).xyz;
      for (int i = 0; i < 3; i++) {
        vec3 Lv = normalize(uLp[i] - vWw); vec3 hh = Lv + V; float ux = dot(hh, vGx), uz = dot(hh, vGz);
        // a line grating keeps the momentum along its lines: light only diffracts to the eye where the half vector's
        // component along the lines is ~0 (width = light size + finite array): one broad band per orientation
        float bx = exp(-uz * uz / (uBand * uBand)), bz = exp(-ux * ux / (uBand * uBand));
        dif += uLc[i] * (i == 0 ? 1.0 : 0.3) * wShade(Pl, uLpL[i]) * (ax * bx * wGrat(ux * uPitch.x) + 0.7 * az * bz * wGrat(uz * uPitch.y));
      }
      dif = max(mix(vec3(dot(dif, vec3(0.3, 0.5, 0.2))), dif, 1.25), 0.0);
      totalEmissiveRadiance += dif * S * uSheenGain * (0.85 + 0.15 * mB.r);
    }
  } else {
    diffuseColor.rgb = si * 0.62; roughnessFactor = 0.34;
#ifndef W_SOLID
    // sawn walls: matt ground silicon, with the blue of the tape bouncing up the kerf
    if (abs(vTop) < 0.5 && rr < ${f(WAFER.R - WAFER.bevel - 0.02)}) {
      diffuseColor.rgb = vec3(0.2, 0.215, 0.24) * (0.82 + 0.18 * sin(vWp.y * 70.0 + sin(p.x * 2.3 + p.y * 1.7) * 1.5)); metalnessFactor = 0.3; roughnessFactor = 0.6;
      if (vWp.y > ${f(WAFER.T - 0.03)}) { diffuseColor.rgb = vec3(0.3, 0.28, 0.26); metalnessFactor = 0.7; roughnessFactor = 0.5; }
#ifdef W_DICED
      // sawn kerf walls: matt ground silicon in a narrow slot, mostly in shade
      diffuseColor.rgb = vec3(0.075, 0.08, 0.088); metalnessFactor = 0.45; roughnessFactor = 0.7;
      totalEmissiveRadiance += vec3(0.012, 0.014, 0.018) * clamp(1.0 - vWp.y / ${f(WAFER.T)}, 0.0, 1.0);
#endif
    }
#endif
  }
}
`;

export type WaferUniforms = ReturnType<typeof waferUniforms>;
let SHARED: {uColor: {value: THREE.Texture}; uMaskA: {value: THREE.Texture}; uMaskB: {value: THREE.Texture}; uDetail: {value: THREE.Texture}; uDieTex: {value: THREE.Texture}; uFieldTex: {value: THREE.Texture}} | null = null;
/** one set of uniforms drives all three wafer materials of a `Wafer3D` */
export const waferUniforms = () => {
  if (!SHARED) { const lt = layoutTextures(); SHARED = {uColor: {value: dieColorTex()}, uMaskA: {value: dieMaskATex()}, uMaskB: {value: dieMaskBTex()}, uDetail: {value: detailTex()}, uDieTex: {value: lt.die}, uFieldTex: {value: lt.field}}; }
  return {
    ...SHARED, uLayers: {value: 0}, uExpose: {value: new THREE.Vector2(0, 0)}, uNF: {value: waferLayout().fields.length}, uSheen: {value: 1}, uBare: {value: 0}, uTest: {value: 0},
    uHi: {value: new THREE.Vector3(999, 999, 0)}, uHiC: {value: new THREE.Color('#8FC2FF')}, uBump: {value: 1}, uGlow: {value: 0.4}, uMacro: {value: 0}, uPitch: {value: new THREE.Vector2(1250, 1100)}, uSheenGain: {value: 1.7}, uBand: {value: 0.2},
    uLp: {value: [new THREE.Vector3(-14, 22, 16), new THREE.Vector3(26, 9, -20), new THREE.Vector3(0, 30, -40)]},
    uLc: {value: [new THREE.Color(1, 0.95, 0.88), new THREE.Color(0.55, 0.72, 1), new THREE.Color(0.8, 0.86, 1)]},
    uInv: {value: new THREE.Matrix4()}, uLpL: {value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]}, uSawA: {value: new THREE.Vector3()}, uSawB: {value: new THREE.Vector3()}, uSawC: {value: new THREE.Vector3()}, uSawOn: {value: 0}, uDieO: {value: new THREE.Vector4(0, 0, 0, 0)},
    uSaw: {value: 0}, uSep: {value: 0}, uPickCell: {value: new THREE.Vector2(999, 999)}, uRest: {value: new THREE.Vector2(0, 0)},
  };
};
export const waferMaterial = (u: WaferUniforms, mode: 'solid' | 'diced' | 'die') => {
  const m = new THREE.MeshPhysicalMaterial({color: '#FFFFFF', metalness: 1, roughness: 0.03, envMapIntensity: 1});
  m.defines = {...m.defines, ...(mode === 'diced' ? {W_DICED: 1} : mode === 'die' ? {W_DIE: 1} : {W_SOLID: 1})};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT_PARS + sh.vertexShader.replace('#include <begin_vertex>', VERT_MAIN);
    sh.fragmentShader = FRAG_PARS + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_MAIN);
  };
  m.customProgramCacheKey = () => 'c3wafer|' + mode;
  return m;
};
