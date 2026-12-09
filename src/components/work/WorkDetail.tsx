'use client';
import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './WorkDetail.module.css';

export function WorkDetail({ work, index, next }: { work: Work; index: number; next: Work }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.timeline({ delay: 0.35 })
      .from(`.${styles.h1} .${styles.ch}`, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.035 })
      .from(`.${styles.cat}, .${styles.sub}, .${styles.meta} > div`, { opacity: 0, y: 20, duration: 0.8, stagger: 0.05 }, '<.1');
    gsap.utils.toArray<HTMLElement>(`.${styles.sec}, .${styles.chal}, .${styles.ph}`).forEach((el) =>
      gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  }, { scope, dependencies: [work.slug] });

  // 項目が欠けても番号が詰まるように、表示するセクションだけに番号を振る
  const sections: { key: string; title: string; body: React.ReactNode }[] = [
    {
      key: 'overview', title: 'OVERVIEW',
      body: (
        <div>
          {work.overview.split('\n').map((p, i) => <p key={i} className={`jp ${styles.body}`}>{p}</p>)}
          {work.numbers.length > 0 && (
            <dl className={styles.nums}>
              {work.numbers.map((x) => <div key={x.label}><dt>{x.value}</dt><dd className="jp">{x.label}</dd></div>)}
            </dl>
          )}
        </div>
      ),
    },
    { key: 'tech', title: 'TECH', body: <ul className={styles.tags}>{work.tech.map((t) => <li key={t}>{t}</li>)}</ul> },
  ];
  if (work.challenges.length > 0) {
    sections.push({
      key: 'challenges', title: 'CHALLENGES',
      body: (
        <div className={styles.chList}>
          {work.challenges.map((c, i) => (
            <article key={c.title} className={styles.chal}>
              <span className={styles.n}>0{i + 1}</span>
              <h3 className="jp">{c.title}</h3>
              <div><div className={styles.lb}>PROBLEM</div><p className="jp">{c.problem}</p></div>
              <div><div className={styles.lb}>SOLUTION</div><p className="jp">{c.solution}</p></div>
            </article>
          ))}
        </div>
      ),
    });
  }
  if (work.links.length > 0) {
    sections.push({
      key: 'links', title: 'LINKS',
      body: <div className={styles.links}>{work.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener">{l.label}</a>)}</div>,
    });
  }

  return (
    <main ref={scope} className={styles.detail}>
      <div className={styles.bar}>
        <span>WORKS / {String(index + 1).padStart(2, '0')}</span>
        <Link href="/#works" className={styles.close} data-cursor="big">CLOSE ✕</Link>
      </div>
      <header className={styles.hero}>
        <div className={`jp ${styles.cat}`}>{work.category}</div>
        <h1 className={styles.h1} aria-label={work.title}>
          <span aria-hidden>{[...work.title].map((c, i) => <span key={i} className={styles.ch}>{c}</span>)}</span>
        </h1>
        <p className={`jp ${styles.sub}`}>{work.summary}</p>
      </header>
      <dl className={styles.meta}>
        {work.meta.map((m) => <div key={m.label}><dt className={styles.k}>{m.label}</dt><dd className={`jp ${styles.v}`}>{m.value}</dd></div>)}
      </dl>
      {work.screenshots.length > 0 && (
        <div className={styles.gal}>
          {work.screenshots.map((s) => (
            <div key={s.src} className={styles.ph}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しで最適化しないため */}
              <img src={s.src} alt={s.alt} loading="lazy" />
            </div>
          ))}
        </div>
      )}
      {sections.map((s, i) => (
        <section key={s.key} className={styles.sec}>
          <h2><span>{String(i + 1).padStart(2, '0')}</span>{s.title}</h2>
          {s.body}
        </section>
      ))}
      <a href={`/works/${next.slug}`} className={styles.next} data-transition data-cursor="big">
        <span className={styles.nk}>NEXT PROJECT</span>
        <span className={styles.nt}>{next.title}</span>
      </a>
    </main>
  );
}
