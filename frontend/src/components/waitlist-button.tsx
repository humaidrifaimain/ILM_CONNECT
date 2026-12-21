'use client';

import type { ReactNode } from 'react';
import { useWaitlist, type WaitlistOpenOptions } from '@/lib/waitlist-context';

interface WaitlistButtonProps extends WaitlistOpenOptions {
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
  onClick?: () => void;
}

/** Opens the shared waitlist dialog, optionally with a course or plan already chosen. */
export default function WaitlistButton({ course, plan, source, className, children, onClick, ...rest }: WaitlistButtonProps) {
  const { openWaitlist } = useWaitlist();
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-label={rest['aria-label']}
      onClick={() => {
        onClick?.();
        openWaitlist({ course, plan, source });
      }}
    >
      {children}
    </button>
  );
}
