import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('作品の行ではカーソルに VIEW、送信ボタンでは SAY HI が出る', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(10, 10);
  await page.locator('[data-work-link][href="/works/recolle"]').hover();
  await expect(page.getByTestId('cursor-ring')).toHaveText('VIEW');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.locator('#contact').getByRole('button', { name: '送信する' }).hover();
  await expect(page.getByTestId('cursor-ring')).toHaveText('SAY HI');
});

for (const slug of ['nostargia', 'forest', 'recolle', 'beercheers']) {
  test(`${slug} の行に hover すると小ネタが出る`, async ({ page }) => {
    await page.goto('/');
    const gag = page.locator(`[data-gag="${slug}"]`);
    await expect(gag).toHaveCSS('opacity', '0');
    const row = page.locator(`[data-work-link][href="/works/${slug}"]`);
    // 行の登場アニメーション（下からせり上がる）が終わってから hover する
    await row.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await row.hover();
    await expect(gag).toHaveCSS('opacity', '1');
  });
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('小ネタは出ない', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-work-link][href="/works/beercheers"]').hover();
    await expect(page.locator('[data-gag="beercheers"]')).toBeHidden();
  });
});

test('404 では 3D が迷子モードになり、トップに戻ると元に戻る', async ({ page }) => {
  await page.goto('/works/unknown');
  await expect(page.getByText('迷子になりました')).toBeVisible();
  const scene = page.getByTestId('scene');
  await expect(scene).toHaveAttribute('data-mode', 'lost', { timeout: 10_000 });
  await page.getByRole('link', { name: 'トップへ戻る' }).click();
  await expect(scene).toHaveAttribute('data-mode', 'normal');
});

test('作品詳細の LINKS に hover すると、色が変わりカーソルに OPEN が出る', async ({ page }) => {
  await page.goto('/works/recolle');
  await page.mouse.move(10, 10);
  const link = page.getByRole('link', { name: 'App Store ↗', exact: true });
  await link.scrollIntoViewIfNeeded();
  const before = await link.evaluate((el) => getComputedStyle(el).backgroundColor);
  await link.hover();
  await expect(page.getByTestId('cursor-ring')).toHaveText('OPEN');
  await expect.poll(() => link.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
});
