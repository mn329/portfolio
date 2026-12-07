# 就活用ポートフォリオサイト 設計書

- 作成日: 2026-12-07
- 参照資料: `~/Documents/サポーターズプレゼン資料`（`index.html` / `qa-notes.md` / `images/`）
- 試作: ブレインストーミング中にブラウザで確認した `rich-d-v10.html`（`.superpowers/brainstorm/` 配下。リポジトリには含めない）

## 1. 目的と前提

- 目的: 就活で ES・スカウト媒体に URL を載せ、採用担当・エンジニアに作品と人物像を伝える
- 方針: デザインにこだわり、Three.js を使ったリッチな見た目にする。ただし中身（作品・経歴）は 3D なしでも読めること
- 成功基準
  - 試作で合意した見た目・動きが Next.js 上で再現されている
  - 各作品に固有 URL（`/works/[slug]`）があり、直接開いても表示できる
  - スマホ幅でも崩れず、文章が読める
  - `next build`（静的書き出し）・型チェック・lint・E2E スモークテストが通る

## 2. 技術スタック

| 役割 | 採用 |
|---|---|
| フレームワーク | Next.js 16（App Router）+ TypeScript、`output: 'export'` で静的書き出し |
| 3D | three + @react-three/fiber |
| アニメーション | GSAP（ScrollTrigger）+ @gsap/react、Lenis（慣性スクロール） |
| スタイル | CSS Modules + `globals.css` のデザイントークン（試作の CSS をそのまま移植しやすいため Tailwind は使わない） |
| フォント | `next/font/google`（Urbanist / Noto Sans JP） |
| テスト | Playwright（E2E スモーク） |
| 公開 | GitHub `mn329/portfolio`（Public）、`main` ブランチへ push のみ。デプロイは今回の範囲外 |

## 3. ページ構成

```
/                 トップ（縦スクロール1ページ）
  Hero → About → Works → Skills → Experience → Contact
/works/[slug]     作品詳細（nostargia / forest / recolle / beercheers）
```

ナビ: About / Works / Skills / Experience / Contact（ページ内リンク。詳細ページからはトップの該当位置へ戻る）

## 4. デザイン

- 方向性: 試作「D 案」= 明るい背景・余白多め・タイポ中心 + 3D アクセント
- トークン: `--bg #f4f2ee` / `--ink #111` / `--muted #9a958c` / `--line #ddd8cf` / `--accent #ff5a36`
- 書体: 欧文 Urbanist（見出しは 800）、和文 Noto Sans JP

## 5. セクション仕様

### 共通
- **ローダー**: 0→100 のカウント後、黒幕が上へ抜けて Hero の文字が 1 文字ずつ出る。初回訪問のみ（`sessionStorage`）
- **ヘッダー**: すりガラス（半透明 + blur）。スクロールで細くなり、Contact 上では黒地に反転。800px 以下は MENU ボタン → 円形に広がる全画面メニュー
- **カスタムカーソル**: 点 + リング。リンク上で拡大。タッチ端末では出さない
- **3D 背景**: 全ページ共通の `<Canvas>` を 1 枚だけ置く（後述）

### Hero
- 「Minato / Ishida」の大見出し、`MOBILE & WEB ENGINEER`、「石田 湊 / HAL東京」、SCROLL 表示

### About（プロフィール型）
- 左: プロフィール写真（下から幕が開く → 縮小しながら表示、スクロールで視差）
- 右: 石田 湊 / Minato Ishida、HAL東京 高度情報学科（4年制）、得意領域（モバイル / Web のチップ）、出身・居住地、学年・卒業予定
- 下: 強み 3 つ（学び続ける力 / 行動力と対話力 / アウトプット）※ 残すかは未決（§10）

### Works
- 行リスト（番号・作品名・種別ラベル・技術）。hover で黒帯が**画面幅いっぱい**に下から塗られ、帯の中にスクリーンショット 3 枚が下からのぞく。種別ラベルと技術は隠れ、「VIEW →」が出る
- クリックで `/works/[slug]` へ遷移（黒幕ワイプのトランジション）

### Skills
- 「21 TECHNOLOGIES」のカウントアップ
- 4 グループ（スライド 16 準拠）。各カードに「実際に使った作品」を添え、主力に MAIN ラベル
  - Mobile: Flutter, Swift
  - Frontend: React, Next.js, TypeScript, Three.js, HTML, CSS, JavaScript
  - Backend / AI: Supabase, Firebase, Gemini API, Python (Flask), FastAPI, MySQL
  - Dev & Ops: Claude Code, Codemagic, Azure, GitHub Actions, Docker, Figma
- アイコンは通常グレー、hover でカラー（Claude Code も同じ扱い）。カードは浮き上がり、カーソル位置がオレンジに光る

### Experience（タイムライン 9 件）
| 時期 | 内容 |
|---|---|
| 2024.01 | Webアプリケーション開発の学習を始める |
| 2025.01 | 知人の案件紹介でFlutterの勉強を始める |
| 2025.08 | 学内チーム制作 Nostargia — PM兼テックリード |
| 2025.10 | 個人開発 recolle — App Store 公開 |
| 2026.04 | HAL東京 転入学 |
| 2026.05 | FlutterKaigi 2026 運営チーム参加 |
| 2026.05 — 09 | iOS ネイティブアプリ beercheers の開発・リリース |
| 2026.08 | 株式会社ドットログ 業務委託 |
| 2026.10 | FlutterKaigi 2026 LT登壇 |

- 縦線がスクロールに合わせて伸び、各項目が順に出る

### Contact
- 黒背景に「Let's talk.」、GitHub などのリンク、カーソルに吸い寄せられる MAIL ボタン

### 作品詳細 `/works/[slug]`
- 上部バー（WORKS / 番号、CLOSE = トップの Works へ戻る）
- 作品名（1 文字ずつ出る）・一言紹介・メタ情報 4 項目（ROLE / TEAM / 時期 / PLATFORM 等）
- スマホ型フレームのスクリーンショット 4 枚（横並び・交互に段差）
- 01 Overview（説明 + 数字）/ 02 Tech / 03 Challenges（課題と解決策 2〜3 件、`qa-notes.md` より）/ 04 Links（URL があるものだけ表示）
- 末尾に NEXT PROJECT
- 対象: nostargia / forest / recolle / beercheers（フラー・見積支援 Web は対象外。§10）

## 6. 3D の仕様

- 形: Particles（約 2,400 点）。スクロールで **球 → スマホ → ブラウザ** に変形
- 位置: スクロール位置に応じたキーフレームで移動（Hero 右 → Works 中央 → Skills 右上小 → Experience 右小 → Contact でフェードアウト）
- About・Skills 表示中は透明度 0.18 に下げて文字を優先。800px 以下は常に 0.35
- マウスに少し反応して傾く（スマホ・ブラウザの形が読めるよう回転はさせない）
- 詳細ページでは球の状態で右上に小さく置く
- `<Canvas>` は `next/dynamic`（`ssr: false`）で後から読み込み、テキストを先に表示する
- `prefers-reduced-motion` のときは変形・移動を止めて静止表示。WebGL が使えない環境では 3D を出さない
- 試作の切り替えボタン（Wire / Knot）は本番には入れない

## 7. 構成（ファイル）

```
src/
  app/
    layout.tsx            フォント・ヘッダー・カーソル・3D・Lenis を常駐
    page.tsx              トップ
    works/[slug]/page.tsx 作品詳細（generateStaticParams）
    globals.css           トークン・リセット
  components/
    layout/  Header, MobileMenu, Cursor, Loader, SmoothScroll, PageTransition
    sections/ Hero, About, Works, Skills, Experience, Contact
    work/    WorkHero, Gallery, Challenges, NextProject
    three/   SceneCanvas, ParticleMorph, shapes.ts（球・スマホ・ブラウザの点群生成）
  content/   profile.ts, works.ts, skills.ts, timeline.ts（型付きデータ。文言はここだけ編集すればよい）
  lib/       scrollProgress.ts（スクロール量 → 3D キーフレーム）, motion.ts
public/images/ profile.jpg, works/<slug>/01-04.png, tech/*.png
e2e/          smoke.spec.ts
```

- 各コンポーネントは表示専用。文言・数字は `content/` から受け取る
- 3D は `scrollProgress` と「今どのセクションか」だけに依存し、DOM 構造を知らない

## 8. 画像

- `profile.png`（4020px）→ 長辺 1200px の JPEG に縮小
- 作品スクリーンショット・技術アイコンは資料からコピー。`next/image` は静的書き出しのため `unoptimized`
- 面接対策メモ（DMM / フラー / クラスメソッド関連の md）はリポジトリに含めない

## 9. テストと完了条件

- `npm run build`（静的書き出し）・`tsc --noEmit`・`eslint` が通る
- Playwright スモーク
  - トップ: 全セクションの見出しが表示され、コンソールエラーがない
  - Works の行クリック → `/works/recolle` に遷移し、作品名・Challenges が表示される
  - `/works/beercheers` を直接開いて表示できる / NEXT PROJECT で次の作品へ移れる
  - 390px 幅で横スクロールが発生しない
- GitHub に `mn329/portfolio`（Public）を作成し、`main` に push

## 10. 未決事項（実装中に決まれば反映、決まらなければ以下の暫定で進める）

| 項目 | 暫定 |
|---|---|
| About の強み 3 つ | 残す |
| recolle / beercheers の App Store・GitHub URL | リンク欄に出さない（URL が入れば表示） |
| 空欄の使用例（HTML / CSS / JS / Flask / MySQL / Codemagic / Azure / GitHub Actions / Figma / Claude Code） | 空欄のまま |
| コミット数・行数などの数字 | `qa-notes.md`（2026-10 時点）の値で掲載 |
| Contact のリンク | GitHub（mn329）とメール。メールアドレスは公開してよいか確認が必要 |
| フラー・見積支援 Web の詳細ページ | 作らない |
