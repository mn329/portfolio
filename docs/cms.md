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
| `pair` | label（テキストフィールド）, value（テキストフィールド） |
| `number` | value（テキストフィールド）, label（テキストフィールド） |
| `challenge` | title（テキストフィールド）, problem（テキストエリア）, solution（テキストエリア） |
| `link` | label（テキストフィールド）, url（テキストフィールド） |
| `strength` | title（テキストフィールド）, body（テキストエリア） |

## works のフィールド
| ID | 種類 | 必須 | 説明 |
|---|---|---|---|
| slug | テキストフィールド | ○ | URL（英小文字）。例: recolle |
| title | テキストフィールド | ○ | 作品名 |
| summary | テキストフィールド | ○ | **専門用語なしの一言**（誰の・何のためのアプリか） |
| label | テキストフィールド | ○ | 一覧のラベル（個人開発 など） |
| category | テキストフィールド | ○ | 詳細上部の分類 |
| stack | テキストフィールド | ○ | 一覧に出す技術（Flutter / Supabase） |
| tech | テキストフィールド | ○ | 使った技術をカンマ区切りで |
| overview | テキストエリア | ○ | 概要（改行で段落） |
| meta | 繰り返し（pair） | | ROLE / TEAM / 時期 / PLATFORM（4 つまで） |
| numbers | 繰り返し（number） | | 数字（なければ空でよい） |
| challenges | 繰り返し（challenge） | | 課題と解決策 |
| links | 繰り返し（link） | | https の URL だけ表示される |
| screenshots | 複数画像 | | 縦長スクリーンショット。最初の 3 枚が一覧の hover に出る |
| order | 数字 | ○ | 並び順（小さい順） |

## timeline のフィールド
date（テキストフィールド・例 2026.10）, title（テキストフィールド）, body（テキストエリア）, order（数字）

## profile のフィールド
nameJa, nameEn, role, school, areas（カンマ区切り）, origin, grade, hobby（任意。空なら About に出ない）, strengths（繰り返し strength）, github, x（任意。X の URL。空なら Contact に出ない）, email — strengths 以外はテキストフィールド

## 初期データの投入
1. 「API キー」で、`works` `timeline` `profile` に GET/POST/PUT/PATCH 権限を持つ書き込み用キーを作る
2. `.env.local` に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_WRITE_KEY` を入れて、`npx tsx --env-file=.env.local scripts/seed-microcms.ts` を実行する
3. 各作品の `screenshots` に、`public/images/works/<slug>/` の画像を管理画面からアップロードする（API では画像を送れないため）

## 公開サイトへの反映
1. Vercel → Settings → Environment Variables に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY`（読み取り用・GET のみ）を入れる
2. Vercel → Settings → Git → Deploy Hooks で `main` の Hook を作り、URL をコピーする
3. microCMS → API 設定 → Webhook → 「Vercel」を選び、Hook URL を貼る。works / timeline / profile の 3 つすべてに設定する
4. 公開・更新すると自動で再ビルドされ、数分で反映される。取得に失敗した場合はビルドが失敗し、前回のサイトがそのまま残る
