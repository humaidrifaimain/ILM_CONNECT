import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TrackVisitDto } from './dto/track-visit.dto';

export type AnalyticsRange = '24h' | '7d' | '30d' | 'all';

const LIVE_WINDOW_MS = 2 * 60 * 1000;
const MAX_DURATION_SECONDS = 86400;
const COUNTRY_HEADERS = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'x-country-code',
  'x-appengine-country',
];

const regionDisplayNames =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

function normalizeCountryCode(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cleaned) || cleaned === 'XX' || cleaned === 'T1') {
    return null;
  }
  return cleaned;
}

function resolveCountryName(code: string | null): string {
  if (!code) return 'Unknown';
  try {
    return regionDisplayNames?.of(code) || code;
  } catch {
    return code;
  }
}

function normalizePath(raw: string): string {
  const trimmed = (raw || '/').trim();
  const withoutQuery = trimmed.split('?')[0].split('#')[0] || '/';
  const withSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return withSlash.slice(0, 255);
}

function resolveHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string,
): string | null {
  const value = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] ?? null;
  return typeof value === 'string' ? value : null;
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  resolveCountry(
    headers: Record<string, string | string[] | undefined>,
    fallbackCountryCode?: string,
  ): { countryCode: string | null; country: string } {
    for (const headerName of COUNTRY_HEADERS) {
      const code = normalizeCountryCode(resolveHeaderValue(headers, headerName));
      if (code) {
        return { countryCode: code, country: resolveCountryName(code) };
      }
    }

    const fallbackCode = normalizeCountryCode(fallbackCountryCode);
    if (fallbackCode) {
      return { countryCode: fallbackCode, country: resolveCountryName(fallbackCode) };
    }

    return { countryCode: null, country: 'Unknown' };
  }

  async recordHeartbeat(
    dto: TrackVisitDto,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<{ ok: true }> {
    const now = new Date();
    const path = normalizePath(dto.path);
    const durationSeconds = Math.min(
      MAX_DURATION_SECONDS,
      Math.max(0, Math.round(dto.durationSeconds ?? 0)),
    );
    const deviceType = dto.deviceType ?? 'desktop';
    const referrer = dto.referrer?.trim().slice(0, 500) || null;
    const resolvedCountry = this.resolveCountry(headers, dto.countryCode);

    const existing = await this.prisma.siteVisit.findUnique({
      where: { sessionId: dto.sessionId },
    });

    if (existing) {
      const nextDuration = Math.max(existing.durationSeconds, durationSeconds);
      const shouldUpdateCountry =
        (!existing.countryCode || existing.country === 'Unknown') &&
        resolvedCountry.countryCode !== null;

      await this.prisma.siteVisit.update({
        where: { sessionId: dto.sessionId },
        data: {
          currentPath: path,
          lastSeenAt: now,
          durationSeconds: nextDuration,
          pageViews: dto.isPageView ? { increment: 1 } : undefined,
          ...(shouldUpdateCountry
            ? {
                country: resolvedCountry.country,
                countryCode: resolvedCountry.countryCode,
              }
            : {}),
        },
      });
      return { ok: true };
    }

    try {
      await this.prisma.siteVisit.create({
        data: {
          sessionId: dto.sessionId,
          visitorId: dto.visitorId,
          country: resolvedCountry.country,
          countryCode: resolvedCountry.countryCode,
          entryPath: path,
          currentPath: path,
          referrer,
          deviceType,
          pageViews: 1,
          durationSeconds,
          startedAt: now,
          lastSeenAt: now,
        },
      });
    } catch (error) {
      // Handle concurrent initial heartbeats for the same session gracefully
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        await this.prisma.siteVisit.update({
          where: { sessionId: dto.sessionId },
          data: {
            currentPath: path,
            lastSeenAt: now,
            durationSeconds,
          },
        });
      } else {
        throw error;
      }
    }

    return { ok: true };
  }

  async getOverview(rawRange?: string) {
    const range: AnalyticsRange =
      rawRange === '24h' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
        ? rawRange
        : '7d';

    const now = new Date();
    const liveCutoff = new Date(now.getTime() - LIVE_WINDOW_MS);

    let rangeStart: Date | null = null;
    if (range === '24h') {
      rangeStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (range === '7d') {
      rangeStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === '30d') {
      rangeStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const visitSelect = {
      id: true,
      sessionId: true,
      visitorId: true,
      country: true,
      countryCode: true,
      entryPath: true,
      currentPath: true,
      referrer: true,
      deviceType: true,
      pageViews: true,
      durationSeconds: true,
      startedAt: true,
      lastSeenAt: true,
    } as const;

    const [visits, liveVisits] = await Promise.all([
      this.prisma.siteVisit.findMany({
        where: rangeStart ? { startedAt: { gte: rangeStart } } : undefined,
        orderBy: { lastSeenAt: 'desc' },
        take: 5000,
        select: visitSelect,
      }),
      this.prisma.siteVisit.findMany({
        where: { lastSeenAt: { gte: liveCutoff } },
        orderBy: { lastSeenAt: 'desc' },
        take: 50,
        select: visitSelect,
      }),
    ]);

    const totalVisits = visits.length;
    const uniqueVisitorIds = new Set(visits.map((v) => v.visitorId));
    const totalPageViews = visits.reduce((sum, v) => sum + v.pageViews, 0);
    const totalDurationSeconds = visits.reduce((sum, v) => sum + v.durationSeconds, 0);
    const avgDurationSeconds =
      totalVisits > 0 ? Math.round(totalDurationSeconds / totalVisits) : 0;

    // Country aggregation
    const liveByCountryKey = new Map<string, number>();
    for (const lv of liveVisits) {
      const key = lv.countryCode || lv.country || 'Unknown';
      liveByCountryKey.set(key, (liveByCountryKey.get(key) ?? 0) + 1);
    }

    const countryMap = new Map<
      string,
      {
        country: string;
        countryCode: string | null;
        visits: number;
        totalDuration: number;
        pageViews: number;
      }
    >();

    for (const visit of visits) {
      const key = visit.countryCode || visit.country || 'Unknown';
      const entry = countryMap.get(key) ?? {
        country: visit.country || 'Unknown',
        countryCode: visit.countryCode,
        visits: 0,
        totalDuration: 0,
        pageViews: 0,
      };
      entry.visits += 1;
      entry.totalDuration += visit.durationSeconds;
      entry.pageViews += visit.pageViews;
      countryMap.set(key, entry);
    }

    const countries = Array.from(countryMap.entries())
      .map(([key, item]) => ({
        country: item.country,
        countryCode: item.countryCode,
        visits: item.visits,
        liveVisitors: liveByCountryKey.get(key) ?? 0,
        avgDurationSeconds:
          item.visits > 0 ? Math.round(item.totalDuration / item.visits) : 0,
        pageViews: item.pageViews,
        sharePercent:
          totalVisits > 0 ? Number(((item.visits / totalVisits) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.visits - a.visits);

    // Top pages aggregation
    const pageMap = new Map<
      string,
      { path: string; visits: number; totalDuration: number; pageViews: number }
    >();
    for (const visit of visits) {
      const p = visit.entryPath || '/';
      const entry = pageMap.get(p) ?? {
        path: p,
        visits: 0,
        totalDuration: 0,
        pageViews: 0,
      };
      entry.visits += 1;
      entry.totalDuration += visit.durationSeconds;
      entry.pageViews += visit.pageViews;
      pageMap.set(p, entry);
    }

    const topPages = Array.from(pageMap.values())
      .map((item) => ({
        path: item.path,
        visits: item.visits,
        avgDurationSeconds:
          item.visits > 0 ? Math.round(item.totalDuration / item.visits) : 0,
        pageViews: item.pageViews,
      }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 10);

    // Device breakdown
    const deviceCounts = new Map<string, number>();
    for (const visit of visits) {
      const dev = visit.deviceType || 'desktop';
      deviceCounts.set(dev, (deviceCounts.get(dev) ?? 0) + 1);
    }
    const devices = ['desktop', 'mobile', 'tablet']
      .map((deviceType) => {
        const count = deviceCounts.get(deviceType) ?? 0;
        return {
          deviceType,
          visits: count,
          sharePercent:
            totalVisits > 0 ? Number(((count / totalVisits) * 100).toFixed(1)) : 0,
        };
      })
      .filter((d) => d.visits > 0 || totalVisits === 0);

    // Timeline buckets
    const timeline = this.buildTimeline(visits, range, now);

    const liveSessionIds = new Set(liveVisits.map((v) => v.sessionId));

    const recentVisits = visits.slice(0, 50).map((visit) => ({
      id: visit.id,
      sessionId: visit.sessionId,
      country: visit.country,
      countryCode: visit.countryCode,
      entryPath: visit.entryPath,
      currentPath: visit.currentPath,
      referrer: visit.referrer,
      deviceType: visit.deviceType,
      pageViews: visit.pageViews,
      durationSeconds: visit.durationSeconds,
      startedAt: visit.startedAt.toISOString(),
      lastSeenAt: visit.lastSeenAt.toISOString(),
      isLive: liveSessionIds.has(visit.sessionId),
    }));

    const liveNow = liveVisits.map((visit) => ({
      id: visit.id,
      sessionId: visit.sessionId,
      country: visit.country,
      countryCode: visit.countryCode,
      entryPath: visit.entryPath,
      currentPath: visit.currentPath,
      deviceType: visit.deviceType,
      pageViews: visit.pageViews,
      durationSeconds: visit.durationSeconds,
      startedAt: visit.startedAt.toISOString(),
      lastSeenAt: visit.lastSeenAt.toISOString(),
    }));

    return {
      range,
      generatedAt: now.toISOString(),
      summary: {
        liveVisitors: liveVisits.length,
        totalVisits,
        uniqueVisitors: uniqueVisitorIds.size,
        totalPageViews,
        avgDurationSeconds,
        totalDurationSeconds,
        countriesCount: countries.filter((c) => c.country !== 'Unknown').length,
        topCountry: countries[0]?.country ?? null,
      },
      liveNow,
      timeline,
      countries,
      topPages,
      devices,
      recentVisits,
    };
  }

  private buildTimeline(
    visits: Array<{
      startedAt: Date;
      visitorId: string;
      pageViews: number;
    }>,
    range: AnalyticsRange,
    now: Date,
  ) {
    if (range === '24h') {
      const buckets: Array<{
        key: string;
        label: string;
        visits: number;
        visitors: Set<string>;
        pageViews: number;
      }> = [];

      for (let i = 23; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}`;
        const label = `${String(d.getUTCHours()).padStart(2, '0')}:00`;
        buckets.push({ key, label, visits: 0, visitors: new Set(), pageViews: 0 });
      }

      const bucketMap = new Map(buckets.map((b) => [b.key, b]));
      for (const v of visits) {
        const d = v.startedAt;
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}`;
        const bucket = bucketMap.get(key);
        if (bucket) {
          bucket.visits += 1;
          bucket.visitors.add(v.visitorId);
          bucket.pageViews += v.pageViews;
        }
      }

      return buckets.map((b) => ({
        date: b.key,
        label: b.label,
        visits: b.visits,
        uniqueVisitors: b.visitors.size,
        pageViews: b.pageViews,
      }));
    }

    const days = range === '7d' ? 7 : 30;
    const buckets: Array<{
      key: string;
      label: string;
      visits: number;
      visitors: Set<string>;
      pageViews: number;
    }> = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      buckets.push({ key, label, visits: 0, visitors: new Set(), pageViews: 0 });
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const v of visits) {
      const key = v.startedAt.toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.visits += 1;
        bucket.visitors.add(v.visitorId);
        bucket.pageViews += v.pageViews;
      }
    }

    return buckets.map((b) => ({
      date: b.key,
      label: b.label,
      visits: b.visits,
      uniqueVisitors: b.visitors.size,
      pageViews: b.pageViews,
    }));
  }
}
