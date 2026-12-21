// One place for the facts search engines and AI assistants read about Ilmbit.
// Set NEXT_PUBLIC_SITE_URL in each environment; Vercel's production URL is the fallback.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelUrl ? `https://${vercelUrl}` : 'https://ilmbit.com')
).replace(/\/$/, '');

export const SITE_NAME = 'Ilmbit';
export const SITE_TITLE = 'Ilmbit: Islamic Learning Platform for Kids and Children';
export const SITE_DESCRIPTION =
  'Ilmbit is an Islamic learning platform built for kids and children: live one-to-one Qur’an lessons with vetted teachers, interactive slides, quizzes and badges, and a note to parents after every class.';

export const CONTACT = {
  email: 'info@ilmbit.com',
  phone: '+94776663294',
  phoneDisplay: '+94 77 666 3294',
  whatsapp: 'https://wa.me/94776663294',
  city: 'Colombo',
  country: 'LK',
};

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

// Pages that set their own Open Graph fields must repeat the preview image, or it is dropped.
export const OG_IMAGE = [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Ilmbit: Islamic learning platform for kids and children' }];
