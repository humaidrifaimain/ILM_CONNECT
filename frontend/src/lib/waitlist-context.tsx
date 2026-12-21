'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import WaitlistModal from '@/components/waitlist-modal';
import type { CourseId, PlanId } from './launch-offer';

export interface WaitlistOpenOptions {
  course?: CourseId;
  plan?: PlanId;
  /** Where the visitor clicked, for the team's context (e.g. "home-hero"). */
  source?: string;
}

interface WaitlistContextValue {
  openWaitlist: (options?: WaitlistOpenOptions) => void;
}

const WaitlistContext = createContext<WaitlistContextValue | null>(null);

/** Any link to `#join` (on any page, e.g. a QR code or social bio link) opens the waitlist. */
export const WAITLIST_HASH = '#join';

export function WaitlistProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<WaitlistOpenOptions>({});

  const openWaitlist = useCallback((next: WaitlistOpenOptions = {}) => {
    setOptions(next);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash !== WAITLIST_HASH) return;
      openWaitlist({ source: 'link' });
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [pathname, openWaitlist]);

  const value = useMemo(() => ({ openWaitlist }), [openWaitlist]);

  return (
    <WaitlistContext.Provider value={value}>
      {children}
      <WaitlistModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        defaultCourse={options.course}
        defaultPlan={options.plan}
      />
    </WaitlistContext.Provider>
  );
}

export function useWaitlist() {
  const context = useContext(WaitlistContext);
  if (!context) throw new Error('useWaitlist must be used inside WaitlistProvider');
  return context;
}
