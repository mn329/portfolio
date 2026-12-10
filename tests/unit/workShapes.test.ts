import { describe, it, expect } from 'vitest';
import { createWorkShape, WORK_SHAPES, mulberry32 } from '@/components/three/shapes';

const pts = (a: Float32Array) => Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);
const make = (slug: string) => createWorkShape(slug, 600, mulberry32(5))!;

describe('createWorkShape', () => {
  it('has a shape for each of the 4 works', () => {
    expect(WORK_SHAPES).toEqual(['nostargia', 'forest', 'recolle', 'beercheers']);
  });
  it.each(['nostargia', 'forest', 'recolle', 'beercheers'])('%s: n*3 finite points within radius 2.6', (slug) => {
    const a = make(slug);
    expect(a.length).toBe(1800);
    for (const [x, y, z] of pts(a)) {
      expect(Number.isFinite(x + y + z)).toBe(true);
      expect(Math.hypot(x, y, z)).toBeLessThanOrEqual(2.6);
    }
  });
  it('returns null for a work without a shape (CMS で追加した作品)', () => {
    expect(createWorkShape('new-work', 10, mulberry32(1))).toBeNull();
  });
  it('is deterministic for a seed', () => {
    expect(createWorkShape('recolle', 20, mulberry32(9))).toEqual(createWorkShape('recolle', 20, mulberry32(9)));
  });
  it('nostargia: letter in front of a starry sky', () => {
    const p = pts(make('nostargia'));
    const inLetter = p.filter(([x, y]) => Math.abs(x) <= 1.31 && y >= -1.21 && y <= 0.51);
    expect(inLetter.length / p.length).toBeGreaterThan(0.4);
    expect(p.filter(([, y]) => y > 0.8).length).toBeGreaterThan(30);
    expect(Math.min(...p.map(([, , z]) => z))).toBeLessThan(-0.5);
  });
  it('forest: ball points lie on radius 1.6', () => {
    for (const [x, y, z] of pts(make('forest'))) expect(Math.hypot(x, y, z)).toBeCloseTo(1.6, 4);
  });
  it('recolle: ticket notches are empty', () => {
    for (const [x, y] of pts(make('recolle'))) {
      expect(Math.hypot(x - 0.9, y - 1.1)).toBeGreaterThan(0.27);
      expect(Math.hypot(x - 0.9, y + 1.1)).toBeGreaterThan(0.27);
    }
  });
  it('recolle: ticket face has live / book / movie icons', () => {
    const p = pts(make('recolle'));
    const near = (cx: number, cy: number, r: number) => p.filter(([x, y]) => Math.hypot(x - cx, y - cy) < r).length;
    expect(near(-1.35, 0.2, 0.15)).toBeGreaterThan(10); // マイクの頭
    expect(near(-0.55, 0, 0.15)).toBeGreaterThan(5); // 本の背
    const ring = p.filter(([x, y]) => Math.abs(Math.hypot(x - 0.25, y) - 0.275) < 0.01).length;
    expect(ring).toBeGreaterThan(10); // フィルムリールの外周
    expect(near(-2, 0, 0.1)).toBeGreaterThan(3); // チケットの左端
  });
  it('beercheers: mug has a handle on the right and foam on top', () => {
    const p = pts(make('beercheers'));
    expect(p.some(([x, y]) => x > 1.1 && Math.abs(y) < 0.6)).toBe(true);
    expect(p.some(([, y]) => y > 1.1)).toBe(true);
  });
});
