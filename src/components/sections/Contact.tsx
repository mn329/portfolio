'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import { ContactForm } from './ContactForm';
import { GitHubIcon, MailIcon, XIcon } from './ContactIcons';
import styles from './Contact.module.css';

// https://github.com/mn329 → @mn329
const handle = (url: string) => `@${url.replace(/\/+$/, '').split('/').pop()}`;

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
          <p className={styles.big}><span>Let&apos;s</span> <span>talk.</span></p>
          <p className={`jp ${styles.lead}`}>お問い合わせはこちらから。</p>
          <ul className={styles.links}>
            <li>
              <a href={`mailto:${profile.email}`}>
                <span className={styles.icon}><MailIcon /></span>
                <span><span className={styles.name}>メール</span><span className={styles.sub}>{profile.email}</span></span>
              </a>
            </li>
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
