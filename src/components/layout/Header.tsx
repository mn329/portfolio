'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { scrollToId, useLenis } from './SmoothScroll';
import styles from './Header.module.css';

const ITEMS = [
  ['about', 'About'],
  ['works', 'Works'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
] as const;

export function Header() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const c = document.getElementById('contact')?.getBoundingClientRect();
      setDark(!!c && c.top < 60 && c.bottom > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (pathname.startsWith('/works/')) return null;

  const go = (e: React.MouseEvent, id: string) => {
    if (pathname !== '/') return; // 別ページからは通常遷移（/#id）
    e.preventDefault();
    setOpen(false);
    scrollToId(lenis, `#${id}`);
    history.replaceState(null, '', id === 'top' ? '/' : `/#${id}`);
  };

  const cls = [styles.nav, scrolled && styles.scrolled, (dark || open) && styles.dark].filter(Boolean).join(' ');
  return (
    <>
      <header className={cls}>
        <Link className={styles.logo} href="/" onClick={(e) => go(e, 'top')} aria-label="トップへ">MI.</Link>
        <nav aria-label="メイン">
          <ul className={styles.list}>
            {ITEMS.map(([id, label]) => (
              <li key={id}><Link href={`/#${id}`} onClick={(e) => go(e, id)}>{label.toUpperCase()}</Link></li>
            ))}
          </ul>
        </nav>
        <button className={styles.menuBtn} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'CLOSE' : 'MENU'}
        </button>
      </header>
      <div id="menu" role="dialog" aria-label="メニュー" aria-hidden={!open} className={`${styles.menu} ${open ? styles.open : ''}`}>
        {ITEMS.map(([id, label]) => (
          <Link key={id} href={`/#${id}`} tabIndex={open ? 0 : -1} onClick={(e) => go(e, id)}>{label}</Link>
        ))}
      </div>
    </>
  );
}
