'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import { useCopy } from '@/components/ui/useCopy';
import { ContactForm } from './ContactForm';
import { GitHubIcon, MailIcon, XIcon } from './ContactIcons';
import styles from './Contact.module.css';

// https://github.com/mn329 → @mn329
const handle = (url: string) => `@${url.replace(/\/+$/, '').split('/').pop()}`;

// メールアプリがない PC でも困らないよう、押すとアドレスをコピーする
function CopyMail({ email }: { email: string }) {
  const { state, copy } = useCopy(email);
  return (
    <button type="button" onClick={copy} title="クリックでアドレスをコピー">
      <span className={styles.icon}><MailIcon /></span>
      <span>
        <span className={styles.name}>メール</span>
        <span className={styles.sub}>{email}</span>
      </span>
      {/* 結果はボタンの上の吹き出しに出す（ボタンの中の文字を変えると大きさが変わるため） */}
      <span className={`${styles.bubble} ${state === 'idle' ? '' : styles.show}`} role="status">
        {state === 'copied' ? 'コピーしました ✓' : state === 'failed' ? 'コピーできませんでした' : ''}
      </span>
    </button>
  );
}

export function Contact({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.from(`.${styles.big}`, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: scope.current, start: 'top 60%' } });
  }, { scope });

  return (
    <section ref={scope} className={styles.contact} id="contact">
      <h2 className="srOnly">CONTACT</h2>
      <div className={styles.body}>
        <div className={styles.side}>
          <p className={styles.big}>Let&apos;s talk.</p>
          <ul className={styles.links}>
            <li><CopyMail email={profile.email} /></li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener">
                <span className={styles.icon}><GitHubIcon /></span>
                <span><span className={styles.name}>GitHub</span><span className={styles.sub}>{handle(profile.github)} ↗</span></span>
              </a>
            </li>
            {profile.x && (
              <li>
                <a href={profile.x} target="_blank" rel="noopener">
                  <span className={styles.icon}><XIcon /></span>
                  <span><span className={styles.name}>X</span><span className={styles.sub}>{handle(profile.x)} ↗</span></span>
                </a>
              </li>
            )}
          </ul>
        </div>
        <ContactForm email={profile.email} />
      </div>
    </section>
  );
}
