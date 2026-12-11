import { describe, it, expect } from 'vitest';
import { works } from '@/content/works';
import { timeline } from '@/content/timeline';
import { profile } from '@/content/profile';

// 表記ルール: 日本語の並列は「・」、期間は「2025.03〜」「2026.05〜2026.09」、
// 製品名・技術名と日本語の間は半角スペース、Web は大文字、本文は「。」で終える
const texts = [
  ...works.flatMap((w) => [w.label, w.category, w.summary, w.overview, ...w.meta.map((m) => m.value), ...w.challenges.flatMap((c) => [c.title, c.problem, c.solution])]),
  ...timeline.flatMap((t) => [t.date, t.title, t.body]),
  ...profile.strengths.flatMap((s) => [s.title, s.body]),
  profile.origin, profile.school, profile.grade, profile.hobby ?? '',
];

describe('表記の統一', () => {
  it('「 · 」を使わない', () => expect(texts.filter((s) => s.includes('·'))).toEqual([]));
  it('期間は「〜」でつなぎ、前後にスペースや「—」を使わない', () =>
    expect(texts.filter((s) => /\d{4}\.\d{2}\s*—|\d\s+〜|〜\s+\d/.test(s))).toEqual([]));
  it('「web」は小文字で書かない', () => expect(texts.filter((s) => /(^|[^A-Za-z])web(?![a-z])/.test(s))).toEqual([]));
  it('製品名と日本語の間を詰めない', () =>
    expect(texts.filter((s) => /(App Store|FlutterKaigi|Flutter|React|SwiftUI|JPEG|Next\.js)[ぁ-んァ-ヶ一-龯]|[ぁ-んァ-ヶ一-龯](Flutter|React)|FlutterKaigi\d/.test(s))).toEqual([]));
  it('経歴の本文は「。」で終える', () => expect(timeline.filter((t) => !t.body.endsWith('。')).map((t) => t.body)).toEqual([]));
  it('Nostargia は U-22 に応募していないので書かない', () => expect(texts.filter((s) => s.includes('U-22'))).toEqual([]));
});
