'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Contact.module.css';

export function Contact({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  const mag = useRef<HTMLAnchorElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.from(`.${styles.big}`, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: scope.current, start: 'top 60%' } });
  }, { scope });

  // カーソルに吸い寄せられるボタン
  const move = (e: React.MouseEvent) => {
    if (!prefersMotion() || !mag.current) return;
    const r = mag.current.getBoundingClientRect();
    gsap.to(mag.current, { x: (e.clientX - r.left - r.width / 2) * 0.4, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
  };
  const leave = () => {
    if (mag.current) gsap.to(mag.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' });
  };

  return (
    <section ref={scope} className={styles.contact} id="contact">
      <h2 className="srOnly">CONTACT</h2>
      <p className={styles.big}>Let&apos;s talk.</p>
      <p className={`jp ${styles.lead}`}>インターン・選考のご連絡、作品へのご質問など、お気軽にどうぞ。</p>
      <div className={styles.row}>
        <div className={styles.links}>
          <a href={profile.github} target="_blank" rel="noopener">GITHUB ↗</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <a ref={mag} className={styles.mag} href={`mailto:${profile.email}`} onMouseMove={move} onMouseLeave={leave} data-cursor="big" data-cursor-label="SAY HI">MAIL ME</a>
      </div>
    </section>
  );
}
