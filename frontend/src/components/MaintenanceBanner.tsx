import { useEffect, useState } from "react";
import { supabase } from "../integrations/supabase/client";

/** Reads the real maintenance_mode setting from site_settings and shows a
 * banner when it's on -- backs the "Maintenance mode" toggle in the admin
 * Settings tab. Fails silently (renders nothing) on any error, since a
 * broken banner should never be able to take down the whole site. */
export function MaintenanceBanner() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data, error } = await supabase
          .from("site_settings")
          .select("maintenance_mode, maintenance_message")
          .limit(1)
          .maybeSingle();
        if (error || !data) return;
        if (!cancelled && data.maintenance_mode) {
          setMessage(data.maintenance_message || "SnapyFile is undergoing scheduled maintenance.");
        }
      } catch (err) {
        console.error("Failed to load maintenance banner:", err);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!message) return null;

  return (
    <div className="w-full bg-tertiary text-on-tertiary px-4 py-2.5 text-center relative z-30">
      <p className="font-label-md text-label-md font-medium max-w-4xl mx-auto flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          build
        </span>
        {message}
      </p>
    </div>
  );
}
