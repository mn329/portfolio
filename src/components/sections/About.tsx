'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './About.module.css';

export function About({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: `.${styles.profile}`, start: 'top 75%' } });
    // 写真はすぐ出始めるように ease-out で短く。
    // 始まりと終わりを同じ書き方にしないと GSAP が途中を補間できず、最後に一気に出る（写真の読み込みが遅く見えていた）
    tl.fromTo(`.${styles.mask}`, { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 0.9, ease: 'expo.out' })
      .to(`.${styles.mask} img`, { scale: 1, duration: 1.4, ease: 'expo.out' }, '<')
      .from(`.${styles.name} > *, .${styles.school}`, { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' }, '<.1')
      .from(`.${styles.list} > div`, { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out' }, '<.3');
    gsap.to(`.${styles.mask} img`, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: `.${styles.profile}`, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  }, { scope });

  return (
    <section ref={scope} className="s" id="about">
      <div className="sHead"><span className="no">01</span><h2>ABOUT</h2></div>
      <div className={styles.profile}>
        <figure className={styles.photo}>
          <div className={styles.mask}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しで最適化しないため */}
            <img src="/images/profile.webp" alt={`${profile.nameJa}の写真`} width={800} height={800} fetchPriority="high" decoding="async" />
          </div>
        </figure>
        <div>
          <h3 className={styles.name}>
            <span className={`jp ${styles.ja}`}>{profile.nameJa}</span>
            <span className={styles.en}>{profile.nameEn}</span>
          </h3>
          <p className={`jp ${styles.school}`}>{profile.school}</p>
          <dl className={`jp ${styles.list}`}>
            <div><dt>得意領域</dt><dd className={styles.chips}>{profile.areas.map((a) => <span key={a}>{a}</span>)}</dd></div>
            <div><dt>出身・居住地</dt><dd>{profile.origin}</dd></div>
            <div><dt>学年・卒業予定</dt><dd>{profile.grade}</dd></div>
            {profile.hobby && <div><dt>趣味</dt><dd>{profile.hobby}</dd></div>}
          </dl>
        </div>
      </div>
      <div className={styles.strengths}>
        {profile.strengths.map((s, i) => (
          <div key={s.title} className="reveal">
            <span className={styles.k}>STRENGTH 0{i + 1}</span>
            <h3 className="jp">{s.title}</h3>
            <p className="jp">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
