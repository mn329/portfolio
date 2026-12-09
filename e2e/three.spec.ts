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
