import { supabase } from "@/integrations/supabase/client";
import { GA_MEASUREMENT_ID } from "./analytics";

export type UsageEventType = "tool_click" | "file_upload" | "file_conversion" | "file_download";

/**
 * Fire-and-forget usage event logging. Never throws and never awaited by
 * the caller -- a failed analytics write must never interrupt someone's
 * actual file conversion, same principle as playDownloadSound() never
 * blocking a download.
 *
 * Logs to two places:
 * 1. Our own `usage_events` Supabase table, which powers the admin
 *    Analytics tab (daily/monthly/yearly breakdowns, per-tool usage,
 *    most-active-hour) -- this is first-party data we can query directly
 *    with no external API/OAuth setup required.
 * 2. GA4, via the same window.gtag already wired up for page_view
 *    tracking, so these funnel events also show up there for anyone
 *    checking the GA4 dashboard directly.
 *
 * No filenames, file contents, or personal data are ever sent -- only the
 * event type, which tool it happened on, and a timestamp.
 */
export function logUsageEvent(eventType: UsageEventType, toolSlug: string) {
  if (typeof window === "undefined") return;

  supabase
    .from("usage_events")
    .insert({ event_type: eventType, tool_slug: toolSlug })
    .then(({ error }) => {
      if (error) console.warn("Usage event logging failed:", error.message);
    });

  if (typeof window.gtag === "function") {
    window.gtag("event", eventType, {
      tool_slug: toolSlug,
      send_to: GA_MEASUREMENT_ID,
    });
  }
}

/** Extracts the tool slug from a backend endpoint URL like
 * "https://api.example.com/api/compress-pdf" -> "compress-pdf". Used by
 * shared components (GenericTool, PdfActionTool) that receive an endpoint
 * string rather than a slug directly, so every call site doesn't need to
 * be individually updated to pass one. */
export function slugFromEndpoint(endpoint: string): string {
  const match = endpoint.match(/\/api\/([a-z0-9-]+)\/?$/i);
  return match ? match[1] : endpoint;
}
