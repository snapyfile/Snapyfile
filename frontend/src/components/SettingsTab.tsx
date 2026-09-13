import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type SiteSettingsRow = {
  id: string;
  require_review_approval: boolean;
  maintenance_mode: boolean;
  maintenance_message: string;
};

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-start justify-between gap-4 text-left"
    >
      <span>
        <span className="block font-label-md text-label-md font-semibold text-on-surface">
          {label}
        </span>
        <span className="block font-body-md text-body-md text-on-surface-variant mt-0.5">
          {description}
        </span>
      </span>
      <span
        className={`shrink-0 mt-1 w-11 h-6 rounded-full transition-colors duration-200 relative ${
          checked ? "bg-primary" : "bg-outline-variant"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface-container-lowest shadow transition-all duration-200 ${
            checked ? "left-5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsTab() {
  const [settings, setSettings] = useState<SiteSettingsRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const { data, error } = await supabase
          .from("site_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (!cancelled) setSettings(data as SiteSettingsRow);
      } catch (err) {
        console.error("Failed to load site settings:", err);
        if (!cancelled) {
          const detail =
            err instanceof Error
              ? err.message
              : typeof err === "object" && err !== null && "message" in err
                ? String((err as { message: unknown }).message)
                : String(err);
          setLoadError(
            `Couldn't load settings (${detail}). If this says the "site_settings" table doesn't exist, the migration hasn't been run yet in Supabase.`,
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

  async function save() {
    if (!settings) return;
    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const { error } = await supabase
        .from("site_settings")
        .update({
          require_review_approval: settings.require_review_approval,
          maintenance_mode: settings.maintenance_mode,
          maintenance_message: settings.maintenance_message,
        })
        .eq("id", settings.id);
      if (error) throw error;
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save site settings:", err);
      setSaveError("Couldn't save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="font-body-md text-body-md text-on-surface-variant">Loading settings…</p>;
  }
  if (loadError) {
    return (
      <p role="alert" className="font-label-sm text-label-sm text-error">
        {loadError}
      </p>
    );
  }
  if (!settings) {
    return (
      <p className="font-body-md text-body-md text-on-surface-variant">
        No settings row found. Run the site_settings migration in Supabase.
      </p>
    );
  }

  const card = "bg-surface-container-lowest border border-outline-variant rounded-xl p-5";

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Settings</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          These are the only two settings that actually change live site behavior right now — kept
          deliberately small rather than adding controls that wouldn't be wired to anything real.
        </p>
      </div>

      {saveError && (
        <p role="alert" className="font-label-sm text-label-sm text-error">
          {saveError}
        </p>
      )}
      {saved && (
        <p role="status" className="font-label-sm text-label-sm text-green-700">
          Settings saved.
        </p>
      )}

      <div className={card}>
        <Toggle
          checked={settings.require_review_approval}
          onChange={(v) => setSettings({ ...settings, require_review_approval: v })}
          label="Require approval for new reviews"
          description="When on (default), a review someone submits publicly stays hidden until an admin approves it on the Reviews tab. When off, new reviews are published immediately. Enforced on the database itself, not just in this UI."
        />
      </div>

      <div className={card}>
        <div className="flex flex-col gap-4">
          <Toggle
            checked={settings.maintenance_mode}
            onChange={(v) => setSettings({ ...settings, maintenance_mode: v })}
            label="Maintenance mode"
            description="When on, every page of the public site shows a banner with the message below, right under the header."
          />
          <div>
            <label
              htmlFor="maintenance-message"
              className="block font-label-sm text-label-sm text-on-surface font-semibold mb-1.5"
            >
              Banner message
            </label>
            <textarea
              id="maintenance-message"
              className="w-full p-3 rounded-xl bg-surface-container border border-outline-variant text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 font-body-md text-body-md resize-none"
              rows={2}
              value={settings.maintenance_message}
              onChange={(e) => setSettings({ ...settings, maintenance_message: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="h-11 px-6 rounded-xl bg-primary hover:opacity-90 disabled:opacity-60 text-on-primary font-label-md text-label-md font-semibold transition-opacity duration-200"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
