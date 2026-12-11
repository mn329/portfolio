import { describe, it, expect } from 'vitest';
import { mapWork, mapProfile, latest, createCmsSource, type CmsWork, type CmsClient } from '@/lib/microcms';
import { pickSource, localSource } from '@/lib/content';

const base: CmsWork = {
  id: 'x', slug: 'demo', title: 'Demo', label: '個人開発', category: '個人開発', summary: 'デモのアプリ', stack: 'Flutter',
  tech: 'Flutter, Dart ,  Supabase', overview: 'a\nb', order: 5, updatedAt: '2027-01-10T00:00:00Z',
};

describe('mapWork', () => {
  it('splits comma tech and trims', () => expect(mapWork(base).tech).toEqual(['Flutter', 'Dart', 'Supabase']));
  it('missing repeaters become empty arrays', () => {
    const w = mapWork(base);
    expect(w.meta).toEqual([]);
    expect(w.numbers).toEqual([]);
    expect(w.challenges).toEqual([]);
    expect(w.links).toEqual([]);
  });
  it('no screenshots → empty (gallery hidden)', () => expect(mapWork(base).screenshots).toEqual([]));
  it('maps screenshots with alt text', () => {
    const w = mapWork({ ...base, screenshots: [{ url: 'https://images.microcms-assets.io/a.png' }] });
    expect(w.screenshots).toEqual([{ src: 'https://images.microcms-assets.io/a.png?w=600&fm=webp', alt: 'Demo の画面 1' }]);
  });
  it('drops links that are not https', () => {
    const w = mapWork({ ...base, links: [{ fieldId: 'link', label: 'x', url: '#' }, { fieldId: 'link', label: 'gh', url: 'https://github.com/a' }] });
    expect(w.links).toEqual([{ label: 'gh', url: 'https://github.com/a' }]);
  });
  it('maps repeaters', () => {
    const w = mapWork({ ...base, challenges: [{ fieldId: 'challenge', title: 't', problem: 'p', solution: 's' }], meta: [{ fieldId: 'pair', label: 'ROLE', value: 'PM' }] });
    expect(w.challenges).toEqual([{ title: 't', problem: 'p', solution: 's' }]);
    expect(w.meta).toEqual([{ label: 'ROLE', value: 'PM' }]);
  });
});

describe('mapProfile', () => {
  it('splits areas', () => {
    const p = mapProfile({ nameJa: 'a', nameEn: 'b c', role: 'r', school: 's', areas: 'モバイル,Web', origin: 'o', grade: 'g', github: 'https://github.com/mn329', email: 'e@x', updatedAt: '2027-01-01T00:00:00Z' });
    expect(p.areas).toEqual(['モバイル', 'Web']);
    expect(p.strengths).toEqual([]);
  });
  const base = { nameJa: 'a', nameEn: 'b c', role: 'r', school: 's', areas: '', origin: 'o', grade: 'g', github: 'https://github.com/mn329', email: 'e@x', updatedAt: '2027-01-01T00:00:00Z' };
  it('keeps hobby only when filled', () => {
    expect(mapProfile({ ...base, hobby: '音楽' }).hobby).toBe('音楽');
    expect(mapProfile({ ...base, hobby: '' }).hobby).toBeUndefined();
    expect(mapProfile(base).hobby).toBeUndefined();
  });
  it('rejects a GitHub URL that is not https (no javascript: links from the CMS)', () => {
    expect(() => mapProfile({ ...base, github: 'javascript:alert(1)' })).toThrow(/github/);
  });
  it('keeps an https X URL', () => expect(mapProfile({ ...base, x: 'https://x.com/mn329' }).x).toBe('https://x.com/mn329'));
  it('drops an empty or non-https X URL', () => {
    expect(mapProfile(base).x).toBeUndefined();
    expect(mapProfile({ ...base, x: '' }).x).toBeUndefined();
    expect(mapProfile({ ...base, x: 'javascript:alert(1)' }).x).toBeUndefined();
  });
});

describe('latest', () => {
  it('returns newest date', () =>
    expect(latest(['2027-01-01T00:00:00Z', '2027-01-09T00:00:00Z', '2026-12-31T00:00:00Z']).toISOString()).toBe('2027-01-09T00:00:00.000Z'));
});

describe('createCmsSource', () => {
  const failing: CmsClient = { getAllContents: () => Promise.reject(new Error('401')), getObject: () => Promise.reject(new Error('401')) };
  it('propagates fetch errors so the build fails', async () => {
    await expect(createCmsSource(failing).works()).rejects.toThrow('401');
  });
  it('rejects an empty works list', async () => {
    const empty: CmsClient = { getAllContents: async () => [] as never[], getObject: async () => ({}) as never };
    await expect(createCmsSource(empty).works()).rejects.toThrow(/works/);
  });
});

describe('pickSource', () => {
  it('uses local data without env', () => expect(pickSource({})).toBe(localSource));
  it('uses local data when only one var is set', () => expect(pickSource({ MICROCMS_SERVICE_DOMAIN: 'x' })).toBe(localSource));
  it('uses CMS when both are set', () => expect(pickSource({ MICROCMS_SERVICE_DOMAIN: 'x', MICROCMS_API_KEY: 'y' })).not.toBe(localSource));
});
