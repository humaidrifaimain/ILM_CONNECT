'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowRight, Gift, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { IslamicStar, arabicFont, chunky } from '@/components/home/playful-shapes';
import styles from './header.module.css';
import WaitlistButton from '@/components/waitlist-button';
import { OFFER_ENDS } from '@/lib/launch-offer';

const offerParts = [
  'First month free for the first 10 students',
  'Up to 50 students get exclusive discounts',
  'Everyone gets a free 30-minute session',
  `Offer ends ${OFFER_ENDS}`,
];

function LaunchBadge() {
  return (
    <span className="font-bricolage text-[14px] font-bold text-[#EAD08A]">Launch offer</span>
  );
}

/** Launch-offer ticker running edge to edge above the header. The whole bar opens the waitlist. */
function AnnouncementBar({ hidden }: { hidden: boolean }) {
  // Badge, two offers, badge, two offers: the badge repeats after every two items
  const sequence = (
    <>
      {[0, 2].map((start) => (
        <span key={start} className="flex items-center gap-4">
          <LaunchBadge />
          <span>{offerParts[start]}</span>
          <span className="h-1 w-1 rounded-full bg-white/45" aria-hidden="true" />
          <span>{offerParts[start + 1]}</span>
        </span>
      ))}
    </>
  );

  return (
    <div
      className={`pointer-events-auto w-full overflow-hidden bg-[#04241B] text-white transition-[max-height,opacity] duration-300 ${hidden ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'}`}
      aria-hidden={hidden}
    >
      <WaitlistButton source="announcement-bar" className="block h-10 w-full cursor-pointer overflow-hidden text-left" aria-label={`Launch offer: ${offerParts.join('. ')}. Join the waitlist.`}>
        <span className="ilm-ticker flex h-10 w-max items-center text-[13.5px] font-medium text-white/90" aria-hidden="true">
          {[0, 1, 2, 3].map((copy) => (
            <span key={copy} className="flex items-center gap-4 whitespace-nowrap pr-4">{sequence}</span>
          ))}
        </span>
      </WaitlistButton>
    </div>
  );
}

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
  { href: '/about', label: 'About us' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/teach', label: 'Teach with us' },
];

/** Phone menu: each page gets a colour block and an Arabic letter, like the course cards. */
const mobileTiles: Record<string, { letter: string; line: string; bg: string }> = {
  '/': { letter: 'ا', line: 'Start here', bg: '#EAD08A' },
  '/explore': { letter: 'ب', line: 'Inside a lesson', bg: '#CDE9F7' },
  '/about': { letter: 'ت', line: 'Who we are', bg: '#FFD8C2' },
  '/pricing': { letter: 'ث', line: 'Plans and offers', bg: '#D9F5E3' },
  '/teach': { letter: 'ج', line: 'Join our teachers', bg: '#FFFFFF' },
};

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Keep the page still behind the open phone menu
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); };
  }, [mobileOpen]);

  const shouldHideHeader =
    pathname.startsWith('/student') ||
    pathname.startsWith('/lecturer') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/auth');

  if (shouldHideHeader) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center">
      <AnnouncementBar hidden={scrolled || mobileOpen} />
      <div className="flex w-full flex-col items-center px-3 pt-3 sm:px-6 sm:pt-4 lg:px-12">
      <header
        className={`pointer-events-auto flex min-h-[64px] w-full max-w-7xl items-center justify-between rounded-full bg-white/[0.88] px-4 pl-5 transition-shadow duration-300 sm:px-6 sm:pl-7 lg:min-h-[72px] ${
          scrolled || mobileOpen ? 'shadow-[0_4px_0_rgba(14,42,34,0.06),0_10px_30px_rgba(14,42,34,0.08)]' : 'shadow-[0_2px_0_rgba(14,42,34,0.05)]'
        }`}
      >
        <Link href="/" className="relative my-auto h-[44px] w-[34px] shrink-0 lg:h-[50px] lg:w-[39px]" aria-label="Ilmbit home">
          <Image src="/images/ilmbit-logo-green.png" alt="Ilmbit" fill sizes="40px" className="object-contain" priority />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <nav className="flex items-center gap-7" aria-label="Main">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[15px] font-semibold transition-colors ${isActive ? 'text-[#095F46]' : 'text-[#0E2A22]/70 hover:text-[#0E2A22]'}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <WaitlistButton source="header" className={styles.start}>Join the waitlist</WaitlistButton>
        </div>

        <button
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#0E2A22] transition-colors hover:bg-[#FFF7E8] md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-[#095F46] px-4 pb-6 pt-[92px] md:hidden"
          >
            {/* Soft brand shapes in the corners */}
            <span className="pointer-events-none absolute -right-16 top-24 opacity-[0.12]" aria-hidden="true"><IslamicStar size={220} fill="#EAD08A" /></span>
            <span className="pointer-events-none absolute -left-12 bottom-40 opacity-[0.08]" aria-hidden="true"><IslamicStar size={160} fill="#FFFFFF" /></span>

            <nav className="relative grid grid-cols-2 gap-3" aria-label="Main">
              {navLinks.map((link, i) => {
                const isActive = pathname === link.href;
                const tile = mobileTiles[link.href];
                const wide = i === navLinks.length - 1;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 18, rotate: i % 2 ? 2 : -2 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ delay: 0.12 + i * 0.05, type: 'spring', stiffness: 260, damping: 20 }}
                    className={wide ? 'col-span-2' : ''}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative flex rounded-[22px] p-4 text-[#04241B] shadow-[0_5px_0_rgba(4,36,27,0.35)] transition-transform active:translate-y-0.5 ${wide ? 'items-center gap-4' : 'min-h-[112px] flex-col justify-between'} ${isActive ? 'ring-[3px] ring-white' : ''}`}
                      style={{ backgroundColor: tile.bg }}
                    >
                      <span className="text-[30px] leading-none text-[#095F46]" style={arabicFont} aria-hidden="true">{tile.letter}</span>
                      <span className={wide ? 'flex-1' : ''}>
                        <span className="block font-bricolage text-[18px] font-bold leading-[1.15]">{link.label}</span>
                        <span className="mt-0.5 block text-[12.5px] font-semibold text-[#04241B]/60">{tile.line}</span>
                      </span>
                      {isActive ? (
                        <span className={`rounded-full bg-[#04241B] px-2 py-0.5 text-[11px] font-bold text-white ${wide ? '' : 'absolute right-3 top-3'}`}>You’re here</span>
                      ) : link.href === '/teach' ? (
                        <span className="rounded-full bg-[#04241B] px-2 py-0.5 text-[11px] font-bold text-white">Careers</span>
                      ) : (
                        <ArrowRight className={`h-4 w-4 text-[#04241B]/50 ${wide ? '' : 'absolute right-4 top-4'}`} aria-hidden="true" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 }}
              className="relative mt-auto pt-6"
            >
              <div className="flex items-center gap-3 rounded-[20px] border-2 border-dashed border-[#EAD08A]/70 px-4 py-3 text-white">
                <Gift className="h-5 w-5 shrink-0 text-[#EAD08A]" aria-hidden="true" />
                <p className="text-[14px] font-semibold leading-snug">
                  First 10 students get their first month free. <span className="text-white/65">Offer ends {OFFER_ENDS}.</span>
                </p>
              </div>
              <WaitlistButton source="header-mobile" onClick={() => setMobileOpen(false)} className={`${chunky.gold} mt-4 w-full`}>
                Join the waitlist
              </WaitlistButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
