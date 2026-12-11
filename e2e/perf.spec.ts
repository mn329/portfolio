import { test, expect, type Page } from '@playwright/test';

// WebGL の描画回数を数える（本番コードに計測用のコードを入れないため、ここで差し込む）
async function countDraws(page: Page) {
  await page.addInitScript(() => {
    const w = window as Window & { __draws?: number };
    w.__draws = 0;
    for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const orig = C.prototype.drawArrays;
      C.prototype.drawArrays = function (...a: Parameters<typeof orig>) { w.__draws!++; return orig.apply(this, a); };
    }
  });
}
const drawsIn = (page: Page, ms: number) => page.evaluate(async (ms) => {
  const w = window as Window & { __draws?: number };
  const a = w.__draws!;
  await new Promise((r) => setTimeout(r, ms));
  return w.__draws! - a;
}, ms);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test.describe('Retina', () => {
  test.use({ deviceScaleFactor: 2 });
  test('3D は 1.5 倍までの解像度で、ふちの補正なしで描く', async ({ page }) => {
    await page.goto('/');
    const canvas = page.getByTestId('scene').locator('canvas');
    // three.js が描画の準備を終えてから調べる（先に getContext すると既定の設定で作られてしまう）
    await expect(canvas).toHaveAttribute('data-engine', /three\.js/, { timeout: 10_000 });
    const r = await canvas.evaluate((c: HTMLCanvasElement) => ({
      ratio: c.width / c.getBoundingClientRect().width,
      aa: (c.getContext('webgl2') ?? c.getContext('webgl'))?.getContextAttributes()?.antialias,
    }));
    expect(r.ratio).toBeLessThanOrEqual(1.5);
    expect(r.aa).toBe(false);
  });
});

test('3D はページの読み込みが終わってから用意する', async ({ page }) => {
  // 画像が遅い回線を再現する
  await page.route('**/images/**', async (r) => { await new Promise((res) => setTimeout(res, 1500)); await r.continue(); });
  await page.addInitScript(() => {
    new MutationObserver((_, o) => {
      if (document.querySelector('[data-testid="scene"] canvas')) {
        (window as Window & { __canvasAt?: number }).__canvasAt = performance.now();
        o.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  await page.waitForLoadState('load');
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  const t = await page.evaluate(() => ({
    canvas: (window as Window & { __canvasAt?: number }).__canvasAt!,
    load: (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).loadEventEnd,
  }));
  expect(t.load).toBeGreaterThan(0);
  expect(t.canvas).toBeGreaterThan(t.load);
});

test('3D が消えているページ末尾では描画を止める', async ({ page }) => {
  await countDraws(page);
  await page.goto('/');
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  await page.waitForTimeout(1000);
  expect(await drawsIn(page, 1000)).toBeGreaterThan(3);
  // 画像の読み込みでページが伸びることがあるので、少し待ってもう一度末尾へ
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  // 操作がなくなってから止まるまで待つ（1.5 秒 + 消えるまで）
  await page.waitForTimeout(4000);
  expect(await drawsIn(page, 1000)).toBeLessThanOrEqual(1);
  // 上に戻ればまた描く
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);
  expect(await drawsIn(page, 1000)).toBeGreaterThan(3);
});

test('操作がないときも、見えている間は毎フレーム描く（間引くとカクつく）', async ({ page }) => {
  await countDraws(page);
  await page.goto('/');
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  await page.waitForTimeout(3500);
  // 同じ 1 秒のあいだの、画面の更新回数と 3D の描画回数を比べる
  const r = await page.evaluate(async () => {
    const w = window as Window & { __draws?: number };
    const d0 = w.__draws!; let frames = 0; const t0 = performance.now();
    await new Promise<void>((res) => { const f = () => { frames++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    return { frames, draws: w.__draws! - d0 };
  });
  expect(r.draws).toBeGreaterThan(r.frames * 0.85);
});

test('スクロール中は毎フレーム描く（間引かない）', async ({ page }) => {
  await countDraws(page);
  await page.goto('/');
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  await page.waitForTimeout(1000);
  const r = await page.evaluate(async () => {
    const w = window as Window & { __draws?: number };
    const d0 = w.__draws!; let frames = 0; const t0 = performance.now();
    await new Promise<void>((res) => { const f = () => { frames++; window.scrollBy(0, 4); if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    return { frames, draws: w.__draws! - d0 };
  });
  expect(r.draws).toBeGreaterThan(r.frames * 0.85);
});


test('写真の読み込みを邪魔しないよう、Skills のアイコンは見える近くまで読み込まない', async ({ page }) => {
  await page.goto('/');
  const icons = page.locator('#skills img');
  expect(await icons.count()).toBeGreaterThan(10);
  for (const l of await icons.evaluateAll((els) => els.map((e) => e.getAttribute('loading')))) expect(l).toBe('lazy');
  await expect(page.locator('#about img')).toHaveAttribute('fetchpriority', 'high');
});

test('作品詳細の最初のスクショはすぐ・優先して読み込む', async ({ page }) => {
  await page.goto('/works/recolle');
  const first = page.locator('main img').first();
  await expect(first).toHaveAttribute('fetchpriority', 'high');
  await expect(first).not.toHaveAttribute('loading', 'lazy');
});


test('プロフィール写真は見えてすぐ出始める（0.4 秒で半分以上見えている）', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
  await page.goto('/');
  await page.waitForTimeout(1000);
  const mask = page.locator('#about figure > div').first();
  await page.evaluate(() => window.scrollTo(0, document.getElementById('about')!.offsetTop));
  await page.waitForTimeout(400);
  // clip-path: inset(上% ...) の「上」が隠れている割合
  const hidden = await mask.evaluate((el) => parseFloat(getComputedStyle(el).clipPath.match(/inset\(([\d.]+)/)?.[1] ?? '0'));
  expect(hidden).toBeLessThan(50);
});
