'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AuthProvider } from './auth-context';
import { ThemeProvider } from '@/components/theme-provider';
import { LiveNotificationProvider } from '@/components/notifications/live-notification-provider';
import { ToastContainer } from '@/components/ui/toast';
import { WaitlistProvider } from './waitlist-context';
import { SiteAnalyticsTracker } from '@/components/analytics/site-analytics-tracker';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <LiveNotificationProvider>
            <WaitlistProvider>
              <SiteAnalyticsTracker />
              {children}
              <ToastContainer />
            </WaitlistProvider>
          </LiveNotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

