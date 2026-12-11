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

test('MAIL ME の丸ボタンはなく、フォームの上に「お問い合わせフォーム」と出る', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await expect(contact.getByText('MAIL ME')).toHaveCount(0);
  await expect(contact.getByText('お問い合わせはこちらから')).toHaveCount(0);
  const card = contact.getByTestId('contact-card');
  const heading = card.getByRole('heading', { name: 'お問い合わせフォーム' });
  await expect(heading).toBeVisible();
  const h = (await heading.boundingBox())!;
  const name = (await card.getByLabel('お名前').boundingBox())!;
  expect(h.y).toBeLessThan(name.y);
});

test('PC: 左に見出しと連絡先、右にフォームのカードを見出しと同じ高さから並べる', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await contact.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const big = (await contact.getByText("Let's talk.").boundingBox())!;
  const card = (await contact.getByTestId('contact-card').boundingBox())!;
  const links = (await contact.getByRole('button', { name: /メール/ }).boundingBox())!;
  expect(card.x).toBeGreaterThan(big.x + big.width - 1); // 見出しの右
  expect(Math.abs(card.y - big.y)).toBeLessThan(60); // 見出しと同じ高さから
  expect(card.x + card.width).toBeGreaterThan(1440 - 40 - 2); // 右に空白を残さない
  expect(links.x + links.width).toBeLessThan(card.x); // 連絡先は左の列
});

test.describe('スマホ', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('見出し → 連絡先 → フォームの順に縦に並ぶ', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator('#contact');
    const big = (await contact.getByText("Let's talk.").boundingBox())!;
    const links = (await contact.getByRole('button', { name: /メール/ }).boundingBox())!;
    const card = (await contact.getByTestId('contact-card').boundingBox())!;
    expect(links.y).toBeGreaterThan(big.y);
    expect(card.y).toBeGreaterThan(links.y);
    expect(card.x + card.width).toBeLessThanOrEqual(390);
  });
});

test.describe('メールのコピー', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });
  test('メールボタンを押すとアドレスがコピーされ、「コピーしました」と出る', async ({ page }) => {
    await page.goto('/');
    const mail = page.locator('#contact').getByRole('button', { name: /メール/ });
    await mail.scrollIntoViewIfNeeded();
    const before = (await mail.boundingBox())!;
    // ページの準備（React の初期化）が終わる前の押下は効かないので、効くまで押し直す
    await expect(async () => {
      await mail.click();
      await expect(mail).toContainText('コピーしました', { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    // 表示が変わってもボタンの大きさは変わらない
    const after = (await mail.boundingBox())!;
    expect(after.width).toBeCloseTo(before.width, 0);
    expect(after.height).toBeCloseTo(before.height, 0);
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('nnkm8329@gmail.com');
    // 少しするとアドレスの表示に戻る
    await expect(mail).toContainText('nnkm8329@gmail.com', { timeout: 4000 });
  });
  for (const width of [1440, 1024, 390]) {
    test(`${width}px でメールボタンが横に伸びず、アイコンが丸いまま`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const mail = page.locator('#contact').getByRole('button', { name: /メール/ });
      const github = page.locator('#contact').getByRole('link', { name: /GitHub/ });
      const m = (await mail.boundingBox())!, g = (await github.boundingBox())!;
      // アドレスの長さぶんだけ広く、高さは他のボタンと同じ
      expect(m.width).toBeLessThan(280);
      expect(m.height).toBeCloseTo(g.height, 0);
      const icon = (await mail.locator('span').first().boundingBox())!;
      expect(icon.width).toBeCloseTo(icon.height, 0);
    });
  }
});

test.describe('フッター', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });
  test('Contact と同じく メール・GitHub・X がアイコン付きで並び、メールはコピーになる', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/mn329');
    await expect(footer.getByRole('link', { name: 'X' })).toHaveAttribute('href', 'https://x.com/minato_engineer');
    await expect(footer.locator('svg')).toHaveCount(3);
    const mail = footer.getByRole('button', { name: /メール/ });
    await mail.scrollIntoViewIfNeeded();
    const before = (await mail.boundingBox())!;
    await expect(async () => {
      await mail.click();
      await expect(mail).toContainText('コピーしました', { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    expect((await mail.boundingBox())!.width).toBeCloseTo(before.width, 0);
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('nnkm8329@gmail.com');
  });
  test('作品詳細のフッターも同じ', async ({ page }) => {
    await page.goto('/works/recolle');
    await expect(page.locator('footer').getByRole('link', { name: 'X' })).toBeAttached();
    await expect(page.locator('footer').getByRole('button', { name: /メール/ })).toBeAttached();
  });
});
