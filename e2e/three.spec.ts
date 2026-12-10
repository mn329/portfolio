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
  await expect(page.getByTestId('scene').locator('canvas')).toBeAttached({ timeout: 10_000 });
  await page.locator('#works').scrollIntoViewIfNeeded();
  await page.locator('[data-work-link][href="/works/recolle"]').click();
  await expect(page).toHaveURL(/\/works\/recolle$/);
});

test('作品詳細では背景の 3D が作品の形になる', async ({ page }) => {
  for (const slug of ['nostargia', 'forest', 'recolle', 'beercheers']) {
    await page.goto(`/works/${slug}`);
    await expect(page.getByTestId('scene')).toHaveAttribute('data-shape', slug, { timeout: 10_000 });
  }
  await page.goto('/');
  await expect(page.getByTestId('scene')).toHaveAttribute('data-shape', 'morph', { timeout: 10_000 });
});

test('視差効果を減らす設定でも、作品詳細の形になる', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/works/beercheers');
  await expect(page.getByTestId('scene')).toHaveAttribute('data-shape', 'beercheers', { timeout: 10_000 });
});
