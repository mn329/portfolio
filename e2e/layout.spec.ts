import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('ヘッダーのナビで Works へ移動できる', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'メイン' });
  await expect(nav.getByRole('link', { name: 'WORKS' })).toBeVisible();
  await nav.getByRole('link', { name: 'WORKS' }).click();
  await expect(page.locator('#works')).toBeInViewport();
  await expect(page).toHaveURL('/'); // URL に #works を付けない
});

test('同じページで #contact だけ変わっても、Contact に移動して URL から消す', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000);
  await page.goto('/#contact'); // ページは読み直されず、ハッシュだけ変わる
  await expect(page.locator('#contact')).toBeInViewport();
  await expect(page).toHaveURL('/');
});

test('/#works を直接開くと Works に移動し、URL から #works を消す', async ({ page }) => {
  await page.goto('/#works');
  await expect(page.locator('#works')).toBeInViewport();
  await expect(page).toHaveURL('/');
  // しばらく待っても先頭に戻されない
  await page.waitForTimeout(1500);
  await expect(page.locator('#works')).toBeInViewport();
});

test('390px では MENU から全画面メニューを開閉できる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'MENU' }).click();
  const menu = page.getByRole('dialog', { name: 'メニュー' });
  await expect(menu).toBeVisible();
  await menu.getByRole('link', { name: 'Contact' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('初回はローダーが出て、2回目は出ない', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/');
  await expect(page.getByTestId('loader')).toBeVisible();
  await expect(page.getByTestId('loader')).toBeHidden({ timeout: 5000 });
  await page.reload();
  await expect(page.getByTestId('loader')).toBeHidden();
});

test('フッターに最終更新日が出る', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/LAST UPDATED \d{4}\.\d{2}\.\d{2}/)).toBeVisible();
});

test('カーソルはマウスを動かすまで表示しない', async ({ page }) => {
  await page.goto('/');
  const cur = page.getByTestId('cursor-ring');
  await expect(cur).toHaveCSS('opacity', '0');
  await page.mouse.move(400, 300);
  await expect(cur).toHaveCSS('opacity', '1');
});
