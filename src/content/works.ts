import type { Work } from './types';

const shots = (slug: string, title: string) =>
  [1, 2, 3, 4].map((i) => ({ src: `/images/works/${slug}/0${i}.webp`, alt: `${title} の画面 ${i}` }));

export const works: Work[] = [
  {
    slug: 'nostargia',
    title: 'Nostargia',
    label: 'チーム開発・PM',
    category: 'チーム開発・学内コンテスト',
    summary: '日記を、星空に。書いた気持ちが星になって夜空に浮かぶ日記アプリ（Web）',
    stack: 'React / Three.js / Gemini',
    meta: [
      { label: 'ROLE', value: 'PM兼テックリード' },
      { label: 'TEAM', value: '8人' },
      { label: 'YEAR', value: '2025' },
      { label: 'AWARD', value: '学内コンテスト 技術力賞' },
    ],
    overview:
      '日記の文章を Gemini で感情分析し、その結果を3D空間の星として描画するWebアプリ。SNS疲れをした人が、評価を気にせず自分の気持ちを振り返れる場所をつくった。\nPM兼テックリードとして、要件定義・技術選定・進捗管理・コードレビューを統括した。',
    numbers: [],
    tech: ['React', 'Three.js', 'TypeScript', 'Supabase', 'Gemini API'],
    challenges: [
      { title: '感情判定のブレ', problem: '文章だけでは感情の判定がぶれやすく、フィードバックの一貫性を保てなかった。', solution: '感情を5つの指標で数値化して3軸に集約し、その分析結果を Gemini に渡すことで出力の一貫性を高めた。' },
      { title: '星が増えるほど重くなる', problem: '星を1つずつ描画するとドローコールが増え、モバイル端末でフレームレートが落ちた。', solution: '静的な星は Instances で一括描画し、PerformanceMonitor で描画品質を動的に調整して負荷を抑えた。' },
      { title: '短い期間と経験の差', problem: '開発期間が短く、メンバーのコーディング経験にも差があった。', solution: '要件定義後、上流工程とデモ開発を分担して並行し、技術選定とキャッチアップを両立した。' },
    ],
    links: [{ label: 'GitHub ↗', url: 'https://github.com/JIsaiah/Nostargia' }],
    screenshots: shots('nostargia', 'Nostargia'),
    order: 1,
  },
  {
    slug: 'forest',
    title: 'Forest',
    label: '業務委託',
    category: '業務委託・株式会社ドットログ',
    summary: 'フットサル大会の参加、管理アプリ',
    stack: 'Flutter / Supabase',
    meta: [
      { label: 'ROLE', value: 'モバイル実装' },
      { label: 'TEAM', value: '2人' },
      { label: 'PERIOD', value: '2025.03〜' },
      { label: 'PLATFORM', value: 'iOS / Android' },
    ],
    overview:
      'Flutter 未経験から約2ヶ月で実案件に参画。ホーム画面など、実際のユーザーが日常的に使う機能を Flutter で構築した。初めての PR ベースの開発で、チーム開発の基本を実務の中で身につけた。',
    numbers: [{ value: '2ヶ月', label: 'Flutter 学習開始から実案件参画まで' }],
    tech: ['Flutter', 'Dart', 'Supabase'],
    challenges: [
      { title: '未経験からの実案件', problem: 'Flutter 未経験で参画し、開発中に手が止まることが多かった。', solution: 'ブラウザでの調査に加え、解決できない点は先輩エンジニアに積極的に相談し、一つずつ解消した。' },
      { title: '初めての PR 開発', problem: 'PR ベースの開発が初めてで、GitHub の操作にも不慣れだった。', solution: '動画や技術ブログで手順を確認し、不明点を解消してから作業することで誤操作を防いだ。' },
    ],
    links: [],
    screenshots: shots('forest', 'Forest'),
    order: 2,
  },
  {
    slug: 'recolle',
    title: 'recolle',
    label: '個人開発',
    category: '個人開発・App Store 公開',
    summary: 'ライブや映画の「感動」を、チケットと一緒に残せるアプリ',
    stack: 'Flutter / Supabase',
    meta: [
      { label: 'ROLE', value: '企画・デザイン・実装・審査対応' },
      { label: 'TEAM', value: '個人' },
      { label: 'RELEASE', value: '2025.10' },
      { label: 'PLATFORM', value: 'iOS' },
    ],
    overview:
      'ライブや映画などの体験をチケット画像とともに記録し、自分の「感動」を振り返るためのツール。要件定義からデザイン、実装、App Store 審査対応まで一人で担当した。お気に入りアーティストの今後の公演を自動で集める機能も実装。',
    numbers: [
      { value: '197', label: 'コミット' },
      { value: '45', label: 'テストファイル' },
      { value: '6', label: 'Edge Functions' },
    ],
    tech: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Supabase', 'Gemini API'],
    challenges: [
      { title: '公演情報を手入力せずに集めたい', problem: 'お気に入りアーティストの今後の公演を自動で集めたいが、Gemini の検索グラウンディングは無料枠では使えなかった。', solution: 'MusicBrainz で公式サイトを特定し、ライブ・ツアーのページを Gemini の URL context で読み取って公演を抽出。結果は24時間キャッシュする。' },
      { title: '記録作成画面の肥大化', problem: '記録作成画面にロジックが集中し、変更のたびに影響範囲が読めなくなっていた。', solution: '入力内容と操作を RecordFormViewModel に集約し、画面を部品に分割（680行削減）。ViewModel には単体テストを追加した。' },
      { title: '高解像度画像が重い', problem: 'チケット写真のアップロードが重く、一覧表示のメモリ負荷も高かった。', solution: '長辺1920px・JPEG 品質78へ再圧縮し、表示時は縮小デコード。Storage 側でも容量と MIME を制限した。' },
    ],
    links: [
      { label: 'App Store ↗', url: 'https://apps.apple.com/jp/app/id6762868760' },
      { label: 'GitHub ↗', url: 'https://github.com/mn329/recolle' },
    ],
    screenshots: shots('recolle', 'recolle'),
    order: 3,
  },
  {
    slug: 'beercheers',
    title: 'beercheers',
    label: '個人開発',
    category: '個人開発・App Store 公開',
    summary: 'スマホを振るだけで、離れた仲間と乾杯できるアプリ',
    stack: 'Swift / Firebase / watchOS',
    meta: [
      { label: 'ROLE', value: '企画・デザイン・実装' },
      { label: 'TEAM', value: '個人' },
      { label: 'PERIOD', value: '2026.05〜2026.09' },
      { label: 'PLATFORM', value: 'iOS / watchOS' },
    ],
    overview:
      'オンライン飲み会で、スマホを振るだけで離れた仲間と乾杯を共有できる iOS ネイティブアプリ。振動検知・乾杯音・ハプティクス・泡の演出を同じルームの端末へ同期し、招待リンクで簡単に参加できる。Apple Watch にも対応し、手首の乾杯を iPhone 経由で仲間に届ける。',
    numbers: [
      { value: '107', label: 'コミット' },
      { value: '6,900', label: 'Swift 行数' },
      { value: '55', label: 'テスト' },
    ],
    tech: ['Swift 6', 'SwiftUI', 'Firebase', 'CoreMotion', 'WatchConnectivity'],
    challenges: [
      { title: '乾杯音の二重再生と連打', problem: '自分の書き込みが Realtime Database から戻ってきて二重に鳴り、連続書き込みも起きていた。', solution: 'エコーの照合、1.5秒の書き込みクールダウン、初回スナップショットを基準にする処理で抑制した。' },
      { title: 'Apple Watch での乾杯検知', problem: 'Apple Watch では腕の上げ下げなど乾杯以外の動きにも反応し、画面が消えると検知も止まってしまった。', solution: '横方向の加速度を優先する判定に調整し、Extended Runtime Session で画面オフ中も検知を続けるようにした。' },
      { title: '衝撃検知の誤検知', problem: '起動直後のノイズや連打で、乾杯を誤検知していた。', solution: '通常 2.4G の閾値に、起動直後の猶予期間と 0.42 秒のクールダウンを組み合わせた。Watch 側にも同じ仕組みを実装。' },
    ],
    links: [
      { label: 'App Store ↗', url: 'https://apps.apple.com/jp/app/id6815902541' },
      { label: 'GitHub ↗', url: 'https://github.com/mn329/beer_cheers' },
    ],
    screenshots: shots('beercheers', 'beercheers'),
    order: 4,
  },
];
