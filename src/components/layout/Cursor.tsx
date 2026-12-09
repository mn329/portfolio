'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersMotion } from '@/lib/motion';
import { useClientValue } from '@/lib/useClientValue';
import styles from './Cursor.module.css';

export function Cursor() {
  const on = useClientValue(() => prefersMotion() && matchMedia('(pointer:fine)').matches, false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on || !dot.current || !ring.current) return;
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e: PointerEvent) => {
      // 最初に動くまでは (0,0) に出さない
      if (!dot.current?.classList.contains(styles.on)) {
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        dot.current?.classList.add(styles.on);
        ring.current?.classList.add(styles.on);
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    // data-cursor="big" の要素の上ではリングを大きくする（イベント委譲）
    const over = (e: PointerEvent) => {
      const big = !!(e.target as Element | null)?.closest?.('[data-cursor="big"]');
      ring.current?.classList.toggle(styles.big, big);
    };
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className={`${styles.cur} ${styles.ring}`} aria-hidden data-testid="cursor-ring" />
      <div ref={dot} className={`${styles.cur} ${styles.dot}`} aria-hidden />
    </>
  );
}
