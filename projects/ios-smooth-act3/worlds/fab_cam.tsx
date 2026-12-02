// camera helpers for the fab group: a chain of eased moves between orbit stops (each starts and ends at rest) plus a
// slow linear dolly; one OrbitKey per frame.
import type {OrbitKey, V3} from '../../../src/kit/cine3d';
import {lerp, q5, seg} from './fab_kit';

export type O = {yaw: number; pitch: number; dist: number; tgt: V3; fov: number};
export const mixO = (a: O, b: O, k: number): O => ({yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)), fov: lerp(a.fov, b.fov, k), tgt: [lerp(a.tgt[0], b.tgt[0], k), lerp(a.tgt[1], b.tgt[1], k), lerp(a.tgt[2], b.tgt[2], k)]});
export const moves = (t: number, start: O, list: [number, number, O][]): O => list.reduce((o, [a, b, to]) => (t <= a ? o : mixO(o, to, q5(seg(t, a, b)))), start);
/** one key for this frame; dYaw / dDist = slow drift added on top */
export const key = (o: O, dYaw = 0, dDist = 0, focus?: V3): OrbitKey[] => [{t: 0, yaw: o.yaw + dYaw, pitch: o.pitch, dist: o.dist * (1 + dDist), tgt: o.tgt, fov: o.fov, ...(focus ? {focus} : {})}];
