import type { Metadata } from 'next';
import { Urbanist, Noto_Sans_JP } from 'next/font/google';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { Header } from '@/components/layout/Header';
import { Cursor } from '@/components/layout/Cursor';
import { Loader } from '@/components/layout/Loader';
import { PageTransition } from '@/components/layout/PageTransition';
import { ThreeBackground } from '@/components/three/ThreeBackground';
import './globals.css';

const en = Urbanist({ subsets: ['latin'], weight: ['300', '500', '700', '800'], variable: '--font-en' });
const jp = Noto_Sans_JP({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jp', preload: false });

// JS が動き、かつ reduced-motion でないときだけ html.motion を付ける。CSS の「最初は隠す」はこのクラス配下だけに書く
// 5 秒たってもイントロが始まらなければ（JS の読み込み失敗など）motion を外して全部見せる
const bootScript = `(function(){var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');try{if(sessionStorage.getItem('mi-loaded'))d.classList.add('seen')}catch(e){}setTimeout(function(){if(!window.__miIntro)d.classList.remove('motion')},5000)})();`;

// Vercel では本番 URL が自動で入る。独自ドメインにしたら NEXT_PUBLIC_SITE_URL で上書きする
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3100');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Minato Ishida — Mobile & Web Engineer',
  description: 'HAL東京 高度情報学科 石田 湊のポートフォリオ。Flutter / Swift / React で作ったアプリを紹介しています。',
  openGraph: { type: 'website', locale: 'ja_JP', siteName: 'Minato Ishida Portfolio' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${en.variable} ${jp.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <SmoothScroll>
          <Loader />
          <ThreeBackground />
          <Cursor />
          <Header />
          {children}
          <PageTransition />
        </SmoothScroll>
      </body>
    </html>
  );
}
