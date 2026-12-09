'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { introDone } from '@/lib/intro';
import { prefersMotion } from '@/lib/motion';
import styles from './Hero.module.css';

const Row = ({ text }: { text: string }) => (
  <span className={styles.row} aria-hidden>
    {[...text].map((c, i) => <span key={i} className={styles.ch}>{c}</span>)}
  </span>
);

export function Hero({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    let tl: gsap.core.Timeline | undefined;
    let alive = true;
    introDone.then(() => {
      if (!alive) return;
      tl = gsap.timeline()
        .to(`.${styles.ch}`, { y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.04 })
        .from(`.${styles.label}, .${styles.meta}`, { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, '-=.9');
    });
    return () => { alive = false; tl?.kill(); };
  }, { scope });

  const [first, last] = profile.nameEn.split(' ');
  return (
    <section ref={scope} className={styles.hero} id="top">
      <div className={styles.label}><i />{profile.role}</div>
      <h1 className={styles.h1} aria-label={profile.nameEn}><Row text={first} /><Row text={last} /></h1>
      <div className={styles.meta}>
        <span className="jp">{profile.nameJa} / HAL東京</span>
        <div className={styles.scroll} aria-hidden>SCROLL<span /></div>
      </div>
    </section>
  );
}
