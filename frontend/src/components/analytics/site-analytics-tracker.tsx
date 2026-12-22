'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';

const VISITOR_STORAGE_KEY = 'ilm_visitor_id';
const SESSION_STORAGE_KEY = 'ilm_visit_session_id';
const SESSION_ACTIVE_KEY = 'ilm_visit_last_active';
const SESSION_DURATION_KEY = 'ilm_visit_duration_sec';
const COUNTRY_STORAGE_KEY = 'ilm_visit_country_code';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const HEARTBEAT_INTERVAL_MS = 45 * 1000;

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function detectDeviceType(): 'desktop' | 'mobile' | 'tablet' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 'mobile';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const created = generateId();
    localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return generateId();
  }
}

function getOrCreateSession(): { sessionId: string; initialDuration: number } {
  const now = Date.now();
  try {
    const existingId = sessionStorage.getItem(SESSION_STORAGE_KEY);
    const lastActive = Number(sessionStorage.getItem(SESSION_ACTIVE_KEY) || '0');
    const savedDuration = Number(sessionStorage.getItem(SESSION_DURATION_KEY) || '0');

    if (existingId && existingId.length >= 8 && now - lastActive < SESSION_TIMEOUT_MS) {
      sessionStorage.setItem(SESSION_ACTIVE_KEY, String(now));
      return {
        sessionId: existingId,
        initialDuration: Number.isFinite(savedDuration) && savedDuration > 0 ? savedDuration : 0,
      };
    }

    const createdId = generateId();
    sessionStorage.setItem(SESSION_STORAGE_KEY, createdId);
    sessionStorage.setItem(SESSION_ACTIVE_KEY, String(now));
    sessionStorage.setItem(SESSION_DURATION_KEY, '0');
    return { sessionId: createdId, initialDuration: 0 };
  } catch {
    return { sessionId: generateId(), initialDuration: 0 };
  }
}

async function resolveClientCountryCode(): Promise<string | undefined> {
  try {
    const cached = sessionStorage.getItem(COUNTRY_STORAGE_KEY);
    if (cached && /^[A-Z]{2}$/.test(cached)) return cached;
  } catch {
    // Storage may be unavailable in restricted contexts
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const params = new URLSearchParams();
    if (tz) params.set('tz', tz);
    const res = await fetch(`/api/geo?${params.toString()}`, { cache: 'no-store' });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { country?: string };
    const code = data.country?.trim().toUpperCase();
    if (code && /^[A-Z]{2}$/.test(code)) {
      try {
        sessionStorage.setItem(COUNTRY_STORAGE_KEY, code);
      } catch {
        // Non-fatal if sessionStorage write is blocked
      }
      return code;
    }
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.debug('[SiteAnalytics] Geo hint unavailable', err);
    }
  }
  return undefined;
}

export function SiteAnalyticsTracker() {
  const pathname = usePathname();
  const sessionRef = useRef<{ sessionId: string; visitorId: string } | null>(null);
  const countryCodeRef = useRef<string | undefined>(undefined);
  const accumulatedSecondsRef = useRef<number>(0);
  const visibleSinceRef = useRef<number | null>(null);
  const lastTrackedPathRef = useRef<string | null>(null);
  const pathnameRef = useRef<string>(pathname || '/');

  pathnameRef.current = pathname || '/';

  const getCurrentDuration = () => {
    const activeExtra =
      visibleSinceRef.current !== null
        ? Math.max(0, Math.floor((Date.now() - visibleSinceRef.current) / 1000))
        : 0;
    return accumulatedSecondsRef.current + activeExtra;
  };

  const persistDuration = (seconds: number) => {
    try {
      sessionStorage.setItem(SESSION_DURATION_KEY, String(seconds));
      sessionStorage.setItem(SESSION_ACTIVE_KEY, String(Date.now()));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const sendHeartbeat = (isPageView: boolean, pathOverride?: string) => {
    const currentPath = pathOverride || pathnameRef.current || '/';
    if (currentPath.startsWith('/admin')) return;

    if (!sessionRef.current) {
      const visitorId = getOrCreateVisitorId();
      const { sessionId, initialDuration } = getOrCreateSession();
      sessionRef.current = { sessionId, visitorId };
      accumulatedSecondsRef.current = initialDuration;
    }

    const durationSeconds = getCurrentDuration();
    persistDuration(durationSeconds);

    const payload = {
      sessionId: sessionRef.current.sessionId,
      visitorId: sessionRef.current.visitorId,
      path: currentPath,
      referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : undefined,
      countryCode: countryCodeRef.current,
      deviceType: detectDeviceType(),
      durationSeconds,
      isPageView,
    };

    void fetch(`${API_BASE_URL}/analytics/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch((err) => {
      if (process.env.NODE_ENV === 'development') {
        console.debug('[SiteAnalytics] Heartbeat skipped', err);
      }
    });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const visitorId = getOrCreateVisitorId();
    const { sessionId, initialDuration } = getOrCreateSession();
    sessionRef.current = { sessionId, visitorId };
    accumulatedSecondsRef.current = initialDuration;
    visibleSinceRef.current = document.visibilityState === 'visible' ? Date.now() : null;

    void resolveClientCountryCode().then((code) => {
      if (cancelled) return;
      countryCodeRef.current = code;
      if (!pathnameRef.current.startsWith('/admin')) {
        sendHeartbeat(false);
      }
    });

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (visibleSinceRef.current !== null) {
          accumulatedSecondsRef.current += Math.max(
            0,
            Math.floor((Date.now() - visibleSinceRef.current) / 1000),
          );
          visibleSinceRef.current = null;
        }
        sendHeartbeat(false);
      } else {
        visibleSinceRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      if (visibleSinceRef.current !== null) {
        accumulatedSecondsRef.current += Math.max(
          0,
          Math.floor((Date.now() - visibleSinceRef.current) / 1000),
        );
        visibleSinceRef.current = null;
      }
      sendHeartbeat(false);
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat(false);
      }
    }, HEARTBEAT_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    sendHeartbeat(true, pathname);
  }, [pathname]);

  return null;
}
