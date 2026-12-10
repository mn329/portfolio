'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import { WorkGag } from './WorkGag';
import styles from './Works.module.css';

export function Works({ works }: { works: Work[] }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.from(`.${styles.work}`, { yPercent: 60, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: `.${styles.list}`, start: 'top 80%' } });
  }, { scope });

  return (
    <section ref={scope} className="s" id="works">
      <div className="sHead"><span className="no">02</span><h2>SELECTED WORKS</h2></div>
      <div className={styles.list}>
        {works.map((w, i) => (
          <a key={w.slug} href={`/works/${w.slug}`} className={styles.work} data-work-link data-cursor="big" data-cursor-label="VIEW">
            <span className={styles.peek} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しで最適化しないため */}
              {w.screenshots.slice(0, 3).map((s) => <img key={s.src} src={s.src} alt="" loading="lazy" />)}
            </span>
            <span className={styles.idx}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.title}>
              <h3>{w.title}</h3>
              <span className={`jp ${styles.summary}`}>{w.summary}</span>
            </span>
            <span className={`jp ${styles.cat}`}>{w.label}</span>
            <span className={styles.tech}>{w.stack}</span>
            <WorkGag slug={w.slug} />
            <span className={styles.go} aria-hidden>VIEW →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
