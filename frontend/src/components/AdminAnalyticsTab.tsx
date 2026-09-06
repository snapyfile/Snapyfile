import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ALL_TOOLS } from "../lib/tools";
import { getErrorMessage } from "../lib/format-error";

type UsageEventRow = {
  event_type: "tool_click" | "file_upload" | "file_conversion" | "file_download";
  tool_slug: string | null;
  created_at: string;
};

type Period = "day" | "month" | "year";

const TOOL_TITLES: Record<string, string> = Object.fromEntries(
  ALL_TOOLS.map((t) => [t.slug, t.title]),
);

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

const th = "text-left px-3 py-2 font-label-md text-label-md text-on-surface font-semibold";
const td =
  "px-3 py-2 align-top font-body-md text-body-md text-on-surface border-t border-outline-variant";

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 font-label-sm text-label-sm text-on-surface-variant">
        {label}
      </span>
      <div className="flex-1 h-6 bg-surface-container-low rounded-md overflow-hidden">
        <div className="h-full bg-primary rounded-md transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-12 shrink-0 text-right font-label-sm text-label-sm text-on-surface">
        {value}
      </span>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
          {label}
        </span>
        <span className="material-symbols-outlined text-primary text-[20px]">{icon}</span>
      </div>
      <span className="font-headline-lg text-headline-lg text-on-surface">
        {value.toLocaleString()}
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
          const detail = getErrorMessage(err);
          setLoadError(
            `Couldn't load usage analytics (${detail}). If this says the "usage_events" table or relation doesn't exist, the database migration hasn't been run yet in Supabase.`,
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
    return <p className="font-body-md text-body-md text-on-surface-variant">Loading analytics…</p>;
  }

  if (loadError) {
    return (
      <p role="alert" className="font-label-sm text-label-sm text-error">
        {loadError}
      </p>
    );
  }

  if (events.length === 0) {
    return (
      <p className="font-body-md text-body-md text-on-surface-variant">
        No usage data yet. This fills in as people use the site's tools.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Dashboard</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Last {HISTORY_DAYS} days of activity across every tool.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Tool opens" value={totals.clicks} icon="open_in_new" />
        <StatCard label="Files uploaded" value={totals.uploads} icon="upload_file" />
        <StatCard label="Conversions" value={totals.conversions} icon="autorenew" />
        <StatCard label="Downloads" value={totals.downloads} icon="download" />
      </div>
      <p className="font-label-sm text-label-sm text-on-surface-variant -mt-4">
        "Conversions completed" is the most reliable measure of real usage per tool (a click or
        upload doesn't guarantee someone finished the job).
      </p>

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-headline-md text-headline-md text-on-surface">Activity over time</h2>
          <div className="flex gap-1 rounded-lg border border-outline-variant p-1">
            {(["day", "month", "year"] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 h-8 rounded-md font-label-sm text-label-sm font-semibold capitalize transition-colors ${
                  period === p
                    ? "bg-primary text-on-primary"
                    : "text-on-surface hover:bg-surface-container-high"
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

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-1">
          When your users are most active
        </h2>
        <p className="font-label-sm text-label-sm text-on-surface-variant mb-4">
          Peak hour: <span className="font-semibold text-on-surface">{fmtHour(peakHour)}</span>{" "}
          (your browser's local time zone).
        </p>
        <div className="flex items-end gap-1 h-32">
          {hourly.map((count, h) => (
            <div
              key={h}
              className="flex-1 flex flex-col items-center justify-end h-full gap-1"
              title={`${fmtHour(h)}: ${count}`}
            >
              <div
                className={`w-full rounded-t-sm transition-all ${h === peakHour ? "bg-primary" : "bg-surface-container-high"}`}
                style={{ height: `${Math.max(4, Math.round((count / hourlyMax) * 100))}%` }}
              />
              {h % 3 === 0 && (
                <span className="font-label-sm text-[10px] text-on-surface-variant">
                  {fmtHour(h)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-headline-md text-headline-md text-on-surface mb-3">Usage by tool</h2>
        <div className="overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-xl">
          <table className="w-full min-w-[560px]">
            <thead className="bg-surface-container-low">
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
