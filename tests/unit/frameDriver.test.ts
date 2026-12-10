import { describe, it, expect } from 'vitest';
import { planFrame, IDLE_MS } from '@/components/three/frameDriver';

describe('planFrame', () => {
  it('R3F の時計は秒で渡す（rAF のミリ秒のままだと揺れる）', () => {
    expect(planFrame(1500, 0, true).clock).toBe(1.5);
  });
  it('見えている間は毎フレーム描く', () => {
    expect(planFrame(10_000, 0, true).draw).toBe(true);
  });
  it('消えていても、操作の直後は描く（消えていく途中・また出てくる途中）', () => {
    expect(planFrame(1000 + IDLE_MS, 1000, false).draw).toBe(true);
  });
  it('消えていて、操作もしばらくなければ描かない', () => {
    expect(planFrame(1001 + IDLE_MS, 1000, false).draw).toBe(false);
  });
});
