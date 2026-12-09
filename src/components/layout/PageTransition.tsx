'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { prefersMotion } from '@/lib/motion';
import styles from './PageTransition.module.css';

/** 作品リンクのクリックを横取りし、黒幕ワイプ → 遷移 → 幕を抜く */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const wipe = useRef<HTMLDivElement>(null);
  const pending = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-work-link], a[data-transition]');
      if (!a) return;
      const href = a.getAttribute('href')!;
      e.preventDefault();
      if (!prefersMotion() || !wipe.current) {
        router.push(href);
        return;
      }
      pending.current = true;
      gsap.timeline()
        .set(wipe.current, { transformOrigin: 'bottom' })
        .to(wipe.current, { scaleY: 1, duration: 0.6, ease: 'expo.inOut' })
        .add(() => router.push(href));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [router]);

  useEffect(() => {
    if (!pending.current || !wipe.current) return;
    pending.current = false;
    gsap.timeline()
      .set(wipe.current, { transformOrigin: 'top' })
      .to(wipe.current, { scaleY: 0, duration: 0.7, ease: 'expo.inOut', delay: 0.05 });
  }, [pathname]);

  return <div ref={wipe} className={styles.wipe} aria-hidden />;
}
