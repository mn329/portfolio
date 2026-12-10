export const COUNT = 2400;

/** 決まった並びの乱数（テストと SSR/CSR で同じ形にするため） */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 球・スマホ・ブラウザ・散らばりの点群と、点ごとの色（12% がアクセント） */
export function createShapes(n = COUNT, rand: () => number = Math.random) {
  const sphere = new Float32Array(n * 3);
  const phone = new Float32Array(n * 3);
  const web = new Float32Array(n * 3);
  const scatter = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1), r = 1.7;
    sphere.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3);

    // スマホ: 外枠 + ノッチ + 画面内の点
    const W = 1.05, H = 2.15, k = rand();
    let x: number, y: number;
    if (k < 0.55) {
      const per = rand() * 2 * (W + H) * 2;
      const q = per % (2 * (W + H));
      if (q < 2 * W) { x = -W + q; y = H; } else { x = W; y = H - (q - 2 * W); }
      if (per > 2 * (W + H)) { x = -x; y = -y; }
    } else if (k < 0.6) { x = (rand() - 0.5) * 0.6; y = H - 0.15; }
    else { x = (Math.round((rand() - 0.5) * 8) / 8) * W * 1.6; y = (Math.round((rand() - 0.5) * 14) / 14) * H * 1.7; }
    phone.set([x, y, (rand() - 0.5) * 0.05], i * 3);

    // ブラウザ: 外枠 + タブバー + ボタン 3 つ + コンテンツ 3 列
    const BW = 2.4, BH = 1.5, k2 = rand();
    if (k2 < 0.4) {
      const per = rand() * 4;
      if (per < 1) { x = -BW + per * 2 * BW; y = BH; }
      else if (per < 2) { x = BW; y = BH - (per - 1) * 2 * BH; }
      else if (per < 3) { x = BW - (per - 2) * 2 * BW; y = -BH; }
      else { x = -BW; y = -BH + (per - 3) * 2 * BH; }
    } else if (k2 < 0.55) { x = -BW + rand() * 2 * BW; y = BH - 0.3; }
    else if (k2 < 0.62) { const c = Math.floor(rand() * 3); x = -BW + 0.2 + c * 0.18 + (rand() - 0.5) * 0.05; y = BH - 0.15 + (rand() - 0.5) * 0.05; }
    else { const col = Math.floor(rand() * 3); x = -BW + 0.3 + col * 1.55 + rand() * 1.25; y = BH - 0.6 - rand() * 1.9 * (col === 0 ? 0.4 : 1); }
    web.set([x, y, (rand() - 0.5) * 0.05], i * 3);

    // 404 の「迷子」: 画面いっぱいに散らばる
    scatter.set([(rand() - 0.5) * 10, (rand() - 0.5) * 6, (rand() - 0.5) * 4], i * 3);

    colors.set(rand() < 0.12 ? [1, 0.35, 0.21] : [0.07, 0.07, 0.07], i * 3);
  }
  return { sphere, phone, web, scatter, colors };
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** スクロール量 p (0..1) → どの形からどの形へ、どこまで変形したか */
export function morphState(p: number) {
  if (p < 0.25) return { from: 'sphere', to: 'phone', f: smooth(clamp01((p - 0.08) / 0.17)) } as const;
  return { from: 'phone', to: 'web', f: smooth(clamp01((p - 0.42) / 0.18)) } as const;
}
