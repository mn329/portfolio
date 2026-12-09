import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="s" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <p style={{ fontSize: 'clamp(80px,16vw,220px)', fontWeight: 800, letterSpacing: '-.05em', lineHeight: 0.9 }}>404</p>
      <p className="jp">ページが見つかりません。URL が変わったか、削除された可能性があります。</p>
      <Link href="/" style={{ textDecoration: 'underline' }}>トップへ戻る</Link>
    </main>
  );
}
