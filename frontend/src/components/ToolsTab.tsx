import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { ALL_TOOLS } from "../lib/tools";
import { getErrorMessage } from "../lib/format-error";
import { downloadCsv, downloadPdf } from "../lib/export-utils";

type UsageEventRow = {
  event_type: "tool_click" | "file_upload" | "file_conversion" | "file_download";
  tool_slug: string | null;
  created_at: string;
};

type Period = "day" | "month" | "year";
type SortKey = "tool" | "clicks" | "uploads" | "conversions" | "downloads" | "total" | "last_used";
type SortDir = "asc" | "desc";

const TOOL_TITLES: Record<string, string> = Object.fromEntries(
  ALL_TOOLS.map((t) => [t.slug, t.title]),
);

// Same history window as the Dashboard tab, and the same reasoning: a
// young site's full history fits comfortably under this, and it keeps the
// page responsive without server-side aggregation.
const HISTORY_DAYS = 400;
const ROW_LIMIT = 20000;

function startOfDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function startOfMonth(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function periodKey(d: Date, period: Period) {
  if (period === "year") return String(d.getFullYear());
  if (period === "month") return startOfMonth(d);
  return startOfDay(d);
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

type ToolStats = {
  slug: string;
  title: string;
  clicks: number;
  uploads: number;
  conversions: number;
  downloads: number;
  total: number;
  lastUsed: string | null; // ISO timestamp of the most recent event, any type
};

function computeToolStats(events: UsageEventRow[]): ToolStats[] {
  const bySlug = new Map<string, ToolStats>();
  for (const e of events) {
    const slug = e.tool_slug ?? "unknown";
    let s = bySlug.get(slug);
    if (!s) {
      s = {
        slug,
        title: TOOL_TITLES[slug] ?? slug,
        clicks: 0,
        uploads: 0,
        conversions: 0,
        downloads: 0,
        total: 0,
        lastUsed: null,
      };
      bySlug.set(slug, s);
    }
    if (e.event_type === "tool_click") s.clicks += 1;
    if (e.event_type === "file_upload") s.uploads += 1;
    if (e.event_type === "file_conversion") s.conversions += 1;
    if (e.event_type === "file_download") s.downloads += 1;
    s.total += 1;
    if (!s.lastUsed || e.created_at > s.lastUsed) s.lastUsed = e.created_at;
  }
  return [...bySlug.values()];
}

function sortStats(stats: ToolStats[], key: SortKey, dir: SortDir): ToolStats[] {
  const sorted = [...stats].sort((a, b) => {
    let cmp: number;
    if (key === "tool") cmp = a.title.localeCompare(b.title);
    else if (key === "last_used") cmp = (a.lastUsed ?? "").localeCompare(b.lastUsed ?? "");
    else cmp = a[key] - b[key];
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}

function fmtLastUsed(iso: string | null): string {
  if (!iso) return "Never";
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffHours = diffMs / 3_600_000;
  if (diffHours < 24)
    return `Today, ${date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
  if (diffHours < 48) return "Yesterday";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const th =
  "text-left px-3 py-2 font-label-md text-label-md text-on-surface font-semibold select-none";
const td =
  "px-3 py-2 align-middle font-body-md text-body-md text-on-surface border-t border-outline-variant";
const card = "bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden";

function SortHeader({
  label,
  sortKey,
  activeKey,
  dir,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  dir: SortDir;
  onSort: (key: SortKey) => void;
}) {
  const active = activeKey === sortKey;
  return (
    <th className={th}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="flex items-center gap-1 hover:text-primary transition-colors duration-150"
      >
        {label}
        <span
          className="material-symbols-outlined text-[16px]"
          style={{ opacity: active ? 1 : 0.3 }}
        >
          {active && dir === "asc" ? "arrow_upward" : "arrow_downward"}
        </span>
      </button>
    </th>
  );
}

export function ToolsTab() {
  const [events, setEvents] = useState<UsageEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("total");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [drillPeriod, setDrillPeriod] = useState<Period>("day");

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
        console.error("Failed to load tool usage events:", err);
        if (!cancelled) {
          setLoadError(
            `Couldn't load tool data (${getErrorMessage(err)}). If this says the "usage_events" table doesn't exist, that migration hasn't been run yet in Supabase.`,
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

  const stats = useMemo(() => computeToolStats(events), [events]);
  const sortedStats = useMemo(() => sortStats(stats, sortKey, sortDir), [stats, sortKey, sortDir]);

  function onSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const drillEvents = useMemo(
    () =>
      selectedTool ? events.filter((e) => (e.tool_slug ?? "unknown") === selectedTool) : events,
    [events, selectedTool],
  );
  const drillBuckets = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of drillEvents) {
      const key = periodKey(new Date(e.created_at), drillPeriod);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    // "From the start" - the whole available history, not just a recent
    // slice. HISTORY_DAYS already bounds how far back `events` itself
    // goes (see the fetch above), so no further trimming here.
    return [...map.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  }, [drillEvents, drillPeriod]);
  const chartData = useMemo(
    () => drillBuckets.map(([key, value]) => ({ label: fmtPeriodLabel(key, drillPeriod), value })),
    [drillBuckets, drillPeriod],
  );

  function exportCsv() {
    // Summary: one row per tool. Detail: every single raw event, so
    // nothing is left out of the export -- this is the "every detail"
    // version; the PDF export below is a readable report, not a raw dump.
    downloadCsv(
      `snapyfile-tools-summary-${startOfDay(new Date())}`,
      ["Tool", "Slug", "Opens", "Uploads", "Conversions", "Downloads", "Total", "Last used"],
      sortedStats.map((s) => [
        s.title,
        s.slug,
        s.clicks,
        s.uploads,
        s.conversions,
        s.downloads,
        s.total,
        s.lastUsed ? new Date(s.lastUsed).toLocaleString() : "Never",
      ]),
    );
    downloadCsv(
      `snapyfile-tools-raw-events-${startOfDay(new Date())}`,
      ["Tool", "Slug", "Event type", "Timestamp"],
      events.map((e) => [
        TOOL_TITLES[e.tool_slug ?? "unknown"] ?? e.tool_slug ?? "unknown",
        e.tool_slug ?? "unknown",
        e.event_type,
        new Date(e.created_at).toLocaleString(),
      ]),
    );
  }

  function exportPdf() {
    // PDF is a readable report (summary + daily rollup), not a raw dump --
    // thousands of individual event rows don't work well as a paginated
    // PDF table. Full raw data is in the CSV export above.
    const dailyRollup = new Map<string, number>();
    for (const e of events) {
      const key = startOfDay(new Date(e.created_at));
      dailyRollup.set(key, (dailyRollup.get(key) ?? 0) + 1);
    }
    const dailyRows = [...dailyRollup.entries()].sort(([a], [b]) => (a < b ? 1 : -1));

    downloadPdf(
      `snapyfile-tools-report-${startOfDay(new Date())}`,
      "SnapyFile — Tool Usage Report",
      [
        {
          heading: `Per-tool summary (last ${HISTORY_DAYS} days)`,
          headers: ["Tool", "Opens", "Uploads", "Conversions", "Downloads", "Total", "Last used"],
          rows: sortedStats.map((s) => [
            s.title,
            s.clicks,
            s.uploads,
            s.conversions,
            s.downloads,
            s.total,
            s.lastUsed ? new Date(s.lastUsed).toLocaleDateString() : "Never",
          ]),
        },
        {
          heading: "Daily activity (all tools combined)",
          headers: ["Date", "Events"],
          rows: dailyRows.map(([date, count]) => [date, count]),
        },
      ],
    );
  }

  if (loading) {
    return <p className="font-body-md text-body-md text-on-surface-variant">Loading tool data…</p>;
  }
  if (loadError) {
    return (
      <p role="alert" className="font-label-sm text-label-sm text-error">
        {loadError}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Tools</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Every tool's usage, over the last {HISTORY_DAYS} days. Click a column header to sort,
            click a row to see its activity broken down by day, month, or year.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={exportCsv}
            className="h-10 px-4 rounded-lg border border-outline-variant font-label-sm text-label-sm font-semibold text-on-surface hover:bg-surface-container-low flex items-center gap-2 transition-colors duration-150"
          >
            <span className="material-symbols-outlined text-[18px]">table_chart</span>
            Export CSV
          </button>
          <button
            type="button"
            onClick={exportPdf}
            className="h-10 px-4 rounded-lg border border-outline-variant font-label-sm text-label-sm font-semibold text-on-surface hover:bg-surface-container-low flex items-center gap-2 transition-colors duration-150"
          >
            <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            Export PDF
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <p className="font-body-md text-body-md text-on-surface-variant">
          No usage data yet. This fills in as people use the site's tools.
        </p>
      ) : (
        <>
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full min-w-[820px]">
              <thead className="bg-surface-container-low">
                <tr>
                  <SortHeader
                    label="Tool"
                    sortKey="tool"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Opens"
                    sortKey="clicks"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Uploads"
                    sortKey="uploads"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Conversions"
                    sortKey="conversions"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Downloads"
                    sortKey="downloads"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Total"
                    sortKey="total"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                  <SortHeader
                    label="Last used"
                    sortKey="last_used"
                    activeKey={sortKey}
                    dir={sortDir}
                    onSort={onSort}
                  />
                </tr>
              </thead>
              <tbody>
                {sortedStats.map((s) => (
                  <tr
                    key={s.slug}
                    onClick={() => {
                      setSelectedTool(s.slug);
                      setDrillPeriod("day");
                    }}
                    className={`h-14 cursor-pointer transition-colors duration-150 ${
                      selectedTool === s.slug
                        ? "bg-primary-container/40"
                        : "hover:bg-surface-container-low/70"
                    }`}
                  >
                    <td className={`${td} font-semibold`}>{s.title}</td>
                    <td className={td}>{s.clicks}</td>
                    <td className={td}>{s.uploads}</td>
                    <td className={td}>{s.conversions}</td>
                    <td className={td}>{s.downloads}</td>
                    <td className={`${td} font-semibold`}>{s.total}</td>
                    <td className={td}>{fmtLastUsed(s.lastUsed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={`${card} p-4`}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                {selectedTool ? (TOOL_TITLES[selectedTool] ?? selectedTool) : "All tools"} — usage
                over time
              </h2>
              <div className="flex items-center gap-2">
                <select
                  value={selectedTool ?? "all"}
                  onChange={(e) =>
                    setSelectedTool(e.target.value === "all" ? null : e.target.value)
                  }
                  className="h-9 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest font-label-md text-label-md text-on-surface"
                >
                  <option value="all">All tools</option>
                  {ALL_TOOLS.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.title}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1 rounded-lg border border-outline-variant p-1">
                  {(["day", "month", "year"] as Period[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setDrillPeriod(p)}
                      className={`px-3 h-8 rounded-md font-label-sm text-label-sm font-semibold capitalize transition-colors duration-150 ${
                        drillPeriod === p
                          ? "bg-primary text-on-primary"
                          : "text-on-surface hover:bg-surface-container-high"
                      }`}
                    >
                      {p}ly
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {chartData.length === 0 ? (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No activity in the selected range yet.
              </p>
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="toolUsageFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--color-outline-variant)"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "var(--color-on-surface-variant)" }}
                      tickLine={false}
                      axisLine={{ stroke: "var(--color-outline-variant)" }}
                      minTickGap={20}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "var(--color-on-surface-variant)" }}
                      tickLine={false}
                      axisLine={false}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid var(--color-outline-variant)",
                        fontSize: 13,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      fill="url(#toolUsageFill)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
