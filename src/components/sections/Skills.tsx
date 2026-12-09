'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { SkillGroup } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Skills.module.css';

export function Skills({ groups }: { groups: SkillGroup[] }) {
  const scope = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  useGSAP(() => {
    if (!prefersMotion()) return;
    const c = { v: 0 };
    gsap.to(c, {
      v: total, duration: 1.6, ease: 'power3.out',
      scrollTrigger: { trigger: scope.current, start: 'top 70%' },
      onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(c.v)).padStart(2, '0'); },
    });
    gsap.utils.toArray<HTMLElement>(`.${styles.row}`).forEach((r) => {
      gsap.from(r.querySelector(`.${styles.cat}`), { x: -40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%' } });
      gsap.from(r.querySelectorAll(`.${styles.tile}`), { y: 50, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: r, start: 'top 85%' } });
    });
  }, { scope });

  // カーソル位置をオレンジに光らせる
  const glow = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section ref={scope} className="s" id="skills">
      <div className="sHead"><span className="no">03</span><h2>SKILLS</h2></div>
      <div className={styles.lead}>
        <div className={styles.count}><span ref={count}>{total}</span><small>TECHNOLOGIES</small></div>
        <p className="jp">プロジェクトを通じて、モバイル・Web（フロントエンド・バックエンド）を横断して開発。各技術に、実際に使ったプロダクトを添えています。</p>
      </div>
      {groups.map((g) => (
        <div key={g.no} className={styles.row}>
          <div className={styles.cat}><span className={styles.k}>{g.no}</span><h3>{g.en}</h3><span className="jp">{g.ja}</span></div>
          <ul className={styles.grid}>
            {g.items.map((s) => (
              <li key={s.name}>
                <div className={`${styles.tile} ${s.main ? styles.main : ''}`} onMouseMove={glow} data-skill>
                  {s.icon
                    // eslint-disable-next-line @next/next/no-img-element -- 静的書き出しで最適化しないため
                    ? <img src={`/images/tech/${s.icon}.png`} alt="" width={34} height={34} />
                    : <span className={styles.mono} style={{ '--c': s.mono?.color } as React.CSSProperties} aria-hidden>{s.mono?.glyph}</span>}
                  <div>
                    <div className={styles.nm}>{s.name}{s.main && <span className={styles.badgeMain}>MAIN</span>}</div>
                    <div className={`jp ${styles.use}`}>{s.badge && <b>{s.badge}</b>} {s.use}</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
