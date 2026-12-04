// GROUP city - S05 (cpu), S10 (local), S11 (ssd), S12 (seamless). One original neon night city seen from above
// (city_kit.tsx), HUD parts in city_hud.tsx. The same code plays under the English and the Hinglish voice: every
// event is keyed on a spoken word through cue.ts with both words, and each scene fills its own `dur`.
import React from 'react';
import type {SceneProps} from '../../../src/kit/types';
import {MONO} from '../../../src/kit/explainer/stage';
import {alpha, sp} from '../../../src/kit/explainer/tokens';
import {cueOr} from './cue';
import {AX, CARCOLS, COL, City, Fades, LAND, PEDS, SW, TILT, clamp01, gX, gY, lerp, pedPos, rnd, smooth, smoother, smootherInt, streetY,
  type Cam, type CarDraw, type CarKind} from './city_kit';
import {Bracket, CPU_H, CPU_STRIP, Chain, CpuPlate, Eyebrow, LoadingBar, Plate, SSD_W, SpeedMeter, SsdModule, Title, chainPts, pulseAt} from './city_hud';

const bump = (x: number) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const inBand = (Y: number, top: number, bot: number) => smooth((Y - top) / 70) * smooth((bot - Y) / 70);
const KINDS: CarKind[] = ['sedan', 'van', 'sedan', 'taxi', 'sedan'];
const tcol = (i: number) => CARCOLS[[0, 2, 3, 1, 5, 6, 4][i % 7]];
const Tag: React.FC<{x: number; y: number}> = ({x, y}) => <text x={x} y={y} fontFamily={MONO} fontWeight={600} fontSize={24} letterSpacing={0.5} fill="rgba(255,255,255,0.62)" stroke="#04070D" strokeWidth={4} paintOrder="stroke">ILLUSTRATION</text>;
const YouTag: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <Plate x={x} y={y} w={104} h={48} p={p} dy={10}><text x={52} y={35} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={28} letterSpacing={3} fill={COL.teal}>YOU</text></Plate>
);

// =====================================================================================================================
// S05 - the CPU tracks every car, every person, every cop
// =====================================================================================================================
export const S05: React.FC<SceneProps> = ({t, dur, spec}) => {
  const id = 's05', B = spec.beats;
  const tThink = cueOr(B, ['thinking', 'sochne'], dur, 0.02), tBrain = cueOr(B, ['brain'], dur, 0.09), tCpu = cueOr(B, ['cpu'], dur, 0.16);
  const tHit = cueOr(B, ['hit', 'aap'], dur, 0.28), tGas = cueOr(B, ['gas'], dur, 0.33), tTrk = cueOr(B, ['tracking', 'ye'], dur, 0.42);
  const tEv = [0, 1, 2].map((n) => cueOr(B, ['every', 'har'], dur, 0.46 + 0.13 * n, n));
  const tCar = cueOr(B, ['car'], dur, 0.5), tPer = cueOr(B, ['person', 'insaan'], dur, 0.62), tCop = cueOr(B, ['cop'], dur, 0.8), tAll = cueOr(B, ['after', 'track'], dur, 0.88);

  // player: waits at the stop line, launches on 'gas'
  const VMAX = 30, RAMP = 34, ax = AX[1];
  const sv = smoother((t - tGas) / RAMP), carY = 5742 - VMAX * RAMP * smootherInt((t - tGas) / RAMP);
  const z = 1.0 + 0.04 * smooth(t / Math.max(1, tGas)) - 0.26 * smoother((t - tGas + 4) / 54);
  const fy = 1215 - 120 * (smoother((t - tGas) / 16) - smoother((t - tGas - 12) / 40)) + 40 * smoother((t - tGas - 12) / 40) - 200 * smoother((t - tCop + 18) / 42);
  const cam: Cam = {x: ax + 22, y: carY, z, fx: 540, fy};
  const go = t < tHit ? 0 : t < tGas - 1 ? 0.5 : 1;

  const cars: (CarDraw & {track: boolean})[] = [];
  cars.push({key: 'me', x: ax + 60, y: carY, a: 0, kind: 'player', col: COL.teal, streak: sv * (0.62 + 0.38 * (1 - smooth((t - tGas - 30) / 40))), lights: 0.45 + 0.55 * smooth((t - tThink) / 8), brake: 1 - smooth((t - tHit) / 6), track: false});
  const D = 14 * 50 * smootherInt((t - tGas - 3) / 50);     // oncoming traffic starts with the green light
  cars.push({key: 'n1', x: ax + 180, y: 5746 - 15 * 55 * smootherInt((t - tGas - 5) / 55), a: 0, kind: 'sedan', col: CARCOLS[1], track: true});
  [[-60, 5165], [-180, 5150], [-180, 4300], [-60, 3620], [-180, 3000], [-60, 2420], [-180, 1800], [-60, 1200], [-180, 640]].forEach(([dx, y0], i) =>
    cars.push({key: `sb${i}`, x: ax + dx, y: y0 + D, a: 180, kind: KINDS[i % 5], col: tcol(i), track: true}));
  [5100, 4350, 3700].forEach((y0, i) => cars.push({key: `nb${i}`, x: ax + 180, y: y0 - 7 * t, a: 0, kind: KINDS[(i + 2) % 5], col: tcol(i + 3), track: true}));
  [3, 2, 1].forEach((r, i) => {       // cars waiting on the side streets
    cars.push({key: `we${r}`, x: ax - 420, y: streetY(r) + 60, a: 90, kind: KINDS[(i + 1) % 5], col: tcol(i + 5), track: true});
    cars.push({key: `ww${r}`, x: ax + 430, y: streetY(r) - 60, a: -90, kind: KINDS[(i + 3) % 5], col: tcol(i + 1), track: true});
  });
  // cross traffic while the light is pink
  cars.push({key: 'x1', x: ax - 17 * (t - tThink - 12), y: streetY(4) - 60, a: -90, kind: 'van', col: CARCOLS[0], track: false});
  cars.push({key: 'x2', x: ax + 17 * (t - tBrain - 10), y: streetY(4) + 60, a: 90, kind: 'taxi', col: CARCOLS[4], track: false});
  const copIn = smoother((t - tCop + 14) / 34);
  cars.push({key: 'cop', x: ax + 60 + 10 * Math.sin(t * 0.15), y: carY + 410 + 1000 * (1 - copIn), a: 0, kind: 'police', col: CARCOLS[0], track: true});
  // people on the crossing in front of the car
  const cy0 = streetY(4) + 150;
  const pedDots = [{x: Math.min(ax + 262, ax - 170 + 8 * t), y: cy0, col: '#F2E6D8'}, {x: Math.min(ax + 284, ax - 100 + 8 * t), y: cy0 + 22, col: COL.orange}, {x: Math.max(ax - 270, ax + 205 - 8 * t), y: cy0 - 14, col: '#9FD8FF'}];

  // ---- HUD ----
  const PLATE_BOT = 424 + CPU_H + CPU_STRIP * sp(t, tTrk, 'settle');
  const top = PLATE_BOT + 40, bot = 1650;
  const fin = smooth((t - tAll) / 6), pulse = Math.max(bump((t - tAll) / 14), t > tAll + 22 ? 0.55 * bump((((t - tAll - 22) % 22)) / 14) : 0);
  const hud: React.ReactNode[] = [], chains: React.ReactNode[] = [];
  let k = 0;
  for (const c of cars) {
    if (!c.track) continue;
    const X = gX(cam, c.x), Y = gY(cam, c.y) - 8 * z;
    if (X < -40 || X > SW + 40 || Y < -40 || Y > bot + 80) continue;
    const cop = c.kind === 'police', side = Math.abs(c.a) === 90;
    // tracked below the plate, and in the strip above the caption pill (nothing is drawn across the captions / plate)
    const p = sp(t, cop ? tCop + 1 : tCar + (k % 6) * 2.5, 'settle'), o = Math.max(inBand(Y, top, bot), smooth((Y + 20) / 60) * smooth((170 - Y) / 50));
    const w = (side ? 262 : 136) * z, h = (side ? 136 : 262) * z * TILT;
    k++;
    if (p * o <= 0.01) continue;
    hud.push(<Bracket key={c.key} x={X} y={Y} w={w} h={h} p={p} o={o} pulse={pulse} color={COL.cpu} />);
    const cx2 = cop ? X - w / 2 - 14 : X, pts = Y < top ? [] : chainPts([[cx2, Y - h / 2 - (cop ? -10 : 20)], [cx2, PLATE_BOT + 16]], 26), n = pts.length, per = n + 22 - 12 * fin, v = 1.5 + 0.9 * fin, ph = k * 7.3;
    chains.push(<Chain key={c.key} pts={pts} color={COL.cpu} bed={0.1 * fin} opacity={Math.min(1, p * 1.2) * o}
      lit={(i) => Math.max(pulseAt(i, ((t * v + ph) % per + per) % per, 4), fin > 0.5 ? pulseAt(i, ((t * v + ph + per / 2) % per + per) % per, 4) : 0)} />);
  }
  const zc = cam.z;
  PEDS.forEach((pd) => {
    const [wx, wy] = pedPos(pd, t);
    if (Math.abs(wx - ax) > 420) return;
    const X = gX(cam, wx), Y = gY(cam, wy) - 5 * zc;
    if (Y < top - 40 || Y > bot + 40) return;
    const p = sp(t, tPer + (pd.i % 7) * 1.6, 'settle'), o = inBand(Y, top, bot);
    if (p * o <= 0.01) return;
    const s = Math.max(36, 50 * zc);
    hud.push(<Bracket key={`p${pd.i}`} x={X} y={Y} w={s} h={s} p={p} o={o} pulse={pulse} color={COL.cpu} sw={3} />);
    if (fin > 0.02 && pd.i % 2 === 0) {
      const pts = chainPts([[X, Y - s / 2 - 16], [X, PLATE_BOT + 16]], 26), per = pts.length + 14;
      chains.push(<Chain key={`p${pd.i}`} pts={pts} color={COL.cpu} bed={0.07} size={10} opacity={fin * p * o} lit={(i) => pulseAt(i, ((t * 2.2 + pd.i * 3.1) % per + per) % per, 3)} />);
    }
  });
  const level = 0.25 * smooth((t - tTrk) / 6) + 0.25 * smooth((t - tCar) / 6) + 0.2 * smooth((t - tPer) / 6) + 0.3 * smooth((t - tCop) / 6);
  const cores = Array.from({length: 8}).map((_, i) => {
    const boot = bump((t - tCpu - 5 - i * 2) / 9), idle = t > tCpu + 5 + i * 2 + 4 ? 0.16 : 0;
    const run = level * clamp01(1 - ((((t * 0.42 - i * 1.37) % 5) + 5) % 5) / (1.2 + 2.6 * level));
    return Math.max(boot, idle, run, 0.9 * pulse);
  });
  return (
    <City id={id} cam={cam} t={t} cars={cars} pedDots={pedDots} go={go} sigAve={1} sigRow={4}>
      {chains}
      <Fades id={id} />
      {hud}
      <CpuPlate p={sp(t, tCpu - 2, 'settle')} cores={cores} strip={sp(t, tTrk, 'settle')} act={level} t={t}
        chips={[{slot: sp(t, tEv[0], 'settle'), on: sp(t, tCar, 'settle')}, {slot: sp(t, tEv[1], 'settle'), on: sp(t, tPer, 'settle')}, {slot: sp(t, tEv[2], 'settle'), on: sp(t, tCop, 'settle')}]} />
    </City>
  );
};

// =====================================================================================================================
// S10 - the whole city map: only a circle around the car is loaded
// =====================================================================================================================
const MAPC = {x: LAND.x + LAND.w / 2, y: LAND.y + LAND.h / 2}, Z_MAP = 0.17, Z_NEAR = 0.7, R_LOAD = 570, HERO = 1.22;   // HERO: the player car is drawn a little larger on the map scenes
const mapTraffic = (base: number, t: number, load: (x: number, y: number, s: number) => number): CarDraw[] => {
  const out: CarDraw[] = [];
  for (let i = 0; i < 9; i++) {        // oncoming lanes: drive south
    const x = AX[1] - 180, y = base + 700 - i * 560 + 9 * t;
    out.push({key: `ms${i}`, x, y, a: 180, kind: KINDS[i % 5], col: tcol(i), o: smooth((load(x, y, i) - 0.5) / 0.3)});
  }
  for (let i = 0; i < 5; i++) {        // slower cars in the outer lane, same direction as the player
    const x = AX[1] + 180, y = base + 520 - i * 880 - 7 * t;
    out.push({key: `mn${i}`, x, y, a: 0, kind: KINDS[(i + 2) % 5], col: tcol(i + 3), o: smooth((load(x, y, i + 20) - 0.5) / 0.3)});
  }
  return out;
};

export const S10: React.FC<SceneProps> = ({t, dur, spec}) => {
  const id = 's10', B = spec.beats;
  const tCity = cueOr(B, ['city'], dur, 0.4), tNever = cueOr(B, ['never', 'nahi'], dur, 0.3), tOnly = cueOr(B, ['only', 'sirf'], dur, 0.6), tAround = cueOr(B, ['around', 'aaspaas'], dur, 0.8);
  const tRise = Math.max(30, Math.min(46, tCity - 2));
  const carX = AX[1] + 50, carY = 4380 - 5 * t;
  const p1 = smoother(t / tRise), p2 = smoother((t - tOnly + 6) / Math.max(30, Math.min(48, dur - tOnly + 3)));
  const z = Math.exp(lerp(lerp(Math.log(0.6), Math.log(Z_MAP), p1), Math.log(Z_NEAR), p2));
  const cam: Cam = {x: lerp(lerp(carX, MAPC.x, p1), carX, p2), y: lerp(lerp(carY, MAPC.y, p1), carY, p2), z, fx: 540, fy: 1010};
  const pulse = t > tAround ? 0.5 - 0.5 * Math.cos((2 * Math.PI * (t - tAround)) / 28) : 0;
  const R = R_LOAD * sp(t, tOnly, 'settle') * (1 + 0.05 * pulse);
  const load = (x: number, y: number, s: number) => (R < 4 ? 0 : smooth(0.5 + (R - Math.hypot(x - carX, (y - carY) * TILT) + 70 * (rnd(s) - 0.5)) / 200));
  const wireHi = (_x: number, y: number) => 0.9 * bump((t - tCity - ((LAND.y + LAND.h - y) / LAND.h) * 16) / 9);
  const cars: CarDraw[] = [{key: 'me', x: carX, y: carY, a: 0, kind: 'player', col: COL.teal, lights: 0.6, streak: 0.12, s: HERO}, ...mapTraffic(4380, t, load)];
  const CX = gX(cam, carX), CY = gY(cam, carY), Rs = R * z;
  const ring: [number, number][] = Array.from({length: 72}).map((_, i) => { const a = (i / 72) * Math.PI * 2 - Math.PI / 2; return [CX + (Rs + 12) * Math.cos(a), CY + (Rs + 12) * Math.sin(a)]; });
  const you = 1, leg = sp(t, tNever, 'settle'), ttl = sp(t, tCity, 'settle'), on = sp(t, tOnly, 'settle');
  const bw = Math.max(64, 150 * z * HERO), bh = Math.max(78, 270 * z * TILT * HERO), lb = bump((t - tOnly) / 12);
  const loc = 1 - smooth((z - 0.3) / 0.22), locR = bh * 0.8, ping = ((t / 26) % 1 + 1) % 1, circ = 2 * Math.PI * locR;
  return (
    <City id={id} cam={cam} t={t} cars={cars} load={load} water coastHi={0.5 * smooth((t - tCity) / 8) + 0.5 * bump((t - tCity) / 18)} wireHi={wireHi}
      clip={<ellipse cx={carX} cy={carY} rx={Math.max(1, R)} ry={Math.max(1, R / TILT)} />}
      groundOver={R > 4 ? <ellipse cx={carX} cy={carY} rx={R} ry={R / TILT} fill={COL.teal} opacity={0.05 + 0.04 * pulse} /> : null}>
      {Rs > 6 ? <Chain pts={ring} color={COL.teal} size={Math.max(7, Math.min(13, Rs * 0.05))} bed={0.5} opacity={Math.min(1, on * 1.4)}
        lit={(i, n) => Math.max(0.3 * pulse, pulseAt(i, ((t * 1.3) % n + n) % n, 10), pulseAt(i, ((t * 1.3 + n / 2) % n + n) % n, 10))} /> : null}
      <Fades id={id} />
      {loc > 0.01 ? (
        <g transform={`translate(${CX.toFixed(1)} ${(CY - 4 * z).toFixed(1)})`} opacity={loc}>
          <circle r={locR + 46 * ping} fill="none" stroke={COL.teal} strokeWidth={3} opacity={0.7 * (1 - ping)} />
          <circle r={locR} fill={alpha(COL.teal, 0.1)} stroke="#04070D" strokeWidth={8} opacity={0.6} />
          <circle r={locR} fill="none" stroke={COL.teal} strokeWidth={4.5} strokeDasharray={`${(circ / 8).toFixed(1)} ${(circ / 8).toFixed(1)}`} transform={`rotate(${(t * 2.4).toFixed(1)})`} />
        </g>
      ) : null}
      <Bracket x={CX} y={CY - 4 * z} w={bw} h={bh} p={you} color={COL.teal} pulse={pulse * 0.6} sw={3.5} />
      <YouTag x={CX + Math.max(bw / 2, loc * locR) + 14} y={CY - bh / 2 - 50} p={you} />
      <Plate x={60} y={424} w={452} h={134} p={ttl * (1 - smooth((t - tOnly + 2) / 10))} dy={-30} accent={COL.mem}>
        <Eyebrow x={26} y={52} ls={2}>OPEN WORLD MAP</Eyebrow>
        <Title x={24} y={108} size={48}>The whole city</Title>
      </Plate>
      <Plate x={60} y={1434} w={420} h={188} p={leg} dy={30}>
        <Eyebrow x={26} y={50} ls={2}>IN MEMORY</Eyebrow>
        <g opacity={0.4 + 0.6 * on}>
          <rect x={26} y={68} width={44} height={44} rx={7} fill={COL.pink} /><rect x={26} y={68} width={44} height={16} rx={7} fill={COL.orange} />
          <path d="M33 90h9v8h-9zM46 90h9v8h-9zM59 90h6v8h-6zM33 101h9v7h-9zM46 101h9v7h-9z" fill={COL.teal} />
          <rect x={22 - 3 * lb} y={64 - 3 * lb} width={52 + 6 * lb} height={52 + 6 * lb} rx={9} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={lb} />
          <Title x={90} y={105} size={40} weight={600}>Loaded</Title>
        </g>
        <g>
          <rect x={27} y={125} width={42} height={42} rx={6} fill="#0E141F" stroke={alpha(COL.mem, 0.8)} strokeWidth={1.6} /><path d="M27 125L69 167M69 125L27 167" stroke={alpha(COL.mem, 0.55)} strokeWidth={1.4} />
          <Title x={90} y={161} size={40} weight={600} fill="rgba(255,255,255,0.8)">Not loaded</Title>
        </g>
      </Plate>
    </City>
  );
};

// =====================================================================================================================
// S11 - the SSD streams the next streets in before the car gets there
// =====================================================================================================================
export const S11: React.FC<SceneProps> = ({t, dur, spec}) => {
  const id = 's11', B = spec.beats;
  const tDrive = cueOr(B, ['drive'], dur, 0.06), tFast = cueOr(B, ['superfast'], dur, 0.17), tSsd = cueOr(B, ['ssd'], dur, 0.26), tQuiet = cueOr(B, ['quietly', 'chupchaap'], dur, 0.34);
  const tPull = cueOr(B, ['pulling', 'aage'], dur, 0.42), tStreets = cueOr(B, ['streets'], dur, 0.5), tBefore = cueOr(B, ['before', 'pehle'], dur, 0.56), tGet = cueOr(B, ['get', 'load'], dur, 0.62);
  const tGb = cueOr(B, ['gigabytes'], dur, 0.76), tEvery = cueOr(B, ['every'], dur, 0.84), tSecond = cueOr(B, ['second'], dur, 0.92);
  const ax = AX[1], carX = ax + 50, carY = 4000 - 4 * t - 12 * 30 * smootherInt((t - tDrive) / 30);
  const p = smoother(t / 38);
  const z = Math.exp(lerp(Math.log(Z_NEAR), Math.log(0.92), p)) * (1 + 0.03 * smooth((t - 38) / (dur - 38)));
  const cam: Cam = {x: lerp(carX, ax + 20, p), y: carY, z, fx: 540, fy: lerp(1010, 1018, p)};
  // loaded region: the circle from S10, then a block that reaches ahead of the car; tiles behind fall back to grey
  const s1 = smoother((t - tStreets + 2) / 24), s2 = smoother((t - tBefore) / 26), s3 = smoother((t - tGet) / 26);
  const lead = 430 + 90 * smoother((t - tPull) / 20) + 170 * s1 + 110 * s2 + 60 * s3, Rb = R_LOAD - 250 * smoother((t - tBefore) / 40), XR = 700, back = 600 - 340 * smoother((t - tBefore) / 40);
  // the lit circle from S10 stays the same size but falls behind as the car speeds up: the car nears its edge,
  // then (from 'pulling') a block streamed in by the SSD reaches ahead of the car
  const lag = 190 * smoother((t - 2) / 44), inset = 700 * (1 - smoother((t - tPull + 2) / 14));
  const load = (x: number, y: number, s: number) => {
    const ah = carY - y, sdR = Math.min(XR - Math.abs(x - ax), lead - ah, ah + back) - inset;
    return smooth(0.5 + (Math.max(Rb - Math.hypot(x - carX, (y - carY - lag) * TILT), sdR) + 60 * (rnd(s) - 0.5)) / 170);
  };
  const cars: CarDraw[] = [{key: 'me', x: carX, y: carY, a: 0, kind: 'player', col: COL.teal, lights: 1, streak: 0.3 * smoother((t - tDrive) / 30), s: HERO}, ...mapTraffic(4000, t, load)];
  const CX = gX(cam, carX), CY = gY(cam, carY), bw = 150 * z * HERO, bh = 270 * z * TILT * HERO, you = 1 - smooth((t - tFast + 8) / 12);
  // stream: blocks light in turn from the SSD, up both kerbs, into the tiles being built
  const sxL = gX(cam, ax - 286), sxR = gX(cam, ax + 286), Yf = Math.max(396, gY(cam, carY - lead)), MOD_Y = 1162;
  const modP = sp(t, tFast, 'settle');
  const act = 0.22 * smooth((t - tSsd) / 8) + 0.38 * smooth((t - tQuiet) / 8) + 0.4 * smooth((t - tPull) / 8);
  const rate = 1 + 0.5 * smooth((t - tStreets) / 8) + 0.5 * smooth((t - tEvery) / 8) + 0.5 * smooth((t - tSecond) / 8);
  const stream = sp(t, tPull, 'settle');
  const reach = 560 * z;
  const ptsL = chainPts([[sxL, MOD_Y - 26], [sxL, Yf], [sxL - reach, Yf]], 31), ptsR = chainPts([[sxR, MOD_Y - 26], [sxR, Yf], [sxR + reach, Yf]], 31);
  const bursts = [tPull + 2, tStreets - 3, tBefore - 3, tGet - 3, tEvery, tSecond, tGb];
  const lit = (ph: number) => (i: number) => {
    const P = 10, m = (((t * 1.25 * rate + ph - i) % P) + P) % P;
    let b = 0;
    for (const t0 of bursts) if (t > t0 && t < t0 + 22) b = Math.max(b, pulseAt(i, (t - t0) * 4.5, 16));
    return i > stream * 80 ? 0 : Math.max(b, m < 3.4 ? 1 - m / 3.4 : 0);
  };
  return (
    <City id={id} cam={cam} t={t} cars={cars} load={load} water={z < 0.42}
      clip={<><ellipse cx={carX} cy={carY + lag} rx={Rb} ry={Rb / TILT} />{XR - inset > 20 && lead + back - 2 * inset > 20 ? <rect x={ax - XR + inset} y={carY - lead + inset} width={(XR - inset) * 2} height={lead + back - 2 * inset} rx={90} /> : null}</>}>
      <Chain pts={ptsL} color={COL.ssd} size={18} bed={0.3} opacity={stream} lit={lit(0)} />
      <Chain pts={ptsR} color={COL.ssd} size={18} bed={0.3} opacity={stream} lit={lit(5)} />
      <Fades id={id} />
      <Bracket x={CX} y={CY - 4 * z} w={bw} h={bh} p={1} o={you} color={COL.teal} sw={3.5} />
      <YouTag x={CX + bw / 2 + 14} y={CY - bh / 2 - 50} p={you} />
      <SsdModule id={id} x={(SW - SSD_W) / 2} y={MOD_Y} p={modP} act={act} t={t} rate={rate} flash={Math.max(...bursts.map((t0) => bump((t - t0) / 9)))} ports={[sxL - (SW - SSD_W) / 2, sxR - (SW - SSD_W) / 2]} />
      <Plate x={60} y={1386} w={310} h={228} p={sp(t, tSsd, 'settle')} dy={0} dx={-40} accent={COL.ssd}>
        <Eyebrow x={26} y={52} fill={alpha(COL.ssd, 0.95)}>SSD</Eyebrow>
        <Title x={24} y={138} size={72} weight={800}>825 GB</Title>
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={26 + i * 29} y={166} width={22} height={30} rx={4} fill={COL.ssd} opacity={0.2 + 0.8 * act * clamp01(1 - ((((t * 0.3 * rate - i * 0.6) % 6) + 6) % 6) / 2.2)} />)}
      </Plate>
      <SpeedMeter x={384} y={1386} w={545} h={228} p={sp(t, tGb, 'settle')} a={smooth((t - tGb - 3) / 11)} b={smooth((t - tGb - 15) / 13)} t={t} />
      {modP > 0.5 ? <g opacity={smooth((modP - 0.5) * 2)}><Tag x={48} y={MOD_Y - 16} /></g> : null}
    </City>
  );
};

// =====================================================================================================================
// S12 - no loading screen: the bar gets pushed out, open road ahead
// =====================================================================================================================
export const S12: React.FC<SceneProps> = ({t, dur, spec}) => {
  const id = 's12', B = spec.beats;
  const tWhy = cueOr(B, ['why', 'isliye'], dur, 0.1), tKeep = cueOr(B, ['keep', 'bas'], dur, 0.28), tDrv = cueOr(B, ['driving', 'drive'], dur, 0.36);
  const tNo = cueOr(B, ['no'], dur, 0.64), tWait = cueOr(B, ['waiting'], dur, 0.8);
  const ax = AX[3], carX = ax + 60, carY = 6300 - 34 * t - 8 * 30 * smootherInt((t - tWait) / 30);
  const z = 1.1 - 0.16 * smoother((t - tNo - 8) / 40) + 0.03 * smooth(t / Math.max(1, tNo));
  const fy = 1260 - 180 * smoother((t - tNo + 4) / 14) + 150 * smoother((t - tNo - 12) / 40);
  const cam: Cam = {x: ax + 100, y: carY, z, fx: 540, fy};
  const cars: CarDraw[] = [{key: 'me', x: carX, y: carY, a: 0, kind: 'player', col: COL.teal, lights: 1, streak: 0.7 + 0.3 * smooth((t - tWait) / 10) + 0.2 * bump((t - tWhy) / 16)}];
  const pass = (key: string, dx: number, v: number, tp: number, a: number, i: number) => cars.push({key, x: ax + dx, y: 6300 - 34 * tp - v * (t - tp), a, kind: KINDS[i % 5], col: tcol(i)});
  pass('a', 180, 12, tKeep + 5, 0, 0); pass('b', 180, 13, tDrv + 16, 0, 3);
  pass('c', -60, -14, tWhy + 6, 180, 2); pass('d', -180, -14, tDrv + 4, 180, 4); pass('e', -60, -14, tNo - 6, 180, 1);
  // the LOADING bar: slides down in front of the car, the car pushes it back out, crumpling
  const CX = gX(cam, carX), inP = sp(t, tNo - 14, 'settle'), cr = smoother((t - tNo - 5) / 11), fl = clamp01((t - tNo - 7) / 15);
  const bend = 58 * smoother((t - tNo - 4) / 8), nose = fy - 118 * z * TILT;
  const barY = Math.min(930, nose - 88 + bend) - 760 * fl * fl, barX = CX + 980 * (1 - inP);
  return (
    <City id={id} cam={cam} t={t} cars={cars} water>
      <LoadingBar id={id} cx={barX} y={barY} c={cr} bend={bend} hitX={CX} o={Math.min(1, inP * 3) * (1 - smooth((fl - 0.28) / 0.4))} shrink={smooth(fl / 0.7)} t={t} />
      <Fades id={id} />
    </City>
  );
};
