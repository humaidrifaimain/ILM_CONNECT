import type { Metadata } from 'next';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/site';
import { JsonLd } from '@/components/seo/json-ld';
import { organizationLd, websiteLd } from '@/lib/structured-data';
import { Manrope, Amiri, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';
import './color-refresh.css';
import { Providers } from '@/lib/providers';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import MobileWaitlistBar from '@/components/layout/mobile-waitlist-bar';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Ilmbit',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: 'education',
  keywords: [
    'Islamic learning platform for kids',
    'Islamic education for children',
    'online Quran classes for kids',
    'Quran learning platform',
    'Quran lessons for children',
    'one-to-one Quran teacher',
    'Noorani Qaida',
    'Tajweed for kids',
    'Hifz program',
    'female Quran teacher',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/opengraph-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${amiri.variable} ${bricolageGrotesque.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-white text-stone-900 min-h-screen" suppressHydrationWarning>
        <JsonLd data={[organizationLd, websiteLd]} />
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <MobileWaitlistBar />
          </div>
        </Providers>
      </body>
    </html>
  );
}
