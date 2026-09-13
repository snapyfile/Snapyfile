import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminAnalyticsTab } from "../components/AdminAnalyticsTab";
import { AdminShell, type AdminTab } from "../components/AdminShell";
import { SettingsTab } from "../components/SettingsTab";
import { ToolsTab } from "../components/ToolsTab";
import { RowDetailModal, type DetailField } from "../components/RowDetailModal";
import { ALL_TOOLS } from "../lib/tools";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin | SnapyFile" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Internal SnapyFile admin dashboard." },
    ],
  }),
  component: AdminPage,
});

type ContactRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
};
type ReviewRow = {
  id: string;
  name: string;
  rating: number;
  text: string | null;
  status: string;
  created_at: string;
};
type FeedbackRow = {
  id: string;
  rating: number;
  comment: string | null;
  tool: string | null;
  created_at: string;
};
type BugRow = {
  id: string;
  name: string;
  email: string;
  title: string;
  description: string;
  screenshot_url: string | null;
  device: string | null;
  status: string;
  created_at: string;
};
type BlogRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  reading_time: string;
  content: string;
  image_url: string | null;
  related_tools: { slug: string; label: string }[] | null;
  created_at: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadingTime(content: string) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function fmt(date: string) {
  return new Date(date).toLocaleString();
}

// Fixed row height (h-14) + truncate/line-clamp on cells keeps every table
// row a predictable size no matter how long the underlying text is -- long
// messages/descriptions no longer stretch or overflow their row. Full
// untruncated content is always one click away via RowDetailModal.
const ROW_HEIGHT = "h-14";
const th = "text-left px-3 py-2 font-label-md text-label-md text-on-surface font-semibold";
const td =
  "px-3 py-2 align-middle font-body-md text-body-md text-on-surface border-t border-outline-variant";
const tdTruncate = `${td} truncate max-w-[1px]`; // max-w-[1px] + w-full on parent col forces truncate to respect table layout
const card = "bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden";
const clickableRow =
  "cursor-pointer transition-colors duration-150 hover:bg-surface-container-low/70";

function Stars({ value }: { value: number }) {
  return (
    <span className="text-primary whitespace-nowrap" aria-label={`${value} out of 5 stars`}>
      {"★".repeat(value)}
      <span className="text-outline-variant">{"★".repeat(5 - value)}</span>
    </span>
  );
}

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{subtitle}</p>
    </div>
  );
}

function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkError, setCheckError] = useState("");

  const check = useCallback(async () => {
    setChecking(true);
    setCheckError("");
    try {
      const { data } = await supabase.auth.getUser();
      const user = data.user ?? null;
      setUserEmail(user?.email ?? null);
      if (user) {
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();
        setIsAdmin(Boolean(roles));
      } else {
        setIsAdmin(false);
      }
    } catch (err) {
      console.error("Admin access check failed:", err);
      setUserEmail(null);
      setIsAdmin(false);
      setCheckError(
        "Couldn't reach the login service. Please refresh the page or try again shortly.",
      );
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  if (checking) {
    return (
      <CenteredShell>
        <p className="font-body-md text-body-md text-on-surface-variant">Checking access…</p>
      </CenteredShell>
    );
  }

  if (!userEmail) return <SignIn onSignedIn={check} initialError={checkError} />;

  if (!isAdmin) {
    return (
      <CenteredShell>
        <p className="font-body-md text-body-md text-on-surface mb-4">
          Signed in as {userEmail}, but this account is not an admin.
        </p>
        <button
          type="button"
          onClick={async () => {
            await supabase.auth.signOut();
            await check();
          }}
          className="h-11 px-5 rounded-xl border border-outline-variant font-label-md text-label-md font-semibold text-on-surface hover:bg-surface-container-low"
        >
          Sign out
        </button>
      </CenteredShell>
    );
  }

  return <Dashboard email={userEmail} onSignOut={check} />;
}

function CenteredShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-6">SnapyFile Admin</h1>
        {children}
      </div>
    </main>
  );
}

function SignIn({
  onSignedIn,
  initialError = "",
}: {
  onSignedIn: () => Promise<void>;
  initialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) {
        setError(err.message);
        return;
      }
      setError("");
      await onSignedIn();
    } catch (err) {
      console.error("Sign in failed:", err);
      setError("Couldn't reach the login service. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "w-full h-12 px-4 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 font-body-md text-body-md";

  return (
    <CenteredShell>
      <form
        onSubmit={onSubmit}
        className="max-w-[24rem] flex flex-col gap-4 bg-surface-container-low border border-outline-variant rounded-2xl p-6"
      >
        <p className="font-label-md text-label-md text-on-surface-variant">Admin sign in</p>
        {error && (
          <p role="alert" className="font-label-sm text-label-sm text-error">
            {error}
          </p>
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          className={field}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          className={field}
        />
        <button
          type="submit"
          disabled={busy}
          className="h-12 rounded-xl bg-primary hover:opacity-90 disabled:opacity-60 text-on-primary font-label-md text-label-md font-semibold"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </CenteredShell>
  );
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => Promise<void> }) {
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [contact, setContact] = useState<ContactRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [bugs, setBugs] = useState<BugRow[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">(
    "all",
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [detail, setDetail] = useState<{ title: string; fields: DetailField[] } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [c, r, f, b, p] = await Promise.all([
        supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }),
        supabase.from("reviews").select("*").order("created_at", { ascending: false }),
        supabase.from("feedback").select("*").order("created_at", { ascending: false }),
        supabase.from("bug_reports").select("*").order("created_at", { ascending: false }),
        supabase.from("blog_posts").select("*").order("created_at", { ascending: false }),
      ]);
      setContact((c.data as ContactRow[]) ?? []);
      setReviews((r.data as ReviewRow[]) ?? []);
      setFeedback((f.data as FeedbackRow[]) ?? []);
      setBugs((b.data as BugRow[]) ?? []);
      setBlogPosts((p.data as BlogRow[]) ?? []);
    } catch (err) {
      console.error("Admin dashboard load failed:", err);
      setLoadError("Couldn't load dashboard data. Please try Refresh again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setReviewStatus(id: string, status: "approved" | "rejected") {
    try {
      await supabase.from("reviews").update({ status }).eq("id", id);
      setReviews((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      console.error("Failed to update review status:", err);
    }
  }

  async function setBugStatus(id: string, status: "open" | "resolved") {
    try {
      await supabase.from("bug_reports").update({ status }).eq("id", id);
      setBugs((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      console.error("Failed to update bug status:", err);
    }
  }

  async function createBlogPost(input: {
    title: string;
    slug: string;
    category: string;
    description: string;
    content: string;
    icon: string;
    imageUrl: string | null;
    relatedTools: { slug: string; label: string }[];
  }): Promise<{ ok: true } | { ok: false; error: string }> {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .insert({
          title: input.title.trim(),
          slug: input.slug.trim(),
          category: input.category.trim() || "Guides",
          description: input.description.trim(),
          content: input.content.trim(),
          icon: input.icon.trim() || "article",
          reading_time: estimateReadingTime(input.content),
          image_url: input.imageUrl,
          related_tools: input.relatedTools,
        })
        .select()
        .single();
      if (error || !data) {
        return { ok: false, error: error?.message || "Couldn't publish the post." };
      }
      setBlogPosts((rows) => [data as BlogRow, ...rows]);
      return { ok: true };
    } catch (err) {
      console.error("Failed to publish blog post:", err);
      return { ok: false, error: "Couldn't publish the post. Please try again." };
    }
  }

  async function deleteBlogPost(id: string) {
    try {
      await supabase.from("blog_posts").delete().eq("id", id);
      setBlogPosts((rows) => rows.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to delete blog post:", err);
    }
  }

  async function openScreenshot(path: string) {
    try {
      const { data } = await supabase.storage.from("bug-screenshots").createSignedUrl(path, 300);
      if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Failed to open screenshot:", err);
    }
  }

  const shownReviews =
    statusFilter === "all" ? reviews : reviews.filter((r) => r.status === statusFilter);

  const actionBtn =
    "px-3 h-9 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors duration-150";

  // stopPropagation on every action control inside a clickable row -- so
  // clicking "Approve"/"View"/etc. does its own thing without also
  // triggering the row's open-detail-modal handler.
  function stop(e: React.SyntheticEvent) {
    e.stopPropagation();
  }

  return (
    <AdminShell
      activeTab={tab}
      onTabChange={setTab}
      email={email}
      onRefresh={() => void load()}
      onSignOut={() => {
        void (async () => {
          await supabase.auth.signOut();
          await onSignOut();
        })();
      }}
    >
      {detail && (
        <RowDetailModal
          title={detail.title}
          fields={detail.fields}
          onClose={() => setDetail(null)}
        />
      )}

      {tab === "analytics" ? (
        <AdminAnalyticsTab />
      ) : tab === "tools" ? (
        <ToolsTab />
      ) : tab === "settings" ? (
        <SettingsTab />
      ) : (
        <>
          {loadError && (
            <p role="alert" className="font-label-sm text-label-sm text-error mb-4">
              {loadError}
            </p>
          )}

          {loading ? (
            <p className="font-body-md text-body-md text-on-surface-variant">Loading…</p>
          ) : (
            <>
              {tab === "contact" && (
                <>
                  <PageHeader
                    title="Contacts"
                    subtitle="Messages submitted through the site's contact form. Click a row to read the full message."
                  />
                  <div className={`${card} overflow-x-auto`}>
                    <table className="w-full min-w-[680px] table-fixed">
                      <colgroup>
                        <col className="w-[16%]" />
                        <col className="w-[22%]" />
                        <col className="w-[42%]" />
                        <col className="w-[20%]" />
                      </colgroup>
                      <thead className="bg-surface-container-low">
                        <tr>
                          <th className={th}>Name</th>
                          <th className={th}>Email</th>
                          <th className={th}>Message</th>
                          <th className={th}>Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contact.length === 0 ? (
                          <tr>
                            <td className={td} colSpan={4}>
                              No submissions yet.
                            </td>
                          </tr>
                        ) : (
                          contact.map((row) => (
                            <tr
                              key={row.id}
                              className={`${ROW_HEIGHT} ${clickableRow}`}
                              onClick={() =>
                                setDetail({
                                  title: row.name,
                                  fields: [
                                    { label: "Name", value: row.name },
                                    { label: "Email", value: row.email },
                                    { label: "Message", value: row.message },
                                    { label: "Submitted", value: fmt(row.created_at) },
                                  ],
                                })
                              }
                            >
                              <td className={tdTruncate}>{row.name}</td>
                              <td className={tdTruncate}>{row.email}</td>
                              <td className={tdTruncate}>{row.message}</td>
                              <td className={tdTruncate}>{fmt(row.created_at)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {tab === "reviews" && (
                <>
                  <PageHeader
                    title="Reviews"
                    subtitle="Approve or reject reviews submitted by users. Click a row to read the full review."
                  />
                  <div className={card}>
                    <div className="flex gap-2 p-3 bg-surface-container-low border-b border-outline-variant">
                      {(["all", "pending", "approved", "rejected"] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStatusFilter(s)}
                          className={`h-8 px-3 rounded-lg font-label-sm text-label-sm font-semibold border capitalize transition-colors duration-150 ${
                            statusFilter === s
                              ? "bg-primary text-on-primary border-primary"
                              : "bg-surface-container-lowest text-on-surface border-outline-variant"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[760px] table-fixed">
                        <colgroup>
                          <col className="w-[14%]" />
                          <col className="w-[10%]" />
                          <col className="w-[32%]" />
                          <col className="w-[10%]" />
                          <col className="w-[14%]" />
                          <col className="w-[20%]" />
                        </colgroup>
                        <thead className="bg-surface-container-low">
                          <tr>
                            <th className={th}>Name</th>
                            <th className={th}>Rating</th>
                            <th className={th}>Review</th>
                            <th className={th}>Status</th>
                            <th className={th}>Submitted</th>
                            <th className={th}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shownReviews.length === 0 ? (
                            <tr>
                              <td className={td} colSpan={6}>
                                No reviews yet.
                              </td>
                            </tr>
                          ) : (
                            shownReviews.map((row) => (
                              <tr
                                key={row.id}
                                className={`${ROW_HEIGHT} ${clickableRow}`}
                                onClick={() =>
                                  setDetail({
                                    title: `Review by ${row.name}`,
                                    fields: [
                                      { label: "Name", value: row.name },
                                      { label: "Rating", value: <Stars value={row.rating} /> },
                                      { label: "Review", value: row.text || "No written review" },
                                      { label: "Status", value: row.status },
                                      { label: "Submitted", value: fmt(row.created_at) },
                                    ],
                                  })
                                }
                              >
                                <td className={tdTruncate}>{row.name}</td>
                                <td className={td}>
                                  <Stars value={row.rating} />
                                </td>
                                <td className={tdTruncate}>
                                  {row.text || (
                                    <span className="text-on-surface-variant">
                                      No written review
                                    </span>
                                  )}
                                </td>
                                <td className={`${tdTruncate} capitalize`}>{row.status}</td>
                                <td className={tdTruncate}>{fmt(row.created_at)}</td>
                                <td className={td}>
                                  <div className="flex gap-2" onClick={stop}>
                                    <button
                                      type="button"
                                      onClick={() => void setReviewStatus(row.id, "approved")}
                                      disabled={row.status === "approved"}
                                      className={`${actionBtn} border-green-600 text-green-700 hover:bg-green-50 disabled:opacity-40`}
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void setReviewStatus(row.id, "rejected")}
                                      disabled={row.status === "rejected"}
                                      className={`${actionBtn} border-primary text-primary hover:bg-primary/10 disabled:opacity-40`}
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {tab === "feedback" && (
                <>
                  <PageHeader
                    title="Feedback"
                    subtitle="Ratings and comments left by users on tools. Click a row to read the full comment."
                  />
                  <div className={`${card} overflow-x-auto`}>
                    <table className="w-full min-w-[600px] table-fixed">
                      <colgroup>
                        <col className="w-[15%]" />
                        <col className="w-[45%]" />
                        <col className="w-[20%]" />
                        <col className="w-[20%]" />
                      </colgroup>
                      <thead className="bg-surface-container-low">
                        <tr>
                          <th className={th}>Rating</th>
                          <th className={th}>Comment</th>
                          <th className={th}>Tool</th>
                          <th className={th}>Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {feedback.length === 0 ? (
                          <tr>
                            <td className={td} colSpan={4}>
                              No feedback yet.
                            </td>
                          </tr>
                        ) : (
                          feedback.map((row) => (
                            <tr
                              key={row.id}
                              className={`${ROW_HEIGHT} ${clickableRow}`}
                              onClick={() =>
                                setDetail({
                                  title: "Feedback",
                                  fields: [
                                    { label: "Rating", value: <Stars value={row.rating} /> },
                                    { label: "Comment", value: row.comment || "No comment" },
                                    { label: "Tool", value: row.tool || "—" },
                                    { label: "Submitted", value: fmt(row.created_at) },
                                  ],
                                })
                              }
                            >
                              <td className={td}>
                                <Stars value={row.rating} />
                              </td>
                              <td className={tdTruncate}>
                                {row.comment || (
                                  <span className="text-on-surface-variant">No comment</span>
                                )}
                              </td>
                              <td className={tdTruncate}>{row.tool || "—"}</td>
                              <td className={tdTruncate}>{fmt(row.created_at)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {tab === "bugs" && (
                <>
                  <PageHeader
                    title="Bug Reports"
                    subtitle="Issues reported by users, with screenshots. Click a row for full details."
                  />
                  <div className={`${card} overflow-x-auto`}>
                    <table className="w-full min-w-[900px] table-fixed">
                      <colgroup>
                        <col className="w-[12%]" />
                        <col className="w-[16%]" />
                        <col className="w-[14%]" />
                        <col className="w-[22%]" />
                        <col className="w-[10%]" />
                        <col className="w-[8%]" />
                        <col className="w-[8%]" />
                        <col className="w-[10%]" />
                      </colgroup>
                      <thead className="bg-surface-container-low">
                        <tr>
                          <th className={th}>Name</th>
                          <th className={th}>Email</th>
                          <th className={th}>Title</th>
                          <th className={th}>Description</th>
                          <th className={th}>Device</th>
                          <th className={th}>Screenshot</th>
                          <th className={th}>Status</th>
                          <th className={th}>Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bugs.length === 0 ? (
                          <tr>
                            <td className={td} colSpan={8}>
                              No bug reports yet.
                            </td>
                          </tr>
                        ) : (
                          bugs.map((row) => (
                            <tr
                              key={row.id}
                              className={`${ROW_HEIGHT} ${clickableRow}`}
                              onClick={() =>
                                setDetail({
                                  title: row.title,
                                  fields: [
                                    { label: "Name", value: row.name },
                                    { label: "Email", value: row.email },
                                    { label: "Title", value: row.title },
                                    { label: "Description", value: row.description },
                                    { label: "Device", value: row.device || "—" },
                                    { label: "Status", value: row.status },
                                    { label: "Submitted", value: fmt(row.created_at) },
                                    {
                                      label: "Screenshot",
                                      value: row.screenshot_url ? (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            void openScreenshot(row.screenshot_url!);
                                          }}
                                          className="text-primary font-semibold hover:underline"
                                        >
                                          View screenshot
                                        </button>
                                      ) : (
                                        "None"
                                      ),
                                    },
                                  ],
                                })
                              }
                            >
                              <td className={tdTruncate}>{row.name}</td>
                              <td className={tdTruncate}>{row.email}</td>
                              <td className={tdTruncate}>{row.title}</td>
                              <td className={tdTruncate}>{row.description}</td>
                              <td className={tdTruncate}>{row.device || "—"}</td>
                              <td className={td}>
                                {row.screenshot_url ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      stop(e);
                                      void openScreenshot(row.screenshot_url!);
                                    }}
                                    className="text-primary font-semibold hover:underline"
                                  >
                                    View
                                  </button>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td className={td} onClick={stop}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void setBugStatus(
                                      row.id,
                                      row.status === "open" ? "resolved" : "open",
                                    )
                                  }
                                  className={`${actionBtn} border-outline-variant text-on-surface hover:bg-surface-container-low capitalize`}
                                >
                                  {row.status}
                                </button>
                              </td>
                              <td className={tdTruncate}>{fmt(row.created_at)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {tab === "blog" && (
                <>
                  <PageHeader
                    title="Blog"
                    subtitle="Publish and manage posts on the public blog."
                  />
                  <BlogTab
                    posts={blogPosts}
                    onCreate={createBlogPost}
                    onDelete={deleteBlogPost}
                    onOpenDetail={setDetail}
                  />
                </>
              )}
            </>
          )}
        </>
      )}
    </AdminShell>
  );
}

function BlogTab({
  posts,
  onCreate,
  onDelete,
  onOpenDetail,
}: {
  posts: BlogRow[];
  onCreate: (input: {
    title: string;
    slug: string;
    category: string;
    description: string;
    content: string;
    icon: string;
    imageUrl: string | null;
    relatedTools: { slug: string; label: string }[];
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  onDelete: (id: string) => Promise<void>;
  onOpenDetail: (detail: { title: string; fields: DetailField[] }) => void;
}) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("Guides");
  const [icon, setIcon] = useState("article");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [toolQuery, setToolQuery] = useState("");
  const [selectedTools, setSelectedTools] = useState<{ slug: string; label: string }[]>([]);

  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const autoSlug = useMemo(() => slugify(title), [title]);
  const effectiveSlug = slugTouched ? slug : autoSlug;

  const matchingTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    const selectedSlugs = new Set(selectedTools.map((t) => t.slug));
    const pool = q ? ALL_TOOLS.filter((t) => t.title.toLowerCase().includes(q)) : ALL_TOOLS;
    return pool.filter((t) => !selectedSlugs.has(t.slug)).slice(0, 8);
  }, [toolQuery, selectedTools]);

  /** Wraps the current textarea selection in markup (e.g. "**"/"**" for
   * bold), or inserts placeholder text wrapped in the markup if nothing
   * is selected, then restores focus and a sane cursor position -- the
   * standard pattern for a plain-textarea formatting toolbar (no rich
   * text editor library, so the "document" really is the markup). */
  function wrapSelection(before: string, after: string, placeholder: string) {
    const el = contentRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  /** Inserts a heading marker at the start of the current line, replacing
   * any heading marker already there rather than stacking them. */
  function setLineHeading(marker: "# " | "## " | "") {
    const el = contentRef.current;
    if (!el) return;
    const pos = el.selectionStart;
    const lineStart = content.lastIndexOf("\n", pos - 1) + 1;
    let lineEnd = content.indexOf("\n", pos);
    if (lineEnd === -1) lineEnd = content.length;
    const line = content.slice(lineStart, lineEnd);
    const bare = line.replace(/^#{1,2}\s+/, "");
    const newLine = marker + bare;
    const next = content.slice(0, lineStart) + newLine + content.slice(lineEnd);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = lineStart + newLine.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  /** Inserts a multi-line block (e.g. a table template) at the cursor,
   * padded with blank lines so it always parses as its own block rather
   * than merging into whatever paragraph the cursor happened to be in. */
  function insertBlock(snippet: string) {
    const el = contentRef.current;
    if (!el) return;
    const pos = el.selectionStart;
    const needsLeadingBreak = pos > 0 && content[pos - 1] !== "\n";
    const before = content.slice(0, pos) + (needsLeadingBreak ? "\n\n" : "");
    const after = content.slice(pos);
    const needsTrailingBreak = after.length > 0 && !after.startsWith("\n");
    const next = before + snippet + (needsTrailingBreak ? "\n\n" : "") + after;
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  const TABLE_TEMPLATE =
    "| Column 1 | Column 2 |\n| --- | --- |\n| Row 1 value | Row 1 value |\n| Row 2 value | Row 2 value |";

  /** Copying cells out of Excel/Google Sheets/Numbers puts tab-separated
   * values on the clipboard - each row is one line, cells within a row
   * are separated by a real tab character, not "|". Pasted as-is into a
   * plain textarea, a 3-column row lands as "1\tsecond\tthird" which
   * *looks* like it collapsed to separate lines once tabs render as
   * whitespace - exactly the "1 | 2 | 3 becomes stacked" symptom. This
   * detects that shape on paste and converts it straight into this
   * editor's real table markup instead of dumping the raw tab text in. */
  function looksLikeSpreadsheetPaste(text: string): boolean {
    if (!text.includes("\t")) return false;
    const lines = text.split("\n").filter((l) => l.length > 0);
    return lines.length >= 1 && lines.every((l) => l.includes("\t"));
  }

  function spreadsheetPasteToTableMarkup(text: string): string {
    const rows = text
      .split("\n")
      .filter((l) => l.length > 0)
      .map((l) => l.split("\t").map((c) => c.trim()));
    const colCount = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => {
      const copy = [...r];
      while (copy.length < colCount) copy.push("");
      return copy;
    };
    const [header, ...body] = rows.map(pad);
    const lines = [
      `| ${header.join(" | ")} |`,
      `| ${header.map(() => "---").join(" | ")} |`,
      ...body.map((r) => `| ${r.join(" | ")} |`),
    ];
    return lines.join("\n");
  }

  function onContentPaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const text = e.clipboardData.getData("text/plain");
    if (!looksLikeSpreadsheetPaste(text)) return; // let the default paste happen
    e.preventDefault();
    insertBlock(spreadsheetPasteToTableMarkup(text));
  }

  async function onPickImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again later
    if (!file) return;
    setImageError("");
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be under 5MB.");
      return;
    }
    setImageUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("blog-images")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("blog-images").getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (err) {
      console.error("Failed to upload blog image:", err);
      setImageError("Couldn't upload that image. Please try again.");
    } finally {
      setImageUploading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const finalSlug = slugify(effectiveSlug);
    if (!title.trim() || !description.trim() || !content.trim() || !finalSlug) {
      setError("Title, slug, description and content are all required.");
      return;
    }
    setBusy(true);
    const result = await onCreate({
      title,
      slug: finalSlug,
      category,
      description,
      content,
      icon,
      imageUrl,
      relatedTools: selectedTools,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setDescription("");
    setContent("");
    setImageUrl(null);
    setSelectedTools([]);
    setToolQuery("");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  const field =
    "w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none font-body-md text-body-md";
  const label = "block font-label-sm text-label-sm text-on-surface font-semibold mb-1.5";
  const toolbarBtn =
    "w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container transition-colors duration-150 font-semibold";

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className={`${card} grid grid-cols-1 md:grid-cols-2 gap-4 p-4 mb-6`}
      >
        <div className="md:col-span-2 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">add</span>
          <div>
            <p className="font-label-md text-label-md text-on-surface font-semibold">
              New blog post
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Published posts appear on the public blog immediately.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="md:col-span-2 font-label-sm text-label-sm text-error">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="md:col-span-2 font-label-sm text-label-sm text-green-700">
            Post published.
          </p>
        )}

        <div>
          <label className={label} htmlFor="blog-title">
            Title
          </label>
          <input
            id="blog-title"
            className={field}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="How to merge PDF files online"
            required
          />
        </div>

        <div>
          <label className={label} htmlFor="blog-slug">
            Slug <span className="text-on-surface-variant font-normal">(used in the URL)</span>
          </label>
          <input
            id="blog-slug"
            className={field}
            value={effectiveSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="how-to-merge-pdf-files-online"
            required
          />
        </div>

        <div>
          <label className={label} htmlFor="blog-category">
            Category
          </label>
          <input
            id="blog-category"
            className={field}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Guides"
          />
        </div>

        <div>
          <label className={label} htmlFor="blog-icon">
            Icon{" "}
            <span className="text-on-surface-variant font-normal">(Material Symbols name)</span>
          </label>
          <input
            id="blog-icon"
            className={field}
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="article"
          />
        </div>

        <div className="md:col-span-2">
          <label className={label} htmlFor="blog-description">
            Short description
          </label>
          <textarea
            id="blog-description"
            className="w-full p-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none font-body-md text-body-md resize-none"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="One or two sentences shown on the blog index and in search results."
            required
          />
        </div>

        <div className="md:col-span-2">
          <span className={label}>Cover image (optional)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void onPickImage(e)}
          />
          {imageError && (
            <p role="alert" className="mb-2 font-label-sm text-label-sm text-error">
              {imageError}
            </p>
          )}
          {imageUrl ? (
            <div className="flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Cover preview"
                className="w-28 h-16 object-cover rounded-lg border border-outline-variant"
              />
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="px-3 h-9 rounded-lg font-label-sm text-label-sm font-semibold border border-outline-variant text-on-surface hover:bg-surface-container transition-colors duration-150"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageUploading}
              className="h-11 px-4 rounded-xl border border-dashed border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors duration-150 flex items-center gap-2 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]">
                {imageUploading ? "hourglass_empty" : "image"}
              </span>
              {imageUploading ? "Uploading…" : "Upload cover image"}
            </button>
          )}
        </div>

        <div className="md:col-span-2">
          <label className={label} htmlFor="blog-content">
            Content
          </label>
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <button
              type="button"
              title="Bold"
              onClick={() => wrapSelection("**", "**", "bold text")}
              className={`${toolbarBtn} font-bold`}
            >
              B
            </button>
            <button
              type="button"
              title="Italic"
              onClick={() => wrapSelection("*", "*", "italic text")}
              className={`${toolbarBtn} italic`}
            >
              i
            </button>
            <button
              type="button"
              title="Underline"
              onClick={() => wrapSelection("__", "__", "underlined text")}
              className={`${toolbarBtn} underline`}
            >
              U
            </button>
            <span className="w-px h-6 bg-outline-variant mx-1" aria-hidden="true" />
            <button
              type="button"
              title="Big heading"
              onClick={() => setLineHeading("# ")}
              className={`${toolbarBtn} text-[15px]`}
            >
              H1
            </button>
            <button
              type="button"
              title="Small heading"
              onClick={() => setLineHeading("## ")}
              className={`${toolbarBtn} text-[12px]`}
            >
              H2
            </button>
            <button
              type="button"
              title="Remove heading"
              onClick={() => setLineHeading("")}
              className={`${toolbarBtn} text-[12px]`}
            >
              ¶
            </button>
            <span className="w-px h-6 bg-outline-variant mx-1" aria-hidden="true" />
            <button
              type="button"
              title="Insert table"
              onClick={() => insertBlock(TABLE_TEMPLATE)}
              className={`${toolbarBtn} flex items-center justify-center`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                table_chart
              </span>
            </button>
          </div>
          <textarea
            id="blog-content"
            ref={contentRef}
            className="w-full p-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none font-body-md text-body-md resize-none font-mono"
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onPaste={onContentPaste}
            placeholder="Write the article body here. Select text and use the buttons above to format it, or place your cursor on a line and click H1/H2 for a heading."
            required
          />
          <p className="mt-1.5 font-label-sm text-label-sm text-on-surface-variant">
            Leave a blank line between paragraphs. Formatting shows as plain markup here (
            <span className="font-mono">**bold**</span>) and renders styled on the published page.
            For a table, click the table icon to insert a template, then edit the cell text between
            the <span className="font-mono">|</span> pipes -- add more{" "}
            <span className="font-mono">| cell | cell |</span> rows as needed, keeping the same
            number of columns as the header row.
          </p>
        </div>

        <div className="md:col-span-2">
          <span className={label}>Related tools (optional)</span>
          <p className="-mt-1 mb-2 font-label-sm text-label-sm text-on-surface-variant">
            Shown as a list of links at the end of the article.
          </p>
          {selectedTools.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedTools.map((t) => (
                <span
                  key={t.slug}
                  className="inline-flex items-center gap-1.5 pl-3 pr-2 h-8 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-semibold"
                >
                  {t.label}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedTools((rows) => rows.filter((r) => r.slug !== t.slug))
                    }
                    aria-label={`Remove ${t.label}`}
                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-primary/20"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
          <input
            className={field}
            value={toolQuery}
            onChange={(e) => setToolQuery(e.target.value)}
            placeholder="Search tools to link, e.g. Merge PDF"
          />
          {toolQuery && matchingTools.length > 0 && (
            <div className="mt-1.5 border border-outline-variant rounded-xl overflow-hidden divide-y divide-outline-variant">
              {matchingTools.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => {
                    setSelectedTools((rows) => [...rows, { slug: t.slug, label: t.title }]);
                    setToolQuery("");
                  }}
                  className="w-full text-left px-3 py-2 font-body-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors duration-150"
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="h-11 px-6 rounded-xl bg-primary hover:opacity-90 disabled:opacity-60 text-on-primary font-label-md text-label-md font-semibold transition-opacity duration-200"
          >
            {busy ? "Publishing…" : "Publish post"}
          </button>
        </div>
      </form>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[680px] table-fixed">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[22%]" />
            <col className="w-[16%]" />
            <col className="w-[18%]" />
            <col className="w-[16%]" />
          </colgroup>
          <thead className="bg-surface-container-low">
            <tr>
              <th className={th}>Title</th>
              <th className={th}>Slug</th>
              <th className={th}>Category</th>
              <th className={th}>Published</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td className={td} colSpan={5}>
                  No posts published from here yet.
                </td>
              </tr>
            ) : (
              posts.map((row) => (
                <tr
                  key={row.id}
                  className={`${ROW_HEIGHT} ${clickableRow}`}
                  onClick={() =>
                    onOpenDetail({
                      title: row.title,
                      fields: [
                        { label: "Title", value: row.title },
                        { label: "Slug", value: row.slug },
                        { label: "Category", value: row.category },
                        { label: "Description", value: row.description },
                        {
                          label: "Cover image",
                          value: row.image_url ? (
                            <img
                              src={row.image_url}
                              alt=""
                              className="w-40 h-24 object-cover rounded-lg border border-outline-variant"
                            />
                          ) : (
                            "None"
                          ),
                        },
                        {
                          label: "Related tools",
                          value:
                            row.related_tools && row.related_tools.length > 0
                              ? row.related_tools.map((t) => t.label).join(", ")
                              : "None",
                        },
                        { label: "Content", value: row.content },
                        { label: "Published", value: fmt(row.created_at) },
                      ],
                    })
                  }
                >
                  <td className={tdTruncate}>{row.title}</td>
                  <td className={tdTruncate}>{row.slug}</td>
                  <td className={tdTruncate}>{row.category}</td>
                  <td className={tdTruncate}>{fmt(row.created_at)}</td>
                  <td className={td} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => void onDelete(row.id)}
                      className="px-3 h-9 rounded-lg font-label-sm text-label-sm font-semibold border border-primary text-primary hover:bg-primary/10 transition-colors duration-150"
                    >
                      Delete
                    </button>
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
