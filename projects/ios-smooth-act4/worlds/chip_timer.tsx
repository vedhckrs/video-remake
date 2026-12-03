// ActTimer - the act's 8.3 ms deadline bar (Act 1's HUD language: dark glass plate, '8.3 ms' readout, bar of time left).
// Self-contained (only React + the film fonts) so groups "nano" (S06) and "fab" (S11) can import it from './chip'.
// Pure function of its props: drive `progress` (0 = full time left, 1 = deadline reached) and `done` (0..1, the tick in
// the readout plate) from t. No glow, no stamp; the tick lives inside the timer's own readout.
import React from 'react';
import {FONT, MONO} from '../../../src/kit/explainer/stage';

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ss = (x: number) => { const c = c01(x); return c * c * (3 - 2 * c); };

export type ActTimerProps = {
  /** 0..1 elapsed share of the 8.3 ms frame (bar shows time LEFT = 1 - progress) */
  progress: number;
  /** 0..1 the "on time" tick appears in the readout plate (the bar turns green) */
  done?: number;
  /** plate position (top-left, 1920 x 1080 frame px) and width; `scale` shrinks the whole plate */
  x: number; y: number; w?: number; scale?: number;
  /** 0..1 overall fade / slide-in */
  appear?: number;
  /** readout value shown (rolls in from 0 when animated by the caller); default 8.3 */
  value?: number;
  label?: string;
};

export const ActTimer: React.FC<ActTimerProps> = ({progress, done = 0, x, y, w = 600, scale = 1, appear = 1, value = 8.3, label = 'deadline'}) => {
  if (appear <= 0.001) return null;
  const left = c01(1 - progress), dn = ss(done);
  const run = left < 0.3 ? '#FFC766' : '#62C8FF';
  const col = dn > 0.5 ? '#35E08A' : run;
  return (
    <div style={{position: 'absolute', left: x, top: y + (1 - appear) * -14, width: w, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: appear, fontFamily: FONT, boxSizing: 'border-box',
                 padding: '14px 24px 18px', borderRadius: 18, background: 'linear-gradient(160deg, rgba(26,34,54,0.94), rgba(6,9,16,0.95))', border: '1.5px solid rgba(255,255,255,0.2)', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '2px 14px 4px', borderRadius: 10, background: dn > 0.01 ? `rgba(53,224,138,${0.16 * dn})` : 'transparent', border: `1.5px solid rgba(53,224,138,${0.7 * dn})`}}>
          <div style={{fontSize: 46, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', lineHeight: '56px', fontVariantNumeric: 'tabular-nums'}}>{value.toFixed(1)} ms</div>
          {dn > 0.01 ? (
            <svg width={40 * dn + 0.01} height={40} viewBox="0 0 40 40" style={{overflow: 'visible'}}>
              <path d="M7 21 L16 30 L33 10" fill="none" stroke="#35E08A" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={44} strokeDashoffset={44 * (1 - dn)} />
            </svg>
          ) : null}
        </div>
        <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#9FB0D2', flex: 1, whiteSpace: 'nowrap'}}>{label}</div>
        <div style={{fontSize: 28, fontWeight: 800, letterSpacing: '0.05em', color: dn > 0.5 ? '#35E08A' : '#9FB0D2', whiteSpace: 'nowrap'}}>{dn > 0.5 ? 'ON TIME' : 'time left'}</div>
      </div>
      <div style={{marginTop: 12, height: 20, borderRadius: 10, background: '#0A0F1C', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${left * 100}%`, borderRadius: 10, background: `linear-gradient(90deg, ${col}88, ${col})`}} />
        {[0.2, 0.4, 0.6, 0.8].map((p) => <div key={p} style={{position: 'absolute', left: `${p * 100}%`, top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.28)'}} />)}
      </div>
    </div>
  );
};
