'use client';
import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import { ContactForm } from './ContactForm';
import { GitHubIcon, MailIcon, XIcon } from './ContactIcons';
import styles from './Contact.module.css';

// https://github.com/mn329 → @mn329
const handle = (url: string) => `@${url.replace(/\/+$/, '').split('/').pop()}`;

// メールアプリがない PC でも困らないよう、押すとアドレスをコピーする
function CopyMail({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };
  const sub = state === 'copied' ? 'コピーしました ✓' : state === 'failed' ? 'コピーできませんでした' : email;
  return (
    <button type="button" onClick={copy} title="クリックでアドレスをコピー">
      <span className={styles.icon}><MailIcon /></span>
      <span>
        <span className={styles.name}>メール</span>
        <span className={styles.sub} aria-live="polite">{sub}</span>
        {/* コピーできなかったときも、アドレスは読める・選べるようにしておく */}
        {state === 'failed' && <span className={styles.sub}>{email}</span>}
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
