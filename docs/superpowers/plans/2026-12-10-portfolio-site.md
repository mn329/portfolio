# ポートフォリオサイト 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 試作 `rich-d-v10.html` の見た目と動きを Next.js 16 で作り直し、microCMS から更新できる状態で Vercel に公開する。

**Architecture:** 静的書き出し（`output: 'export'`）の Next.js App Router。データは `src/lib/content.ts` からだけ取得する。環境変数がなければローカルの `src/content/*.ts` を、あれば microCMS を使う。レイアウトには Lenis・カーソル・ローダー・3D Canvas を 1 つずつ常駐させる。各セクションは props を受け取って描画するだけのクライアントコンポーネントにする。アニメーションは `html.motion` クラスがあるときだけ動かし、ないときは最初から全部見える状態にする。

**Tech Stack:** Next.js 16.5 / React 19 / TypeScript / CSS Modules / three 0.187 + @react-three/fiber 9.8 / gsap 3.15 + @gsap/react 2.1 / lenis 1.3 / microcms-js-sdk 3.6 / Vitest 5 / Playwright 1.65

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-design.md`（以下「仕様」）。見た目の正解は `docs/prototype/rich-d-v10.html`（Task 1 でリポジトリにコピーする）。

## Global Constraints

- 色トークン: `--bg #f4f2ee` / `--ink #111` / `--muted #9a958c` / `--line #ddd8cf` / `--accent #ff5a36`
- 書体: 欧文 Urbanist（300/500/700/800）、和文 Noto Sans JP（400/500/700）。`next/font/google` で読み込む
- `next.config.ts` は `output: 'export'`、`images: { unoptimized: true }`
- 800px 以下はスマホ用レイアウト（左右の余白は 20px、デスクトップは 40px）
- ナビ: About / Works / Skills / Experience / Contact。セクション id は `about` `works` `skills` `experience` `contact`
- 作品の slug と並び順: `nostargia`, `forest`, `recolle`, `beercheers`
- 各作品は、専門用語を使わない一言（`summary`）を技術情報より先に出す
- アニメーションは `html.motion`（JS が有効で、`prefers-reduced-motion` ではない）のときだけ動かす。ないときは全要素が最初から見える
- API キーなどの秘密情報をコミットしない（`.env*.local` は gitignore）
- コミットメッセージは英語の Conventional Commits にし、末尾に次の行を付ける
  `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`
- 面接対策のメモ（DMM / フラー / クラスメソッド関連の md）はリポジトリに入れない

## Review Focus

1. **存在しない slug や直接アクセス**: `/works/unknown` は 404 ページになる。`/works/beercheers` を直接開いても表示できる。→ Task 5 の E2E
2. **省略可能な項目が欠けた作品**（リンクなし・数字なし・スクショ 0 枚）: 空の見出しを出さず、その項目を丸ごと省く。→ Task 5 の E2E（Forest には LINKS がない）と Task 8 の mapper の単体テスト
3. **動きを止めた環境**（`prefers-reduced-motion`、または JS が読み込まれる前）: Hero の文字・タイムライン・強みが透明のまま残らない。→ Task 4 の E2E（computed opacity が `1`）
4. **キーボード操作**: Tab で Works の行にフォーカスでき、Enter で詳細ページへ移り、フォーカスが見える。→ Task 5 の E2E
5. **CMS の取得失敗**: キーが間違っていたり通信に失敗したりしたら、ビルドを失敗させる。空のサイトを公開しない（Vercel では前回のデプロイが残る）。→ Task 8 の単体テスト

---

## File Structure

```
next.config.ts / vitest.config.ts / playwright.config.ts / .env.example
docs/prototype/rich-d-v10.html        試作（見た目の正解）
docs/cms.md                           microCMS スキーマと運用手順
scripts/seed-microcms.ts              ローカルデータを microCMS に投入
public/images/profile.webp
public/images/works/<slug>/01-04.webp
public/images/tech/<name>.png
src/app/layout.tsx                    フォント・常駐コンポーネント・inline script
src/app/globals.css                   トークン・リセット・共通（.s, .sHead）
src/app/page.tsx                      トップ（データ取得 → セクションへ）
src/app/works/[slug]/page.tsx         作品詳細
src/app/not-found.tsx / opengraph-image.tsx / icon.svg
src/content/types.ts                  ドメイン型
src/content/{profile,works,timeline,skills}.ts   ローカルデータ
src/lib/content.ts                    唯一のデータ入口
src/lib/microcms.ts                   CMS 取得 + mapper
src/lib/motion.ts                     prefersMotion()
src/lib/intro.ts                      ローダー完了の Promise
src/lib/scrollProgress.ts             キーフレーム・不透明度（純関数）
src/components/layout/  SmoothScroll, Header, Cursor, Loader, Footer, PageTransition (+ .module.css)
src/components/sections/ Hero, About, Works, Skills, Experience, Contact (+ .module.css)
src/components/work/    WorkDetail (+ .module.css)
src/components/three/   ThreeBackground, SceneCanvas, ParticleMorph, shapes.ts
tests/unit/*.test.ts                  Vitest
e2e/*.spec.ts                         Playwright
```

---

### Task 1: 土台づくり（Next.js・依存・アセット・トークン）

**Files:**
- Create: Next.js の雛形一式、`next.config.ts`、`vitest.config.ts`、`playwright.config.ts`、`src/app/globals.css`、`src/app/layout.tsx`、`src/app/page.tsx`（仮）、`docs/prototype/rich-d-v10.html`、`public/images/**`、`e2e/smoke.spec.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: CSS 変数 `--bg --ink --muted --line --accent --font-en --font-jp`、npm スクリプト `dev build lint typecheck test e2e`

- [ ] **Step 1: 雛形を一時ディレクトリに作ってコピーする**（リポジトリには既に `docs/` があるので、直接作ると衝突する）

```bash
cd /Users/ishidaminato/orca/projects/portfolio
TMP=$(mktemp -d)
npx create-next-app@16.5.1 "$TMP/app" --ts --eslint --app --src-dir --no-tailwind --import-alias "@/*" --use-npm --yes
rsync -a --exclude .git --exclude node_modules --exclude README.md --exclude .gitignore "$TMP/app/" ./
npm install
npm install three @react-three/fiber gsap @gsap/react lenis microcms-js-sdk
npm install -D @types/three vitest @playwright/test serve tsx
npx playwright install chromium
```

- [ ] **Step 2: `next.config.ts`**

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
};

export default nextConfig;
```

- [ ] **Step 3: `package.json` の scripts を置き換える**

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "e2e": "playwright test"
}
```

- [ ] **Step 4: `vitest.config.ts` と `playwright.config.ts`**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
});
```

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:3100' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: { command: 'npm run build && npx serve out -l 3100', url: 'http://localhost:3100', reuseExistingServer: !process.env.CI, timeout: 180_000 },
});
```

- [ ] **Step 5: `.gitignore` に追記**

```
.env*.local
/coverage
```

- [ ] **Step 6: 試作とアセットをコピーして軽くする**

```bash
P=.superpowers/brainstorm/29653-1796376468/content
mkdir -p docs/prototype public/images/tech
cp $P/rich-d-v10.html docs/prototype/
cwebp -q 82 -resize 800 0 $P/profile.jpg -o public/images/profile.webp
for s in nostargia forest recolle beercheers; do
  mkdir -p public/images/works/$s
  for i in 1 2 3 4; do cwebp -q 78 -resize 600 0 $P/d-$s-0$i.png -o public/images/works/$s/0$i.webp; done
done
for f in Flutter swift react Nextjs TypeScript Threejs html css javascript supabase Firebase Gemini python FastAPI mysql codemagic azure github Docker figma; do
  cp $P/t-$f.png public/images/tech/$(echo $f | tr 'A-Z' 'a-z').png
done
du -sh public/images   # 3MB 未満なら OK
```

- [ ] **Step 7: `src/app/globals.css`**（雛形の `page.module.css` は削除する）

```css
:root{--bg:#f4f2ee;--ink:#111;--muted:#9a958c;--line:#ddd8cf;--accent:#ff5a36;--pad:40px}
@media(max-width:800px){:root{--pad:20px}}
*{box-sizing:border-box;margin:0;padding:0}
html.lenis{height:auto}.lenis.lenis-smooth{scroll-behavior:auto}
body{background:var(--bg);color:var(--ink);font-family:var(--font-en),var(--font-jp),sans-serif;overflow-x:hidden}
@media(pointer:fine){html.motion body{cursor:none}html.motion a,html.motion button{cursor:none}}
a{color:inherit;text-decoration:none}
button{font:inherit}
img{max-width:100%}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
main{position:relative;z-index:1}
.jp{font-family:var(--font-jp),sans-serif}
.s{padding:18vh var(--pad);position:relative}
.sHead{display:flex;gap:24px;align-items:baseline;margin-bottom:8vh}
.sHead .no{font-size:13px;color:var(--accent);letter-spacing:.2em}
.sHead h2{font-size:13px;letter-spacing:.35em;font-weight:500}
html.motion .reveal{opacity:0;transform:translateY(40px)}
.srOnly{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
```

- [ ] **Step 8: `src/app/layout.tsx`**（常駐コンポーネントは後のタスクで足す）

```tsx
import type { Metadata } from 'next';
import { Urbanist, Noto_Sans_JP } from 'next/font/google';
import './globals.css';

const en = Urbanist({ subsets: ['latin'], weight: ['300', '500', '700', '800'], variable: '--font-en' });
const jp = Noto_Sans_JP({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jp', preload: false });

// JS が動き、かつ reduced-motion でないときだけ html.motion を付ける。CSS の「最初は隠す」はこのクラス配下だけに書く
const bootScript = `(function(){var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');try{if(sessionStorage.getItem('mi-loaded'))d.classList.add('seen')}catch(e){}})();`;

export const metadata: Metadata = {
  title: 'Minato Ishida — Mobile & Web Engineer',
  description: 'HAL東京 高度情報学科 石田 湊のポートフォリオ。Flutter / Swift / React で作ったアプリを紹介しています。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${en.variable} ${jp.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 9: 仮の `src/app/page.tsx` と、失敗するスモークテストを書く**

```tsx
export default function Home() {
  return <main />;
}
```

```ts
// e2e/smoke.spec.ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('トップに名前が表示される', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Minato Ishida' })).toBeVisible();
});
```

- [ ] **Step 10: テストが失敗することを確認する**

Run: `npm run e2e`
Expected: FAIL（heading が見つからない）

- [ ] **Step 11: 仮のページに見出しを入れる**

```tsx
export default function Home() {
  return <main><h1>Minato Ishida</h1></main>;
}
```

- [ ] **Step 12: 全チェックを通す**

Run: `npm run e2e && npm run lint && npm run typecheck`
Expected: すべて PASS

- [ ] **Step 13: コミットする**

```bash
git add -A && git commit -m "chore: scaffold Next.js 16 app with assets and tooling"
```

---

### Task 2: コンテンツ層（型・ローカルデータ・content.ts）

**Files:**
- Create: `src/content/types.ts`, `src/content/profile.ts`, `src/content/works.ts`, `src/content/timeline.ts`, `src/content/skills.ts`, `src/lib/content.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces（以降すべてのタスクで使う）:

```ts
// src/content/types.ts
export type Pair = { label: string; value: string };
export type Screenshot = { src: string; alt: string };
export type Challenge = { title: string; problem: string; solution: string };
export type Link = { label: string; url: string };
export type Work = {
  slug: string; title: string;
  label: string;        // 行のラベル 例: 個人開発
  category: string;     // 詳細上部 例: 個人開発 · App Store 公開
  summary: string;      // 専門用語なしの一言
  stack: string;        // 行の技術 例: Flutter / Supabase
  meta: Pair[];         // ROLE / TEAM / … 最大4
  overview: string;     // 改行で段落
  numbers: Pair[];      // value=数字, label=説明
  tech: string[];
  challenges: Challenge[];
  links: Link[];
  screenshots: Screenshot[];
  order: number;
};
export type TimelineItem = { date: string; title: string; body: string; order: number };
export type Strength = { title: string; body: string };
export type Profile = {
  nameJa: string; nameEn: string; role: string; school: string;
  areas: string[]; origin: string; grade: string;
  strengths: Strength[]; github: string; email: string;
};
export type SkillItem = { name: string; icon?: string; mono?: { glyph: string; color: string }; badge?: string; use: string; main?: boolean };
export type SkillGroup = { no: string; en: string; ja: string; items: SkillItem[] };

// src/lib/content.ts
export type ContentSource = { works(): Promise<Work[]>; timeline(): Promise<TimelineItem[]>; profile(): Promise<Profile>; updatedAt(): Promise<Date> };
export const localSource: ContentSource;
export function getWorks(): Promise<Work[]>;            // order 昇順
export function getWork(slug: string): Promise<Work | undefined>;
export function getNextWork(works: Work[], slug: string): Work;   // 末尾の次は先頭
export function getTimeline(): Promise<TimelineItem[]>; // order 昇順
export function getProfile(): Promise<Profile>;
export function getLastUpdated(): Promise<string>;      // 'YYYY.MM.DD'（JST）
export function formatDate(d: Date): string;
```

- [ ] **Step 1: 失敗するテストを書く**

```ts
// tests/unit/content.test.ts
import { describe, it, expect } from 'vitest';
import { getWorks, getWork, getNextWork, getTimeline, getProfile, formatDate } from '@/lib/content';

describe('local content', () => {
  it('works are ordered nostargia, forest, recolle, beercheers', async () => {
    expect((await getWorks()).map((w) => w.slug)).toEqual(['nostargia', 'forest', 'recolle', 'beercheers']);
  });
  it('every work has a plain summary, 4 screenshots and 2+ challenges', async () => {
    for (const w of await getWorks()) {
      expect(w.summary.length).toBeGreaterThan(5);
      expect(w.screenshots).toHaveLength(4);
      expect(w.challenges.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('links never contain placeholder "#"', async () => {
    for (const w of await getWorks()) for (const l of w.links) expect(l.url).toMatch(/^https:\/\//);
  });
  it('getWork returns undefined for unknown slug', async () => {
    expect(await getWork('nope')).toBeUndefined();
    expect((await getWork('recolle'))?.title).toBe('recolle');
  });
  it('getNextWork wraps around', async () => {
    const works = await getWorks();
    expect(getNextWork(works, 'recolle').slug).toBe('beercheers');
    expect(getNextWork(works, 'beercheers').slug).toBe('nostargia');
  });
  it('timeline has 9 items in date order', async () => {
    const t = await getTimeline();
    expect(t).toHaveLength(9);
    expect(t[0].date).toBe('2024.01');
    expect(t[8].title).toBe('FlutterKaigi 2026 LT登壇');
  });
  it('profile has public contact', async () => {
    const p = await getProfile();
    expect(p.email).toBe('nnkm8329@gmail.com');
    expect(p.github).toBe('https://github.com/mn329');
  });
  it('formatDate uses JST', () => {
    expect(formatDate(new Date('2026-12-09T16:00:00Z'))).toBe('2026.12.10');
  });
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npm test`
Expected: FAIL（`@/lib/content` が見つからない）

- [ ] **Step 3: `src/content/types.ts` を書く**（上の Interfaces と同じ内容）

- [ ] **Step 4: ローカルデータを書く**

```ts
// src/content/profile.ts
import type { Profile } from './types';

export const profile: Profile = {
  nameJa: '石田 湊',
  nameEn: 'Minato Ishida',
  role: 'MOBILE & WEB ENGINEER',
  school: 'HAL東京 高度情報学科（4年制）',
  areas: ['モバイル', 'Web'],
  origin: '兵庫県・伊丹市出身 → 東京都・調布市在住',
  grade: '3年生・2028年3月卒業予定',
  strengths: [
    { title: '学び続ける力', body: '学校でReact・Next.js・CSを学び、Flutter・SwiftUIは独学で習得。' },
    { title: '行動力と対話力', body: '大阪から東京へ。カンファレンスで交流し、FlutterKaigi運営にも参加。' },
    { title: 'アウトプット', body: 'App Storeリリース、チーム開発のPM。学びを即実績にする。' },
  ],
  github: 'https://github.com/mn329',
  email: 'nnkm8329@gmail.com',
};
```

```ts
// src/content/timeline.ts
import type { TimelineItem } from './types';

const items: Omit<TimelineItem, 'order'>[] = [
  { date: '2024.01', title: 'Webアプリケーション開発の学習を始める', body: 'HTML / CSS / JavaScript から React・Next.js へ。' },
  { date: '2025.01', title: '知人の案件紹介でFlutterの勉強を始める', body: 'モバイルアプリ開発に出会う。' },
  { date: '2025.08', title: '学内チーム制作 Nostargia — PM兼テックリード', body: '8人チームを率いて要件定義から技術選定・レビューまで担当し、学内コンテストで技術力賞を受賞。' },
  { date: '2025.10', title: '個人開発 recolle — App Store 公開', body: '要件定義からデザイン・実装・審査対応まで一人で担当。' },
  { date: '2026.04', title: 'HAL東京 転入学', body: '成長環境を求めて、大阪から東京へ。' },
  { date: '2026.05', title: 'FlutterKaigi 2026 運営チーム参加', body: 'カンファレンスを支える側としてコミュニティに関わる。' },
  { date: '2026.05 — 09', title: 'iOS ネイティブアプリ beercheers の開発・リリース', body: 'Apple Watch 対応まで完成させ、App Store で公開。' },
  { date: '2026.08', title: '株式会社ドットログ 業務委託', body: '建設業向け見積支援Webのフロントエンドを担当。' },
  { date: '2026.10', title: 'FlutterKaigi 2026 LT登壇', body: 'ルーキーズLT枠で登壇。' },
];

export const timeline: TimelineItem[] = items.map((t, i) => ({ ...t, order: i + 1 }));
```

```ts
// src/content/works.ts
import type { Work } from './types';

const shots = (slug: string, title: string) =>
  [1, 2, 3, 4].map((i) => ({ src: `/images/works/${slug}/0${i}.webp`, alt: `${title} の画面 ${i}` }));

export const works: Work[] = [
  {
    slug: 'nostargia', title: 'Nostargia', label: 'チーム開発 · PM', category: 'チーム開発 · U-22プロコン',
    summary: '日記を、星空に。書いた気持ちが星になって夜空に浮かぶ日記アプリ（Web）',
    stack: 'React / Three.js / Gemini',
    meta: [{ label: 'ROLE', value: 'PM兼テックリード' }, { label: 'TEAM', value: '8人' }, { label: 'YEAR', value: '2025' }, { label: 'AWARD', value: '学内コンテスト 技術力賞' }],
    overview: '日記の文章を Gemini で感情分析し、その結果を3D空間の星として描画するWebアプリ。SNS疲れをした人が、評価を気にせず自分の気持ちを振り返れる場所をつくった。\nPM兼テックリードとして、要件定義・技術選定・進捗管理・コードレビューを統括した。',
    numbers: [],
    tech: ['React', 'Three.js', 'TypeScript', 'Supabase', 'Gemini API'],
    challenges: [
      { title: '感情判定のブレ', problem: '文章だけでは感情の判定がぶれやすく、フィードバックの一貫性を保てなかった。', solution: '感情を5つの指標で数値化して3軸に集約し、その分析結果を Gemini に渡すことで出力の一貫性を高めた。' },
      { title: '星が増えるほど重くなる', problem: '星を1つずつ描画するとドローコールが増え、モバイル端末でフレームレートが落ちた。', solution: '静的な星は Instances で一括描画し、PerformanceMonitor で描画品質を動的に調整して負荷を抑えた。' },
      { title: '短い期間と経験の差', problem: '開発期間が短く、メンバーのコーディング経験にも差があった。', solution: '要件定義後、上流工程とデモ開発を分担して並行し、技術選定とキャッチアップを両立した。' },
    ],
    links: [{ label: 'GitHub ↗', url: 'https://github.com/JIsaiah/Nostargia' }],
    screenshots: shots('nostargia', 'Nostargia'), order: 1,
  },
  {
    slug: 'forest', title: 'Forest', label: '業務委託', category: '業務委託 · 株式会社ドットログ',
    summary: 'フットサル大会の運営をスマホで管理できるアプリ',
    stack: 'Flutter / Supabase',
    meta: [{ label: 'ROLE', value: 'モバイル実装' }, { label: 'TEAM', value: '2人' }, { label: 'PERIOD', value: '2025.03 〜' }, { label: 'PLATFORM', value: 'iOS / Android' }],
    overview: 'Flutter 未経験から約2ヶ月で実案件に参画。ホーム画面など、実際のユーザーが日常的に使う機能を Flutter で構築した。初めての PR ベースの開発で、チーム開発の基本を実務の中で身につけた。',
    numbers: [{ value: '2ヶ月', label: 'Flutter 学習開始から実案件参画まで' }],
    tech: ['Flutter', 'Dart', 'Supabase'],
    challenges: [
      { title: '未経験からの実案件', problem: 'Flutter 未経験で参画し、開発中に手が止まることが多かった。', solution: 'ブラウザでの調査に加え、解決できない点は先輩エンジニアに積極的に相談し、一つずつ解消した。' },
      { title: '初めての PR 開発', problem: 'PR ベースの開発が初めてで、GitHub の操作にも不慣れだった。', solution: '動画や技術ブログで手順を確認し、不明点を解消してから作業することで誤操作を防いだ。' },
    ],
    links: [],
    screenshots: shots('forest', 'Forest'), order: 2,
  },
  {
    slug: 'recolle', title: 'recolle', label: '個人開発', category: '個人開発 · App Store 公開',
    summary: 'ライブや映画の「感動」を、チケットと一緒に残せるアプリ',
    stack: 'Flutter / Supabase',
    meta: [{ label: 'ROLE', value: '企画・デザイン・実装・審査対応' }, { label: 'TEAM', value: '個人' }, { label: 'RELEASE', value: '2025.10' }, { label: 'PLATFORM', value: 'iOS' }],
    overview: 'ライブや映画などの体験をチケット画像とともに記録し、自分の「感動」を振り返るためのツール。要件定義からデザイン、実装、App Store 審査対応まで一人で担当した。お気に入りアーティストの今後の公演を自動で集める機能も実装。',
    numbers: [{ value: '197', label: 'コミット' }, { value: '45', label: 'テストファイル' }, { value: '6', label: 'Edge Functions' }],
    tech: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Supabase', 'Gemini API'],
    challenges: [
      { title: '公演情報を手入力せずに集めたい', problem: 'お気に入りアーティストの今後の公演を自動で集めたいが、Gemini の検索グラウンディングは無料枠では使えなかった。', solution: 'MusicBrainz で公式サイトを特定し、ライブ・ツアーのページを Gemini の URL context で読み取って公演を抽出。結果は24時間キャッシュする。' },
      { title: '記録作成画面の肥大化', problem: '記録作成画面にロジックが集中し、変更のたびに影響範囲が読めなくなっていた。', solution: '入力内容と操作を RecordFormViewModel に集約し、画面を部品に分割（680行削減）。ViewModel には単体テストを追加した。' },
      { title: '高解像度画像が重い', problem: 'チケット写真のアップロードが重く、一覧表示のメモリ負荷も高かった。', solution: '長辺1920px・JPEG品質78へ再圧縮し、表示時は縮小デコード。Storage 側でも容量と MIME を制限した。' },
    ],
    links: [],
    screenshots: shots('recolle', 'recolle'), order: 3,
  },
  {
    slug: 'beercheers', title: 'beercheers', label: '個人開発', category: '個人開発 · App Store 公開',
    summary: 'スマホを振るだけで、離れた仲間と乾杯できるアプリ',
    stack: 'Swift / Firebase / watchOS',
    meta: [{ label: 'ROLE', value: '企画・デザイン・実装' }, { label: 'TEAM', value: '個人' }, { label: 'PERIOD', value: '2026.05 — 09' }, { label: 'PLATFORM', value: 'iOS / watchOS' }],
    overview: 'オンライン飲み会で、スマホを振るだけで離れた仲間と乾杯を共有できる iOS ネイティブアプリ。振動検知・乾杯音・ハプティクス・泡の演出を同じルームの端末へ同期し、招待リンクで簡単に参加できる。Apple Watch にも対応し、手首の乾杯を iPhone 経由で仲間に届ける。',
    numbers: [{ value: '107', label: 'コミット' }, { value: '6,900', label: 'Swift 行数' }, { value: '55', label: 'テスト' }],
    tech: ['Swift 6', 'SwiftUI', 'Firebase', 'CoreMotion', 'WatchConnectivity'],
    challenges: [
      { title: '乾杯音の二重再生と連打', problem: '自分の書き込みが Realtime Database から戻ってきて二重に鳴り、連続書き込みも起きていた。', solution: 'エコーの照合、1.5秒の書き込みクールダウン、初回スナップショットを基準にする処理で抑制した。' },
      { title: 'Firebase 直結でテストできない', problem: 'RoomService が Firebase に直結していて、ViewModel をテストできなかった。', solution: 'Repository 層に分離してプロトコルで DI 化。Fake を差し込み、RoomViewModel に26件のテストを追加した。' },
      { title: '衝撃検知の誤検知', problem: '起動直後のノイズや連打で、乾杯を誤検知していた。', solution: '通常 2.4G の閾値に、起動直後の猶予期間と 0.42 秒のクールダウンを組み合わせた。Watch 側にも同じ仕組みを実装。' },
    ],
    links: [],
    screenshots: shots('beercheers', 'beercheers'), order: 4,
  },
];
```

```ts
// src/content/skills.ts
import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  { no: '01', en: 'Mobile', ja: 'モバイル', items: [
    { name: 'Flutter', icon: 'flutter', badge: '業務委託', use: 'Forest / recolle', main: true },
    { name: 'Swift', icon: 'swift', use: 'SwiftUI · beercheers / フラー', main: true },
  ] },
  { no: '02', en: 'Frontend', ja: 'フロントエンド', items: [
    { name: 'React', icon: 'react', use: 'Nostargia', main: true },
    { name: 'Next.js', icon: 'nextjs', badge: '業務委託', use: '見積支援Web', main: true },
    { name: 'TypeScript', icon: 'typescript', use: 'Nostargia / 見積支援Web', main: true },
    { name: 'Three.js', icon: 'threejs', use: 'Nostargia / このサイト' },
    { name: 'HTML', icon: 'html', use: '' },
    { name: 'CSS', icon: 'css', use: '' },
    { name: 'JavaScript', icon: 'javascript', use: '' },
  ] },
  { no: '03', en: 'Backend / AI', ja: 'バックエンド・AI', items: [
    { name: 'Supabase', icon: 'supabase', use: 'Nostargia / Forest / recolle' },
    { name: 'Firebase', icon: 'firebase', use: 'beercheers' },
    { name: 'Gemini API', icon: 'gemini', use: 'Nostargia（感情分析）' },
    { name: 'Python (Flask)', icon: 'python', use: '' },
    { name: 'FastAPI', icon: 'fastapi', use: '見積支援Web（API連携）' },
    { name: 'MySQL', icon: 'mysql', use: '' },
  ] },
  { no: '04', en: 'Dev & Ops', ja: '開発・運用', items: [
    { name: 'Claude Code', mono: { glyph: '✳', color: '#d97757' }, use: '' },
    { name: 'Codemagic', icon: 'codemagic', use: '' },
    { name: 'Azure', icon: 'azure', use: '' },
    { name: 'GitHub Actions', icon: 'github', use: '' },
    { name: 'Docker', icon: 'docker', use: '見積支援Web' },
    { name: 'Figma', icon: 'figma', use: '' },
  ] },
];
```

- [ ] **Step 5: `src/lib/content.ts`**

```ts
import type { Profile, TimelineItem, Work } from '@/content/types';
import { works } from '@/content/works';
import { timeline } from '@/content/timeline';
import { profile } from '@/content/profile';

export type ContentSource = {
  works(): Promise<Work[]>;
  timeline(): Promise<TimelineItem[]>;
  profile(): Promise<Profile>;
  updatedAt(): Promise<Date>;
};

export const localSource: ContentSource = {
  works: async () => works,
  timeline: async () => timeline,
  profile: async () => profile,
  updatedAt: async () => new Date(),
};

const source: ContentSource = localSource;

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export async function getWorks() { return [...(await source.works())].sort(byOrder); }
export async function getWork(slug: string) { return (await getWorks()).find((w) => w.slug === slug); }
export function getNextWork(list: Work[], slug: string) { return list[(list.findIndex((w) => w.slug === slug) + 1) % list.length]; }
export async function getTimeline() { return [...(await source.timeline())].sort(byOrder); }
export async function getProfile() { return source.profile(); }

export function formatDate(d: Date) {
  const p = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  return `${get('year')}.${get('month')}.${get('day')}`;
}
export async function getLastUpdated() { return formatDate(await source.updatedAt()); }
```

- [ ] **Step 6: テストが通ることを確認する**

Run: `npm test`
Expected: 8 passed

- [ ] **Step 7: コミットする**

```bash
git add -A && git commit -m "feat: add typed local content and content access layer"
```

---

### Task 3: レイアウトの常駐部品（スムーススクロール・ヘッダー・メニュー・カーソル・ローダー・フッター）

**Files:**
- Create: `src/lib/motion.ts`, `src/lib/intro.ts`, `src/components/layout/SmoothScroll.tsx`, `Header.tsx`, `Header.module.css`, `Cursor.tsx`, `Cursor.module.css`, `Loader.tsx`, `Loader.module.css`, `Footer.tsx`, `Footer.module.css`
- Modify: `src/app/layout.tsx`
- Test: `e2e/layout.spec.ts`

**Interfaces:**
- Produces:

```ts
// src/lib/motion.ts
export function prefersMotion(): boolean; // html.motion があるか（SSR では false）
// src/lib/intro.ts
export const introDone: Promise<void>; // ローダーが抜けたら（スキップ時は即）resolve
export function markIntroDone(): void;
// SmoothScroll.tsx
export function SmoothScroll({ children }): JSX.Element;
export function useLenis(): Lenis | null;
export function scrollToId(lenis: Lenis | null, id: string): void; // '#about' 形式。lenis がなければ native
// Header / Cursor / Loader: props なし。Footer: { updated: string; github: string; email: string }
```
- カーソル拡大: 要素に `data-cursor="big"` を付けるだけで効く（イベント委譲）

- [ ] **Step 1: 失敗する E2E を書く**

```ts
// e2e/layout.spec.ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('ヘッダーのナビで Works へ移動できる', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'メイン' });
  await expect(nav.getByRole('link', { name: 'WORKS' })).toBeVisible();
  await nav.getByRole('link', { name: 'WORKS' }).click();
  await expect(page.locator('#works')).toBeInViewport();
});

test('390px では MENU から全画面メニューを開閉できる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'MENU' }).click();
  const menu = page.getByRole('dialog', { name: 'メニュー' });
  await expect(menu).toBeVisible();
  await menu.getByRole('link', { name: 'Contact' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('初回はローダーが出て、2回目は出ない', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/');
  await expect(page.getByTestId('loader')).toBeVisible();
  await expect(page.getByTestId('loader')).toBeHidden({ timeout: 5000 });
  await page.reload();
  await expect(page.getByTestId('loader')).toBeHidden();
});

test('フッターに最終更新日が出る', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/LAST UPDATED \d{4}\.\d{2}\.\d{2}/)).toBeVisible();
});
```

この時点ではセクションがまだないので、`src/app/page.tsx` に空のセクションを仮に置く（Task 4 で置き換える）。

```tsx
import { getLastUpdated, getProfile } from '@/lib/content';
import { Footer } from '@/components/layout/Footer';

export default async function Home() {
  const [profile, updated] = await Promise.all([getProfile(), getLastUpdated()]);
  return (
    <>
      <main>
        <h1>Minato Ishida</h1>
        {['about', 'works', 'skills', 'experience', 'contact'].map((id) => <section key={id} id={id} style={{ height: '100vh' }} />)}
      </main>
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npx playwright test e2e/layout.spec.ts`
Expected: FAIL

- [ ] **Step 3: `motion.ts` と `intro.ts`**

```ts
// src/lib/motion.ts
export function prefersMotion() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('motion');
}
```

```ts
// src/lib/intro.ts
let resolve: () => void = () => {};
export const introDone: Promise<void> =
  typeof window === 'undefined' ? Promise.resolve() : new Promise<void>((r) => { resolve = r; });
export function markIntroDone() { resolve(); }
```

- [ ] **Step 4: `SmoothScroll.tsx`**（試作 311–314 行。ページ遷移ではハッシュ位置、または先頭へ即座に移動する）

```tsx
'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);
const Ctx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(Ctx);

export function scrollToId(lenis: Lenis | null, id: string) {
  const el = document.querySelector<HTMLElement>(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto' });
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!prefersMotion()) return;
    const l = new Lenis({ lerp: 0.09 });
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    const target = hash ? document.querySelector<HTMLElement>(hash) : null;
    if (lenis) lenis.scrollTo(target ?? 0, { immediate: true, force: true });
    else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, lenis]);

  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>;
}
```

- [ ] **Step 5: `Header.tsx` と `Header.module.css`**（試作 30–41 行、133 行のナビ部分、318–321 行）。`/works/*` では表示しない。

```tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { scrollToId, useLenis } from './SmoothScroll';
import styles from './Header.module.css';

const ITEMS = [['about', 'About'], ['works', 'Works'], ['skills', 'Skills'], ['experience', 'Experience'], ['contact', 'Contact']] as const;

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
```

```css
/* Header.module.css */
.nav{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:22px var(--pad);z-index:30;color:var(--ink);background:rgba(244,242,238,.72);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border-bottom:1px solid transparent;transition:background .4s,color .4s,border-color .4s,padding .4s}
.scrolled{padding-top:14px;padding-bottom:14px;border-bottom-color:rgba(17,17,17,.08)}
.dark{background:rgba(17,17,17,.55);color:var(--bg);border-bottom-color:rgba(255,255,255,.08)}
.logo{font-weight:800;font-size:20px;letter-spacing:.02em}
.list{display:flex;gap:36px;list-style:none;font-size:13px;letter-spacing:.2em}
.list a{position:relative;padding-bottom:4px}
.list a::after{content:"";position:absolute;left:0;bottom:0;width:100%;height:1px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .5s cubic-bezier(.7,0,.2,1)}
.list a:hover::after{transform:scaleX(1);transform-origin:left}
.menuBtn{display:none;background:none;border:1px solid currentColor;color:inherit;border-radius:99px;padding:8px 16px;font:500 12px/1 var(--font-en);letter-spacing:.2em}
.menu{position:fixed;inset:0;z-index:29;background:var(--ink);color:var(--bg);display:flex;flex-direction:column;justify-content:center;gap:8px;padding:0 24px;clip-path:circle(0% at calc(100% - 50px) 40px);visibility:hidden;transition:clip-path .7s cubic-bezier(.7,0,.2,1),visibility 0s .7s}
.menu.open{clip-path:circle(150% at calc(100% - 50px) 40px);visibility:visible;transition:clip-path .7s cubic-bezier(.7,0,.2,1)}
.menu a{font-size:44px;font-weight:800;letter-spacing:-.03em}
@media(max-width:800px){.list{display:none}.menuBtn{display:block}.nav{padding-top:14px;padding-bottom:14px}}
@media(min-width:801px){.menu{display:none}}
```

- [ ] **Step 6: `Cursor.tsx` と `Cursor.module.css`**（試作 24–27 行、358–363 行）。`(pointer:fine)` かつ motion のときだけ出す。

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersMotion } from '@/lib/motion';
import styles from './Cursor.module.css';

export function Cursor() {
  const [on, setOn] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => { setOn(prefersMotion() && matchMedia('(pointer:fine)').matches); }, []);

  useEffect(() => {
    if (!on || !dot.current || !ring.current) return;
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e: PointerEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e: PointerEvent) => {
      const big = !!(e.target as Element | null)?.closest?.('[data-cursor="big"]');
      ring.current?.classList.toggle(styles.big, big);
    };
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerover', over);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className={`${styles.cur} ${styles.ring}`} aria-hidden />
      <div ref={dot} className={`${styles.cur} ${styles.dot}`} aria-hidden />
    </>
  );
}
```

```css
/* Cursor.module.css */
.cur{position:fixed;top:0;left:0;pointer-events:none;z-index:99;border-radius:50%;transform:translate(-50%,-50%)}
.dot{width:6px;height:6px;background:var(--accent)}
.ring{width:38px;height:38px;border:1px solid var(--ink);transition:width .3s,height .3s,background .3s,border-color .3s;mix-blend-mode:normal}
.big{width:80px;height:80px;background:rgba(255,90,54,.12);border-color:var(--accent)}
```

- [ ] **Step 7: `Loader.tsx` と `Loader.module.css`**（試作 19–21 行、327–330 行）。`html.seen` か、motion がないときは表示しない。

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { markIntroDone } from '@/lib/intro';
import { prefersMotion } from '@/lib/motion';
import styles from './Loader.module.css';

export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!prefersMotion() || html.classList.contains('seen')) { setGone(true); markIntroDone(); return; }
    const v = { v: 0 };
    const tl = gsap.timeline();
    tl.to(v, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => setN(Math.round(v.v)) })
      .to(root.current, { yPercent: -100, duration: 1, ease: 'expo.inOut', delay: 0.1 })
      .add(() => markIntroDone(), '-=0.4')
      .add(() => {
        try { sessionStorage.setItem('mi-loaded', '1'); } catch {}
        html.classList.add('seen');
        setGone(true);
      });
    return () => { tl.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className={styles.loader} data-testid="loader" aria-hidden>
      <div className={styles.t}>MINATO ISHIDA — PORTFOLIO</div>
      <div className={styles.n}>{n}</div>
    </div>
  );
}
```

```css
/* Loader.module.css */
.loader{position:fixed;inset:0;background:var(--ink);color:var(--bg);z-index:100;display:flex;align-items:flex-end;justify-content:space-between;padding:var(--pad)}
.n{font-size:18vw;font-weight:800;line-height:.8}
.t{font-size:13px;letter-spacing:.3em}
:global(html.seen) .loader,:global(html:not(.motion)) .loader{display:none}
```

- [ ] **Step 8: `Footer.tsx` と `Footer.module.css`**

```tsx
import styles from './Footer.module.css';

export function Footer({ updated, github, email }: { updated: string; github: string; email: string }) {
  return (
    <footer className={styles.footer}>
      <span>© {new Date().getFullYear()} Minato Ishida</span>
      <span>LAST UPDATED {updated}</span>
      <span className={styles.links}><a href={github} target="_blank" rel="noopener">GitHub</a><a href={`mailto:${email}`}>Mail</a></span>
    </footer>
  );
}
```

```css
/* Footer.module.css */
.footer{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:12px 32px;justify-content:space-between;padding:28px var(--pad);background:var(--ink);color:var(--muted);font-size:12px;letter-spacing:.2em;border-top:1px solid rgba(255,255,255,.08)}
.links{display:flex;gap:24px}
.links a:hover{color:var(--bg)}
```

- [ ] **Step 9: `layout.tsx` の `<body>` に常駐部品を置く**

```tsx
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { Header } from '@/components/layout/Header';
import { Cursor } from '@/components/layout/Cursor';
import { Loader } from '@/components/layout/Loader';
// …
<body>
  <SmoothScroll>
    <Loader />
    <Cursor />
    <Header />
    {children}
  </SmoothScroll>
</body>
```

- [ ] **Step 10: テストを通す**

Run: `npx playwright test e2e/layout.spec.ts && npm run lint && npm run typecheck`
Expected: PASS

- [ ] **Step 11: コミットする**

```bash
git add -A && git commit -m "feat: add smooth scroll, header, menu, cursor, loader and footer"
```

---

### Task 4: トップのセクション（Hero / About / Works / Skills / Experience / Contact）

**Files:**
- Create: `src/components/sections/{Hero,About,Works,Skills,Experience,Contact}.tsx` と、それぞれの `.module.css`
- Modify: `src/app/page.tsx`
- Test: `e2e/home.spec.ts`

**Interfaces:**
- Consumes: Task 2 の型、`introDone`、`prefersMotion`、`useLenis` / `scrollToId`
- Produces: `Hero({ profile })`、`About({ profile })`、`Works({ works })`、`Skills({ groups })`、`Experience({ items })`、`Contact({ profile })`。Works の行は `<a href="/works/<slug>" data-work-link>` にする（Task 5 のトランジションで横取りする）

共通ルール: アニメーションは `useGSAP(() => { if (!prefersMotion()) return; … }, { scope })` の中だけに書く。「最初は隠す」スタイルは `:global(html.motion)` の下にだけ書く。

- [ ] **Step 1: 失敗する E2E を書く**

```ts
// e2e/home.spec.ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('全セクションの見出しがあり、コンソールエラーがない', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  for (const name of ['ABOUT', 'SELECTED WORKS', 'SKILLS', 'EXPERIENCE']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
  }
  await expect(page.getByText("Let's talk.")).toBeAttached();
  await page.mouse.wheel(0, 20000);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('作品の行に名前と一言が出る', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('[data-work-link][href="/works/recolle"]');
  await expect(row).toContainText('recolle');
  await expect(row).toContainText('ライブや映画の「感動」を、チケットと一緒に残せるアプリ');
});

test('Skills に 21 技術・Experience に 9 件', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#skills [data-skill]')).toHaveCount(21);
  await expect(page.locator('#experience li')).toHaveCount(9);
});

test('Contact にメールと GitHub', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact a[href="mailto:nnkm8329@gmail.com"]')).toBeAttached();
  await expect(page.locator('#contact a[href="https://github.com/mn329"]')).toBeAttached();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('動きを止めても文字が全部見える', async ({ page }) => {
    await page.goto('/');
    const opacities = await page.$$eval('h1 span, .reveal, #experience li', (els) =>
      els.map((e) => [getComputedStyle(e).opacity, getComputedStyle(e).transform]));
    for (const [o, t] of opacities) { expect(o).toBe('1'); expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true); }
  });
});

test('390px で横スクロールしない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw).toBeLessThanOrEqual(cw);
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npx playwright test e2e/home.spec.ts`
Expected: FAIL

- [ ] **Step 3: `Hero`**（試作 44–56 行、329–332 行）

```tsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { introDone } from '@/lib/intro';
import { prefersMotion } from '@/lib/motion';
import styles from './Hero.module.css';

const Row = ({ text }: { text: string }) => (
  <span className={styles.row} aria-hidden>{[...text].map((c, i) => <span key={i} className={styles.ch}>{c}</span>)}</span>
);

export function Hero({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    let tl: gsap.core.Timeline | undefined;
    introDone.then(() => {
      tl = gsap.timeline()
        .to(`.${styles.ch}`, { y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.04 })
        .from(`.${styles.label}, .${styles.meta}`, { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, '-=.9');
    });
    return () => tl?.kill();
  }, { scope });
  const [first, last] = profile.nameEn.split(' ');
  return (
    <section ref={scope} className={styles.hero} id="top">
      <div className={styles.label}><i />{profile.role}</div>
      <h1 className={styles.h1} aria-label={profile.nameEn}><Row text={first} /><Row text={last} /></h1>
      <div className={styles.meta}><span className="jp">{profile.nameJa} / HAL東京</span><div className={styles.scroll} aria-hidden>SCROLL<span /></div></div>
    </section>
  );
}
```

```css
/* Hero.module.css */
.hero{min-height:100svh;padding:0 var(--pad) 7vh;display:flex;flex-direction:column;justify-content:flex-end}
.label{font-size:13px;letter-spacing:.35em;margin-bottom:2vh;display:flex;gap:16px;align-items:center}
.label i{display:inline-block;width:40px;height:1px;background:var(--accent)}
.h1{font-size:15.5vw;font-weight:800;line-height:.86;letter-spacing:-.04em}
.row{display:block;overflow:hidden}
.row:nth-child(2){padding-left:12vw}
.ch{display:inline-block}
:global(html.motion) .ch{transform:translateY(105%)}
.meta{display:flex;justify-content:space-between;align-items:flex-end;margin-top:3vh;font-size:14px}
.meta :global(.jp){font-weight:500;letter-spacing:.3em}
.scroll{display:flex;align-items:center;gap:12px;font-size:12px;letter-spacing:.3em}
.scroll span{width:1px;height:48px;background:var(--line);position:relative;overflow:hidden}
.scroll span::after{content:"";position:absolute;left:0;top:-50%;width:1px;height:50%;background:var(--ink);animation:drip 1.6s infinite}
@keyframes drip{to{top:100%}}
@media(prefers-reduced-motion:reduce){.scroll span::after{animation:none}}
```

注意: E2E の reduced motion テストは `h1 span` の opacity と transform を見る。Hero の `.ch` は `html.motion` がなければ transform を持たない。

- [ ] **Step 4: `About`**（試作 59–76 行と 87–91 行、335–341 行）

```tsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './About.module.css';

export function About({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: `.${styles.profile}`, start: 'top 75%' } });
    tl.to(`.${styles.mask}`, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut' })
      .to(`.${styles.mask} img`, { scale: 1, duration: 1.8, ease: 'expo.out' }, '<.2')
      .from(`.${styles.name} > *, .${styles.school}`, { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' }, '<.1')
      .from(`.${styles.list} > div`, { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out' }, '<.3');
    gsap.to(`.${styles.mask} img`, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: `.${styles.profile}`, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  }, { scope });

  return (
    <section ref={scope} className="s" id="about">
      <div className="sHead"><span className="no">01</span><h2>ABOUT</h2></div>
      <div className={styles.profile}>
        <figure className={styles.photo}>
          <div className={styles.mask}><img src="/images/profile.webp" alt={`${profile.nameJa}の写真`} width={800} height={800} /></div>
        </figure>
        <div>
          <h3 className={styles.name}><span className={`jp ${styles.ja}`}>{profile.nameJa}</span><span className={styles.en}>{profile.nameEn}</span></h3>
          <p className={`jp ${styles.school}`}>{profile.school}</p>
          <dl className={`jp ${styles.list}`}>
            <div><dt>得意領域</dt><dd className={styles.chips}>{profile.areas.map((a) => <span key={a}>{a}</span>)}</dd></div>
            <div><dt>出身・居住地</dt><dd>{profile.origin}</dd></div>
            <div><dt>学年・卒業予定</dt><dd>{profile.grade}</dd></div>
          </dl>
        </div>
      </div>
      <div className={styles.strengths}>
        {profile.strengths.map((s, i) => (
          <div key={s.title} className="reveal">
            <span className={styles.k}>STRENGTH 0{i + 1}</span>
            <h3 className="jp">{s.title}</h3>
            <p className="jp">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
```

```css
/* About.module.css */
.profile{display:grid;grid-template-columns:minmax(260px,420px) 1fr;gap:clamp(40px,7vw,120px);align-items:center;max-width:1200px}
.photo{margin:0;position:relative}
.photo::before{content:"";position:absolute;inset:18px -18px -18px 18px;border:1px solid var(--accent);border-radius:28px}
.mask{position:relative;border-radius:28px;overflow:hidden;aspect-ratio:1}
.mask img{width:100%;height:120%;object-fit:cover;display:block}
:global(html.motion) .mask{clip-path:inset(100% 0 0 0 round 28px)}
:global(html.motion) .mask img{transform:scale(1.25)}
.name{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px}
.ja{font-size:clamp(44px,5.4vw,84px);font-weight:700;letter-spacing:.04em;line-height:1.1}
.en{font-size:clamp(18px,1.8vw,26px);font-weight:500;color:var(--accent);letter-spacing:.02em}
.school{font-size:clamp(15px,1.4vw,19px);color:#444;margin-top:14px;padding-bottom:28px;border-bottom:1px solid var(--line)}
.list{margin:0}
.list>div{display:grid;grid-template-columns:150px 1fr;gap:20px;align-items:center;padding:22px 0;border-bottom:1px solid var(--line)}
.list dt{font-size:12px;letter-spacing:.2em;color:#6f6a62}
.list dd{margin:0;font-size:16px;font-weight:500}
.chips{display:flex;gap:10px}
.chips span{border:1px solid var(--ink);border-radius:99px;padding:8px 22px;font-weight:700;transition:background .3s,color .3s}
.chips span:hover{background:var(--ink);color:var(--bg)}
.strengths{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:12vh;max-width:1200px}
.strengths>div{border-top:1px solid var(--ink);padding-top:20px}
.k{font-size:12px;color:var(--accent);letter-spacing:.2em}
.strengths h3{font-size:20px;margin:12px 0 10px}
.strengths p{font-size:14px;line-height:1.9;color:#555}
@media(max-width:800px){.profile{grid-template-columns:1fr}.photo{max-width:320px}.list>div{grid-template-columns:1fr;gap:8px}.strengths{grid-template-columns:1fr}}
```

注意: `--muted #9a958c` は明るい背景でコントラスト比が 4.5 に届かない。本文サイズの補足テキストには `#6f6a62` を使う。トークンは変えない。

- [ ] **Step 5: `Works`**（試作 94–107 行と 137–149 行、342 行）。行は普通の `<a>` にして、hover の黒帯・のぞくスクショ・VIEW を CSS で出す。`summary` を作品名の下に出す。

```tsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Works.module.css';

export function Works({ works }: { works: Work[] }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.from(`.${styles.work}`, { yPercent: 60, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: `.${styles.list}`, start: 'top 80%' } });
  }, { scope });

  return (
    <section ref={scope} className="s" id="works">
      <div className="sHead"><span className="no">02</span><h2>SELECTED WORKS</h2></div>
      <div className={styles.list}>
        {works.map((w, i) => (
          <a key={w.slug} href={`/works/${w.slug}`} className={styles.work} data-work-link data-cursor="big">
            <span className={styles.peek} aria-hidden>
              {w.screenshots.slice(0, 3).map((s) => <img key={s.src} src={s.src} alt="" loading="lazy" />)}
            </span>
            <span className={styles.idx}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.title}>
              <h3>{w.title}</h3>
              <span className={`jp ${styles.summary}`}>{w.summary}</span>
            </span>
            <span className={`jp ${styles.cat}`}>{w.label}</span>
            <span className={styles.tech}>{w.stack}</span>
            <span className={styles.go} aria-hidden>VIEW →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
```

```css
/* Works.module.css */
.list{margin:0 calc(var(--pad) * -1);position:relative}
.list::before{content:"";position:absolute;top:0;left:var(--pad);right:var(--pad);height:1px;background:var(--ink)}
.work{display:grid;grid-template-columns:80px 1fr 200px 260px;align-items:center;padding:34px var(--pad);position:relative;overflow:hidden;isolation:isolate}
.work::after{content:"";position:absolute;left:var(--pad);right:var(--pad);bottom:0;height:1px;background:var(--line);transition:opacity .3s}
.work::before{content:"";position:absolute;inset:0;background:var(--ink);transform:scaleY(0);transform-origin:bottom;transition:transform .55s cubic-bezier(.7,0,.2,1);z-index:-1}
.work:hover,.work:focus-visible{color:var(--bg)}
.work:hover::before,.work:focus-visible::before{transform:scaleY(1)}
.work:hover::after{opacity:0}
.idx{font-size:14px;color:var(--muted)}
.title h3{font-size:clamp(32px,5vw,72px);font-weight:700;letter-spacing:-.03em;transition:transform .55s cubic-bezier(.7,0,.2,1)}
.summary{display:block;font-size:14px;color:#6f6a62;margin-top:6px;transition:color .3s,transform .55s cubic-bezier(.7,0,.2,1)}
.work:hover .title h3,.work:hover .summary{transform:translateX(24px)}
.work:hover .summary{color:rgba(244,242,238,.7)}
.cat{font-size:12px;border:1px solid currentColor;border-radius:99px;padding:6px 14px;justify-self:start;transition:opacity .3s}
.tech{font-size:13px;color:var(--muted);text-align:right;transition:opacity .3s,transform .5s cubic-bezier(.7,0,.2,1)}
.work:hover .cat{opacity:0}
.work:hover .tech{opacity:0;transform:translateX(-20px)}
.go{position:absolute;right:var(--pad);top:50%;transform:translate(20px,-50%);opacity:0;font-size:12px;letter-spacing:.2em;transition:.5s cubic-bezier(.7,0,.2,1)}
.work:hover .go,.work:focus-visible .go{opacity:1;transform:translate(0,-50%)}
.peek{position:absolute;left:46%;top:0;bottom:0;display:flex;gap:12px;align-items:flex-start;pointer-events:none;z-index:-1}
.peek img{width:74px;aspect-ratio:9/19.5;object-fit:cover;object-position:top;border-radius:12px;border:3px solid #2a2a2a;transform:translateY(110%);transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.work:hover .peek img{transform:translateY(22px)}
.work:hover .peek img:nth-child(2){transform:translateY(38px);transition-delay:.05s}
.work:hover .peek img:nth-child(3){transform:translateY(54px);transition-delay:.1s}
@media(max-width:800px){.work{grid-template-columns:40px 1fr;padding:28px var(--pad)}.cat,.tech,.peek{display:none}}
```

- [ ] **Step 6: `Skills`**（試作 111–132 行と 133 行のスキル部分、348–354 行）

```tsx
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
    gsap.to(c, { v: total, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: scope.current, start: 'top 70%' },
      onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(c.v)).padStart(2, '0'); } });
    gsap.utils.toArray<HTMLElement>(`.${styles.row}`).forEach((r) => {
      gsap.from(r.querySelector(`.${styles.cat}`), { x: -40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%' } });
      gsap.from(r.querySelectorAll(`.${styles.tile}`), { y: 50, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: r, start: 'top 85%' } });
    });
  }, { scope });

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
```

```css
/* Skills.module.css */
.lead{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-bottom:10vh}
.count{font-size:clamp(72px,11vw,180px);font-weight:800;letter-spacing:-.05em;line-height:.8}
.count small{font-size:.18em;font-weight:500;letter-spacing:.2em;margin-left:12px;color:var(--muted)}
.lead p{font-size:15px;line-height:2;max-width:420px;color:#555}
.row{display:grid;grid-template-columns:300px 1fr;gap:40px;padding:44px 0;border-top:1px solid var(--ink)}
.row:last-child{border-bottom:1px solid var(--ink)}
.k{font-size:12px;color:var(--accent);letter-spacing:.2em}
.cat h3{font-size:clamp(28px,3vw,44px);font-weight:700;letter-spacing:-.03em;margin:8px 0 6px}
.cat :global(.jp){font-size:12px;color:#6f6a62;letter-spacing:.15em}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;list-style:none}
.tile{position:relative;height:100%;background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 16px 16px;min-height:132px;display:flex;flex-direction:column;justify-content:flex-start;gap:18px;overflow:hidden;transition:translate .5s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .5s}
.tile::after{content:"";position:absolute;inset:0;background:radial-gradient(220px circle at var(--mx,50%) var(--my,50%),rgba(255,90,54,.14),transparent 60%);opacity:0;transition:opacity .3s;pointer-events:none}
.tile:hover{translate:0 -6px;border-color:var(--ink);box-shadow:0 18px 40px rgba(0,0,0,.08)}
.tile:hover::after{opacity:1}
.tile img{width:34px;height:34px;object-fit:contain;filter:grayscale(1) contrast(1.1);opacity:.75;transition:filter .4s,opacity .4s,transform .5s cubic-bezier(.2,.8,.2,1)}
.tile:hover img{filter:none;opacity:1;transform:scale(1.12) rotate(-6deg)}
.mono{width:34px;height:34px;display:grid;place-items:center;border-radius:8px;background:#777;color:#fff;font-size:16px;opacity:.75;transition:transform .5s cubic-bezier(.2,.8,.2,1),background .4s,opacity .4s}
.tile:hover .mono{background:var(--c,var(--accent));opacity:1;transform:scale(1.12) rotate(-6deg)}
.nm{font-size:16px;font-weight:700;letter-spacing:-.01em}
.badgeMain{font-size:9px;letter-spacing:.15em;color:#fff;background:var(--accent);padding:2px 6px;border-radius:99px;margin-left:8px;vertical-align:middle}
.use{font-size:11px;color:#6f6a62;margin-top:4px;line-height:1.5;min-height:1.5em}
.use b{color:var(--accent);font-weight:500}
@media(max-width:800px){.row{grid-template-columns:1fr}.lead{flex-direction:column;align-items:flex-start}}
```

- [ ] **Step 7: `Experience`**（試作 196–203 行、343 行）。各項目は `<li className="reveal">`。reveal のアニメーションは About と同じ書き方で、このコンポーネントの中に書く。

```tsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { TimelineItem } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Experience.module.css';

export function Experience({ items }: { items: TimelineItem[] }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.to(`.${styles.bar} i`, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: `.${styles.tl}`, start: 'top 70%', end: 'bottom 70%', scrub: true } });
    gsap.utils.toArray<HTMLElement>(`.${styles.ev}`).forEach((el) =>
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  }, { scope });

  return (
    <section ref={scope} className="s" id="experience">
      <div className="sHead"><span className="no">04</span><h2>EXPERIENCE</h2></div>
      <div className={styles.tl}>
        <div className={styles.bar} aria-hidden><i /></div>
        <ol className={styles.ol}>
          {items.map((t) => (
            <li key={t.order} className={`reveal ${styles.ev}`}>
              <span className={styles.d}>{t.date}</span>
              <h3 className="jp">{t.title}</h3>
              <p className="jp">{t.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
```

```css
/* Experience.module.css */
.tl{position:relative;max-width:900px;margin-left:12vw}
.ol{list-style:none}
.bar{position:absolute;left:0;top:0;width:1px;height:100%;background:var(--line)}
.bar i{position:absolute;left:0;top:0;width:1px;height:100%;background:var(--ink);transform-origin:top}
:global(html.motion) .bar i{transform:scaleY(0)}
.ev{padding:0 0 9vh 48px;position:relative}
.ev::before{content:"";position:absolute;left:-5px;top:8px;width:11px;height:11px;border-radius:50%;background:var(--bg);border:1px solid var(--ink)}
.d{font-size:14px;color:var(--accent);letter-spacing:.15em}
.ev h3{font-size:24px;margin:8px 0}
.ev p{font-size:14px;color:#555;line-height:1.8}
@media(max-width:800px){.tl{margin-left:0}.ev h3{font-size:19px}}
```

- [ ] **Step 8: `Contact`**（試作 206–210 行、344 行、366–368 行）

```tsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Profile } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './Contact.module.css';

export function Contact({ profile }: { profile: Profile }) {
  const scope = useRef<HTMLElement>(null);
  const mag = useRef<HTMLAnchorElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.from(`.${styles.big}`, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: scope.current, start: 'top 60%' } });
  }, { scope });

  const move = (e: React.MouseEvent) => {
    if (!prefersMotion() || !mag.current) return;
    const r = mag.current.getBoundingClientRect();
    gsap.to(mag.current, { x: (e.clientX - r.left - r.width / 2) * 0.4, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
  };
  const leave = () => mag.current && gsap.to(mag.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' });

  return (
    <section ref={scope} className={styles.contact} id="contact">
      <h2 className="srOnly">CONTACT</h2>
      <p className={styles.big}>Let&apos;s talk.</p>
      <p className={`jp ${styles.lead}`}>インターン・選考のご連絡、作品へのご質問など、お気軽にどうぞ。</p>
      <div className={styles.row}>
        <div className={styles.links}>
          <a href={profile.github} target="_blank" rel="noopener">GITHUB ↗</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <a ref={mag} className={styles.mag} href={`mailto:${profile.email}`} onMouseMove={move} onMouseLeave={leave} data-cursor="big">MAIL ME</a>
      </div>
    </section>
  );
}
```

```css
/* Contact.module.css */
.contact{position:relative;z-index:1;min-height:100vh;display:flex;flex-direction:column;justify-content:center;background:var(--ink);color:var(--bg);padding:12vh var(--pad)}
.big{font-size:13vw;font-weight:800;letter-spacing:-.05em;line-height:.9}
.lead{margin-top:4vh;font-size:15px;color:#bdb8af}
.row{display:flex;flex-wrap:wrap;gap:32px;justify-content:space-between;align-items:center;margin-top:8vh}
.links{display:flex;flex-wrap:wrap;gap:32px;font-size:14px;letter-spacing:.2em}
.links a:hover{color:var(--accent)}
.mag{display:inline-flex;align-items:center;justify-content:center;width:180px;height:180px;border-radius:50%;background:var(--accent);color:#fff;font-size:14px;letter-spacing:.2em}
@media(max-width:800px){.mag{width:140px;height:140px}}
```

注意: E2E の見出しテストは h2 の 4 つ（ABOUT / SELECTED WORKS / SKILLS / EXPERIENCE）を確認する。Contact の h2 はスクリーンリーダー向け（srOnly）。

- [ ] **Step 9: `src/app/page.tsx` を本実装にする**

```tsx
import { getLastUpdated, getProfile, getTimeline, getWorks } from '@/lib/content';
import { skills } from '@/content/skills';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Works } from '@/components/sections/Works';
import { Skills } from '@/components/sections/Skills';
import { Experience } from '@/components/sections/Experience';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';

export default async function Home() {
  const [profile, works, timeline, updated] = await Promise.all([getProfile(), getWorks(), getTimeline(), getLastUpdated()]);
  return (
    <>
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Works works={works} />
        <Skills groups={skills} />
        <Experience items={timeline} />
        <Contact profile={profile} />
      </main>
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
```

- [ ] **Step 10: テストを通す**

Run: `npx playwright test && npm run lint && npm run typecheck`
Expected: 全件 PASS

- [ ] **Step 11: 見た目を試作と比べる**

`npm run dev` を起動する。Playwright のスクリーンショット（1440×900 と 390×844）を、試作 `docs/prototype/rich-d-v10.html` と見比べる（試作は `python3 -m http.server` で開き、画像パスは `/files/` を読み替える）。各セクションの余白・文字サイズ・hover が同じになっていることを確認する。

- [ ] **Step 12: コミットする**

```bash
git add -A && git commit -m "feat: build home page sections from prototype"
```

---

### Task 5: 作品詳細ページ・ページ遷移・404

**Files:**
- Create: `src/app/works/[slug]/page.tsx`, `src/components/work/WorkDetail.tsx`, `src/components/work/WorkDetail.module.css`, `src/components/layout/PageTransition.tsx`, `src/components/layout/PageTransition.module.css`, `src/app/not-found.tsx`
- Modify: `src/app/layout.tsx`
- Test: `e2e/work.spec.ts`

**Interfaces:**
- Consumes: `getWorks`, `getWork`, `getNextWork`, `getLastUpdated`, `getProfile`
- Produces: `PageTransition` は `[data-work-link]` と `[data-transition]` が付いたリンクのクリックを横取りし、黒幕ワイプ → `router.push` → 遷移後にワイプを抜く。`WorkDetail({ work, index, next })`

- [ ] **Step 1: 失敗する E2E を書く**

```ts
// e2e/work.spec.ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('Works の行から recolle の詳細へ移り、Challenges が見える', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-work-link][href="/works/recolle"]').click();
  await expect(page).toHaveURL(/\/works\/recolle$/);
  await expect(page.getByRole('heading', { level: 1, name: 'recolle' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'CHALLENGES' })).toBeVisible();
  await expect(page.getByText('ライブや映画の「感動」を、チケットと一緒に残せるアプリ')).toBeVisible();
});

test('/works/beercheers を直接開けて、NEXT PROJECT で nostargia へ', async ({ page }) => {
  await page.goto('/works/beercheers');
  await expect(page.getByRole('heading', { level: 1, name: 'beercheers' })).toBeVisible();
  await page.getByRole('link', { name: /NEXT PROJECT/ }).click();
  await expect(page).toHaveURL(/\/works\/nostargia$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Nostargia' })).toBeVisible();
});

test('CLOSE とブラウザバックでトップの Works に戻る', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-work-link][href="/works/forest"]').click();
  await expect(page).toHaveURL(/\/works\/forest$/);
  await page.getByRole('link', { name: /CLOSE/ }).click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.locator('#works')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/\/works\/forest$/);
});

test('リンクのない作品では LINKS セクションを出さない', async ({ page }) => {
  await page.goto('/works/forest');
  await expect(page.getByRole('heading', { name: 'CHALLENGES' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'LINKS' })).toHaveCount(0);
});

test('存在しない slug は 404', async ({ page }) => {
  const res = await page.goto('/works/unknown');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('ページが見つかりません')).toBeVisible();
});

test('キーボードだけで作品を開ける', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('[data-work-link][href="/works/nostargia"]');
  await row.focus();
  await expect(row).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/works\/nostargia$/);
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npx playwright test e2e/work.spec.ts`
Expected: FAIL

- [ ] **Step 3: `PageTransition.tsx`**（試作 152 行・427–441 行のワイプ部分）

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { prefersMotion } from '@/lib/motion';
import styles from './PageTransition.module.css';

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const wipe = useRef<HTMLDivElement>(null);
  const pending = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-work-link], a[data-transition]');
      if (!a) return;
      const href = a.getAttribute('href')!;
      e.preventDefault();
      if (!prefersMotion() || !wipe.current) { router.push(href); return; }
      pending.current = true;
      gsap.timeline()
        .set(wipe.current, { transformOrigin: 'bottom' })
        .to(wipe.current, { scaleY: 1, duration: 0.6, ease: 'expo.inOut' })
        .add(() => router.push(href));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [router]);

  useEffect(() => {
    if (!pending.current || !wipe.current) return;
    pending.current = false;
    gsap.timeline()
      .set(wipe.current, { transformOrigin: 'top' })
      .to(wipe.current, { scaleY: 0, duration: 0.7, ease: 'expo.inOut', delay: 0.05 });
  }, [pathname]);

  return <div ref={wipe} className={styles.wipe} aria-hidden />;
}
```

```css
/* PageTransition.module.css */
.wipe{position:fixed;inset:0;z-index:60;background:var(--ink);transform:scaleY(0);transform-origin:bottom;pointer-events:none}
```

`layout.tsx` の `<SmoothScroll>` の中、`{children}` の後ろに `<PageTransition />` を置く。

注意: `/#works` に戻るときのハッシュ位置へのスクロールは、Task 3 の `SmoothScroll` がパス変更時に処理する。

- [ ] **Step 4: `WorkDetail.tsx`**（試作 153–193 行、410–425 行、434–435 行）

```tsx
'use client';
import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/content/types';
import { prefersMotion } from '@/lib/motion';
import styles from './WorkDetail.module.css';

export function WorkDetail({ work, index, next }: { work: Work; index: number; next: Work }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!prefersMotion()) return;
    gsap.timeline({ delay: 0.35 })
      .from(`.${styles.h1} .${styles.ch}`, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.035 })
      .from(`.${styles.cat}, .${styles.sub}, .${styles.meta} > div`, { opacity: 0, y: 20, duration: 0.8, stagger: 0.05 }, '<.1');
    gsap.utils.toArray<HTMLElement>(`.${styles.sec}, .${styles.chal}, .${styles.ph}`).forEach((el) =>
      gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  }, { scope, dependencies: [work.slug] });

  let n = 0;
  const no = () => String(++n).padStart(2, '0');

  return (
    <main ref={scope} className={styles.detail}>
      <div className={styles.bar}>
        <span>WORKS / {String(index + 1).padStart(2, '0')}</span>
        <Link href="/#works" className={styles.close} data-cursor="big">CLOSE ✕</Link>
      </div>
      <header className={styles.hero}>
        <div className={`jp ${styles.cat}`}>{work.category}</div>
        <h1 className={styles.h1} aria-label={work.title}>
          <span aria-hidden>{[...work.title].map((c, i) => <span key={i} className={styles.ch}>{c}</span>)}</span>
        </h1>
        <p className={`jp ${styles.sub}`}>{work.summary}</p>
      </header>
      <dl className={styles.meta}>
        {work.meta.map((m) => <div key={m.label}><dt className={styles.k}>{m.label}</dt><dd className={`jp ${styles.v}`}>{m.value}</dd></div>)}
      </dl>
      {work.screenshots.length > 0 && (
        <div className={styles.gal}>
          {work.screenshots.map((s) => <div key={s.src} className={styles.ph}><img src={s.src} alt={s.alt} loading="lazy" /></div>)}
        </div>
      )}
      <section className={styles.sec}>
        <h2><span>{no()}</span>OVERVIEW</h2>
        <div>
          {work.overview.split('\n').map((p, i) => <p key={i} className={`jp ${styles.body}`}>{p}</p>)}
          {work.numbers.length > 0 && (
            <dl className={styles.nums}>{work.numbers.map((x) => <div key={x.label}><dt>{x.value}</dt><dd className="jp">{x.label}</dd></div>)}</dl>
          )}
        </div>
      </section>
      <section className={styles.sec}>
        <h2><span>{no()}</span>TECH</h2>
        <ul className={styles.tags}>{work.tech.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
      {work.challenges.length > 0 && (
        <section className={styles.sec}>
          <h2><span>{no()}</span>CHALLENGES</h2>
          <div className={styles.chList}>
            {work.challenges.map((c, i) => (
              <article key={c.title} className={styles.chal}>
                <span className={styles.n}>0{i + 1}</span>
                <h3 className="jp">{c.title}</h3>
                <div><div className={styles.lb}>PROBLEM</div><p className="jp">{c.problem}</p></div>
                <div><div className={styles.lb}>SOLUTION</div><p className="jp">{c.solution}</p></div>
              </article>
            ))}
          </div>
        </section>
      )}
      {work.links.length > 0 && (
        <section className={styles.sec}>
          <h2><span>{no()}</span>LINKS</h2>
          <div className={styles.links}>{work.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener">{l.label}</a>)}</div>
        </section>
      )}
      <a href={`/works/${next.slug}`} className={styles.next} data-transition data-cursor="big">
        <span className={styles.nk}>NEXT PROJECT</span>
        <span className={styles.nt}>{next.title}</span>
      </a>
    </main>
  );
}
```

```css
/* WorkDetail.module.css */
.detail{position:relative;z-index:1}
.bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:18px var(--pad);background:rgba(244,242,238,.8);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font-size:12px;letter-spacing:.2em}
.close{border:1px solid var(--ink);border-radius:99px;padding:10px 18px;font:500 12px/1 var(--font-en);letter-spacing:.2em;transition:background .3s,color .3s}
.close:hover{background:var(--ink);color:var(--bg)}
.hero{padding:10vh var(--pad) 6vh}
.cat{font-size:13px;color:var(--accent);letter-spacing:.15em}
.h1{font-size:clamp(64px,12vw,200px);font-weight:800;letter-spacing:-.05em;line-height:.9;margin:2vh 0;overflow:hidden}
.ch{display:inline-block}
.sub{font-size:clamp(16px,1.6vw,22px);font-weight:500}
.meta{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;padding:0 var(--pad) 8vh}
.meta>div{border-top:1px solid var(--ink);padding-top:14px}
.k{font-size:11px;letter-spacing:.25em;color:#6f6a62}
.v{font-size:15px;font-weight:500;margin-top:8px;line-height:1.6}
.gal{display:flex;gap:28px;padding:4vh var(--pad) 10vh;overflow-x:auto;scrollbar-width:none}
.gal::-webkit-scrollbar{display:none}
.ph{flex:0 0 auto;width:min(260px,60vw);aspect-ratio:9/19.5;border-radius:32px;overflow:hidden;background:#000;border:6px solid #111;box-shadow:0 30px 60px rgba(0,0,0,.18);transition:translate .6s cubic-bezier(.2,.8,.2,1)}
.ph:nth-child(even){margin-top:60px}
.ph:hover{translate:0 -10px}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.sec{display:grid;grid-template-columns:300px 1fr;gap:40px;padding:8vh var(--pad);border-top:1px solid var(--line)}
.sec h2{font-size:12px;letter-spacing:.3em;font-weight:500}
.sec h2 span{color:var(--accent);margin-right:12px}
.body{font-size:17px;line-height:2;max-width:820px}
.nums{display:flex;gap:56px;flex-wrap:wrap;margin-top:28px}
.nums dt{font:800 56px/1 var(--font-en);letter-spacing:-.04em}
.nums dd{font-size:12px;color:#6f6a62}
.tags{display:flex;flex-wrap:wrap;gap:10px;list-style:none}
.tags li{border:1px solid var(--ink);border-radius:99px;padding:8px 16px;font-size:14px}
.chList{display:grid;gap:16px;max-width:900px}
.chal{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px 30px;display:grid;grid-template-columns:56px 1fr;gap:6px 20px}
.n{font:800 32px/1 var(--font-en);color:var(--accent);grid-row:span 3}
.chal h3{font-size:19px;line-height:1.5}
.lb{font-size:11px;letter-spacing:.2em;color:#6f6a62;margin-top:10px}
.chal p{font-size:15px;line-height:1.9;color:#333}
.links{display:flex;gap:14px;flex-wrap:wrap}
.links a{display:inline-flex;gap:10px;align-items:center;background:var(--ink);color:var(--bg);border-radius:99px;padding:14px 24px;font-size:13px;letter-spacing:.15em}
.next{display:block;background:var(--ink);color:var(--bg);padding:14vh var(--pad);position:relative;overflow:hidden}
.nk{display:block;font-size:12px;letter-spacing:.3em;color:var(--muted)}
.nt{display:block;font-size:clamp(56px,10vw,160px);font-weight:800;letter-spacing:-.05em;line-height:1;margin-top:2vh;transition:transform .6s cubic-bezier(.7,0,.2,1)}
.nt::after{content:" →";color:var(--accent)}
.next:hover .nt{transform:translateX(30px)}
@media(max-width:800px){.meta{grid-template-columns:1fr 1fr}.sec{grid-template-columns:1fr;gap:20px}.chal{grid-template-columns:1fr;padding:22px}.n{grid-row:auto}}
```

- [ ] **Step 5: `src/app/works/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLastUpdated, getNextWork, getProfile, getWorks } from '@/lib/content';
import { WorkDetail } from '@/components/work/WorkDetail';
import { Footer } from '@/components/layout/Footer';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getWorks()).map((w) => ({ slug: w.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = (await getWorks()).find((w) => w.slug === slug);
  return work ? { title: `${work.title} — Minato Ishida`, description: work.summary } : {};
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const works = await getWorks();
  const index = works.findIndex((w) => w.slug === slug);
  if (index < 0) notFound();
  const [profile, updated] = await Promise.all([getProfile(), getLastUpdated()]);
  return (
    <>
      <WorkDetail work={works[index]} index={index} next={getNextWork(works, slug)} />
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
```

- [ ] **Step 6: `src/app/not-found.tsx`**

```tsx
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
```

- [ ] **Step 7: テストを通す**

Run: `npx playwright test && npm run lint && npm run typecheck`
Expected: 全件 PASS。`serve` で `/works/unknown` が 404 にならない場合は、`out/404.html` があるかを確認する（Next の export は 404.html を出力する。`serve` はそれを 404 で返す）

- [ ] **Step 8: コミットする**

```bash
git add -A && git commit -m "feat: add work detail pages, wipe transition and 404"
```

---

### Task 6: 3D 背景（Particles：球 → スマホ → ブラウザ）

**Files:**
- Create: `src/components/three/shapes.ts`, `src/lib/scrollProgress.ts`, `src/components/three/ParticleMorph.tsx`, `src/components/three/SceneCanvas.tsx`, `src/components/three/ThreeBackground.tsx`, `src/components/three/three.module.css`
- Modify: `src/app/layout.tsx`
- Test: `tests/unit/shapes.test.ts`, `tests/unit/scrollProgress.test.ts`, `e2e/three.spec.ts`

**Interfaces:**
- Produces:

```ts
// shapes.ts
export const COUNT = 2400;
export function mulberry32(seed: number): () => number;
export function createShapes(n?: number, rand?: () => number): { sphere: Float32Array; phone: Float32Array; web: Float32Array; colors: Float32Array };
export function morphState(p: number): { from: 'sphere' | 'phone'; to: 'phone' | 'web'; f: number };
// scrollProgress.ts
export type Key = [p: number, x: number, y: number, s: number];
export const KEYS: Key[];
export function at(p: number): [number, number, number, number];
export function targetOpacity(o: { overText: boolean; narrow: boolean; p: number; detail: boolean }): number;
export function scrollProgress(): number; // 0..1
```

- [ ] **Step 1: 失敗する単体テストを書く**

```ts
// tests/unit/shapes.test.ts
import { describe, it, expect } from 'vitest';
import { createShapes, morphState, mulberry32 } from '@/components/three/shapes';

const pts = (a: Float32Array) => Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);

describe('createShapes', () => {
  const s = createShapes(500, mulberry32(1));
  it('all arrays have n*3 entries', () => {
    for (const a of [s.sphere, s.phone, s.web, s.colors]) expect(a.length).toBe(1500);
  });
  it('sphere points lie on radius 1.7', () => {
    for (const [x, y, z] of pts(s.sphere)) expect(Math.hypot(x, y, z)).toBeCloseTo(1.7, 5);
  });
  it('phone fits in 1.05 x 2.15 box', () => {
    for (const [x, y] of pts(s.phone)) { expect(Math.abs(x)).toBeLessThanOrEqual(1.0501); expect(Math.abs(y)).toBeLessThanOrEqual(2.1501); }
  });
  it('browser fits in 2.4 x 1.5 box', () => {
    for (const [x, y] of pts(s.web)) { expect(Math.abs(x)).toBeLessThanOrEqual(2.4001); expect(Math.abs(y)).toBeLessThanOrEqual(1.5001); }
  });
  it('is deterministic for a seed', () => {
    expect(createShapes(10, mulberry32(7)).phone).toEqual(createShapes(10, mulberry32(7)).phone);
  });
});

describe('morphState', () => {
  it('starts as sphere', () => expect(morphState(0)).toEqual({ from: 'sphere', to: 'phone', f: 0 }));
  it('is phone by p=.25', () => expect(morphState(0.249).f).toBeCloseTo(1, 1));
  it('phone holds until .42', () => expect(morphState(0.3)).toEqual({ from: 'phone', to: 'web', f: 0 }));
  it('is browser after .6', () => expect(morphState(0.7)).toEqual({ from: 'phone', to: 'web', f: 1 }));
});
```

```ts
// tests/unit/scrollProgress.test.ts
import { describe, it, expect } from 'vitest';
import { at, KEYS, targetOpacity } from '@/lib/scrollProgress';

describe('at', () => {
  it('returns first key at 0 and last key past the end', () => {
    expect(at(0)).toEqual(KEYS[0]);
    expect(at(1)).toEqual(KEYS[KEYS.length - 1]);
  });
  it('hits keys exactly', () => expect(at(0.38)[1]).toBeCloseTo(0));
  it('eases between keys (midpoint is average)', () => expect(at(0.09)[1]).toBeCloseTo((1.9 + 2.2) / 2));
});

describe('targetOpacity', () => {
  it('is 1 by default', () => expect(targetOpacity({ overText: false, narrow: false, p: 0.3, detail: false })).toBe(1));
  it('dims behind text', () => expect(targetOpacity({ overText: true, narrow: false, p: 0.3, detail: false })).toBe(0.18));
  it('dims on narrow screens', () => expect(targetOpacity({ overText: false, narrow: true, p: 0.3, detail: false })).toBe(0.35));
  it('fades out at the end (contact)', () => expect(targetOpacity({ overText: false, narrow: false, p: 1, detail: false })).toBe(0));
  it('is subtle on detail pages', () => expect(targetOpacity({ overText: false, narrow: false, p: 1, detail: true })).toBe(0.5));
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npm test`
Expected: FAIL（モジュールが見つからない）

- [ ] **Step 3: `shapes.ts`**（試作 480–503 行と 508–509 行を純関数にする）

```ts
export const COUNT = 2400;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createShapes(n = COUNT, rand: () => number = Math.random) {
  const sphere = new Float32Array(n * 3), phone = new Float32Array(n * 3), web = new Float32Array(n * 3), colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1), r = 1.7;
    sphere.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3);

    const W = 1.05, H = 2.15, k = rand();
    let x: number, y: number;
    if (k < 0.55) {
      const per = rand() * 2 * (W + H) * 2;
      const q = per % (2 * (W + H));
      if (q < 2 * W) { x = -W + q; y = H; } else { x = W; y = H - (q - 2 * W); }
      if (per > 2 * (W + H)) { x = -x; y = -y; }
    } else if (k < 0.6) { x = (rand() - 0.5) * 0.6; y = H - 0.15; }
    else { x = (Math.round((rand() - 0.5) * 8) / 8) * W * 1.6; y = (Math.round((rand() - 0.5) * 14) / 14) * H * 1.7; }
    phone.set([x, y, (rand() - 0.5) * 0.05], i * 3);

    const BW = 2.4, BH = 1.5, k2 = rand();
    if (k2 < 0.4) {
      const per = rand() * 4;
      if (per < 1) { x = -BW + per * 2 * BW; y = BH; }
      else if (per < 2) { x = BW; y = BH - (per - 1) * 2 * BH; }
      else if (per < 3) { x = BW - (per - 2) * 2 * BW; y = -BH; }
      else { x = -BW; y = -BH + (per - 3) * 2 * BH; }
    } else if (k2 < 0.55) { x = -BW + rand() * 2 * BW; y = BH - 0.3; }
    else if (k2 < 0.62) { const c = Math.floor(rand() * 3); x = -BW + 0.2 + c * 0.18 + (rand() - 0.5) * 0.05; y = BH - 0.15 + (rand() - 0.5) * 0.05; }
    else { const col = Math.floor(rand() * 3); x = -BW + 0.3 + col * 1.55 + rand() * 1.25; y = BH - 0.6 - rand() * 1.9 * (col === 0 ? 0.4 : 1); }
    web.set([x, y, (rand() - 0.5) * 0.05], i * 3);

    colors.set(rand() < 0.12 ? [1, 0.35, 0.21] : [0.07, 0.07, 0.07], i * 3);
  }
  return { sphere, phone, web, colors };
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function morphState(p: number) {
  if (p < 0.25) return { from: 'sphere', to: 'phone', f: smooth(clamp01((p - 0.08) / 0.17)) } as const;
  return { from: 'phone', to: 'web', f: smooth(clamp01((p - 0.42) / 0.18)) } as const;
}
```

注意: 試作の phone の外周は、左辺を描く分岐の座標が箱の外に出ることがあった（`x=-W; y=-H+(q-2W-2H)` は q の範囲上、到達しない）。ここでは上辺と右辺を描き、反転して下辺と左辺にする形に整理した。テストで箱の中に収まることを確認する。

- [ ] **Step 4: `scrollProgress.ts`**（試作 536–544 行・551 行・563–564 行）

```ts
export type Key = [p: number, x: number, y: number, s: number];

export const KEYS: Key[] = [
  [0, 1.9, 0.5, 1.0],    // hero
  [0.18, 2.2, 0, 1.05],  // about
  [0.38, 0, 0, 0.85],    // works: 中央
  [0.55, 2.6, 0.6, 0.6], // skills: 右上小
  [0.75, 2.4, 0, 0.6],   // experience
  [0.95, 2.4, -0.3, 0.9],// contact
];

export function at(p: number): Key {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (p <= b[0]) {
      const f = Math.max(0, (p - a[0]) / (b[0] - a[0]));
      const s = f * f * (3 - 2 * f);
      return a.map((v, j) => v + (b[j] - v) * s) as Key;
    }
  }
  return KEYS[KEYS.length - 1];
}

export function targetOpacity({ overText, narrow, p, detail }: { overText: boolean; narrow: boolean; p: number; detail: boolean }) {
  if (detail) return 0.5;
  const base = overText ? 0.18 : narrow ? 0.35 : 1;
  return base * (p > 0.9 ? Math.max(0, 1 - (p - 0.9) * 12) : 1);
}

export function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}
```

注意: テスト `at(0)` は `KEYS[0]` と等しいことを期待している。`at(0)` は最初の区間の f=0 で `KEYS[0]` の値を返す。

- [ ] **Step 5: 単体テストが通ることを確認する**

Run: `npm test`
Expected: PASS

- [ ] **Step 6: `ParticleMorph.tsx`**（試作 546–566 行）

```tsx
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createShapes, morphState, mulberry32 } from './shapes';
import { at, scrollProgress, targetOpacity } from '@/lib/scrollProgress';

type Props = { detail: boolean; animate: boolean; wrap: React.RefObject<HTMLDivElement | null> };

export function ParticleMorph({ detail, animate, wrap }: Props) {
  const shapes = useMemo(() => createShapes(undefined, mulberry32(329)), []);
  const positions = useMemo(() => new Float32Array(shapes.sphere), [shapes]);
  const group = useRef<THREE.Group>(null);
  const geo = useRef<THREE.BufferGeometry>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const sm = useRef({ x: 0, y: 0, px: 1.9, py: 0.5, s: 1, o: 1 });

  useFrame(({ clock, pointer, size }) => {
    if (!group.current || !geo.current) return;
    const t = clock.getElapsedTime();
    const narrow = size.width < 800;
    const p = detail ? 0 : scrollProgress();
    const [, tx, ty, ts] = detail ? [0, 2.6, 1.2, 0.45] : at(p);
    const k = animate ? 0.06 : 1;
    const s = sm.current;
    mouse.current = { x: pointer.x / 2, y: -pointer.y / 2 };
    s.px += ((narrow ? 0 : tx) - s.px) * k;
    s.py += ((narrow ? 1.3 : ty) - s.py) * k;
    s.s += (ts - s.s) * k;
    s.x += (mouse.current.x - s.x) * 0.05;
    s.y += (mouse.current.y - s.y) * 0.05;
    group.current.position.set(s.px, s.py + (animate ? Math.sin(t * 0.8) * 0.08 : 0), 0);
    group.current.scale.setScalar(s.s);
    group.current.rotation.y = animate ? s.x * 0.5 + Math.sin(t * 0.5) * 0.15 : 0;
    group.current.rotation.x = animate ? s.y * 0.6 : 0;

    if (animate && !detail) {
      const m = morphState(p);
      const a = shapes[m.from], b = shapes[m.to];
      for (let i = 0; i < positions.length; i++) {
        const wob = m.from === 'sphere' ? Math.sin(t * 1.5 + i) * 0.015 * (1 - m.f) : 0;
        positions[i] = a[i] + (b[i] - a[i]) * m.f + wob;
      }
      geo.current.attributes.position.needsUpdate = true;
    }

    const overText = ['about', 'skills'].some((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return !!r && r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
    });
    s.o += (targetOpacity({ overText, narrow, p, detail }) - s.o) * (animate ? 0.08 : 1);
    if (wrap.current) wrap.current.style.opacity = String(s.o);
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[shapes.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.035} vertexColors />
      </points>
    </group>
  );
}
```

- [ ] **Step 7: `SceneCanvas.tsx`・`ThreeBackground.tsx`・`three.module.css`**

```tsx
// SceneCanvas.tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { ParticleMorph } from './ParticleMorph';
import { prefersMotion } from '@/lib/motion';
import styles from './three.module.css';

export default function SceneCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [animate, setAnimate] = useState(true);
  useEffect(() => setAnimate(prefersMotion()), []);
  return (
    <div ref={wrap} className={styles.wrap} aria-hidden data-testid="scene">
      <Canvas camera={{ fov: 35, position: [0, 0, 9] }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} frameloop={animate ? 'always' : 'demand'}>
        <ParticleMorph detail={pathname.startsWith('/works/')} animate={animate} wrap={wrap} />
      </Canvas>
    </div>
  );
}
```

```tsx
// ThreeBackground.tsx
'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function ThreeBackground() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(hasWebGL()), []);
  return ok ? <SceneCanvas /> : null;
}
```

```css
/* three.module.css */
.wrap{position:fixed;inset:0;z-index:0;pointer-events:none}
```

`layout.tsx` の `<Loader />` の後ろに `<ThreeBackground />` を置く。

注意: reduced motion では `frameloop='demand'` なので、描画は最初の 1 フレームとリサイズ時だけになる。スクロールに応じた不透明度は変わらないが、静止表示で読める位置（球・右側・不透明度 1、狭い画面では 0.35）に置かれる。仕様どおり。

- [ ] **Step 8: E2E を書く**

```ts
// e2e/three.spec.ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('3D キャンバスが出て、スクロールしてもエラーがない', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  for (const id of ['about', 'works', 'skills', 'experience', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
  expect(errors).toEqual([]);
});

test('3D は本文のクリックを邪魔しない', async ({ page }) => {
  await page.goto('/');
  await page.locator('#works').scrollIntoViewIfNeeded();
  await page.locator('[data-work-link][href="/works/recolle"]').click();
  await expect(page).toHaveURL(/\/works\/recolle$/);
});
```

- [ ] **Step 9: 全テストを通す**

Run: `npm test && npx playwright test && npm run lint && npm run typecheck`
Expected: PASS

- [ ] **Step 10: 目で確認する**

`npm run dev` を起動して、次を確認する。
- Hero では右に球がある
- About でスマホの形になり、薄くなる
- Works では中央でブラウザの形になる
- Skills では右上で小さく薄くなる
- Contact で消える
- 詳細ページでは右上に小さな球が出る

- [ ] **Step 11: コミットする**

```bash
git add -A && git commit -m "feat: add particle morph 3D background"
```

---

### Task 7: 公開できる品質にして、GitHub と Vercel に出す

**Files:**
- Create: `src/app/opengraph-image.tsx`, `src/app/icon.svg`, `README.md`
- Modify: `src/app/layout.tsx`（metadata）
- Test: `e2e/meta.spec.ts`

- [ ] **Step 1: 失敗する E2E を書く**

```ts
// e2e/meta.spec.ts
import { test, expect } from '@playwright/test';

test('OGP・favicon・説明文がある', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /opengraph-image/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /ポートフォリオ/);
  await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  const res = await request.get(new URL(og!).pathname);
  expect(res.status()).toBe(200);
});

test('画像にはすべて alt 属性がある', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('img:not([alt])').count()).toBe(0);
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npx playwright test e2e/meta.spec.ts`
Expected: FAIL

- [ ] **Step 3: `layout.tsx` の metadata を拡張する**

```ts
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100'),
  title: 'Minato Ishida — Mobile & Web Engineer',
  description: 'HAL東京 高度情報学科 石田 湊のポートフォリオ。Flutter / Swift / React で作ったアプリを紹介しています。',
  openGraph: { type: 'website', locale: 'ja_JP', siteName: 'Minato Ishida Portfolio' },
  twitter: { card: 'summary_large_image' },
};
```

- [ ] **Step 4: `src/app/opengraph-image.tsx` と `src/app/icon.svg`**

```tsx
import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const alt = 'Minato Ishida — Mobile & Web Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#f4f2ee', color: '#111', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, letterSpacing: 8 }}>
          <div style={{ width: 60, height: 2, background: '#ff5a36' }} />MOBILE &amp; WEB ENGINEER
        </div>
        <div style={{ fontSize: 170, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6, marginTop: 24 }}>Minato</div>
        <div style={{ fontSize: 170, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6, paddingLeft: 140 }}>Ishida</div>
      </div>
    ),
    size,
  );
}
```

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#111"/><text x="32" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="26" fill="#f4f2ee">MI</text><circle cx="50" cy="40" r="4" fill="#ff5a36"/></svg>
```

- [ ] **Step 5: `README.md`**

````markdown
# Minato Ishida — Portfolio

就活用ポートフォリオ（HAL東京 課題）。Next.js 16 + React Three Fiber + GSAP、コンテンツは microCMS。

## 開発

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 単体テスト（Vitest）
npm run e2e        # E2E（Playwright。ビルドしてから out/ を配信）
```

## コンテンツの更新

- 作品・経歴・プロフィールは microCMS の管理画面で編集する（手順: `docs/cms.md`）
- 環境変数（`.env.local`）がなければ `src/content/*.ts` のデータで動く
- Skills は `src/content/skills.ts` を直接編集する

## 設計

- 仕様: `docs/superpowers/specs/2026-12-07-portfolio-design.md`
- 実装計画: `docs/superpowers/plans/2026-12-10-portfolio-site.md`
- 試作: `docs/prototype/rich-d-v10.html`
````

- [ ] **Step 6: テストと全チェックを通す**

Run: `npm test && npx playwright test && npm run lint && npm run typecheck`
Expected: PASS

- [ ] **Step 7: コミットして GitHub に push する**

```bash
git add -A && git commit -m "feat: add OGP image, favicon, metadata and README"
gh repo create mn329/portfolio --public --source=. --remote=origin --description "Minato Ishida portfolio (Next.js + R3F + microCMS)"
git push -u origin main
```

Expected: `https://github.com/mn329/portfolio` に main が表示される。push する前に `git ls-files | grep -iE 'dmm|fuller|classmethod|\.env'` が空であることを確認する。

- [ ] **Step 8: Vercel に接続する（ユーザー操作）**

ユーザーに次の操作を頼み、終わったら公開 URL を教えてもらう。
1. https://vercel.com/new で GitHub の `mn329/portfolio` を Import する（Framework は Next.js のまま。Build Command と Output は既定値のまま）
2. Environment Variables に `NEXT_PUBLIC_SITE_URL=https://<プロジェクト名>.vercel.app` を入れて Deploy する

公開 URL で、トップ・`/works/recolle`・`/works/unknown`（404）が表示されることを確認する。

- [ ] **Step 9: 公開 URL を README に書いてコミット・push する**

```bash
git commit -am "docs: add production URL to README" && git push
```

---

### Task 8: microCMS 導入（更新できるサイトにする）

**Files:**
- Create: `src/lib/microcms.ts`, `docs/cms.md`, `scripts/seed-microcms.ts`, `.env.example`
- Modify: `src/lib/content.ts`（`source` を `pickSource(process.env)` に置き換える）
- Test: `tests/unit/microcms.test.ts`

**Interfaces:**
- Consumes: Task 2 の型、`ContentSource`、`localSource`
- Produces:

```ts
// src/lib/microcms.ts
export type CmsPair = { fieldId: 'pair'; label: string; value: string };
export type CmsNumber = { fieldId: 'number'; value: string; label: string };
export type CmsChallenge = { fieldId: 'challenge'; title: string; problem: string; solution: string };
export type CmsLink = { fieldId: 'link'; label: string; url: string };
export type CmsImage = { url: string; width?: number; height?: number };
export type CmsWork = { id: string; slug: string; title: string; label: string; category: string; summary: string; stack: string; tech: string; overview: string; meta?: CmsPair[]; numbers?: CmsNumber[]; challenges?: CmsChallenge[]; links?: CmsLink[]; screenshots?: CmsImage[]; order: number; updatedAt: string };
export type CmsTimeline = { id: string; date: string; title: string; body: string; order: number; updatedAt: string };
export type CmsStrength = { fieldId: 'strength'; title: string; body: string };
export type CmsProfile = { nameJa: string; nameEn: string; role: string; school: string; areas: string; origin: string; grade: string; strengths?: CmsStrength[]; github: string; email: string; updatedAt: string };
export function mapWork(w: CmsWork): Work;
export function mapTimeline(t: CmsTimeline): TimelineItem;
export function mapProfile(p: CmsProfile): Profile;
export function latest(dates: string[]): Date;
export type CmsClient = { getAllContents<T>(o: { endpoint: string }): Promise<T[]>; getObject<T>(o: { endpoint: string }): Promise<T> };
export function createCmsSource(client: CmsClient): ContentSource;
// src/lib/content.ts
export function pickSource(env: Record<string, string | undefined>): ContentSource;
```

- [ ] **Step 1: 失敗する単体テストを書く**

```ts
// tests/unit/microcms.test.ts
import { describe, it, expect } from 'vitest';
import { mapWork, mapProfile, latest, createCmsSource, type CmsWork, type CmsClient } from '@/lib/microcms';
import { pickSource, localSource } from '@/lib/content';

const base: CmsWork = {
  id: 'x', slug: 'demo', title: 'Demo', label: '個人開発', category: '個人開発', summary: 'デモのアプリ', stack: 'Flutter',
  tech: 'Flutter, Dart ,  Supabase', overview: 'a\nb', order: 5, updatedAt: '2027-01-10T00:00:00Z',
};

describe('mapWork', () => {
  it('splits comma tech and trims', () => expect(mapWork(base).tech).toEqual(['Flutter', 'Dart', 'Supabase']));
  it('missing repeaters become empty arrays', () => {
    const w = mapWork(base);
    expect(w.meta).toEqual([]); expect(w.numbers).toEqual([]); expect(w.challenges).toEqual([]); expect(w.links).toEqual([]);
  });
  it('no screenshots → empty (gallery hidden)', () => expect(mapWork(base).screenshots).toEqual([]));
  it('maps screenshots with alt text', () => {
    const w = mapWork({ ...base, screenshots: [{ url: 'https://images.microcms-assets.io/a.png' }] });
    expect(w.screenshots).toEqual([{ src: 'https://images.microcms-assets.io/a.png?w=600&fm=webp', alt: 'Demo の画面 1' }]);
  });
  it('drops links that are not https', () => {
    const w = mapWork({ ...base, links: [{ fieldId: 'link', label: 'x', url: '#' }, { fieldId: 'link', label: 'gh', url: 'https://github.com/a' }] });
    expect(w.links).toEqual([{ label: 'gh', url: 'https://github.com/a' }]);
  });
  it('maps repeaters', () => {
    const w = mapWork({ ...base, challenges: [{ fieldId: 'challenge', title: 't', problem: 'p', solution: 's' }], meta: [{ fieldId: 'pair', label: 'ROLE', value: 'PM' }] });
    expect(w.challenges).toEqual([{ title: 't', problem: 'p', solution: 's' }]);
    expect(w.meta).toEqual([{ label: 'ROLE', value: 'PM' }]);
  });
});

describe('mapProfile', () => {
  it('splits areas', () => {
    const p = mapProfile({ nameJa: 'a', nameEn: 'b c', role: 'r', school: 's', areas: 'モバイル,Web', origin: 'o', grade: 'g', github: 'https://github.com/mn329', email: 'e@x', updatedAt: '2027-01-01T00:00:00Z' });
    expect(p.areas).toEqual(['モバイル', 'Web']);
    expect(p.strengths).toEqual([]);
  });
});

describe('latest', () => {
  it('returns newest date', () => expect(latest(['2027-01-01T00:00:00Z', '2027-01-09T00:00:00Z', '2026-12-31T00:00:00Z']).toISOString()).toBe('2027-01-09T00:00:00.000Z'));
});

describe('createCmsSource', () => {
  const failing: CmsClient = { getAllContents: () => Promise.reject(new Error('401')), getObject: () => Promise.reject(new Error('401')) };
  it('propagates fetch errors so the build fails', async () => {
    await expect(createCmsSource(failing).works()).rejects.toThrow('401');
  });
  it('rejects an empty works list', async () => {
    const empty: CmsClient = { getAllContents: async () => [] as never[], getObject: async () => ({}) as never };
    await expect(createCmsSource(empty).works()).rejects.toThrow(/works/);
  });
});

describe('pickSource', () => {
  it('uses local data without env', () => expect(pickSource({})).toBe(localSource));
  it('uses local data when only one var is set', () => expect(pickSource({ MICROCMS_SERVICE_DOMAIN: 'x' })).toBe(localSource));
  it('uses CMS when both are set', () => expect(pickSource({ MICROCMS_SERVICE_DOMAIN: 'x', MICROCMS_API_KEY: 'y' })).not.toBe(localSource));
});
```

- [ ] **Step 2: テストが失敗することを確認する**

Run: `npm test`
Expected: FAIL

- [ ] **Step 3: `src/lib/microcms.ts`**

```ts
import type { Profile, TimelineItem, Work } from '@/content/types';
import type { ContentSource } from './content';

export type CmsPair = { fieldId: 'pair'; label: string; value: string };
export type CmsNumber = { fieldId: 'number'; value: string; label: string };
export type CmsChallenge = { fieldId: 'challenge'; title: string; problem: string; solution: string };
export type CmsLink = { fieldId: 'link'; label: string; url: string };
export type CmsImage = { url: string; width?: number; height?: number };
export type CmsWork = { id: string; slug: string; title: string; label: string; category: string; summary: string; stack: string; tech: string; overview: string; meta?: CmsPair[]; numbers?: CmsNumber[]; challenges?: CmsChallenge[]; links?: CmsLink[]; screenshots?: CmsImage[]; order: number; updatedAt: string };
export type CmsTimeline = { id: string; date: string; title: string; body: string; order: number; updatedAt: string };
export type CmsStrength = { fieldId: 'strength'; title: string; body: string };
export type CmsProfile = { nameJa: string; nameEn: string; role: string; school: string; areas: string; origin: string; grade: string; strengths?: CmsStrength[]; github: string; email: string; updatedAt: string };

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function mapWork(w: CmsWork): Work {
  return {
    slug: w.slug, title: w.title, label: w.label, category: w.category, summary: w.summary, stack: w.stack,
    tech: list(w.tech), overview: w.overview, order: w.order,
    meta: (w.meta ?? []).map(({ label, value }) => ({ label, value })),
    numbers: (w.numbers ?? []).map(({ label, value }) => ({ label, value })),
    challenges: (w.challenges ?? []).map(({ title, problem, solution }) => ({ title, problem, solution })),
    links: (w.links ?? []).filter((l) => /^https:\/\//.test(l.url)).map(({ label, url }) => ({ label, url })),
    screenshots: (w.screenshots ?? []).map((s, i) => ({ src: `${s.url}?w=600&fm=webp`, alt: `${w.title} の画面 ${i + 1}` })),
  };
}

export const mapTimeline = (t: CmsTimeline): TimelineItem => ({ date: t.date, title: t.title, body: t.body, order: t.order });

export function mapProfile(p: CmsProfile): Profile {
  return {
    nameJa: p.nameJa, nameEn: p.nameEn, role: p.role, school: p.school, areas: list(p.areas), origin: p.origin, grade: p.grade,
    strengths: (p.strengths ?? []).map(({ title, body }) => ({ title, body })), github: p.github, email: p.email,
  };
}

export const latest = (dates: string[]) => new Date(Math.max(...dates.map((d) => Date.parse(d))));

export type CmsClient = { getAllContents<T>(o: { endpoint: string }): Promise<T[]>; getObject<T>(o: { endpoint: string }): Promise<T> };

export function createCmsSource(client: CmsClient): ContentSource {
  // 1 回のビルド中に何度も呼ばれるので、Promise をキャッシュする
  let w: Promise<CmsWork[]> | undefined, t: Promise<CmsTimeline[]> | undefined, p: Promise<CmsProfile> | undefined;
  const works = () => (w ??= client.getAllContents<CmsWork>({ endpoint: 'works' }).then((r) => {
    if (r.length === 0) throw new Error('microCMS: works is empty — refusing to build an empty portfolio');
    return r;
  }));
  const timeline = () => (t ??= client.getAllContents<CmsTimeline>({ endpoint: 'timeline' }));
  const profile = () => (p ??= client.getObject<CmsProfile>({ endpoint: 'profile' }));
  return {
    works: async () => (await works()).map(mapWork),
    timeline: async () => (await timeline()).map(mapTimeline),
    profile: async () => mapProfile(await profile()),
    updatedAt: async () => {
      const [a, b, c] = await Promise.all([works(), timeline(), profile()]);
      return latest([...a.map((x) => x.updatedAt), ...b.map((x) => x.updatedAt), c.updatedAt]);
    },
  };
}
```

- [ ] **Step 4: `src/lib/content.ts` に `pickSource` を足し、`source` を置き換える**

```ts
import { createClient } from 'microcms-js-sdk';
import { createCmsSource } from './microcms';

export function pickSource(env: Record<string, string | undefined>): ContentSource {
  const serviceDomain = env.MICROCMS_SERVICE_DOMAIN, apiKey = env.MICROCMS_API_KEY;
  if (!serviceDomain || !apiKey) return localSource;
  return createCmsSource(createClient({ serviceDomain, apiKey }));
}

const source: ContentSource = pickSource(process.env);
```

（`const source: ContentSource = localSource;` の行は削除する。）`microcms.ts` は `content.ts` から型だけを import するので、循環参照にはならない。

- [ ] **Step 5: テストが通ることを確認する**

Run: `npm test`
Expected: PASS（既存の content.test.ts も、環境変数がないのでローカルデータのまま通る）

- [ ] **Step 6: `.env.example` と `docs/cms.md`**

```
# .env.example — コピーして .env.local に置く。両方そろうと microCMS から取得する
MICROCMS_SERVICE_DOMAIN=
MICROCMS_API_KEY=
# seed スクリプト専用（POST/PUT 権限つき。Vercel には入れない）
MICROCMS_WRITE_KEY=
NEXT_PUBLIC_SITE_URL=
```

````markdown
# microCMS スキーマと運用

## API 一覧
| API 名 | エンドポイント | 型 |
|---|---|---|
| 作品 | `works` | リスト |
| 経歴 | `timeline` | リスト |
| プロフィール | `profile` | オブジェクト |

## カスタムフィールド（先に作る）
| フィールド ID | 中身 |
|---|---|
| `pair` | label（テキスト）, value（テキスト） |
| `number` | value（テキスト）, label（テキスト） |
| `challenge` | title（テキスト）, problem（テキストエリア）, solution（テキストエリア） |
| `link` | label（テキスト）, url（テキスト） |
| `strength` | title（テキスト）, body（テキストエリア） |

## works のフィールド
| ID | 種類 | 必須 | 説明 |
|---|---|---|---|
| slug | テキスト | ○ | URL（英小文字）。例: recolle |
| title | テキスト | ○ | 作品名 |
| summary | テキスト | ○ | **専門用語なしの一言**（誰の・何のためのアプリか） |
| label | テキスト | ○ | 一覧のラベル（個人開発 など） |
| category | テキスト | ○ | 詳細上部の分類 |
| stack | テキスト | ○ | 一覧に出す技術（Flutter / Supabase） |
| tech | テキスト | ○ | 使った技術をカンマ区切りで |
| overview | テキストエリア | ○ | 概要（改行で段落） |
| meta | 繰り返し（pair） | | ROLE / TEAM / 時期 / PLATFORM（4 つまで） |
| numbers | 繰り返し（number） | | 数字（なければ空でよい） |
| challenges | 繰り返し（challenge） | | 課題と解決策 |
| links | 繰り返し（link） | | https の URL だけ表示される |
| screenshots | 複数画像 | | 縦長スクリーンショット。最初の 3 枚が一覧の hover に出る |
| order | 数字 | ○ | 並び順（小さい順） |

## timeline のフィールド
date（テキスト・例 2026.10）, title（テキスト）, body（テキストエリア）, order（数字）

## profile のフィールド
nameJa, nameEn, role, school, areas（カンマ区切り）, origin, grade, strengths（繰り返し strength）, github, email — strengths 以外はテキスト

## 初期データの投入
1. 「API キー」で、`works` `timeline` `profile` に GET/POST/PUT 権限を持つ書き込み用キーを作る
2. `.env.local` に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_WRITE_KEY` を入れて、`npx tsx scripts/seed-microcms.ts` を実行する
3. 各作品の `screenshots` に、`public/images/works/<slug>/` の画像を管理画面からアップロードする（API では画像を送れないため）

## 公開サイトへの反映
1. Vercel → Settings → Git → Deploy Hooks で、`main` の Hook を作り、URL をコピーする
2. microCMS → API 設定 → Webhook → 「Vercel」を選び、Hook URL を貼る。works / timeline / profile の 3 つすべてに設定する
3. 公開・更新すると自動で再ビルドされ、数分で反映される。取得に失敗した場合はビルドが失敗し、前回のサイトがそのまま残る
````

- [ ] **Step 7: `scripts/seed-microcms.ts`**

```ts
// ローカルデータを microCMS に投入する（何度実行しても同じ結果。id を slug / 順番で固定する）
import { works } from '../src/content/works';
import { timeline } from '../src/content/timeline';
import { profile } from '../src/content/profile';

const domain = process.env.MICROCMS_SERVICE_DOMAIN;
const key = process.env.MICROCMS_WRITE_KEY;
if (!domain || !key) throw new Error('MICROCMS_SERVICE_DOMAIN と MICROCMS_WRITE_KEY を .env.local に設定してください');

async function put(path: string, body: unknown, method: 'PUT' | 'PATCH' = 'PUT') {
  const res = await fetch(`https://${domain}.microcms.io/api/v1/${path}`, {
    method, headers: { 'Content-Type': 'application/json', 'X-MICROCMS-API-KEY': key! }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  console.log('ok', path);
}

for (const w of works) {
  await put(`works/${w.slug}`, {
    slug: w.slug, title: w.title, label: w.label, category: w.category, summary: w.summary, stack: w.stack,
    tech: w.tech.join(', '), overview: w.overview, order: w.order,
    meta: w.meta.map((m) => ({ fieldId: 'pair', ...m })),
    numbers: w.numbers.map((n) => ({ fieldId: 'number', ...n })),
    challenges: w.challenges.map((c) => ({ fieldId: 'challenge', ...c })),
    links: w.links.map((l) => ({ fieldId: 'link', ...l })),
  });
}
for (const t of timeline) await put(`timeline/t${String(t.order).padStart(2, '0')}`, t);
await put('profile', {
  ...profile, areas: profile.areas.join(','), strengths: profile.strengths.map((s) => ({ fieldId: 'strength', ...s })),
}, 'PATCH');
```

実行: `npx tsx --env-file=.env.local scripts/seed-microcms.ts`

- [ ] **Step 8: microCMS を用意して投入する（ユーザー操作を含む）**

ユーザーに次の操作を頼む。
1. microCMS で無料の Hobby プランのサービスを作る
2. `docs/cms.md` のとおりに API とカスタムフィールドを作る
3. 読み取り用キーと書き込み用キーを発行して `.env.local` に入れる

そのあと seed を実行し、管理画面でスクリーンショットを上げてもらう。

確認: `.env.local` がある状態で `npm run build && npx serve out -l 3100` を実行し、`npx playwright test` が全件 PASS する。CMS から取ったデータでも同じ表示になる。

- [ ] **Step 9: Vercel に環境変数を入れ、Webhook を設定する（ユーザー操作）**

1. Vercel の Environment Variables に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY`（読み取り用）を入れて Redeploy する
2. `docs/cms.md` の「公開サイトへの反映」の手順で Deploy Hook と Webhook をつなぐ
3. 動作確認: microCMS で recolle の `summary` の末尾に「。」を足して公開する → 数分後、公開サイトのトップで反映されている → 元に戻す

- [ ] **Step 10: 全チェックをしてコミット・push する**

Run: `npm test && npx playwright test && npm run lint && npm run typecheck`
Expected: PASS

```bash
git add -A && git commit -m "feat: load content from microCMS with local fallback"
git push
```

---

## 完了条件（仕様 §10 との対応）

| 仕様の条件 | タスク |
|---|---|
| build / tsc / eslint が通る | 各タスクの最後のチェック |
| トップの見出し・コンソールエラーなし | Task 4 |
| Works → /works/recolle、Challenges 表示 | Task 5 |
| /works/beercheers 直接 / NEXT PROJECT | Task 5 |
| 390px で横スクロールなし | Task 4 |
| CMS キーあり・なし両方でビルド | Task 8 |
| GitHub Public に push、Vercel 公開 | Task 7 |
| microCMS で更新 → 公開サイトに反映 | Task 8 Step 9 |
