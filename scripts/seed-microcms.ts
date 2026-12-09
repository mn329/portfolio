// ローカルデータを microCMS に投入する（何度実行しても同じ結果。id を slug / 順番で固定する）
// 実行: npx tsx --env-file=.env.local scripts/seed-microcms.ts
import { works } from '../src/content/works';
import { timeline } from '../src/content/timeline';
import { profile } from '../src/content/profile';

const domain = process.env.MICROCMS_SERVICE_DOMAIN;
const key = process.env.MICROCMS_WRITE_KEY;

async function send(path: string, body: unknown, method: 'PUT' | 'PATCH' = 'PUT') {
  const res = await fetch(`https://${domain}.microcms.io/api/v1/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-MICROCMS-API-KEY': key! },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  console.log('ok', path);
}

async function main() {
  if (!domain || !key) throw new Error('MICROCMS_SERVICE_DOMAIN と MICROCMS_WRITE_KEY を .env.local に設定してください');
  for (const w of works) {
    await send(`works/${w.slug}`, {
      slug: w.slug, title: w.title, label: w.label, category: w.category, summary: w.summary, stack: w.stack,
      tech: w.tech.join(', '), overview: w.overview, order: w.order,
      meta: w.meta.map((m) => ({ fieldId: 'pair', ...m })),
      numbers: w.numbers.map((n) => ({ fieldId: 'number', ...n })),
      challenges: w.challenges.map((c) => ({ fieldId: 'challenge', ...c })),
      links: w.links.map((l) => ({ fieldId: 'link', ...l })),
    });
  }
  for (const t of timeline) await send(`timeline/t${String(t.order).padStart(2, '0')}`, t);
  await send('profile', {
    ...profile,
    areas: profile.areas.join(','),
    strengths: profile.strengths.map((s) => ({ fieldId: 'strength', ...s })),
  }, 'PATCH');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
