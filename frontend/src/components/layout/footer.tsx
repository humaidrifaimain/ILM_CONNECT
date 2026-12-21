'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import WaitlistButton from '@/components/waitlist-button';
import { arabicFont, chunky } from '@/components/home/playful-shapes';

const footerLinks = [
  {
    title: 'Platform',
    chip: 'bg-[#FFD8C2]',
    links: [
      { label: 'How lessons work', href: '/explore#how-it-works' },
      { label: 'Our teachers', href: '/#teachers' },
      { label: 'Courses', href: '/#courses' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'For parents', href: '/#parents' },
    ],
  },
  {
    title: 'Ilmbit',
    chip: 'bg-[#CDE9F7]',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Teach with us', href: '/teach' },
      { label: 'Contact us', href: 'mailto:support@ilmbit.com' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of service', href: '/terms' },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const shouldHide =
    pathname.startsWith('/student') ||
    pathname.startsWith('/lecturer') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/auth');

  if (shouldHide) return null;
  return (
    <footer className="relative overflow-hidden bg-[#095F46] text-white">
      <div className="relative mx-auto max-w-7xl px-6 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand and the one action that matters */}
          <div className="lg:col-span-4">
            <Link href="/" className="group inline-flex" aria-label="Ilmbit home">
              <Image
                src="/images/ilmbit-logo-white.png"
                alt="Ilmbit"
                width={54}
                height={71}
                className="h-[70px] w-auto object-contain transition-transform group-hover:scale-[1.03]"
              />
            </Link>
            <p className="mt-6 max-w-sm font-bricolage text-[24px] font-bold leading-[1.2] sm:text-[28px]">
              Your child’s own Qur’an teacher, <span className="text-[#EAD08A]">right at home.</span>
            </p>
            <WaitlistButton source="footer" className={`${chunky.gold} mt-8`}>
              Join the waitlist
            </WaitlistButton>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:gap-10 lg:col-span-3">
            {footerLinks.map(({ title, chip, links }) => (
              <div key={title}>
                <h3 className={`inline-flex rounded-full ${chip} px-4 py-1.5 font-bricolage text-[14px] font-bold text-[#04241B]`}>{title}</h3>
                <ul className="mt-5 space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[15px] font-semibold text-white/80 underline-offset-[6px] transition-colors hover:text-white hover:underline hover:decoration-[#EAD08A] hover:decoration-2"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Contact card */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] bg-[#FFF7E8] p-6 text-[#04241B] shadow-[0_8px_0_#04241B] sm:p-7">
              <p className="font-bricolage text-[19px] font-bold leading-[1.2]">Questions first?</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#04241B]/70">We’re happy to help before you join.</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href="https://wa.me/94776663294?text=Assalamu%20alaikum%2C%20I%20have%20a%20question%20about%20Ilmbit."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-4 text-[14.5px] font-bold text-[#04241B] shadow-[0_4px_0_#1A9E4B] transition-transform hover:-translate-y-0.5"
                >
                  <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                  WhatsApp us
                </a>
                <a
                  href="tel:+94776663294"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#095F46] px-4 text-[14.5px] font-bold text-white shadow-[0_4px_0_#04241B] transition-transform hover:-translate-y-0.5"
                >
                  <Phone className="h-[17px] w-[17px]" aria-hidden="true" />
                  Call +94 77 666 3294
                </a>
              </div>
              <div className="mt-5 flex flex-col gap-3 border-t border-dashed border-[#04241B]/15 pt-4 sm:flex-row sm:flex-wrap sm:gap-x-7">
                <a href="mailto:support@ilmbit.com" className="flex w-fit items-center gap-2.5 text-[15px] font-bold text-[#095F46] hover:underline">
                  <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                  support@ilmbit.com
                </a>
                <p className="flex items-center gap-2.5 text-[15px] font-semibold text-[#04241B]/70">
                  <MapPin className="h-[18px] w-[18px] text-[#095F46]" aria-hidden="true" />
                  Colombo, Sri Lanka
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-16 bg-[#04241B] sm:mt-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row sm:px-8">
          <p className="text-[13px] text-white/55" suppressHydrationWarning>
            © {new Date().getFullYear()} Ilmbit. All rights reserved.
          </p>
          <p className="text-[18px] text-[#EAD08A]" style={arabicFont}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
        </div>
      </div>
    </footer>
  );
}
