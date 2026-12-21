'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function getSafeAdminNext(rawNext: string | null): string {
  if (
    rawNext &&
    rawNext.startsWith('/admin') &&
    !rawNext.startsWith('//') &&
    rawNext !== '/admin/login'
  ) {
    return rawNext;
  }
  return '/admin/dashboard';
}

const inputClassName =
  'h-12 w-full rounded-[var(--radius-control)] border border-stone-300 bg-white px-4 text-[15px] text-stone-950 outline-none transition-[border-color,box-shadow,background-color] placeholder:text-stone-400 hover:border-stone-400 focus:border-[#095F46] focus:ring-2 focus:ring-[#095F46]/20';

function AdminLoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, login } = useAuth();

  const nextPath = getSafeAdminNext(searchParams.get('next'));
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!isLoading && isAdmin) {
      router.replace(nextPath);
    }
  }, [isLoading, isAdmin, nextPath, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const role = String(data.user?.role || '').toUpperCase();
      if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
        setError('Administrator access is required to sign in here.');
        return;
      }

      login(data.user, data.token);
      router.replace(nextPath);
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Admin sign in"
      description="Sign in with your administrator account to manage Ilmbit."
      quote="Seek knowledge from the cradle to the grave"
      attribution="Prophet Muhammad ﷺ"
      footer={<span>Authorized administrators only</span>}
    >
      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-[18px]">
        <div>
          <label htmlFor="admin-email" className="mb-1.5 block text-[13px] font-bold text-stone-800">
            Admin email
          </label>
          <input
            id="admin-email"
            required
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your admin email"
            className={inputClassName}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-4">
            <label htmlFor="admin-password" className="text-[13px] font-bold text-stone-800">
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-[13px] font-bold text-[#095F46] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#095F46]/30"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="admin-password"
              required
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className={`${inputClassName} pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="brand-icon-button absolute right-1 top-1/2 h-10 w-10 -translate-y-1/2 flex-none text-stone-400 hover:bg-emerald-50 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#095F46]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          disabled={isSubmitting}
          type="submit"
          className="brand-button brand-button-primary mt-2 h-12 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#095F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7faf8]"
        >
          {isSubmitting ? 'Signing in...' : 'Sign in to Admin'}
        </button>
      </form>
    </AuthShell>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#f7faf8]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
