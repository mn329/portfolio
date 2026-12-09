import { getLastUpdated, getProfile } from '@/lib/content';
import { Footer } from '@/components/layout/Footer';

export default async function Home() {
  const [profile, updated] = await Promise.all([getProfile(), getLastUpdated()]);
  return (
    <>
      <main>
        <h1>Minato Ishida</h1>
        {['about', 'works', 'skills', 'experience', 'contact'].map((id) => <section key={id} id={id} style={{ height: '100vh' }} />)}
      </main>
      <Footer updated={updated} github={profile.github} email={profile.email} />
    </>
  );
}
