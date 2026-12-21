import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { OG_IMAGE } from '@/lib/site';
import { breadcrumbLd } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'Careers: Teach Qur’an Online',
  description:
    'Teach Qur’an online with Ilmbit. We welcome qualified male and female teachers of Noorani Qaida, Tajweed and Hifz who speak English well. Apply in four quick steps with your CV.',
  alternates: { canonical: '/teach' },
  openGraph: { images: OG_IMAGE, url: '/teach', title: 'Careers: Teach Qur’an Online | Ilmbit', description: 'Teach Qur’an online with Ilmbit. We welcome qualified male and female teachers of Noorani Qaida, Tajweed and Hifz who speak English well. Apply in four quick steps with your CV.' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Teach with us', '/teach')]} />
      {children}
    </>
  );
}
