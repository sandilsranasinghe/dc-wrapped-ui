import { useLayoutEffect, useRef } from 'react';
import { ordinal } from '../utils/format';

export function RankNumber({ value, start }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!start || !el.closest('.slide-area').matches('[data-motion="true"]')) return;
    const clock = el.getAnimations().find(a => a.animationName === 'rank-flash');
    if (!clock) return;
    const countdown = 1350;
    const startTime = clock.effect.getTiming().delay - countdown;
    const track = el.closest('.slide-area').querySelector('.rank-track');
    let frame;
    function tick() {
      const t = Math.min(1, Math.max(0, (Number(clock.currentTime) - startTime) / countdown));
      const rank = Math.round(value + (start - value) * (1 - t) ** 3);
      if (track) {
        track.style.setProperty('--position', (100 * (start - rank) / Math.max(1, start - 1)) + '%');
      }
      el.firstChild.textContent = rank;
      el.lastChild.textContent = ordinal(rank).slice(String(rank).length);
      if (t < 1 && clock.playState !== 'idle') frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [start, value]);
  const text = ordinal(value);
  const number = String(Math.round(value));
  return <span ref={ref} className="rank-number" aria-label={text}><span>{number}</span><sup>{text.slice(number.length)}</sup></span>;
}
