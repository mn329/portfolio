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
