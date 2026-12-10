import { describe, it, expect } from 'vitest';
import { getWorks, getWork, getNextWork, getTimeline, getProfile, formatDate } from '@/lib/content';

describe('local content', () => {
  it('works are ordered nostargia, forest, recolle, beercheers', async () => {
    expect((await getWorks()).map((w) => w.slug)).toEqual(['nostargia', 'forest', 'recolle', 'beercheers']);
  });
  it('every work has a plain summary, 4 screenshots and 2+ challenges', async () => {
    for (const w of await getWorks()) {
      expect(w.summary.length).toBeGreaterThan(5);
      expect(w.screenshots).toHaveLength(4);
      expect(w.challenges.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('links never contain placeholder "#"', async () => {
    for (const w of await getWorks()) for (const l of w.links) expect(l.url).toMatch(/^https:\/\//);
  });
  it('getWork returns undefined for unknown slug', async () => {
    expect(await getWork('nope')).toBeUndefined();
    expect((await getWork('recolle'))?.title).toBe('recolle');
  });
  it('getNextWork wraps around', async () => {
    const works = await getWorks();
    expect(getNextWork(works, 'recolle').slug).toBe('beercheers');
    expect(getNextWork(works, 'beercheers').slug).toBe('nostargia');
  });
  it('timeline has 10 items in date order', async () => {
    const t = await getTimeline();
    expect(t).toHaveLength(10);
    expect(t[0].date).toBe('2024.01');
    expect(t[2].title).toBe('株式会社ドットログ 業務委託（Forest）');
    expect(t[9].title).toBe('FlutterKaigi 2026 LT登壇');
  });
  it('profile has public contact', async () => {
    const p = await getProfile();
    expect(p.email).toBe('nnkm8329@gmail.com');
    expect(p.github).toBe('https://github.com/mn329');
  });
  it('formatDate uses JST', () => {
    expect(formatDate(new Date('2026-12-09T16:00:00Z'))).toBe('2026.12.10');
  });
});
