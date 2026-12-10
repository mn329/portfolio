import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  {
    no: '01', en: 'Mobile', ja: 'モバイル',
    items: [
      { name: 'Flutter', icon: 'flutter', main: true },
      { name: 'Swift', icon: 'swift', main: true },
    ],
  },
  {
    no: '02', en: 'Frontend', ja: 'フロントエンド',
    items: [
      { name: 'React', icon: 'react', main: true },
      { name: 'Next.js', icon: 'nextjs', main: true },
      { name: 'TypeScript', icon: 'typescript', main: true },
      { name: 'Three.js', icon: 'threejs' },
      { name: 'HTML', icon: 'html' },
      { name: 'CSS', icon: 'css' },
      { name: 'JavaScript', icon: 'javascript' },
    ],
  },
  {
    no: '03', en: 'Backend / AI', ja: 'バックエンド・AI',
    items: [
      { name: 'Supabase', icon: 'supabase' },
      { name: 'Firebase', icon: 'firebase' },
      { name: 'Gemini API', icon: 'gemini' },
      { name: 'Python (Flask)', icon: 'python' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'MySQL', icon: 'mysql' },
    ],
  },
  {
    no: '04', en: 'Dev & Ops', ja: '開発・運用',
    items: [
      { name: 'Claude Code', mono: { glyph: '✳', color: '#d97757' } },
      { name: 'Codemagic', icon: 'codemagic' },
      { name: 'Azure', icon: 'azure' },
      { name: 'GitHub Actions', icon: 'github' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Figma', icon: 'figma' },
    ],
  },
];
