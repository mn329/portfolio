'use client';
import type { Profile } from '@/content/types';
import { GitHubIcon, MailIcon, XIcon } from '@/components/sections/ContactIcons';
import { useCopy } from '@/components/ui/useCopy';
import styles from './Footer.module.css';

type Props = { updated: string; profile: Pick<Profile, 'github' | 'x' | 'email'> };

// 連絡先は Contact と同じ並び・同じ動き（メールはアドレスをコピー）
export function Footer({ updated, profile }: Props) {
  const { state, copy } = useCopy(profile.email);
  return (
    <footer className={styles.footer}>
      <span>© {updated.slice(0, 4)} Minato Ishida</span>
      <span>LAST UPDATED {updated}</span>
      <span className={styles.links}>
        {/* 押したことは上の小さな吹き出しで知らせる（ボタン自体の大きさは変えない） */}
        <button type="button" onClick={copy} title="クリックでアドレスをコピー" className={styles.mail}>
          <MailIcon />
          メール
          <span className={`${styles.bubble} ${state === 'idle' ? '' : styles.show}`} role="status">
            {state === 'copied' ? 'コピーしました ✓' : state === 'failed' ? 'コピーできませんでした' : ''}
          </span>
        </button>
        <a href={profile.github} target="_blank" rel="noopener"><GitHubIcon />GitHub</a>
        {profile.x && <a href={profile.x} target="_blank" rel="noopener"><XIcon />X</a>}
      </span>
    </footer>
  );
}
