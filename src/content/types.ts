export type Pair = { label: string; value: string };
export type Screenshot = { src: string; alt: string };
export type Challenge = { title: string; problem: string; solution: string };
export type Link = { label: string; url: string };

export type Work = {
  slug: string;
  title: string;
  /** 行のラベル 例: 個人開発 */
  label: string;
  /** 詳細上部 例: 個人開発・App Store 公開 */
  category: string;
  /** 専門用語なしの一言 */
  summary: string;
  /** 行の技術 例: Flutter / Supabase */
  stack: string;
  /** ROLE / TEAM / … 最大4 */
  meta: Pair[];
  /** 改行で段落 */
  overview: string;
  /** value=数字, label=説明 */
  numbers: Pair[];
  tech: string[];
  challenges: Challenge[];
  links: Link[];
  screenshots: Screenshot[];
  order: number;
};

export type TimelineItem = { date: string; title: string; body: string; order: number };

export type Strength = { title: string; body: string };

export type Profile = {
  nameJa: string;
  nameEn: string;
  role: string;
  school: string;
  areas: string[];
  origin: string;
  grade: string;
  /** 趣味。空なら About に出さない */
  hobby?: string;
  strengths: Strength[];
  github: string;
  /** X（旧 Twitter）の URL。空なら Contact に出さない */
  x?: string;
  email: string;
};

export type SkillItem = {
  name: string;
  icon?: string;
  mono?: { glyph: string; color: string };
  main?: boolean;
};

export type SkillGroup = { no: string; en: string; ja: string; items: SkillItem[] };
