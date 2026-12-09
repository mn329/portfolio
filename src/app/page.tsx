import { getLastUpdated, getProfile, getTimeline, getWorks } from '@/lib/content';
import { skills } from '@/content/skills';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Works } from '@/components/sections/Works';
import { Skills } from '@/components/sections/Skills';
import { Experience } from '@/components/sections/Experience';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';

export default async function Home() {
  const [profile, works, timeline, updated] = await Promise.all([getProfile(), getWorks(), getTimeline(), getLastUpdated()]);
  return (
    <>
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Works works={works} />
        <Skills groups={skills} />
        <Experience items={timeline} />
        <Contact profile={profile} />
      </main>
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
