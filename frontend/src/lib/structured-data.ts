import { CONTACT, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site';
import { COURSES, PLANS } from '@/lib/launch-offer';
import type { Faq } from '@/lib/faqs';

const ORG_ID = `${SITE_URL}/#organization`;

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  '@id': ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: absoluteUrl('/icon.png'),
  description: SITE_DESCRIPTION,
  email: CONTACT.email,
  telephone: CONTACT.phone,
  address: { '@type': 'PostalAddress', addressLocality: CONTACT.city, addressCountry: CONTACT.country },
  areaServed: 'Worldwide',
  knowsAbout: ['Qur’an recitation', 'Noorani Qaida', 'Tajweed', 'Hifz (Qur’an memorisation)', 'Islamic education for children'],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT.email,
      telephone: CONTACT.phone,
      availableLanguage: ['English'],
    },
  ],
};

export const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
};

const offers = [
  {
    '@type': 'Offer',
    name: `${PLANS.standard.name} plan (${PLANS.standard.lessonsPerMonth} lessons a month)`,
    price: PLANS.standard.usd,
    priceCurrency: 'USD',
    category: 'Subscription',
  },
  {
    '@type': 'Offer',
    name: `${PLANS.standard.name} plan in Sri Lanka`,
    price: PLANS.standard.lkr,
    priceCurrency: 'LKR',
    eligibleRegion: { '@type': 'Country', name: 'Sri Lanka' },
    category: 'Subscription',
  },
  {
    '@type': 'Offer',
    name: `${PLANS['fast-track'].name} plan (${PLANS['fast-track'].lessonsPerMonth} lessons a month)`,
    price: PLANS['fast-track'].usd,
    priceCurrency: 'USD',
    category: 'Subscription',
  },
];

export const coursesLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Ilmbit Qur’an courses for kids',
  itemListElement: COURSES.map((course, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Course',
      name: course.title,
      description: `${course.line} ${course.outcomes.join('. ')}.`,
      url: absoluteUrl('/#courses'),
      image: absoluteUrl(course.image),
      educationalLevel: course.age,
      inLanguage: 'en',
      provider: { '@id': ORG_ID },
      offers: offers.map((offer) => ({ ...offer, url: absoluteUrl('/pricing') })),
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: 'PT45M per live one-to-one lesson',
      },
    },
  })),
};

export const faqLd = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export const breadcrumbLd = (name: string, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name, item: absoluteUrl(path) },
  ],
});
