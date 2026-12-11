import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mi-loaded', '1'));
});

test('全セクションの見出しがあり、コンソールエラーがない', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  for (const name of ['ABOUT', 'SELECTED WORKS', 'SKILLS', 'EXPERIENCE']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
  }
  await expect(page.getByText("Let's talk.")).toBeAttached();
  await page.mouse.wheel(0, 20000);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('作品の行に名前と一言が出る', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('[data-work-link][href="/works/recolle"]');
  await expect(row).toContainText('recolle');
  await expect(row).toContainText('ライブや映画の「感動」を、チケットと一緒に残せるアプリ');
});

test('About の学年・卒業予定の下に趣味が出る', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about dt')).toHaveText(['得意領域', '出身・居住地', '学年・卒業予定', '趣味']);
  await expect(page.locator('#about dd').last()).toHaveText('音楽・旅行');
});

test('Skills に 21 技術・Experience に 10 件', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#skills [data-skill]')).toHaveCount(21);
  await expect(page.locator('#experience li')).toHaveCount(10);
});

test('Skills のタイルはアイコン・技術名・MAIN だけ（プロダクト名は出さない）', async ({ page }) => {
  await page.goto('/');
  const flutter = page.locator('#skills [data-skill]').filter({ hasText: 'Flutter' });
  await expect(flutter).toHaveText('FlutterMAIN');
  await expect(page.locator('#skills [data-skill]').filter({ hasText: 'Firebase' })).toHaveText('Firebase');
  for (const name of ['Nostargia', 'recolle', 'beercheers', 'Forest', '業務委託', '見積支援Web']) {
    await expect(page.locator('#skills [data-skill]').filter({ hasText: name })).toHaveCount(0);
  }
});

test('Contact の GitHub・X・メールはアイコンと名前で出る', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  const gh = contact.getByRole('link', { name: /GitHub/ });
  await expect(gh).toHaveAttribute('href', 'https://github.com/mn329');
  await expect(gh.locator('svg')).toBeAttached();
  const mail = contact.getByRole('button', { name: /メール/ });
  await expect(mail).toContainText('nnkm8329@gmail.com');
  await expect(mail.locator('svg')).toBeAttached();
  await expect(gh).toContainText('@mn329');
  const x = contact.getByRole('link', { name: /^X/ });
  await expect(x).toHaveAttribute('href', 'https://x.com/minato_engineer');
  await expect(x).toContainText('@minato_engineer');
  await expect(x.locator('svg')).toBeAttached();
});

test('Experience に Forest（ドットログ業務委託・2025.03）が入っている', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('#experience li').filter({ hasText: 'Forest' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('2025.03');
});

test('Contact にメールと GitHub', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact').getByText('nnkm8329@gmail.com')).toBeVisible();
  await expect(page.locator('#contact a[href="https://github.com/mn329"]')).toBeAttached();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('動きを止めても文字が全部見える', async ({ page }) => {
    await page.goto('/');
    const styles = await page.$$eval('h1 span, .reveal, #experience li', (els) =>
      els.map((e) => [getComputedStyle(e).opacity, getComputedStyle(e).transform]));
    expect(styles.length).toBeGreaterThan(10);
    for (const [o, t] of styles) {
      expect(o).toBe('1');
      expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    }
  });
});

test('390px で横スクロールしない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw).toBeLessThanOrEqual(cw);
});

test('hover していない行ではスクショが行の外に隠れている', async ({ page }) => {
  await page.goto('/');
  const leaks = await page.$$eval('[data-work-link]', (rows) =>
    rows.map((a) => {
      const row = a.getBoundingClientRect();
      return [...a.querySelectorAll('img')].filter((img) => img.getBoundingClientRect().top < row.bottom).length;
    }));
  expect(leaks).toEqual([0, 0, 0, 0]);
});
