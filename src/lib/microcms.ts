import type { Profile, TimelineItem, Work } from '@/content/types';
import type { ContentSource } from './content';

export type CmsPair = { fieldId: 'pair'; label: string; value: string };
export type CmsNumber = { fieldId: 'number'; value: string; label: string };
export type CmsChallenge = { fieldId: 'challenge'; title: string; problem: string; solution: string };
export type CmsLink = { fieldId: 'link'; label: string; url: string };
export type CmsImage = { url: string; width?: number; height?: number };
export type CmsWork = {
  id: string; slug: string; title: string; label: string; category: string; summary: string; stack: string;
  tech: string; overview: string; meta?: CmsPair[]; numbers?: CmsNumber[]; challenges?: CmsChallenge[];
  links?: CmsLink[]; screenshots?: CmsImage[]; order: number; updatedAt: string;
};
export type CmsTimeline = { id: string; date: string; title: string; body: string; order: number; updatedAt: string };
export type CmsStrength = { fieldId: 'strength'; title: string; body: string };
export type CmsProfile = {
  nameJa: string; nameEn: string; role: string; school: string; areas: string; origin: string; grade: string; hobby?: string;
  strengths?: CmsStrength[]; github: string; x?: string; email: string; updatedAt: string;
};

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function mapWork(w: CmsWork): Work {
  return {
    slug: w.slug, title: w.title, label: w.label, category: w.category, summary: w.summary, stack: w.stack,
    tech: list(w.tech), overview: w.overview, order: w.order,
    meta: (w.meta ?? []).map(({ label, value }) => ({ label, value })),
    numbers: (w.numbers ?? []).map(({ label, value }) => ({ label, value })),
    challenges: (w.challenges ?? []).map(({ title, problem, solution }) => ({ title, problem, solution })),
    // 仮の「#」などは出さない
    links: (w.links ?? []).filter((l) => /^https:\/\//.test(l.url)).map(({ label, url }) => ({ label, url })),
    screenshots: (w.screenshots ?? []).map((s, i) => ({ src: `${s.url}?w=600&fm=webp`, alt: `${w.title} の画面 ${i + 1}` })),
  };
}

export const mapTimeline = (t: CmsTimeline): TimelineItem => ({ date: t.date, title: t.title, body: t.body, order: t.order });

export function mapProfile(p: CmsProfile): Profile {
  // CMS に javascript: などが入ってもリンクにしない。必須項目なのでビルドを止めて気付けるようにする
  if (!/^https:\/\//.test(p.github)) throw new Error(`microCMS profile.github must be an https URL: ${p.github}`);
  return {
    nameJa: p.nameJa, nameEn: p.nameEn, role: p.role, school: p.school, areas: list(p.areas), origin: p.origin, grade: p.grade,
    strengths: (p.strengths ?? []).map(({ title, body }) => ({ title, body })), github: p.github, email: p.email,
    ...(p.hobby ? { hobby: p.hobby } : {}),
    ...(p.x && /^https:\/\//.test(p.x) ? { x: p.x } : {}),
  };
}

export const latest = (dates: string[]) => new Date(Math.max(...dates.map((d) => Date.parse(d))));

export type CmsClient = {
  getAllContents<T>(o: { endpoint: string }): Promise<T[]>;
  getObject<T>(o: { endpoint: string }): Promise<T>;
};

export function createCmsSource(client: CmsClient): ContentSource {
  // 1 回のビルド中に何度も呼ばれるので、Promise をキャッシュする
  let w: Promise<CmsWork[]> | undefined;
  let t: Promise<CmsTimeline[]> | undefined;
  let p: Promise<CmsProfile> | undefined;
  const works = () =>
    (w ??= client.getAllContents<CmsWork>({ endpoint: 'works' }).then((r) => {
      if (r.length === 0) throw new Error('microCMS: works is empty — refusing to build an empty portfolio');
      return r;
    }));
  const timeline = () => (t ??= client.getAllContents<CmsTimeline>({ endpoint: 'timeline' }));
  const profile = () => (p ??= client.getObject<CmsProfile>({ endpoint: 'profile' }));
  return {
    works: async () => (await works()).map(mapWork),
    timeline: async () => (await timeline()).map(mapTimeline),
    profile: async () => mapProfile(await profile()),
    updatedAt: async () => {
      const [a, b, c] = await Promise.all([works(), timeline(), profile()]);
      return latest([...a.map((x) => x.updatedAt), ...b.map((x) => x.updatedAt), c.updatedAt]);
    },
  };
}
