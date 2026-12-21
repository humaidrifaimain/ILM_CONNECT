import type { Metadata } from 'next';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import MessageFAB from '@/components/chat/message-fab';
import { RequiredLessonFeedback } from '@/components/lecturer/required-lesson-feedback';

// Signed-in area: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function LecturerLayout({ children }: { children: React.ReactNode }) {
  return <RequiredLessonFeedback><DashboardShell floatingAction={<MessageFAB />}>{children}</DashboardShell></RequiredLessonFeedback>;
}
