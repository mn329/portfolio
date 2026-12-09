import type { Profile, TimelineItem, Work } from '@/content/types';
import { works } from '@/content/works';
import { timeline } from '@/content/timeline';
import { profile } from '@/content/profile';
import { createClient } from 'microcms-js-sdk';
import { createCmsSource } from './microcms';

export type ContentSource = {
  works(): Promise<Work[]>;
  timeline(): Promise<TimelineItem[]>;
  profile(): Promise<Profile>;
  updatedAt(): Promise<Date>;
};

export const localSource: ContentSource = {
  works: async () => works,
  timeline: async () => timeline,
  profile: async () => profile,
  updatedAt: async () => new Date(),
};

/** 環境変数が 2 つともそろっていれば microCMS、なければローカルデータ */
export function pickSource(env: Record<string, string | undefined>): ContentSource {
  const serviceDomain = env.MICROCMS_SERVICE_DOMAIN, apiKey = env.MICROCMS_API_KEY;
  if (!serviceDomain || !apiKey) return localSource;
  return createCmsSource(createClient({ serviceDomain, apiKey }));
}

const source: ContentSource = pickSource(process.env);

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export async function getWorks() {
  return [...(await source.works())].sort(byOrder);
}

export async function getWork(slug: string) {
  return (await getWorks()).find((w) => w.slug === slug);
}

export function getNextWork(list: Work[], slug: string) {
  return list[(list.findIndex((w) => w.slug === slug) + 1) % list.length];
}

export async function getTimeline() {
  return [...(await source.timeline())].sort(byOrder);
}

export async function getProfile() {
  return source.profile();
}

export function formatDate(d: Date) {
  const parts = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
  const get = (t: string) => parts.find((x) => x.type === t)!.value;
  return `${get('year')}.${get('month')}.${get('day')}`;
}

export async function getLastUpdated() {
  return formatDate(await source.updatedAt());
}
