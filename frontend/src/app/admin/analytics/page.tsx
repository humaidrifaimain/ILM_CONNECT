'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertCircle,
  Clock,
  Download,
  Eye,
  Globe,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import { downloadCsv } from '@/lib/download';
import { TableSkeleton } from '@/components/ui/loading-screen';
import { toast } from '@/components/ui/toast';

type AnalyticsRange = '24h' | '7d' | '30d' | 'all';

interface AnalyticsSummary {
  liveVisitors: number;
  totalVisits: number;
  uniqueVisitors: number;
  totalPageViews: number;
  avgDurationSeconds: number;
  totalDurationSeconds: number;
  countriesCount: number;
  topCountry: string | null;
}

interface LiveVisitorItem {
  id: string;
  sessionId: string;
  country: string;
  countryCode: string | null;
  entryPath: string;
  currentPath: string;
  deviceType: string;
  pageViews: number;
  durationSeconds: number;
  startedAt: string;
  lastSeenAt: string;
}

interface RecentVisitItem extends LiveVisitorItem {
  referrer: string | null;
  isLive: boolean;
}

interface CountryMetric {
  country: string;
  countryCode: string | null;
  visits: number;
  liveVisitors: number;
  avgDurationSeconds: number;
  pageViews: number;
  sharePercent: number;
}

interface TopPageMetric {
  path: string;
  visits: number;
  avgDurationSeconds: number;
  pageViews: number;
}

interface DeviceMetric {
  deviceType: string;
  visits: number;
  sharePercent: number;
}

interface TimelinePoint {
  date: string;
  label: string;
  visits: number;
  uniqueVisitors: number;
  pageViews: number;
}

interface AnalyticsOverviewResponse {
  range: AnalyticsRange;
  generatedAt: string;
  summary: AnalyticsSummary;
  liveNow: LiveVisitorItem[];
  timeline: TimelinePoint[];
  countries: CountryMetric[];
  topPages: TopPageMetric[];
  devices: DeviceMetric[];
  recentVisits: RecentVisitItem[];
}

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: '24h', label: '24 Hours' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: 'all', label: 'All Time' },
];

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds || 0));
  if (safe < 60) return `${safe}s`;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 30) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function DeviceIcon({ type }: { type: string }) {
  if (type === 'mobile') return <Smartphone className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />;
  if (type === 'tablet') return <Tablet className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />;
  return <Monitor className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />;
}

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [search, setSearch] = useState('');
  const [liveOnly, setLiveOnly] = useState(false);

  const {
    data,
    isLoading,
    isRefetching,
    isError,
    refetch,
  } = useQuery<AnalyticsOverviewResponse>({
    queryKey: ['adminAnalytics', range],
    queryFn: () => apiFetch(`/admin/analytics?range=${range}`),
    refetchInterval: 25000,
    refetchIntervalInBackground: false,
  });

  const filteredVisits = useMemo(() => {
    const list = data?.recentVisits ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((visit) => {
      if (liveOnly && !visit.isLive) return false;
      if (!q) return true;
      return (
        visit.country.toLowerCase().includes(q) ||
        (visit.countryCode || '').toLowerCase().includes(q) ||
        visit.currentPath.toLowerCase().includes(q) ||
        visit.entryPath.toLowerCase().includes(q) ||
        visit.deviceType.toLowerCase().includes(q)
      );
    });
  }, [data?.recentVisits, search, liveOnly]);

  const handleExportCsv = () => {
    if (!filteredVisits.length) return;
    const rows = [
      [
        'Status',
        'Country',
        'Country Code',
        'Entry Page',
        'Current Page',
        'Page Views',
        'Time Spent (s)',
        'Device',
        'Started At',
        'Last Seen At',
      ],
      ...filteredVisits.map((v) => [
        v.isLive ? 'Live' : 'Ended',
        v.country,
        v.countryCode || '',
        v.entryPath,
        v.currentPath,
        String(v.pageViews),
        String(v.durationSeconds),
        v.deviceType,
        v.startedAt,
        v.lastSeenAt,
      ]),
    ];
    downloadCsv(rows, `ilmbit-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success(`Exported ${filteredVisits.length} visit records to CSV`);
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6 pb-16">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-[#d6e0db] bg-white" />
          ))}
        </div>
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto w-full max-w-7xl">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          <AlertCircle className="mx-auto mb-2 h-6 w-6" />
          <p className="font-bold">Failed to load site analytics</p>
          <p className="mt-1 text-sm text-red-600">
            Verify your administrator session and try refreshing.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { summary, liveNow, timeline, countries, topPages, devices } = data;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-black tracking-tight text-stone-900 leading-[1.15] sm:text-3xl">
              Site Analytics
            </h2>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-[#eef6f2] px-3 py-1 text-xs font-bold text-[#095F46]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#095F46]" />
              </span>
              <span className="tabular-nums">
                {summary.liveVisitors} {summary.liveVisitors === 1 ? 'Live Visitor' : 'Live Visitors'}
              </span>
            </span>
          </div>
          <p className="mt-1 text-sm text-[#56635c]">
            Real-time visitors, country breakdown, page activity, and time spent on site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Analytics time range"
            className="inline-flex rounded-xl border border-[#d6e0db] bg-white p-1 shadow-sm"
          >
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={range === opt.value}
                onClick={() => setRange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#095F46] ${
                  range === opt.value
                    ? 'bg-[#095F46] text-white'
                    : 'text-[#56635c] hover:bg-[#f5f7f6] hover:text-stone-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#d6e0db] bg-white px-3.5 py-2 text-xs font-bold text-stone-700 shadow-sm transition hover:bg-stone-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-stone-500 ${isRefetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!filteredVisits.length}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#095F46] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#074c38] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex h-full flex-col justify-between rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#56635c]">
              Live Visitors
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef6f2] text-[#095F46]">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black tabular-nums text-stone-950">
            {summary.liveVisitors}
          </div>
          <p className="mt-1 text-xs text-[#56635c]">Active on site in the last 2 minutes</p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#56635c]">
              Total Site Visits
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef6f2] text-[#095F46]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black tabular-nums text-stone-950">
            {summary.totalVisits.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-[#56635c] tabular-nums">
            {summary.uniqueVisitors.toLocaleString()} unique visitors · {summary.totalPageViews.toLocaleString()} page views
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#56635c]">
              Avg. Time on Site
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef6f2] text-[#095F46]">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black tabular-nums text-stone-950">
            {formatDuration(summary.avgDurationSeconds)}
          </div>
          <p className="mt-1 text-xs text-[#56635c] tabular-nums">
            {formatDuration(summary.totalDurationSeconds)} total active time
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#56635c]">
              Countries Reached
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef6f2] text-[#095F46]">
              <Globe className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black tabular-nums text-stone-950">
            {summary.countriesCount}
          </div>
          <p className="mt-1 truncate text-xs text-[#56635c]">
            {summary.topCountry ? `Top: ${summary.topCountry}` : 'No country data yet'}
          </p>
        </div>
      </div>

      {/* Traffic Trend Chart */}
      <div className="rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-stone-950">Site Visits Over Time</h3>
            <p className="text-xs text-[#56635c]">
              Visits and unique visitors for the selected period
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-[#56635c]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#095F46]" /> Visits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10BF8D]" /> Unique Visitors
            </span>
          </div>
        </div>

        {summary.totalVisits === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#d6e0db] bg-[#f8faf9] text-center">
            <Eye className="h-8 w-8 text-stone-300" />
            <p className="mt-2 text-sm font-semibold text-stone-700">No visits recorded in this period</p>
            <p className="mt-0.5 text-xs text-[#56635c]">
              Public page views will appear here automatically as visitors browse the site.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="visitsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#095F46" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#095F46" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="uniqueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10BF8D" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#10BF8D" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#56635c' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#56635c' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #d6e0db',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="Visits"
                  stroke="#095F46"
                  strokeWidth={2}
                  fill="url(#visitsFill)"
                />
                <Area
                  type="monotone"
                  dataKey="uniqueVisitors"
                  name="Unique Visitors"
                  stroke="#10BF8D"
                  strokeWidth={2}
                  fill="url(#uniqueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Country Breakdown + Live Now & Pages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Visitors by Country */}
        <div className="rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-stone-950">Visitors by Country</h3>
              <p className="text-xs text-[#56635c]">
                Visit share, live count, and average time spent per country
              </p>
            </div>
            <span className="rounded-full bg-[#f5f7f6] px-2.5 py-1 text-xs font-bold text-[#56635c]">
              {countries.length} {countries.length === 1 ? 'region' : 'regions'}
            </span>
          </div>

          {countries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d6e0db] py-10 text-center text-xs text-[#56635c]">
              No country breakdown available yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {countries.slice(0, 10).map((item) => (
                <div key={`${item.countryCode || item.country}`} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-md bg-[#f5f7f6] font-mono text-[11px] font-bold text-[#202823]">
                        {item.countryCode || '--'}
                      </span>
                      <span className="truncate font-semibold text-stone-900">{item.country}</span>
                      {item.liveVisitors > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6f2] px-2 py-0.5 text-[11px] font-bold text-[#095F46]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#095F46]" />
                          {item.liveVisitors} live
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums text-[#56635c]">
                      <span title="Average time spent">
                        Avg {formatDuration(item.avgDurationSeconds)}
                      </span>
                      <span className="font-bold text-stone-900">
                        {item.visits.toLocaleString()} ({item.sharePercent}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef4f1]">
                    <div
                      className="h-full rounded-full bg-[#095F46] transition-all"
                      style={{ width: `${Math.max(item.sharePercent, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Live Visitors Now + Top Pages & Devices */}
        <div className="space-y-6 lg:col-span-5">
          {/* Live Visitors Now */}
          <div className="rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-stone-950">Live Visitors Now</h3>
                <span className="rounded-full bg-[#eef6f2] px-2 py-0.5 text-xs font-bold tabular-nums text-[#095F46]">
                  {liveNow.length}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#56635c]">Auto-updates 15s</span>
            </div>

            {liveNow.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#d6e0db] py-6 text-center text-xs text-[#56635c]">
                No active visitors in the last 2 minutes.
              </p>
            ) : (
              <div className="max-h-64 divide-y divide-[#eef4f1] overflow-y-auto">
                {liveNow.map((visitor) => (
                  <div key={visitor.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                        <span className="truncate">{visitor.country}</span>
                        <DeviceIcon type={visitor.deviceType} />
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#56635c]">
                        {visitor.currentPath}
                      </p>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <div className="font-bold text-[#095F46]">
                        {formatDuration(visitor.durationSeconds)}
                      </div>
                      <div className="text-[11px] text-[#56635c]">
                        {formatRelativeTime(visitor.lastSeenAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Entry Pages & Devices */}
          <div className="rounded-2xl border border-[#d6e0db] bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-stone-950">Top Pages & Devices</h3>
            {topPages.length === 0 ? (
              <p className="text-xs text-[#56635c]">No page data recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {topPages.slice(0, 6).map((page) => (
                  <div
                    key={page.path}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#f8faf9] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-mono font-semibold text-stone-800">
                      {page.path}
                    </span>
                    <div className="flex shrink-0 items-center gap-3 tabular-nums text-[#56635c]">
                      <span>{formatDuration(page.avgDurationSeconds)}</span>
                      <span className="font-bold text-stone-900">{page.visits}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {devices.length > 0 && (
              <div className="mt-4 border-t border-[#e5ece8] pt-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#56635c]">
                  Device Breakdown
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {devices.map((device) => (
                    <div
                      key={device.deviceType}
                      className="rounded-xl border border-[#e5ece8] bg-white p-2.5 text-center"
                    >
                      <div className="flex justify-center">
                        <DeviceIcon type={device.deviceType} />
                      </div>
                      <div className="mt-1 text-xs font-bold capitalize text-stone-900">
                        {device.deviceType}
                      </div>
                      <div className="text-[11px] tabular-nums text-[#56635c]">
                        {device.sharePercent}% ({device.visits})
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Site Visits Table */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#d6e0db] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter visits by country, page path, or device..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50/60 py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#095F46] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#095F46]"
            />
          </div>

          <button
            type="button"
            aria-pressed={liveOnly}
            onClick={() => setLiveOnly((prev) => !prev)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition ${
              liveOnly
                ? 'border-[#095F46] bg-[#eef6f2] text-[#095F46]'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${liveOnly ? 'bg-[#095F46]' : 'bg-stone-300'}`} />
            <span>Live visitors only</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#d6e0db] bg-white shadow-sm">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Recent site visits table">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#e5ece8] bg-[#f8faf9] text-xs font-bold uppercase tracking-wider text-[#56635c]">
                <tr>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Country</th>
                  <th className="px-4 py-3.5">Current / Entry Page</th>
                  <th className="px-4 py-3.5">Pages</th>
                  <th className="px-4 py-3.5">Time Spent</th>
                  <th className="px-4 py-3.5">Device</th>
                  <th className="px-5 py-3.5 text-right">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5ece8]">
                {filteredVisits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-[#56635c]">
                      No site visits match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredVisits.map((visit) => (
                    <tr key={visit.id} className="transition-colors hover:bg-[#fcfdfc]">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {visit.isLive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef6f2] px-2.5 py-0.5 text-xs font-bold text-[#095F46]">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                            Ended
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-7 items-center justify-center rounded bg-stone-100 font-mono text-[10px] font-bold text-stone-700">
                            {visit.countryCode || '--'}
                          </span>
                          <span className="font-semibold text-stone-900">{visit.country}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="truncate font-mono text-xs font-semibold text-stone-900">
                          {visit.currentPath}
                        </div>
                        {visit.entryPath !== visit.currentPath && (
                          <div className="truncate font-mono text-[11px] text-[#56635c]">
                            Entered: {visit.entryPath}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums font-semibold text-stone-800">
                        {visit.pageViews}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums font-bold text-[#095F46]">
                        {formatDuration(visit.durationSeconds)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs capitalize text-stone-700">
                          <DeviceIcon type={visit.deviceType} />
                          {visit.deviceType}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap text-xs text-[#56635c]">
                        <div className="font-semibold text-stone-800">
                          {formatRelativeTime(visit.lastSeenAt)}
                        </div>
                        <div className="text-[11px]">
                          {new Date(visit.startedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
