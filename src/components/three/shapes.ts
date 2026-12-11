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

/** ヘッドホン（About。趣味の音楽）: 上のバンド + 左右のイヤーカップ */
function headphones(n: number, rand: () => number) {
  const out = new Float32Array(n * 3);
  // 角の丸い四角の輪郭（t: 0..1）
  const round = (t: number, a: number, b: number) => {
    const th = t * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
    return [a * Math.sign(c) * Math.abs(c) ** 0.6, b * Math.sign(s) * Math.abs(s) ** 0.6];
  };
  for (let i = 0; i < n; i++) {
    const k = rand();
    let x: number, y: number, z = (rand() - 0.5) * 0.08;
    if (k < 0.32) {
      // バンド: 内側と外側の弧 + 間の点
      const th = (15 + rand() * 150) * (Math.PI / 180), q = rand();
      const r = q < 0.4 ? 1.3 : q < 0.8 ? 1.45 : 1.3 + rand() * 0.15;
      x = r * Math.cos(th); y = -0.15 + r * Math.sin(th);
    } else if (k < 0.37) {
      // バンドとカップをつなぐ部分
      x = 1.3 * (rand() < 0.5 ? -1 : 1) + (rand() - 0.5) * 0.06; y = -0.2 + rand() * 0.4;
    } else {
      // イヤーカップ: 外枠・クッションの線・中の点。厚みを出すため奥行きを広めに
      const side = rand() < 0.5 ? -1 : 1, q = rand();
      const [cx, cy] = q < 0.5 ? round(rand(), 0.32, 0.6) : q < 0.75 ? round(rand(), 0.2, 0.45) : round(rand(), 0.3 * rand(), 0.58 * rand());
      x = side * 1.3 + cx; y = -0.78 + cy; z = (rand() - 0.5) * 0.4;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

/** 球・ヘッドホン・スマホ・ブラウザ・散らばりの点群と、点ごとの色（12% がアクセント） */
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
  // 既存の形の並びを変えないよう、ヘッドホンは最後に作る
  return { sphere, headphones: headphones(n, rand), phone, web, scatter, colors };
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** スクロール量 p (0..1) → どの形からどの形へ、どこまで変形したか */
export function morphState(p: number) {
  // 球 → About でヘッドホン → Works の手前でスマホ
  if (p < 0.17) return { from: 'sphere', to: 'headphones', f: smooth(clamp01((p - 0.02) / 0.07)) } as const;
  if (p < 0.25) return { from: 'headphones', to: 'phone', f: smooth(clamp01((p - 0.17) / 0.07)) } as const;
  return { from: 'phone', to: 'web', f: smooth(clamp01((p - 0.42) / 0.18)) } as const;
}

/** 作品詳細の背景に出す形がある作品 */
export const WORK_SHAPES = ['nostargia', 'forest', 'recolle', 'beercheers'] as const;

type Rand = () => number;
type V3 = [number, number, number];
/** 長さつきの線（t=0..1 → 点）。長さに比例して点を配る */
type Piece = { len: number; at: (t: number) => [number, number] };

const line = (ax: number, ay: number, bx: number, by: number): Piece => ({
  len: Math.hypot(bx - ax, by - ay),
  at: (t) => [ax + (bx - ax) * t, ay + (by - ay) * t],
});
const arc = (cx: number, cy: number, r: number, a0: number, a1: number): Piece => ({
  len: Math.abs(a1 - a0) * r,
  at: (t) => [cx + r * Math.cos(a0 + (a1 - a0) * t), cy + r * Math.sin(a0 + (a1 - a0) * t)],
});
function onPieces(pieces: Piece[], rand: Rand): [number, number] {
  const total = pieces.reduce((s, p) => s + p.len, 0);
  let d = rand() * total;
  for (const p of pieces) {
    if (d <= p.len) return p.at(d / p.len);
    d -= p.len;
  }
  return pieces[pieces.length - 1].at(1);
}

// Nostargia: 手紙（封筒 + 星のシール）と、その後ろの星空
const LW = 1.3, LH = 0.85, LY = -0.35, FLAP_Y = LY + 0.05;
const LETTER_EDGES = [
  line(-LW, LY + LH, LW, LY + LH), line(LW, LY + LH, LW, LY - LH), line(LW, LY - LH, -LW, LY - LH), line(-LW, LY - LH, -LW, LY + LH),
  line(-LW, LY + LH, 0, FLAP_Y), line(0, FLAP_Y, LW, LY + LH),
  line(-LW, LY - LH, -0.35, LY - 0.1), line(LW, LY - LH, 0.35, LY - 0.1),
];
const starEdges = (cx: number, cy: number, R: number) => {
  const v = Array.from({ length: 10 }, (_, k) => {
    const a = Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? R * 0.4 : R;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });
  return v.map(([x, y], k) => line(x, y, v[(k + 1) % 10][0], v[(k + 1) % 10][1]));
};
const SEAL = starEdges(0, FLAP_Y, 0.2);
const SKY_STARS = [starEdges(-1.5, 1.45, 0.22), starEdges(1.2, 1.75, 0.16), starEdges(1.9, 0.9, 0.12)];
function letter(rand: Rand): V3 {
  const k = rand(), z = (rand() - 0.5) * 0.05;
  if (k < 0.45) { const [x, y] = onPieces(LETTER_EDGES, rand); return [x, y, z + 0.3]; }
  if (k < 0.52) { const [x, y] = onPieces(SEAL, rand); return [x, y, z + 0.32]; }
  if (k < 0.62) { const [x, y] = onPieces(SKY_STARS[Math.floor(rand() * SKY_STARS.length)], rand); return [x, y, z - 0.3]; }
  // 星空: 奥に広く散らばる
  for (;;) {
    const x = (rand() - 0.5) * 4.8, y = (rand() - 0.5) * 4.2, zz = -0.2 - rand() * 0.8;
    if (Math.hypot(x, y, zz) <= 2.5) return [x, y, zz];
  }
}

// Forest: フットサルボール（切頂二十面体の縫い目 + 黒い五角形）
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO: V3[] = [];
for (const a of [-1, 1]) for (const b of [-PHI, PHI]) ICO.push([0, a, b], [a, b, 0], [b, 0, a]);
const near = (p: V3, q: V3) => Math.abs((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 - 4) < 1e-6;
const cut = (v: V3, n: V3): V3 => [v[0] + (n[0] - v[0]) / 3, v[1] + (n[1] - v[1]) / 3, v[2] + (n[2] - v[2]) / 3];
const SEAMS: [V3, V3][] = [];
const PENTA: [V3, V3, V3][] = [];
ICO.forEach((v, i) => {
  const ns = ICO.filter((n) => near(v, n));
  ICO.forEach((n, j) => { if (j > i && near(v, n)) SEAMS.push([cut(v, n), cut(n, v)]); });
  ns.forEach((a, i2) => ns.forEach((b, j2) => {
    if (j2 > i2 && near(a, b)) { SEAMS.push([cut(v, a), cut(v, b)]); PENTA.push([v, cut(v, a), cut(v, b)]); }
  }));
});
const onBall = ([x, y, z]: V3): V3 => { const l = Math.hypot(x, y, z) / 1.6; return [x / l, y / l, z / l]; };
function ball(rand: Rand): V3 {
  const k = rand();
  if (k < 0.4) {
    const [a, b] = SEAMS[Math.floor(rand() * SEAMS.length)], t = rand();
    return onBall([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  // 残りは黒い五角形を塗る
  const [a, b, c] = PENTA[Math.floor(rand() * PENTA.length)];
  let u = rand(), v = rand();
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  const w = 1 - u - v;
  return onBall([a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v]);
}

// recolle: チケット。券面にライブ（マイク）・本・映画（フィルムリール）のアイコン
const BOOK_EDGES = [
  // 開いた本: 左右のページの外枠 + 背 + 文字の行
  line(-0.68, -0.4, -0.68, 0.42), line(-0.68, 0.42, 0, 0.34), line(0, 0.34, 0.68, 0.42), line(0.68, 0.42, 0.68, -0.4),
  line(-0.68, -0.4, 0, -0.46), line(0, -0.46, 0.68, -0.4), line(0, -0.46, 0, 0.34),
  ...[0.25, 0.1, -0.05, -0.2].flatMap((y) => [line(-0.56, y + 0.08, -0.12, y + 0.08), line(0.12, y + 0.08, 0.56, y + 0.08)]),
];
const REEL_EDGES = [
  arc(1.6, 0, 0.55, 0, Math.PI * 2), arc(1.6, 0, 0.08, 0, Math.PI * 2),
  ...Array.from({ length: 5 }, (_, k) => arc(1.6 + 0.3 * Math.cos((k * 2 * Math.PI) / 5 + Math.PI / 2), 0.3 * Math.sin((k * 2 * Math.PI) / 5 + Math.PI / 2), 0.13, 0, Math.PI * 2)),
];
/** アイコン 3 つ（横幅 4.3 ほど。券面に縮めて置く） */
function recordIcon(rand: Rand): V3 {
  const k = rand(), z = (rand() - 0.5) * 0.05;
  if (k < 0.33) {
    // マイク: 丸い頭 + 細くなる持ち手
    if (rand() < 0.55) {
      const th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1), r = 0.3;
      return [-1.6 + r * Math.sin(ph) * Math.cos(th), 0.4 + r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)];
    }
    const h = rand(), r = 0.13 - 0.06 * h, th = rand() * Math.PI * 2;
    return [-1.6 + r * Math.cos(th), 0.12 - h * 0.85, r * Math.sin(th)];
  }
  if (k < 0.66) {
    // 本のページは少し反る
    const [x, y] = onPieces(BOOK_EDGES, rand);
    return [x, y, 0.12 * Math.sin((Math.abs(x) / 0.68) * Math.PI) + z];
  }
  const [x, y] = onPieces(REEL_EDGES, rand);
  return [x, y, z];
}

const TW = 2, TH = 1.1, NX = 0.9, NR = 0.3;
const TICKET_EDGES = [
  line(-TW, TH, NX - NR, TH), arc(NX, TH, NR, Math.PI, 2 * Math.PI), line(NX + NR, TH, TW, TH),
  line(TW, TH, TW, -TH),
  line(TW, -TH, NX + NR, -TH), arc(NX, -TH, NR, 0, Math.PI), line(NX - NR, -TH, -TW, -TH),
  line(-TW, -TH, -TW, TH),
];
const STUB_ROWS: [x0: number, x1: number, y: number, h: number][] = [[1.2, 1.7, 0.3, 0.12], [1.2, 1.55, -0.1, 0.08]];
function ticket(rand: Rand): V3 {
  const k = rand(), z = (rand() - 0.5) * 0.05;
  if (k < 0.4) { const [x, y] = onPieces(TICKET_EDGES, rand); return [x, y, z]; }
  if (k < 0.5) return [NX, -0.8 + (Math.floor(rand() * 10) + rand() * 0.5) * 0.16, z];
  if (k < 0.56) {
    const [x0, x1, y, h] = STUB_ROWS[Math.floor(rand() * STUB_ROWS.length)];
    return [x0 + rand() * (x1 - x0), y + (rand() - 0.5) * h, z];
  }
  const [x, y, zz] = recordIcon(rand);
  return [x * 0.5 - 0.55, y * 0.5, zz * 0.5];
}

// beercheers: 取っ手つきのジョッキ + 上の泡
const MR = 0.75, MB = -1.4, MT = 0.8;
const FOAM: V3[] = [[-0.5, 0.95, 0.1], [-0.15, 1.05, -0.1], [0.2, 1.0, 0.15], [0.52, 0.93, -0.05]];
function mug(rand: Rand): V3 {
  const k = rand();
  if (k < 0.4) { const th = rand() * Math.PI * 2; return [MR * Math.cos(th), MB + rand() * (MT - MB), MR * Math.sin(th)]; }
  if (k < 0.48) { const th = rand() * Math.PI * 2, r = MR * Math.sqrt(rand()); return [r * Math.cos(th), MB, r * Math.sin(th)]; }
  if (k < 0.62) {
    const a = -Math.PI / 2 + rand() * Math.PI;
    return [MR + 0.55 * Math.cos(a) + (rand() - 0.5) * 0.06, -0.25 + 0.6 * Math.sin(a), (rand() - 0.5) * 0.12];
  }
  if (k < 0.87) {
    // 泡: 球の上半分
    const [cx, cy, cz] = FOAM[Math.floor(rand() * FOAM.length)], th = rand() * Math.PI * 2, ph = Math.acos(rand()), r = 0.32;
    return [cx + r * Math.sin(ph) * Math.cos(th), cy + r * Math.cos(ph), cz + r * Math.sin(ph) * Math.sin(th)];
  }
  const th = rand() * Math.PI * 2, r = (MR - 0.1) * Math.sqrt(rand());
  return [r * Math.cos(th), MB + 0.1 + rand() * (MT - MB - 0.2), r * Math.sin(th)];
}

const MAKERS: Record<(typeof WORK_SHAPES)[number], (rand: Rand) => V3> = { nostargia: letter, forest: ball, recolle: ticket, beercheers: mug };

export function hasWorkShape(slug: string): slug is (typeof WORK_SHAPES)[number] {
  return (WORK_SHAPES as readonly string[]).includes(slug);
}

/** 作品ごとの形の点群。形が決まっていない作品は null（球のまま） */
export function createWorkShape(slug: string, n = COUNT, rand: Rand = Math.random) {
  if (!hasWorkShape(slug)) return null;
  const make = MAKERS[slug], out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set(make(rand), i * 3);
  return out;
}
