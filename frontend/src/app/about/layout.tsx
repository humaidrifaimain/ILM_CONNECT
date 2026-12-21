import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { OG_IMAGE } from '@/lib/site';
import { breadcrumbLd } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Ilmbit is a team dedicated to bringing quality Qur’an and Islamic education to children at home, taught by qualified teachers who pass four checks, including Tajweed and English.',
  alternates: { canonical: '/about' },
  openGraph: { images: OG_IMAGE, url: '/about', title: 'About Us | Ilmbit', description: 'Ilmbit is a team dedicated to bringing quality Qur’an and Islamic education to children at home, taught by qualified teachers who pass four checks, including Tajweed and English.' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={[breadcrumbLd('About us', '/about')]} />
      {children}
    </>
  );
}
