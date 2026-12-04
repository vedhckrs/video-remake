/**
 * Half-frame clock offset for the motion-blur final render (Ved, 3 Dec 2026: "render at 120 fps, blend pairs into
 * 60 fps"). render.py `video --blend120` renders the composition twice at 60 fps, with inputProps {subframe: 0} and
 * {subframe: 0.5}: together that is every frame of a 120 fps render (every motion here runs from this one clock).
 * FFmpeg then averages each pair 50/50 -> 60 fps where each frame holds two moments 1/120 s apart (soft, natural
 * motion blur, like a 360-degree shutter). Off (0) in every normal render.
 */
import {getInputProps} from 'remotion';

export const SUBFRAME: number = (() => {
  try {
    const v = Number((getInputProps() as {subframe?: number}).subframe ?? 0);
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
})();
