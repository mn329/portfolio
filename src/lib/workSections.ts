import type { Work } from '@/content/types';

export type SectionKey = 'overview' | 'tech' | 'challenges' | 'links';

/** 改行で段落に分け、空行は捨てる */
export function paragraphs(text: string) {
  return text.split('\n').map((p) => p.trim()).filter(Boolean);
}

/** 中身のあるセクションだけを順に返す（CMS で空欄にしても見出しだけ残らないように） */
export function workSections(work: Work): SectionKey[] {
  const keys: SectionKey[] = [];
  if (paragraphs(work.overview).length > 0 || work.numbers.length > 0) keys.push('overview');
  if (work.tech.length > 0) keys.push('tech');
  if (work.challenges.length > 0) keys.push('challenges');
  if (work.links.length > 0) keys.push('links');
  return keys;
}
