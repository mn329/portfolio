import { describe, it, expect } from 'vitest';
import { at, KEYS, targetOpacity } from '@/lib/scrollProgress';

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
