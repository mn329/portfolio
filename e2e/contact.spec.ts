import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

const API = 'https://api.web3forms.com/submit';

async function fill(page: import('@playwright/test').Page) {
  const form = page.locator('#contact form');
  await form.getByLabel('お名前').fill('山田 太郎');
  await form.getByLabel('メールアドレス').fill('taro@example.com');
  await form.getByLabel('お問い合わせ内容').fill('ポートフォリオを拝見しました。');
  return form;
}

test('フォームから送れる（送信先は Web3Forms）', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route(API, async (r) => {
    body = r.request().postDataJSON();
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
  });
  await page.goto('/');
  const form = await fill(page);
  await form.getByRole('button', { name: '送信する' }).click();
  await expect(page.locator('#contact')).toContainText('送信しました');
  expect(body).toMatchObject({ access_key: 'e2e-test-key', name: '山田 太郎', email: 'taro@example.com', message: 'ポートフォリオを拝見しました。' });
});

test('送信に失敗したら、メールでの連絡先を案内する', async ({ page }) => {
  await page.route(API, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ success: false }) }));
  await page.goto('/');
  const form = await fill(page);
  await form.getByRole('button', { name: '送信する' }).click();
  const alert = page.locator('#contact').getByRole('alert');
  await expect(alert).toContainText('送信できませんでした');
  await expect(alert.locator('a[href="mailto:nnkm8329@gmail.com"]')).toBeAttached();
});

test('未入力では送らない', async ({ page }) => {
  let sent = false;
  await page.route(API, (r) => { sent = true; return r.fulfill({ status: 200, body: '{"success":true}' }); });
  await page.goto('/');
  await page.locator('#contact form').getByRole('button', { name: '送信する' }).click();
  await page.waitForTimeout(500);
  expect(sent).toBe(false);
});

test('MAIL ME の丸ボタンはなく、一言と連絡先ボタンの間が空きすぎない', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await expect(contact.getByText('MAIL ME')).toHaveCount(0);
  const lead = await contact.getByText('お問い合わせはこちらから。').boundingBox();
  const first = await contact.getByRole('link', { name: /メール/ }).boundingBox();
  const form = await contact.locator('form').boundingBox();
  // 一言のすぐ下にフォームか連絡先が続く
  expect(Math.min(first!.y, form!.y) - (lead!.y + lead!.height)).toBeLessThan(48);
});
