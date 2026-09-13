import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ALL_TOOLS } from "../lib/tools";

type UsageEventRow = {
  event_type: "tool_click" | "file_upload" | "file_conversion" | "file_download";
  tool_slug: string | null;
  created_at: string;
};

const HISTORY_DAYS = 400;
const TREND_DAYS = 30;
const ROW_LIMIT = 20000;

const TOOL_TITLES: Record<string, string> = Object.fromEntries(
  ALL_TOOLS.map((t) => [t.slug, t.title]),
);

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type ToolStats = {
  slug: string;
  title: string;
  opens: number;
  uploads: number;
  conversions: number;
  downloads: number;
  completionRate: number; // conversions / opens
  trend: number[]; // conversions per day, last TREND_DAYS days, oldest -> newest
};

function computeToolStats(events: UsageEventRow[]): ToolStats[] {
  const byTool = new Map<
    string,
    {
      opens: number;
      uploads: number;
      conversions: number;
      downloads: number;
      trendByDay: Map<string, number>;
    }
  >();

  for (const e of events) {
    const slug = e.tool_slug ?? "unknown";
    const row = byTool.get(slug) ?? {
      opens: 0,
      uploads: 0,
      conversions: 0,
      downloads: 0,
      trendByDay: new Map<string, number>(),
    };
    if (e.event_type === "tool_click") row.opens += 1;
    if (e.event_type === "file_upload") row.uploads += 1;
    if (e.event_type === "file_conversion") {
      row.conversions += 1;
      const key = dayKey(new Date(e.created_at));
      row.trendByDay.set(key, (row.trendByDay.get(key) ?? 0) + 1);
    }
    if (e.event_type === "file_download") row.downloads += 1;
    byTool.set(slug, row);
  }

  const today = new Date();
  const trendDayKeys = Array.from({ length: TREND_DAYS }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (TREND_DAYS - 1 - i));
    return dayKey(d);
  });

  return [...byTool.entries()]
    .map(([slug, row]) => ({
      slug,
      title: TOOL_TITLES[slug] ?? slug,
      opens: row.opens,
      uploads: row.uploads,
      conversions: row.conversions,
      downloads: row.downloads,
      completionRate: row.opens > 0 ? row.conversions / row.opens : 0,
      trend: trendDayKeys.map((k) => row.trendByDay.get(k) ?? 0),
    }))
    .sort((a, b) => b.conversions - a.conversions);
}

/** Tiny inline sparkline - no charting library needed for a 30-point trend. */
function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const width = 100;
  const height = 28;
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((v, i) => `${i * step},${height - (v / max) * height}`).join(" ");

  if (values.every((v) => v === 0)) {
    return (
      <span className="font-admin-body text-admin-label-sm text-admin-on-surface-variant">
        No activity
      </span>
    );
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={100} height={28} className="overflow-visible">
      <polyline points={points} fill="none" stroke="var(--color-admin-primary)" strokeWidth={1.5} />
    </svg>
  );
}

export function AdminToolPerformanceTab() {
  const [events, setEvents] = useState<UsageEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - HISTORY_DAYS);
        const { data, error } = await supabase
          .from("usage_events")
          .select("event_type, tool_slug, created_at")
          .gte("created_at", cutoff.toISOString())
          .order("created_at", { ascending: false })
          .limit(ROW_LIMIT);
        if (error) throw error;
        if (!cancelled) setEvents((data as UsageEventRow[]) ?? []);
      } catch (err) {
        console.error("Failed to load tool performance data:", err);
        if (!cancelled) {
          const detail = err instanceof Error ? err.message : String(err);
          setLoadError(`Couldn't load tool performance data (${detail}).`);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => computeToolStats(events), [events]);

  const totalConversions = useMemo(() => stats.reduce((sum, t) => sum + t.conversions, 0), [stats]);

  const avgCompletionRate = useMemo(() => {
    const withOpens = stats.filter((t) => t.opens > 0);
    if (withOpens.length === 0) return 0;
    return withOpens.reduce((sum, t) => sum + t.completionRate, 0) / withOpens.length;
  }, [stats]);

  const peakHourLabel = useMemo(() => {
    if (events.length === 0) return "—";
    const hours = Array.from({ length: 24 }, () => 0);
    for (const e of events) hours[new Date(e.created_at).getHours()] += 1;
    const peak = hours.indexOf(Math.max(...hours));
    const period = peak < 12 ? "AM" : "PM";
    const hour12 = peak % 12 === 0 ? 12 : peak % 12;
    return `${hour12}${period}`;
  }, [events]);

  if (loading) {
    return (
      <p className="font-admin-body text-admin-body-md text-admin-on-surface-variant">Loading…</p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {loadError && (
        <p role="alert" className="font-admin-body text-admin-label-sm text-admin-error">
          {loadError}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="border border-admin-card-border rounded-admin-lg bg-admin-surface-container-lowest p-4">
          <p className="font-admin-body text-admin-label-md text-admin-on-surface-variant uppercase tracking-wide mb-1">
            Total Conversions
          </p>
          <p className="font-admin-body text-admin-headline-lg text-admin-on-surface">
            {totalConversions}
          </p>
        </div>
        <div className="border border-admin-card-border rounded-admin-lg bg-admin-surface-container-lowest p-4">
          <p className="font-admin-body text-admin-label-md text-admin-on-surface-variant uppercase tracking-wide mb-1">
            Avg Completion Rate
          </p>
          <p className="font-admin-body text-admin-headline-lg text-admin-on-surface">
            {(avgCompletionRate * 100).toFixed(0)}%
          </p>
        </div>
        <div className="border border-admin-card-border rounded-admin-lg bg-admin-surface-container-lowest p-4">
          <p className="font-admin-body text-admin-label-md text-admin-on-surface-variant uppercase tracking-wide mb-1">
            Peak Traffic
          </p>
          <p className="font-admin-body text-admin-headline-lg text-admin-on-surface">
            {peakHourLabel}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto border border-admin-outline rounded-admin-lg bg-admin-surface-container-lowest">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-admin-surface-container-low border-b border-admin-outline">
              <th className="text-left px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Tool
              </th>
              <th className="text-right px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Opens
              </th>
              <th className="text-right px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Uploads
              </th>
              <th className="text-right px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Conversions
              </th>
              <th className="text-right px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Downloads
              </th>
              <th className="text-right px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                Completion
              </th>
              <th className="text-left px-3 py-2 font-admin-body text-admin-label-md text-admin-on-surface font-semibold">
                30-Day Trend
              </th>
            </tr>
          </thead>
          <tbody>
            {stats.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-4 font-admin-body text-admin-body-md text-admin-on-surface-variant text-center"
                >
                  No usage data in the selected history window yet.
                </td>
              </tr>
            ) : (
              stats.map((t) => (
                <tr key={t.slug} className="border-t border-admin-outline hover:bg-admin-row-hover">
                  <td className="px-3 py-2 font-admin-body text-admin-body-md text-admin-on-surface">
                    {t.title}
                  </td>
                  <td className="px-3 py-2 font-admin-mono text-admin-body-sm text-admin-on-surface text-right">
                    {t.opens}
                  </td>
                  <td className="px-3 py-2 font-admin-mono text-admin-body-sm text-admin-on-surface text-right">
                    {t.uploads}
                  </td>
                  <td className="px-3 py-2 font-admin-mono text-admin-body-sm text-admin-on-surface text-right">
                    {t.conversions}
                  </td>
                  <td className="px-3 py-2 font-admin-mono text-admin-body-sm text-admin-on-surface text-right">
                    {t.downloads}
                  </td>
                  <td className="px-3 py-2 font-admin-mono text-admin-body-sm text-admin-on-surface text-right">
                    {(t.completionRate * 100).toFixed(0)}%
                  </td>
                  <td className="px-3 py-2">
                    <Sparkline values={t.trend} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
