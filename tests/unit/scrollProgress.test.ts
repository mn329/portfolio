import { describe, it, expect } from 'vitest';
import { at, KEYS, narrowPlacement, targetOpacity } from '@/lib/scrollProgress';

describe('at', () => {
  it('returns first key at 0 and last key past the end', () => {
    expect(at(0)).toEqual(KEYS[0]);
    expect(at(1)).toEqual(KEYS[KEYS.length - 1]);
  });
  it('hits keys exactly', () => expect(at(0.38)[1]).toBeCloseTo(0));
  it('eases between keys (midpoint is average)', () => expect(at(0.09)[1]).toBeCloseTo((1.9 + 2.2) / 2));
});

describe('targetOpacity', () => {
  it('is 1 by default', () => expect(targetOpacity({ overText: false, narrow: false, p: 0.3, detail: false })).toBe(1));
  it('dims behind text', () => expect(targetOpacity({ overText: true, narrow: false, p: 0.3, detail: false })).toBe(0.18));
  it('dims on narrow screens', () => expect(targetOpacity({ overText: false, narrow: true, p: 0.3, detail: false })).toBe(0.35));
  it('fades out at the end (contact)', () => expect(targetOpacity({ overText: false, narrow: false, p: 1, detail: false })).toBe(0));
  it('is subtle on detail pages', () => expect(targetOpacity({ overText: false, narrow: false, p: 1, detail: true })).toBe(0.5));
});

describe('narrowPlacement (スマホでの 3D の位置と大きさ)', () => {
  // カメラ fov 35°・距離 9 で見える高さ（ワールド単位）
  const visibleH = 2 * 9 * Math.tan((35 / 2) * (Math.PI / 180));
  for (const [w, h] of [[390, 844], [375, 667], [430, 932]]) {
    it(`${w}x${h} でトップの球が横にはみ出さず、ヘッダーの下に収まる`, () => {
      const { y, s } = narrowPlacement(KEYS[0][3]);
      const unit = h / visibleH; // 1 単位あたりの px
      const r = 1.7 * s * unit;
      expect(2 * r).toBeLessThanOrEqual(w * 0.9);
      const top = h / 2 - y * unit - r;
      expect(top).toBeGreaterThanOrEqual(64); // ヘッダーの高さ
    });
  }
});
