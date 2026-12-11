'use client';
import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import { paragraphs, workSections, type SectionKey } from '@/lib/workSections';
import styles from './WorkDetail.module.css';

export function WorkDetail({ work, index, next }: { work: Work; index: number; next: Work }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.timeline({ delay: 0.35 })
      .to(`.${styles.h1} .${styles.ch}`, { y: 0, duration: 1, ease: 'expo.out', stagger: 0.035 })
      .from(`.${styles.cat}, .${styles.sub}, .${styles.meta} > div`, { opacity: 0, y: 20, duration: 0.8, stagger: 0.05 }, '<.1');
    gsap.utils.toArray<HTMLElement>(`.${styles.sec}, .${styles.chal}, .${styles.ph}`).forEach((el) =>
      gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  }, { scope, dependencies: [work.slug] });

  // 中身のあるセクションだけに番号を振る
  const titles: Record<SectionKey, string> = { overview: 'OVERVIEW', tech: 'TECH', challenges: 'CHALLENGES', links: 'LINKS' };
  const bodies: Record<SectionKey, () => React.ReactNode> = {
    overview: () => (
      <div>
        {paragraphs(work.overview).map((p, i) => <p key={i} className={`jp ${styles.body}`}>{p}</p>)}
        {work.numbers.length > 0 && (
          <dl className={styles.nums}>
            {work.numbers.map((x) => <div key={x.label}><dt>{x.value}</dt><dd className="jp">{x.label}</dd></div>)}
          </dl>
        )}
      </div>
    ),
    tech: () => <ul className={styles.tags}>{work.tech.map((t) => <li key={t}>{t}</li>)}</ul>,
    challenges: () => (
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
    links: () => <div className={styles.links}>{work.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener" data-cursor="big" data-cursor-label="OPEN">{l.label}</a>)}</div>,
  };
  const sections = workSections(work).map((key) => ({ key, title: titles[key], body: bodies[key]() }));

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
          {work.screenshots.map((s, i) => (
            <div key={s.src} className={styles.ph}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しで最適化しないため */}
              {/* 最初に見える 2 枚はすぐ読み込み、1 枚目を最優先にする（一番大きく見える画像なので） */}
              <img src={s.src} alt={s.alt} loading={i < 2 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" />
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
      <a href={`/works/${next.slug}`} className={styles.next} data-transition data-cursor="big" data-cursor-label="NEXT">
        <span className={styles.nk}>NEXT PROJECT</span>
        <span className={styles.nt}>{next.title}</span>
      </a>
    </main>
  );
}
