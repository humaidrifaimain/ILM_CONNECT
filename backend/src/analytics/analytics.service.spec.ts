import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  const createPrismaMock = () => ({
    siteVisit: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
  });

  it('resolves country from CDN headers before client fallback', () => {
    const service = new AnalyticsService(createPrismaMock() as any);
    const result = service.resolveCountry(
      { 'x-vercel-ip-country': 'lk' },
      'US',
    );
    expect(result.countryCode).toBe('LK');
    expect(result.country).toBe('Sri Lanka');
  });

  it('falls back to client country code when edge headers are missing', () => {
    const service = new AnalyticsService(createPrismaMock() as any);
    const result = service.resolveCountry({}, 'gb');
    expect(result.countryCode).toBe('GB');
    expect(result.country).toBe('United Kingdom');
  });

  it('creates a new visit session on first heartbeat', async () => {
    const prisma = createPrismaMock();
    prisma.siteVisit.findUnique.mockResolvedValue(null);
    prisma.siteVisit.create.mockResolvedValue({ id: 'v1' });

    const service = new AnalyticsService(prisma as any);
    const res = await service.recordHeartbeat(
      {
        sessionId: 'session-12345678',
        visitorId: 'visitor-12345678',
        path: '/pricing?ref=nav',
        countryCode: 'LK',
        deviceType: 'mobile',
        durationSeconds: 12,
        isPageView: true,
      },
      {},
    );

    expect(res).toEqual({ ok: true });
    expect(prisma.siteVisit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sessionId: 'session-12345678',
          visitorId: 'visitor-12345678',
          entryPath: '/pricing',
          currentPath: '/pricing',
          country: 'Sri Lanka',
          countryCode: 'LK',
          deviceType: 'mobile',
          durationSeconds: 12,
          pageViews: 1,
        }),
      }),
    );
  });

  it('keeps duration monotonic and increments pageViews on route change', async () => {
    const prisma = createPrismaMock();
    prisma.siteVisit.findUnique.mockResolvedValue({
      id: 'v1',
      sessionId: 'session-12345678',
      durationSeconds: 45,
      country: 'Sri Lanka',
      countryCode: 'LK',
    });
    prisma.siteVisit.update.mockResolvedValue({ id: 'v1' });

    const service = new AnalyticsService(prisma as any);
    await service.recordHeartbeat(
      {
        sessionId: 'session-12345678',
        visitorId: 'visitor-12345678',
        path: '/explore',
        durationSeconds: 30,
        isPageView: true,
      },
      {},
    );

    expect(prisma.siteVisit.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { sessionId: 'session-12345678' },
        data: expect.objectContaining({
          currentPath: '/explore',
          durationSeconds: 45,
          pageViews: { increment: 1 },
        }),
      }),
    );
  });

  it('aggregates live visitors, countries, and average duration in overview', async () => {
    const prisma = createPrismaMock();
    const now = new Date();
    const older = new Date(now.getTime() - 10 * 60 * 1000);

    const visitLive = {
      id: '1',
      sessionId: 's-live-1234',
      visitorId: 'v-1',
      country: 'Sri Lanka',
      countryCode: 'LK',
      entryPath: '/',
      currentPath: '/pricing',
      referrer: null,
      deviceType: 'desktop',
      pageViews: 3,
      durationSeconds: 120,
      startedAt: now,
      lastSeenAt: now,
    };

    const visitPast = {
      id: '2',
      sessionId: 's-past-5678',
      visitorId: 'v-2',
      country: 'United Kingdom',
      countryCode: 'GB',
      entryPath: '/about',
      currentPath: '/about',
      referrer: 'https://google.com',
      deviceType: 'mobile',
      pageViews: 1,
      durationSeconds: 60,
      startedAt: older,
      lastSeenAt: older,
    };

    prisma.siteVisit.findMany
      .mockResolvedValueOnce([visitLive, visitPast])
      .mockResolvedValueOnce([visitLive]);

    const service = new AnalyticsService(prisma as any);
    const overview = await service.getOverview('7d');

    expect(overview.summary.liveVisitors).toBe(1);
    expect(overview.summary.totalVisits).toBe(2);
    expect(overview.summary.uniqueVisitors).toBe(2);
    expect(overview.summary.totalPageViews).toBe(4);
    expect(overview.summary.avgDurationSeconds).toBe(90);
    expect(overview.summary.countriesCount).toBe(2);
    expect(overview.countries).toHaveLength(2);
    expect(overview.liveNow).toHaveLength(1);
    expect(overview.recentVisits[0].isLive).toBe(true);
    expect(overview.recentVisits[1].isLive).toBe(false);
  });
});
