import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';

// 34px で表示する技術アイコンは 96px・8KB 以下に抑える（大きい画像が写真の読み込みを遅らせていた）
describe('tech icons', () => {
  const dir = 'public/images/tech';
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
    it(`${f} is small`, () => {
      const buf = readFileSync(`${dir}/${f}`);
      // 中身が WebP のものもある（ブラウザは中身で判断するので表示は問題ない）
      const width = buf.toString('ascii', 0, 4) === 'RIFF' ? buf.readUInt16LE(26) & 0x3fff : buf.readUInt32BE(16);
      expect(width).toBeLessThanOrEqual(96);
      expect(statSync(`${dir}/${f}`).size).toBeLessThanOrEqual(8 * 1024);
    });
  }
});

describe('cache headers', () => {
  it('images are cached by the browser', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    const images = config.headers.find((h) => h.source.startsWith('/images'));
    expect(images?.headers.find((h) => h.key === 'Cache-Control')?.value).toMatch(/max-age=[1-9]/);
  });
});
