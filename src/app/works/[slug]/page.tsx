import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLastUpdated, getNextWork, getProfile, getWorks } from '@/lib/content';
import { WorkDetail } from '@/components/work/WorkDetail';
import { Footer } from '@/components/layout/Footer';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getWorks()).map((w) => ({ slug: w.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = (await getWorks()).find((w) => w.slug === slug);
  return work ? { title: `${work.title} — Minato Ishida`, description: work.summary } : {};
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const works = await getWorks();
  const index = works.findIndex((w) => w.slug === slug);
  if (index < 0) notFound();
  const [profile, updated] = await Promise.all([getProfile(), getLastUpdated()]);
  return (
    <>
      <WorkDetail work={works[index]} index={index} next={getNextWork(works, slug)} />
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
