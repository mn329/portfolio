'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { TimelineItem } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Experience.module.css';

export function Experience({ items }: { items: TimelineItem[] }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.to(`.${styles.bar} i`, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: `.${styles.tl}`, start: 'top 70%', end: 'bottom 70%', scrub: true } });
    gsap.utils.toArray<HTMLElement>(`.${styles.ev}`).forEach((el) =>
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  }, { scope });

  return (
    <section ref={scope} className="s" id="experience">
      <div className="sHead"><span className="no">04</span><h2>EXPERIENCE</h2></div>
      <div className={styles.tl}>
        <div className={styles.bar} aria-hidden><i /></div>
        <ol className={styles.ol}>
          {items.map((t) => (
            <li key={t.order} className={`reveal ${styles.ev}`}>
              <span className={styles.d}>{t.date}</span>
              <h3 className="jp">{t.title}</h3>
              <p className="jp">{t.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
