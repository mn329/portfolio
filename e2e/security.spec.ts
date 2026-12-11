import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

// 本番（Vercel）と同じヘッダーをローカルのページにも付けて、CSP で壊れるものがないか確かめる
const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
const headers = Object.fromEntries(config.headers.find((h) => h.source === '/(.*)')!.headers.map((h) => [h.key.toLowerCase(), h.value]));

async function withProdHeaders(page: Page) {
  const violations: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text()); });
  // CSP はページ（HTML）の応答に付いていれば効く
  await page.route('http://localhost:3100/**', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), ...headers } });
  });
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
  return violations;
}

test('本番のヘッダーに主要なセキュリティヘッダーがそろっている', () => {
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['content-security-policy']).toContain("object-src 'none'");
  expect(headers['content-security-policy']).toContain('connect-src');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toContain('camera=()');
});

test('CSP を付けてもトップ・3D・作品詳細が動き、違反が出ない', async ({ page }) => {
  const violations = await withProdHeaders(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toBeAttached({ timeout: 15_000 });
  await expect(page.locator('html')).toHaveClass(/motion/);
  await page.goto('/works/recolle');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(violations).toEqual([]);
});

test('CSP を付けてもお問い合わせフォームを送れる', async ({ page }) => {
  const violations = await withProdHeaders(page);
  await page.route('https://api.web3forms.com/submit', (r) => r.fulfill({ json: { success: true } }));
  await page.goto('/');
  const card = page.getByTestId('contact-card');
  await card.scrollIntoViewIfNeeded();
  await card.getByLabel('お名前').fill('テスト');
  await card.getByLabel('メールアドレス').fill('test@example.com');
  await card.getByLabel('お問い合わせ内容').fill('こんにちは');
  await expect(async () => {
    await card.getByRole('button', { name: '送信する' }).click();
    await expect(page.locator('#contact')).toContainText('送信しました', { timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  expect(violations).toEqual([]);
});
