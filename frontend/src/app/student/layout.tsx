import type { Metadata } from 'next';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { SubscriptionGate } from '@/components/student/subscription-gate';
import MessageFAB from '@/components/chat/message-fab';

// Signed-in area: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <SubscriptionGate><DashboardShell floatingAction={<div className="hidden lg:block"><MessageFAB /></div>}>{children}</DashboardShell></SubscriptionGate>;
}
