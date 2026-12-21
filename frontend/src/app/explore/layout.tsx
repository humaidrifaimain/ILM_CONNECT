import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { OG_IMAGE } from '@/lib/site';
import { breadcrumbLd } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'Explore the Platform',
  description:
    'Take a peek inside Ilmbit: live one-to-one Qur’an lessons, interactive slides, games, quizzes and badges for kids, plus class reminders and lesson notes for parents on WhatsApp.',
  alternates: { canonical: '/explore' },
  openGraph: { images: OG_IMAGE, url: '/explore', title: 'Explore the Platform | Ilmbit', description: 'Take a peek inside Ilmbit: live one-to-one Qur’an lessons, interactive slides, games, quizzes and badges for kids, plus class reminders and lesson notes for parents on WhatsApp.' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Explore', '/explore')]} />
      {children}
    </>
  );
}
