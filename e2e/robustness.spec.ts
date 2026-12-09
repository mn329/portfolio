import { test, expect } from '@playwright/test';

test.describe('reduced motion の 3D', () => {
  test.use({ reducedMotion: 'reduce' });
  test('About の上では 3D が薄くなる', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
    await page.goto('/');
    const canvas = page.getByTestId('scene').locator('canvas');
    await expect(canvas).toBeAttached({ timeout: 10_000 });
    await page.evaluate(() => document.getElementById('about')!.scrollIntoView());
    await expect.poll(async () => Number(await canvas.evaluate((c) => getComputedStyle(c).opacity))).toBeLessThan(0.5);
  });
});

test.describe('JS が読み込めないとき', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/_next/static/**', (r) => (r.request().resourceType() === 'script' ? r.abort() : r.continue()));
  });
  test('初回でも 6 秒後には名前と強みが見える', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(6000);
    await expect(page.getByTestId('loader')).toBeHidden();
    const styles = await page.$$eval('h1 span span, .reveal', (els) => els.map((e) => [getComputedStyle(e).opacity, getComputedStyle(e).transform]));
    for (const [o, t] of styles) {
      expect(o).toBe('1');
      expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    }
  });
  test('詳細ページのタイトルは JS が動く前から隠れている（ちらつかない）', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
    await page.goto('/works/recolle');
    const t = await page.$eval('h1 span span', (e) => getComputedStyle(e).transform);
    expect(t).not.toBe('none');
  });
});
