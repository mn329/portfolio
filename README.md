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
