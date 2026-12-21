import type { Metadata } from 'next';
import HomePage from '@/components/home/home-page';
import { JsonLd } from '@/components/seo/json-ld';
import { HOME_FAQS } from '@/lib/faqs';
import { SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site';
import { coursesLd, faqLd } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
};

export default function Page() {
  return (
    <>
      <JsonLd data={[coursesLd, faqLd(HOME_FAQS)]} />
      <HomePage />
    </>
  );
}
