export type Key = [p: number, x: number, y: number, s: number];

/** スクロール量ごとの 3D の位置と大きさ */
export const KEYS: Key[] = [
  [0, 1.9, 0.5, 1.0], // hero
  [0.18, 2.2, 0, 1.05], // about
  [0.38, 0, 0, 0.85], // works: 中央
  [0.55, 2.6, 0.6, 0.6], // skills: 右上に小さく
  [0.75, 2.4, 0, 0.6], // experience
  [0.95, 2.4, -0.3, 0.9], // contact
];

export function at(p: number): Key {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (p <= b[0]) {
      const f = Math.max(0, (p - a[0]) / (b[0] - a[0]));
      const s = f * f * (3 - 2 * f);
      return a.map((v, j) => v + (b[j] - v) * s) as Key;
    }
  }
  return KEYS[KEYS.length - 1];
}

/** スマホ幅では中央・上寄せにし、画面の幅に収まる大きさまでに抑える（球の直径 3.4 に対し、見える幅は 2.6 ほど）。もともと小さい形はそのまま */
export function narrowPlacement(s: number) {
  return { x: 0, y: 1.15, s: Math.min(s, 0.65) };
}

export function targetOpacity({ overText, narrow, p, detail }: { overText: boolean; narrow: boolean; p: number; detail: boolean }) {
  if (detail) return 0.5;
  const base = overText ? 0.18 : narrow ? 0.35 : 1;
  return base * (p > 0.9 ? Math.max(0, 1 - (p - 0.9) * 12) : 1);
}

export function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}
