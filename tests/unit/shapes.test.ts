import { describe, it, expect } from 'vitest';
import { createShapes, morphState, mulberry32 } from '@/components/three/shapes';

const pts = (a: Float32Array) => Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);

describe('createShapes', () => {
  const s = createShapes(500, mulberry32(1));
  it('all arrays have n*3 entries', () => {
    for (const a of [s.sphere, s.phone, s.web, s.colors]) expect(a.length).toBe(1500);
  });
  it('sphere points lie on radius 1.7', () => {
    for (const [x, y, z] of pts(s.sphere)) expect(Math.hypot(x, y, z)).toBeCloseTo(1.7, 5);
  });
  it('phone fits in 1.05 x 2.15 box', () => {
    for (const [x, y] of pts(s.phone)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(1.0501);
      expect(Math.abs(y)).toBeLessThanOrEqual(2.1501);
    }
  });
  it('browser fits in 2.4 x 1.5 box', () => {
    for (const [x, y] of pts(s.web)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(2.4001);
      expect(Math.abs(y)).toBeLessThanOrEqual(1.5001);
    }
  });
  it('is deterministic for a seed', () => {
    expect(createShapes(10, mulberry32(7)).phone).toEqual(createShapes(10, mulberry32(7)).phone);
  });
});

describe('morphState', () => {
  it('starts as sphere', () => expect(morphState(0)).toEqual({ from: 'sphere', to: 'phone', f: 0 }));
  it('is phone by p=.25', () => expect(morphState(0.249).f).toBeCloseTo(1, 1));
  it('phone holds until .42', () => expect(morphState(0.3)).toEqual({ from: 'phone', to: 'web', f: 0 }));
  it('is browser after .6', () => expect(morphState(0.7)).toEqual({ from: 'phone', to: 'web', f: 1 }));
});

describe('scatter', () => {
  const s = createShapes(500, mulberry32(3));
  it('has n*3 entries', () => expect(s.scatter.length).toBe(1500));
  it('spreads across a wide box', () => {
    const xs = pts(s.scatter).map((p) => p[0]);
    for (const [x, y, z] of pts(s.scatter)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(5);
      expect(Math.abs(y)).toBeLessThanOrEqual(3);
      expect(Math.abs(z)).toBeLessThanOrEqual(2);
    }
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(8);
  });
});
