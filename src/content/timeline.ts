import type { TimelineItem } from './types';

const items: Omit<TimelineItem, 'order'>[] = [
  { date: '2024.01', title: 'Webアプリケーション開発の学習を始める', body: 'HTML / CSS / JavaScript から React・Next.js へ。' },
  { date: '2025.01', title: '知人の案件紹介でFlutterの勉強を始める', body: 'モバイルアプリ開発に出会う。' },
  { date: '2025.08', title: '学内チーム制作 Nostargia — PM兼テックリード', body: '8人チームを率いて要件定義から技術選定・レビューまで担当し、学内コンテストで技術力賞を受賞。' },
  { date: '2025.10', title: '個人開発 recolle — App Store 公開', body: '要件定義からデザイン・実装・審査対応まで一人で担当。' },
  { date: '2026.04', title: 'HAL東京 転入学', body: '成長環境を求めて、大阪から東京へ。' },
  { date: '2026.05', title: 'FlutterKaigi 2026 運営チーム参加', body: 'カンファレンスを支える側としてコミュニティに関わる。' },
  { date: '2026.05 — 09', title: 'iOS ネイティブアプリ beercheers の開発・リリース', body: 'Apple Watch 対応まで完成させ、App Store で公開。' },
  { date: '2026.08', title: '株式会社ドットログ 業務委託', body: '建設業向け見積支援Webのフロントエンドを担当。' },
  { date: '2026.10', title: 'FlutterKaigi 2026 LT登壇', body: 'ルーキーズLT枠で登壇。' },
];

export const timeline: TimelineItem[] = items.map((t, i) => ({ ...t, order: i + 1 }));
