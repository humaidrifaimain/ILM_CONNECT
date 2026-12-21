import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { OG_IMAGE } from '@/lib/site';
import { breadcrumbLd, faqLd } from '@/lib/structured-data';
import { PRICING_FAQS } from '@/lib/faqs';

export const metadata: Metadata = {
  title: 'Pricing and Plans',
  description:
    'Ilmbit plans for kids: Standard at $49 a month (LKR 5,500 in Sri Lanka) for 8 live one-to-one Qur’an lessons, or Fast Track at $69 for 12. Sibling discounts and a free 30-minute trial.',
  alternates: { canonical: '/pricing' },
  openGraph: { images: OG_IMAGE, url: '/pricing', title: 'Pricing and Plans | Ilmbit', description: 'Ilmbit plans for kids: Standard at $49 a month (LKR 5,500 in Sri Lanka) for 8 live one-to-one Qur’an lessons, or Fast Track at $69 for 12. Sibling discounts and a free 30-minute trial.' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Pricing', '/pricing'), faqLd(PRICING_FAQS)]} />
      {children}
    </>
  );
}
