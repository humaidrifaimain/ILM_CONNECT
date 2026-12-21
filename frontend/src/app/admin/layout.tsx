'use client';

import { DashboardShell } from '@/components/layout/dashboard-shell';
import { useAuth } from '@/lib/auth-context';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import formStyles from '@/components/ui/form-controls.module.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isLoginRoute = pathname === '/admin/login';
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (isLoginRoute || isLoading) return;
    if (!user) {
      const nextQuery =
        pathname && pathname !== '/admin'
          ? `?next=${encodeURIComponent(pathname)}`
          : '';
      router.replace(`/admin/login${nextQuery}`);
    } else if (!isAdmin) {
      router.replace(`/${user.role.toLowerCase()}/dashboard`);
    }
  }, [user, isLoading, isAdmin, isLoginRoute, pathname, router]);

  if (isLoginRoute) return <>{children}</>;
  if (isLoading) return <p role="status" className="p-6">Loading your account...</p>;
  if (!isAdmin) return <p role="alert" className="p-6">Administrator access is required.</p>;
  return <DashboardShell><div className={formStyles.controls}>{children}</div></DashboardShell>;
}
