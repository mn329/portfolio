import styles from './Footer.module.css';

export function Footer({ updated, github, email }: { updated: string; github: string; email: string }) {
  return (
    <footer className={styles.footer}>
      <span>© {updated.slice(0, 4)} Minato Ishida</span>
      <span>LAST UPDATED {updated}</span>
      <span className={styles.links}>
        <a href={github} target="_blank" rel="noopener">GitHub</a>
        <a href={`mailto:${email}`}>Mail</a>
      </span>
    </footer>
  );
}
