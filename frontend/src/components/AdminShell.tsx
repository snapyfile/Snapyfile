import { type ReactNode } from "react";
import wordmark from "../assets/header-logo.webp";

/**
 * AdminShell - the sidebar + header layout for the admin panel.
 *
 * Scope note: Stitch's original mockup sidebar also included "Blog
 * Analytics", "Usage Analytics", "Tool Performance", and "User Activity" as
 * separate nav destinations. None of those exist as real pages in this app
 * (there's one combined Analytics tab, not four), so they're left out here
 * rather than linking to something that doesn't exist.
 *
 * Kept as tab-switching (onTabChange), not real routes: admin.tsx is a
 * single route with internal tab state, and changing that to multi-route
 * would be a bigger, riskier change than a visual reskin.
 */

export type AdminTab =
  "analytics" | "contact" | "reviews" | "feedback" | "bugs" | "blog" | "tools" | "settings";

const NAV_SECTIONS: { label: string; items: { id: AdminTab; label: string; icon: string }[] }[] = [
  {
    label: "Overview",
    items: [{ id: "analytics", label: "Dashboard", icon: "dashboard" }],
  },
  {
    label: "Management",
    items: [
      { id: "contact", label: "Contacts", icon: "contacts" },
      { id: "reviews", label: "Reviews", icon: "star" },
      { id: "feedback", label: "Feedback", icon: "chat_bubble" },
      { id: "bugs", label: "Bug Reports", icon: "bug_report" },
    ],
  },
  {
    label: "Content",
    items: [{ id: "blog", label: "Blog", icon: "article" }],
  },
  {
    label: "Analytics",
    items: [{ id: "tools", label: "Tools", icon: "build" }],
  },
  {
    label: "System",
    items: [{ id: "settings", label: "Settings", icon: "tune" }],
  },
];

const TAB_LABELS: Record<AdminTab, string> = {
  analytics: "Dashboard",
  contact: "Contacts",
  reviews: "Reviews",
  feedback: "Feedback",
  bugs: "Bug Reports",
  blog: "Blog",
  tools: "Tools",
  settings: "Settings",
};

export function AdminShell({
  activeTab,
  onTabChange,
  email,
  onRefresh,
  onSignOut,
  children,
}: {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  email: string;
  onRefresh: () => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-lowest z-50 flex flex-col border-r border-outline-variant shadow-sm">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-outline-variant bg-gradient-to-r from-surface-container-lowest to-surface-container-low">
          <img src={wordmark} alt="SnapyFile" className="h-7 w-auto" />
          <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold tracking-wide">
            ADMIN
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-4 py-2 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant opacity-60">
                {section.label}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTabChange(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={`w-full flex items-center px-4 py-2.5 rounded-lg font-label-md text-label-md transition-colors duration-200 ${
                        active
                          ? "bg-primary-container text-on-primary-container font-bold"
                          : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                      }`}
                    >
                      <span className="material-symbols-outlined mr-3 text-[20px] transition-transform duration-200">
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-outline-variant">
          <div className="flex items-center p-2 rounded-xl bg-surface-container-low transition-colors duration-200 hover:bg-surface-container">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-[20px]">person</span>
            </div>
            <div className="ml-3 min-w-0 flex-1">
              <p className="font-label-md text-label-md font-semibold text-on-surface truncate">
                Admin
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {email}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              className="p-1 text-on-surface-variant hover:text-error transition-colors duration-200"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="pl-64 flex flex-col min-h-dvh">
        <header className="fixed top-0 left-64 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-md z-40 border-b border-outline-variant flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
            <span>Admin</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">{TAB_LABELS[activeTab]}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh"
              className="p-2 text-on-surface-variant hover:bg-surface-container-high hover:text-primary rounded-full transition-colors duration-200"
            >
              <span className="material-symbols-outlined text-[22px]">refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 pt-16">
          <div className="px-8 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
