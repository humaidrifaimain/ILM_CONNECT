'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, Gift } from 'lucide-react';
import { useWaitlist } from '@/lib/waitlist-context';

const PUBLIC_PATHS = ['/', '/explore', '/about', '/pricing'];

/** Slim, thumb-reachable waitlist bar on phones, shown once the visitor scrolls past the hero. */
export default function MobileWaitlistBar() {
  const pathname = usePathname();
  const { openWaitlist } = useWaitlist();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (!PUBLIC_PATHS.includes(pathname)) return null;

  return (
    <>
      {/* Spacer so the bar never covers the end of the footer on phones */}
      <div className="h-[76px] md:hidden" aria-hidden="true" />
      <div
        className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${
          visible ? 'translate-y-0' : 'translate-y-[130%]'
        }`}
      >
        <button
          type="button"
          aria-haspopup="dialog"
          tabIndex={visible ? 0 : -1}
          onClick={() => openWaitlist({ source: 'mobile-bar' })}
          className="flex w-full items-center justify-between gap-3 rounded-full bg-[#0E2A22] py-2.5 pl-2.5 pr-5 text-left text-white shadow-[0_10px_28px_rgba(14,42,34,0.3)]"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAD08A] text-[#0E2A22]">
              <Gift className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[13px] font-bold leading-tight">Join the waitlist</span>
              <span className="block text-[11.5px] text-white/70">First 10 students: first month free</span>
            </span>
          </span>
          <ArrowRight className="h-5 w-5 text-[#EAD08A]" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
