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
  await expect(page.locator('#works')).toBeInViewport();
  await expect(page).toHaveURL('/'); // URL に #works を残さない
  await page.goBack();
  await expect(page).toHaveURL(/\/works\/forest$/);
});

test('リンクのない作品では LINKS セクションを出さない', async ({ page }) => {
  await page.goto('/works/forest');
  await expect(page.getByRole('heading', { name: 'CHALLENGES' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'LINKS' })).toHaveCount(0);
});

for (const [slug, store, repo] of [
  ['recolle', 'https://apps.apple.com/jp/app/id6762868760', 'https://github.com/mn329/recolle'],
  ['beercheers', 'https://apps.apple.com/jp/app/id6815902541', 'https://github.com/mn329/beer_cheers'],
]) {
  test(`${slug} の LINKS に App Store と GitHub`, async ({ page }) => {
    await page.goto(`/works/${slug}`);
    await expect(page.getByRole('heading', { name: 'LINKS' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'App Store ↗', exact: true })).toHaveAttribute('href', store);
    await expect(page.getByRole('link', { name: 'GitHub ↗', exact: true })).toHaveAttribute('href', repo);
  });
}

test('存在しない slug は 404', async ({ page }) => {
  const res = await page.goto('/works/unknown');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '迷子になりました。' })).toBeVisible();
});

test('キーボードだけで作品を開ける', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('[data-work-link][href="/works/nostargia"]');
  await row.focus();
  await expect(row).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/works\/nostargia$/);
});
