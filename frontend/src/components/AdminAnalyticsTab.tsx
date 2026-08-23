import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ALL_TOOLS } from "../lib/tools";

type UsageEventRow = {
  event_type: "tool_click" | "file_upload" | "file_conversion" | "file_download";
  tool_slug: string | null;
  created_at: string;
};

type Period = "day" | "month" | "year";

const TOOL_TITLES: Record<string, string> = Object.fromEntries(
  ALL_TOOLS.map((t) => [t.slug, t.title]),
);

/** Bound how much history we pull in one go. A young site's full history
 * fits comfortably under this; if usage_events grows very large over time,
 * this cap (and the 20k row limit below) keeps the dashboard responsive
 * without needing server-side aggregation yet. */
const HISTORY_DAYS = 400;
const ROW_LIMIT = 20000;

function startOfDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function startOfMonth(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function groupByPeriod(events: UsageEventRow[], period: Period) {
  const buckets = new Map<string, number>();
  for (const e of events) {
    const d = new Date(e.created_at);
    const key =
      period === "day"
        ? startOfDay(d)
        : period === "month"
          ? startOfMonth(d)
          : String(d.getFullYear());
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return [...buckets.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}

function groupByHour(events: UsageEventRow[]) {
  const hours = Array.from({ length: 24 }, () => 0);
  for (const e of events) {
    hours[new Date(e.created_at).getHours()] += 1;
  }
  return hours;
}

function groupByTool(events: UsageEventRow[]) {
  const byTool = new Map<
    string,
    { click: number; upload: number; conversion: number; download: number }
  >();
  for (const e of events) {
    const slug = e.tool_slug ?? "unknown";
    const row = byTool.get(slug) ?? { click: 0, upload: 0, conversion: 0, download: 0 };
    if (e.event_type === "tool_click") row.click += 1;
    if (e.event_type === "file_upload") row.upload += 1;
    if (e.event_type === "file_conversion") row.conversion += 1;
    if (e.event_type === "file_download") row.download += 1;
    byTool.set(slug, row);
  }
  return [...byTool.entries()].sort(([, a], [, b]) => b.conversion - a.conversion);
}

function fmtHour(h: number) {
  const period = h < 12 ? "AM" : "PM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}${period}`;
}

function fmtPeriodLabel(key: string, period: Period) {
  if (period === "year") return key;
  if (period === "month") {
    const [y, m] = key.split("-");
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, {
      month: "short",
      year: "numeric",
    });
  }
  return new Date(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const th = "text-left px-3 py-2 font-label-md text-label-md text-navy font-semibold";
const td = "px-3 py-2 align-top font-body-md text-body-md text-navy border-t border-cool-gray";

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 font-label-sm text-label-sm text-slate-gray">{label}</span>
      <div className="flex-1 h-6 bg-light-gray rounded-md overflow-hidden">
        <div className="h-full bg-coral rounded-md transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-12 shrink-0 text-right font-label-sm text-label-sm text-navy">
        {value}
      </span>
    </div>
  );
}

export function AdminAnalyticsTab() {
  const [events, setEvents] = useState<UsageEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [period, setPeriod] = useState<Period>("day");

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
        console.error("Failed to load usage events:", err);
        if (!cancelled) {
          const detail = err instanceof Error ? err.message : String(err);
          setLoadError(
            `Couldn't load usage analytics (${detail}). If this says the "usage_events" table or relation doesn't exist, the database migration hasn't been run yet in Supabase — see supabase/migrations/20260821000000_add_usage_events.sql.`,
          );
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

  const periodBuckets = useMemo(() => groupByPeriod(events, period), [events, period]);
  const periodBucketsShown = useMemo(() => {
    // Cap how many bars render at once so "day" view (up to 400 potential
    // days) doesn't produce an unreadably long list -- most recent slice
    // per period is what's actually useful to scan visually.
    const limit = period === "day" ? 30 : period === "month" ? 12 : 10;
    return periodBuckets.slice(-limit);
  }, [periodBuckets, period]);
  const periodMax = useMemo(
    () => Math.max(1, ...periodBucketsShown.map(([, v]) => v)),
    [periodBucketsShown],
  );

  const hourly = useMemo(() => groupByHour(events), [events]);
  const hourlyMax = useMemo(() => Math.max(1, ...hourly), [hourly]);
  const peakHour = useMemo(() => hourly.indexOf(Math.max(...hourly)), [hourly]);

  const byTool = useMemo(() => groupByTool(events), [events]);

  const totals = useMemo(
    () => ({
      clicks: events.filter((e) => e.event_type === "tool_click").length,
      uploads: events.filter((e) => e.event_type === "file_upload").length,
      conversions: events.filter((e) => e.event_type === "file_conversion").length,
      downloads: events.filter((e) => e.event_type === "file_download").length,
    }),
    [events],
  );

  if (loading) {
    return <p className="font-body-md text-body-md text-slate-gray p-4">Loading analytics…</p>;
  }

  if (loadError) {
    return (
      <p role="alert" className="font-label-sm text-label-sm text-error p-4">
        {loadError}
      </p>
    );
  }

  if (events.length === 0) {
    return (
      <p className="font-body-md text-body-md text-slate-gray p-4">
        No usage data yet. This fills in as people use the site's tools.
      </p>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-8">
      {/* Summary totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Tool opens", value: totals.clicks },
          { label: "Files uploaded", value: totals.uploads },
          { label: "Conversions completed", value: totals.conversions },
          { label: "Downloads", value: totals.downloads },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-cool-gray bg-light-gray p-4">
            <p className="font-label-sm text-label-sm text-slate-gray">{s.label}</p>
            <p className="font-display-sm text-display-sm text-navy font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <p className="font-label-sm text-label-sm text-slate-gray -mt-4">
        Last {HISTORY_DAYS} days of activity. "Conversions completed" is the most reliable measure
        of real usage per tool (a click or upload doesn't guarantee someone finished the job).
      </p>

      {/* Day / Month / Year toggle */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-label-lg text-label-lg text-navy font-semibold">
            Activity over time
          </h2>
          <div className="flex gap-1 rounded-lg border border-cool-gray p-1">
            {(["day", "month", "year"] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 h-8 rounded-md font-label-sm text-label-sm font-semibold capitalize transition-colors ${
                  period === p ? "bg-coral text-white" : "text-navy hover:bg-light-gray"
                }`}
              >
                {p}ly
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {periodBucketsShown.map(([key, value]) => (
            <Bar key={key} label={fmtPeriodLabel(key, period)} value={value} max={periodMax} />
          ))}
        </div>
      </div>

      {/* Most active hour */}
      <div>
        <h2 className="font-label-lg text-label-lg text-navy font-semibold mb-1">
          When your users are most active
        </h2>
        <p className="font-label-sm text-label-sm text-slate-gray mb-3">
          Peak hour: <span className="font-semibold text-navy">{fmtHour(peakHour)}</span> (shown in
          your browser's local time zone — the time zone most of your admin team is likely viewing
          this from).
        </p>
        <div className="flex items-end gap-1 h-32">
          {hourly.map((count, h) => (
            <div
              key={h}
              className="flex-1 flex flex-col items-center justify-end h-full gap-1"
              title={`${fmtHour(h)}: ${count}`}
            >
              <div
                className={`w-full rounded-t-sm transition-all ${h === peakHour ? "bg-coral" : "bg-cool-gray"}`}
                style={{ height: `${Math.max(4, Math.round((count / hourlyMax) * 100))}%` }}
              />
              {h % 3 === 0 && (
                <span className="font-label-sm text-[10px] text-slate-gray">{fmtHour(h)}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Per-tool breakdown */}
      <div>
        <h2 className="font-label-lg text-label-lg text-navy font-semibold mb-3">Usage by tool</h2>
        <div className="overflow-x-auto border border-cool-gray rounded-xl">
          <table className="w-full min-w-[560px]">
            <thead className="bg-light-gray">
              <tr>
                <th className={th}>Tool</th>
                <th className={th}>Opens</th>
                <th className={th}>Uploads</th>
                <th className={th}>Conversions</th>
                <th className={th}>Downloads</th>
              </tr>
            </thead>
            <tbody>
              {byTool.map(([slug, counts]) => (
                <tr key={slug}>
                  <td className={td}>{TOOL_TITLES[slug] ?? slug}</td>
                  <td className={td}>{counts.click}</td>
                  <td className={td}>{counts.upload}</td>
                  <td className={td}>{counts.conversion}</td>
                  <td className={td}>{counts.download}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
