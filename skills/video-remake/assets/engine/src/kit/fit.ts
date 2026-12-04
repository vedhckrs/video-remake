/**
 * Size boxes FROM their text, never by guess (3 Dec 2026, after bot-scan-reel v2: cards typed as `w={210}` or
 * `c.length * 14 + 24` let "EXPOSED TO THE INTERNET", "remote control over the network" and the "pi" chip spill out).
 *
 *   textW('EXPOSED TO THE INTERNET', 22, {font: MONO, weight: 600, ls: 2})   -> real width in px
 *   plateW(['DOCKER API', 'EXPOSED TO THE INTERNET'], 22, {font: MONO, ls: 2, pad: 28})
 *                                     -> width of a plate that fits EVERY text it will ever show (+ padding both sides)
 *   fitSize('remote control over the network', 27, 520, {font: MONO})   -> font size (<= 27) that fits 520 px
 *   rowFit(['root','admin','ubuntu','test','git','pi'], 22, 400, {font: MONO, pad: 12, gap: 9})
 *                                     -> how many chips fit in 400 px, and their x/w
 * Uses @remotion/layout-utils measureText (the browser's own font metrics, the same as the render).
 */
import {measureText} from '@remotion/layout-utils';
import {MONO} from './fonts';

type Opt = {font?: string; weight?: number | string; ls?: number};

export const textW = (text: string, size: number, o: Opt = {}): number =>
  measureText({
    text,
    fontFamily: o.font ?? MONO,
    fontSize: size,
    fontWeight: String(o.weight ?? 400),
    letterSpacing: `${o.ls ?? 0}px`,
    validateFontIsLoaded: false,
  }).width;

/** Width of a plate that holds the WIDEST of all the texts it shows over time, plus `pad` on each side. */
export const plateW = (texts: string[], size: number, o: Opt & {pad?: number} = {}): number =>
  Math.ceil(Math.max(...texts.map((t) => textW(t, size, o))) + 2 * (o.pad ?? 24));

/** Largest font size <= `size` at which `text` fits `maxW` px. */
export const fitSize = (text: string, size: number, maxW: number, o: Opt = {}): number => {
  const w = textW(text, size, o);
  return w <= maxW ? size : Math.floor(size * (maxW / w) * 100) / 100;
};

/** Lay chips out left to right inside `maxW`; returns only the chips that fit (never one half outside its card). */
export const rowFit = (texts: string[], size: number, maxW: number, o: Opt & {pad?: number; gap?: number} = {}) => {
  const out: {text: string; x: number; w: number}[] = [];
  let x = 0;
  for (const t of texts) {
    const w = Math.ceil(textW(t, size, o) + 2 * (o.pad ?? 12));
    if (x + w > maxW) break;
    out.push({text: t, x, w});
    x += w + (o.gap ?? 8);
  }
  return out;
};
