'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { markIntroDone } from '@/lib/intro';
import { prefersMotion } from '@/lib/motion';
import { useClientValue } from '@/lib/useClientValue';
import styles from './Loader.module.css';

export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  // 2回目以降・reduced motion ではローダーを出さない（CSS でも隠している）
  const skip = useClientValue(() => !prefersMotion() || document.documentElement.classList.contains('seen'), false);

  useEffect(() => {
    const html = document.documentElement;
    if (skip) {
      markIntroDone();
      return;
    }
    const v = { v: 0 };
    const tl = gsap.timeline();
    tl.to(v, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => setN(Math.round(v.v)) })
      .to(root.current, { yPercent: -100, duration: 1, ease: 'expo.inOut', delay: 0.1 })
      .add(() => markIntroDone(), '-=0.4')
      .add(() => {
        try { sessionStorage.setItem('mi-loaded', '1'); } catch {}
        html.classList.add('seen');
        setGone(true);
      });
    return () => { tl.kill(); };
  }, [skip]);

  if (skip || gone) return null;
  return (
    <div ref={root} className={styles.loader} data-testid="loader" aria-hidden>
      <div className={styles.t}>MINATO ISHIDA — PORTFOLIO</div>
      <div className={styles.n}>{n}</div>
    </div>
  );
}
