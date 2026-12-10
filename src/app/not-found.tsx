import Link from 'next/link';
import { LostMode } from '@/components/three/LostMode';

export default function NotFound() {
  return (
    <main className="s" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <LostMode />
      <p style={{ fontSize: 'clamp(80px,16vw,220px)', fontWeight: 800, letterSpacing: '-.05em', lineHeight: 0.9 }}>404</p>
      <h1 className="jp" style={{ fontSize: 'clamp(22px,2.4vw,32px)' }}>迷子になりました。</h1>
      <p className="jp">粒子もどこかへ行ってしまったようです。URL が変わったか、削除された可能性があります。</p>
      <Link href="/" style={{ textDecoration: 'underline' }} data-cursor="big" data-cursor-label="HOME">トップへ戻る</Link>
    </main>
  );
}
