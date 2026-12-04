/**
 * Text-fit probe (3 Dec 2026, after Ved found text spilling out of cards, chips cut by their panel and labels
 * running over each other in bot-scan-reel v2).
 *
 * Off by default. `scripts/text_fit.py` renders the composition with inputProps {textProbe: true}; then, on every
 * rendered frame, this component measures the REAL on-screen boxes of every text inside a scene layer
 * (`[data-scene]`, so captions/credits are not checked here) and logs one line `TEXTFIT {...}` to the browser
 * console, which text_fit.mjs collects. Rules:
 *   overflow     text sticks out of the card/chip/plate painted under it (smallest filled shape holding its centre)
 *   off-card     a chip/plate with text (or a bare text) half on, half off the bigger card it belongs to
 *   clipped      text partly cut by a clip-path (url(#..)) or an overflow:hidden box
 *   text-overlap two visible texts of the same scene overlap
 *   covered      a solid shape painted later (on top) covers part of a text
 *   frame-edge   text partly outside the 1080x1920 frame (info only: camera moves do this on purpose)
 * Measurement only: it never changes a pixel, so a probe render looks exactly like the real one.
 */
import React, {useLayoutEffect} from 'react';
import {getInputProps, useCurrentFrame, useVideoConfig} from 'remotion';

export const probeOn = (): boolean => {
  try {
    return Boolean((getInputProps() as {textProbe?: boolean})?.textProbe);
  } catch {
    return false;
  }
};

type Box = {x0: number; y0: number; x1: number; y1: number};
type Txt = {el: Element; s: string; b: Box; g: Box; o: number; ord: number; scene: string; pts: DOMPoint[]; mid: DOMPoint[]; c: DOMPoint; inside: (x: number, y: number) => boolean};
type Shape = {el: Element; b: Box; ord: number; solid: boolean; area: number; axis: boolean; hit: (x: number, y: number) => boolean};

const PAD = 4; // px of slack before anything counts

const rectOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return {x0: r.left, y0: r.top, x1: r.right, y1: r.bottom};
};
const area = (b: Box) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const inter = (a: Box, b: Box): Box => ({x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1)});
const r1 = (n: number) => Math.round(n);
const short = (s: string) => (s.length > 42 ? s.slice(0, 40) + '..' : s);

const scan = (W: number, H: number) => {
  const opCache = new Map<Element, number>();
  const effOp = (el: Element | null): number => {
    if (!el || el === document.body || el === document.documentElement) return 1;
    const hit = opCache.get(el);
    if (hit !== undefined) return hit;
    const cs = getComputedStyle(el);
    let o = cs.display === 'none' || cs.visibility === 'hidden' ? 0 : parseFloat(cs.opacity || '1');
    if (o > 0.01) o *= effOp(el.parentElement);
    opCache.set(el, o);
    return o;
  };
  const issues: (string | number)[][] = [];
  const desc = (el?: Element | null) => {
    if (!el) return '';
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return `${el.tagName.toLowerCase()} fill=${cs.fill !== undefined && el instanceof SVGElement ? cs.fill : cs.backgroundColor} op=${effOp(el).toFixed(2)} ${r1(r.left)},${r1(r.top)} ${r1(r.width)}x${r1(r.height)}`;
  };
  const add = (k: string, scene: string, s: string, v: number, b: Box, by?: Element | null) =>
    issues.push([k, scene, short(s), r1(v), r1(b.x0), r1(b.y0), r1(b.x1), r1(b.y1), desc(by)]);

  for (const sceneEl of Array.from(document.querySelectorAll('[data-scene]'))) {
    const scene = sceneEl.getAttribute('data-scene') ?? '?';
    if (effOp(sceneEl) < 0.9) continue; // in a transition: the next/previous scene is mixed in
    const order = new Map<Element, number>();
    let n = 0;
    const walker = document.createTreeWalker(sceneEl, NodeFilter.SHOW_ELEMENT);
    for (let e = walker.currentNode as Element | null; e; e = walker.nextNode() as Element | null) order.set(e, n++);
    const hidden = (el: Element) => Boolean(el.closest('defs,clipPath,mask,pattern,marker,symbol'));

    // ---- texts
    const texts: Txt[] = [];
    const pushText = (el: Element, s: string) => {
      if (!s || hidden(el)) return;
      const cs = getComputedStyle(el);
      let o = effOp(el);
      if (el instanceof SVGElement) o *= parseFloat(cs.fillOpacity || '1');
      if (o < 0.35) return;
      const b = rectOf(el);
      if (b.x1 - b.x0 < 2 || b.y1 - b.y0 < 2) return;
      if (b.x1 < 0 || b.y1 < 0 || b.x0 > W || b.y0 > H) return;
      const h = b.y1 - b.y0;
      const g = {x0: b.x0 + 1, x1: b.x1 - 1, y0: b.y0 + h * 0.2, y1: b.y1 - h * 0.2}; // glyph core (em box minus ascent/descent air)
      // sample points in the text's OWN space (so rotated/isometric labels are measured on their real shape)
      let toScreen = (x: number, y: number) => new DOMPoint(x, y);
      let inside = (x: number, y: number) => x >= g.x0 && x <= g.x1 && y >= g.y0 && y <= g.y1;
      let ub = {x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0};
      if (el instanceof SVGGraphicsElement) {
        const m = el.getScreenCTM();
        const bb = el.getBBox();
        if (m && bb.width > 0) {
          const inv = m.inverse();
          ub = {x: bb.x, y: bb.y, w: bb.width, h: bb.height};
          toScreen = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(m);
          inside = (x: number, y: number) => {
            const p = new DOMPoint(x, y).matrixTransform(inv);
            return p.x >= bb.x && p.x <= bb.x + bb.width && p.y >= bb.y + bb.height * 0.2 && p.y <= bb.y + bb.height * 0.8;
          };
        }
      }
      const pts: DOMPoint[] = [];
      for (let i = 0; i < 9; i++) for (const fy of [0.3, 0.5, 0.7]) pts.push(toScreen(ub.x + ub.w * (0.02 + 0.96 * i / 8), ub.y + ub.h * fy));
      const mid: DOMPoint[] = [];
      for (let i = 0; i <= 24; i++) mid.push(toScreen(ub.x + ub.w * i / 24, ub.y + ub.h * 0.5));
      const c = toScreen(ub.x + ub.w / 2, ub.y + ub.h / 2);
      texts.push({el, s, b, g, o, ord: order.get(el) ?? 0, scene, pts, mid, c, inside});
    };
    sceneEl.querySelectorAll('text').forEach((el) => pushText(el, (el.textContent ?? '').trim()));
    sceneEl.querySelectorAll('div,span,p,b,strong,em,code,pre').forEach((el) => {
      if (el.closest('svg')) return;
      const own = Array.from(el.childNodes).filter((c) => c.nodeType === 3).map((c) => c.textContent ?? '').join('').trim();
      if (own) pushText(el, own);
    });
    if (!texts.length) continue;

    // ---- painted shapes (cards, chips, plates, panels)
    const shapes: Shape[] = [];
    const frameA = W * H;
    sceneEl.querySelectorAll('rect,path,polygon,div').forEach((el) => {
      if (hidden(el)) return;
      const o = effOp(el);
      if (o < 0.3) return;
      const cs = getComputedStyle(el);
      let fillOk = false;
      let strokeOk = false;
      let solid = false;
      if (el instanceof SVGElement) {
        const fill = cs.fill;
        const fo = parseFloat(cs.fillOpacity || '1') * o;
        const gid = /url\(/.test(fill) ? fill.match(/#([^"')]+)/)?.[1] : undefined;
        const grad = gid ? document.getElementById(gid) : null;
        const radial = grad?.tagName.toLowerCase() === 'radialgradient';
        // a gradient counts as solid only when every stop is opaque (a fade-out gradient over a list is not a cover)
        const stopsOpaque = !grad || Array.from(grad.querySelectorAll('stop')).every((st) => {
          const so = parseFloat(getComputedStyle(st).stopOpacity || '1');
          const sc = getComputedStyle(st).stopColor;
          const a = sc.startsWith('rgba') ? parseFloat(sc.split(',')[3]) : sc === 'transparent' ? 0 : 1;
          return so * a >= 0.6;
        });
        const pattern = grad?.tagName.toLowerCase() === 'pattern'; // a texture (hex grid, scanlines), not a surface
        fillOk = fill !== 'none' && fo >= 0.25 && !radial && !pattern;
        solid = fill !== 'none' && fo >= 0.6 && !radial && !pattern && stopsOpaque && (cs.mixBlendMode || 'normal') === 'normal';
        strokeOk = el.tagName.toLowerCase() === 'rect' && cs.stroke !== 'none' && parseFloat(cs.strokeOpacity || '1') * o >= 0.3 && parseFloat(cs.strokeWidth || '0') > 0;
        if ((cs.filter && cs.filter !== 'none') || el.getAttribute('filter')) {
          fillOk = false;
          solid = false;
        }
      } else {
        const bg = cs.backgroundColor;
        const a = bg.startsWith('rgba') ? parseFloat(bg.split(',')[3]) : bg === 'transparent' ? 0 : 1;
        fillOk = a * o >= 0.25 || (cs.backgroundImage !== 'none' && o >= 0.3);
        strokeOk = parseFloat(cs.borderTopWidth || '0') > 0 && o >= 0.3;
        solid = a * o >= 0.6 && cs.filter === 'none';
      }
      if (!fillOk && !strokeOk) return;
      const b = rectOf(el);
      const A = area(b);
      if (A < 50 || A > frameA * 0.35) return;
      // axis-aligned box (a flat card/chip), not an isometric face or a free path: only these can be "off-card"
      let axis = false;
      if (el.tagName.toLowerCase() === 'rect' && el instanceof SVGGraphicsElement) {
        const m = el.getScreenCTM();
        axis = Boolean(m && Math.abs(m.b) < 0.02 * Math.abs(m.a) && Math.abs(m.c) < 0.02 * Math.abs(m.d));
      } else if (!(el instanceof SVGElement)) {
        const tf = cs.transform;
        axis = tf === 'none' || /^matrix\([^,]+, 0, 0,/.test(tf);
      }
      let hit = (x: number, y: number) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
      if (!axis && el instanceof SVGGeometryElement) {
        const m = el.getScreenCTM();
        if (m) {
          const inv = m.inverse();
          const geo = el;
          hit = (x: number, y: number) => {
            const p = new DOMPoint(x, y).matrixTransform(inv);
            return geo.isPointInFill(p) || (strokeOk && geo.isPointInStroke(p));
          };
        }
      }
      shapes.push({el, b, ord: order.get(el) ?? 0, solid, area: A, axis, hit});
    });

    for (const t of texts) {
      const cx = (t.b.x0 + t.b.x1) / 2;
      const cy = (t.b.y0 + t.b.y1) / 2;
      const tA = area(t.b);
      // overflow: the smallest shape under the text that holds its centre is its card
      let card: Shape | null = null;
      for (const sh of shapes) {
        if (sh.ord >= t.ord || sh.el.contains(t.el) || t.el.contains(sh.el)) continue;
        if (sh.area < tA * 1.05) continue;
        if (sh.b.x1 - sh.b.x0 < (t.b.x1 - t.b.x0) * 0.6) continue; // far narrower than the text: a part it crosses, not its card
        if (!sh.hit(t.c.x, t.c.y)) continue;
        if (!card || sh.area < card.area) card = sh;
      }
      // a chip/plate (or a bare text) that runs out of the bigger card it sits on: partly in, partly out
      const inner = card ? card.b : t.b;
      const innerA = card ? card.area : tA;
      const innerOrd = card ? card.ord : t.ord;
      for (const sh of shapes) {
        if (!sh.axis || (card && !card.axis)) continue;
        if (sh === card || sh.ord >= innerOrd || sh.area < innerA * 2.5 || sh.el.contains(t.el)) continue;
        if (card && (sh.el.contains(card.el) || card.el.contains(sh.el))) continue;
        const f = area(inter(inner, sh.b)) / Math.max(1, innerA);
        if (f >= 0.2 && f <= 0.9) {
          const out = Math.max(sh.b.x0 - inner.x0, inner.x1 - sh.b.x1, sh.b.y0 - inner.y0, inner.y1 - sh.b.y1);
          if (out > PAD * 2) add('off-card', t.scene, t.s, out, inner, sh.el);
          break;
        }
      }
      if (card) {
        let o = 0;
        if (card.axis || !(card.el instanceof SVGGeometryElement)) {
          const ox = Math.max(card.b.x0 - t.b.x0, t.b.x1 - card.b.x1);
          const oy = Math.max(card.b.y0 - t.g.y0, t.g.y1 - card.b.y1);
          o = Math.max(ox, oy);
        } else {
          const out = t.mid.filter((p) => !card!.hit(p.x, p.y)).length;
          o = (out / (t.mid.length - 1)) * Math.hypot(t.mid[t.mid.length - 1].x - t.mid[0].x, t.mid[t.mid.length - 1].y - t.mid[0].y);
        }
        if (o > PAD) add('overflow', t.scene, t.s, o, t.b, card.el);
      }
      // clipped by a clip-path / overflow:hidden ancestor
      for (let a: Element | null = t.el.parentElement; a && a !== sceneEl; a = a.parentElement) {
        let clip: Box | null = null;
        const cp = a.getAttribute('clip-path') ?? '';
        const id = cp.match(/url\(#([^)]+)\)/)?.[1];
        if (id && a instanceof SVGGraphicsElement) {
          const cpEl = document.getElementById(id);
          const m = a.getScreenCTM();
          if (cpEl && m) {
            const pts: DOMPoint[] = [];
            Array.from(cpEl.children).forEach((c) => {
              if (!(c instanceof SVGGraphicsElement)) return;
              const bb = c.getBBox();
              [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]].forEach(([x, y]) =>
                pts.push(new DOMPoint(x, y).matrixTransform(m)),
              );
            });
            if (pts.length) clip = {x0: Math.min(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), x1: Math.max(...pts.map((p) => p.x)), y1: Math.max(...pts.map((p) => p.y))};
          }
        } else if (!(a instanceof SVGElement)) {
          const cs = getComputedStyle(a);
          if (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.overflowY === 'hidden') clip = rectOf(a);
        }
        if (!clip) continue;
        const vis = area(inter(t.g, clip));
        const gA = area(t.g);
        const cut = Math.max(clip.x0 - t.b.x0, t.b.x1 - clip.x1, clip.y0 - t.g.y0, t.g.y1 - clip.y1);
        if (vis > gA * 0.05 && cut > PAD) add('clipped', t.scene, t.s, cut, t.b);
      }
      // covered by a solid shape painted on top
      for (const sh of shapes) {
        if (!sh.solid || sh.ord <= t.ord || sh.el.contains(t.el) || t.el.contains(sh.el)) continue;
        if (area(inter(t.g, sh.b)) <= 0) continue;
        const cov = t.pts.filter((p) => sh.hit(p.x, p.y)).length / t.pts.length;
        if (cov >= 0.15) add('covered', t.scene, t.s, cov * 100, t.b, sh.el);
      }
      // frame edge (info)
      const outX = Math.max(-t.b.x0, t.b.x1 - W);
      const outY = Math.max(-t.b.y0, t.b.y1 - H);
      if (Math.max(outX, outY) > PAD && area(inter(t.b, {x0: 0, y0: 0, x1: W, y1: H})) > tA * 0.3) add('frame-edge', t.scene, t.s, Math.max(outX, outY), t.b);
    }
    // text on text
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i];
        const b = texts[j];
        if (a.o < 0.5 || b.o < 0.5 || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        if (area(inter(a.b, b.b)) <= 0) continue;
        // sampled on each text's real (possibly rotated) shape
        const fa = a.pts.filter((p) => b.inside(p.x, p.y)).length / a.pts.length;
        const fb = b.pts.filter((p) => a.inside(p.x, p.y)).length / b.pts.length;
        const f = Math.max(fa, fb);
        if (f <= 0) continue;
        if (a.s === b.s && Math.min(fa, fb) > 0.6) continue; // the same text drawn twice (glow/shadow copy)
        if (f >= 0.12) add('text-overlap', a.scene, `${a.s} | ${b.s}`, f * 100, {x0: Math.min(a.b.x0, b.b.x0), y0: Math.min(a.b.y0, b.b.y0), x1: Math.max(a.b.x1, b.b.x1), y1: Math.max(a.b.y1, b.b.y1)});
      }
    }
  }
  return issues;
};

export const TextProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  useLayoutEffect(() => {
    try {
      console.log('TEXTFIT ' + JSON.stringify({f: frame, i: scan(W, H)}));
    } catch (e) {
      console.log('TEXTFIT_ERR ' + JSON.stringify({f: frame, e: String(e)}));
    }
  }, [frame, W, H]);
  return null;
};
