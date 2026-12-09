import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  {
    no: '01', en: 'Mobile', ja: 'モバイル',
    items: [
      { name: 'Flutter', icon: 'flutter', badge: '業務委託', use: 'Forest / recolle', main: true },
      { name: 'Swift', icon: 'swift', use: 'SwiftUI · beercheers / フラー', main: true },
    ],
  },
  {
    no: '02', en: 'Frontend', ja: 'フロントエンド',
    items: [
      { name: 'React', icon: 'react', use: 'Nostargia', main: true },
      { name: 'Next.js', icon: 'nextjs', badge: '業務委託', use: '見積支援Web', main: true },
      { name: 'TypeScript', icon: 'typescript', use: 'Nostargia / 見積支援Web', main: true },
      { name: 'Three.js', icon: 'threejs', use: 'Nostargia / このサイト' },
      { name: 'HTML', icon: 'html', use: '' },
      { name: 'CSS', icon: 'css', use: '' },
      { name: 'JavaScript', icon: 'javascript', use: '' },
    ],
  },
  {
    no: '03', en: 'Backend / AI', ja: 'バックエンド・AI',
    items: [
      { name: 'Supabase', icon: 'supabase', use: 'Nostargia / Forest / recolle' },
      { name: 'Firebase', icon: 'firebase', use: 'beercheers' },
      { name: 'Gemini API', icon: 'gemini', use: 'Nostargia（感情分析）' },
      { name: 'Python (Flask)', icon: 'python', use: '' },
      { name: 'FastAPI', icon: 'fastapi', use: '見積支援Web（API連携）' },
      { name: 'MySQL', icon: 'mysql', use: '' },
    ],
  },
  {
    no: '04', en: 'Dev & Ops', ja: '開発・運用',
    items: [
      { name: 'Claude Code', mono: { glyph: '✳', color: '#d97757' }, use: '' },
      { name: 'Codemagic', icon: 'codemagic', use: '' },
      { name: 'Azure', icon: 'azure', use: '' },
      { name: 'GitHub Actions', icon: 'github', use: '' },
      { name: 'Docker', icon: 'docker', use: '見積支援Web' },
      { name: 'Figma', icon: 'figma', use: '' },
    ],
  },
];
