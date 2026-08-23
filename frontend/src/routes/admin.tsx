import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminAnalyticsTab } from "../components/AdminAnalyticsTab";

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

type Tab = "analytics" | "contact" | "reviews" | "feedback" | "bugs" | "blog";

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
  created_at: string;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "analytics", label: "Analytics" },
  { id: "contact", label: "Contact" },
  { id: "reviews", label: "Reviews" },
  { id: "feedback", label: "Feedback" },
  { id: "bugs", label: "Bug Reports" },
  { id: "blog", label: "Blog" },
];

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

const th = "text-left px-3 py-2 font-label-md text-label-md text-navy font-semibold";
const td = "px-3 py-2 align-top font-body-md text-body-md text-navy border-t border-cool-gray";

function Stars({ value }: { value: number }) {
  return (
    <span className="text-coral whitespace-nowrap" aria-label={`${value} out of 5 stars`}>
      {"★".repeat(value)}
      <span className="text-cool-gray">{"★".repeat(5 - value)}</span>
    </span>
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
      // Without this catch, a Supabase client/config error (e.g. missing
      // env vars) throws here and this function never reaches setChecking(false)
      // below — the page is then stuck on "Checking access…" forever.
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
      <Shell>
        <p className="font-body-md text-body-md text-slate-gray">Checking access…</p>
      </Shell>
    );
  }

  if (!userEmail) return <SignIn onSignedIn={check} initialError={checkError} />;

  if (!isAdmin) {
    return (
      <Shell>
        <p className="font-body-md text-body-md text-navy mb-4">
          Signed in as {userEmail}, but this account is not an admin.
        </p>
        <button
          type="button"
          onClick={async () => {
            await supabase.auth.signOut();
            await check();
          }}
          className="h-11 px-5 rounded-xl border border-cool-gray font-label-md text-label-md font-semibold text-navy hover:bg-light-gray"
        >
          Sign out
        </button>
      </Shell>
    );
  }

  return <Dashboard email={userEmail} onSignOut={check} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-white px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-navy mb-6">
          SnapyFile Admin
        </h1>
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
    "w-full h-12 px-4 rounded-xl bg-white border border-cool-gray text-navy outline-none focus:border-coral focus:ring-2 focus:ring-coral/30 font-body-md text-body-md";

  return (
    <Shell>
      <form
        onSubmit={onSubmit}
        className="max-w-[24rem] flex flex-col gap-4 bg-light-gray border border-cool-gray rounded-2xl p-6"
      >
        <p className="font-label-md text-label-md text-slate-gray">Admin sign in</p>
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
          className="h-12 rounded-xl bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </Shell>
  );
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => Promise<void> }) {
  const [tab, setTab] = useState<Tab>("analytics");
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
      // Without this, a thrown error here leaves `loading` true forever and
      // the dashboard shows "Loading…" indefinitely.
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
    "px-3 h-9 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors";

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`h-10 px-4 rounded-xl font-label-md text-label-md font-semibold border transition-colors ${
                tab === t.id
                  ? "bg-coral text-white border-coral"
                  : "bg-white text-navy border-cool-gray hover:bg-light-gray"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-label-sm text-label-sm text-slate-gray">{email}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="h-10 px-4 rounded-xl border border-cool-gray font-label-md text-label-md font-semibold text-navy hover:bg-light-gray"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              await onSignOut();
            }}
            className="h-10 px-4 rounded-xl border border-cool-gray font-label-md text-label-md font-semibold text-navy hover:bg-light-gray"
          >
            Sign out
          </button>
        </div>
      </div>

      {tab === "analytics" ? (
        <AdminAnalyticsTab />
      ) : (
        <>
          {loadError && (
            <p role="alert" className="font-label-sm text-label-sm text-error mb-4">
              {loadError}
            </p>
          )}

          {loading ? (
            <p className="font-body-md text-body-md text-slate-gray">Loading…</p>
          ) : (
            <div className="overflow-x-auto border border-cool-gray rounded-xl">
              {tab === "contact" && (
                <table className="w-full min-w-[680px]">
                  <thead className="bg-light-gray">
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
                        <tr key={row.id}>
                          <td className={td}>{row.name}</td>
                          <td className={td}>{row.email}</td>
                          <td className={`${td} whitespace-pre-wrap max-w-md`}>{row.message}</td>
                          <td className={`${td} whitespace-nowrap`}>{fmt(row.created_at)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "reviews" && (
                <>
                  <div className="flex gap-2 p-3 bg-light-gray border-b border-cool-gray">
                    {(["all", "pending", "approved", "rejected"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatusFilter(s)}
                        className={`h-8 px-3 rounded-lg font-label-sm text-label-sm font-semibold border capitalize ${
                          statusFilter === s
                            ? "bg-navy text-white border-navy"
                            : "bg-white text-navy border-cool-gray"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <table className="w-full min-w-[760px]">
                    <thead className="bg-light-gray">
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
                          <tr key={row.id}>
                            <td className={td}>{row.name}</td>
                            <td className={td}>
                              <Stars value={row.rating} />
                            </td>
                            <td className={`${td} whitespace-pre-wrap max-w-md`}>
                              {row.text ? (
                                row.text
                              ) : (
                                <span className="text-slate-gray">No written review</span>
                              )}
                            </td>
                            <td className={`${td} capitalize`}>{row.status}</td>
                            <td className={`${td} whitespace-nowrap`}>{fmt(row.created_at)}</td>
                            <td className={td}>
                              <div className="flex gap-2">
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
                                  className={`${actionBtn} border-coral text-coral hover:bg-coral/10 disabled:opacity-40`}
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
                </>
              )}

              {tab === "feedback" && (
                <table className="w-full min-w-[600px]">
                  <thead className="bg-light-gray">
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
                        <tr key={row.id}>
                          <td className={td}>
                            <Stars value={row.rating} />
                          </td>
                          <td className={`${td} whitespace-pre-wrap max-w-md`}>
                            {row.comment ? (
                              row.comment
                            ) : (
                              <span className="text-slate-gray">No comment</span>
                            )}
                          </td>
                          <td className={td}>{row.tool || "—"}</td>
                          <td className={`${td} whitespace-nowrap`}>{fmt(row.created_at)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "bugs" && (
                <table className="w-full min-w-[900px]">
                  <thead className="bg-light-gray">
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
                        <tr key={row.id}>
                          <td className={td}>{row.name}</td>
                          <td className={td}>{row.email}</td>
                          <td className={td}>{row.title}</td>
                          <td className={`${td} whitespace-pre-wrap max-w-sm`}>
                            {row.description}
                          </td>
                          <td className={`${td} max-w-[180px] break-words`}>{row.device || "—"}</td>
                          <td className={td}>
                            {row.screenshot_url ? (
                              <button
                                type="button"
                                onClick={() => void openScreenshot(row.screenshot_url!)}
                                className="text-coral font-semibold hover:underline"
                              >
                                View
                              </button>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className={td}>
                            <button
                              type="button"
                              onClick={() =>
                                void setBugStatus(
                                  row.id,
                                  row.status === "open" ? "resolved" : "open",
                                )
                              }
                              className={`${actionBtn} border-cool-gray text-navy hover:bg-light-gray capitalize`}
                            >
                              {row.status}
                            </button>
                          </td>
                          <td className={`${td} whitespace-nowrap`}>{fmt(row.created_at)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "blog" && (
                <BlogTab posts={blogPosts} onCreate={createBlogPost} onDelete={deleteBlogPost} />
              )}
            </div>
          )}
        </>
      )}
    </Shell>
  );
}

function BlogTab({
  posts,
  onCreate,
  onDelete,
}: {
  posts: BlogRow[];
  onCreate: (input: {
    title: string;
    slug: string;
    category: string;
    description: string;
    content: string;
    icon: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  onDelete: (id: string) => Promise<void>;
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

  const autoSlug = useMemo(() => slugify(title), [title]);
  const effectiveSlug = slugTouched ? slug : autoSlug;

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
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  const field =
    "w-full h-11 px-3 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 outline-none font-body-md text-body-md";
  const label = "block font-label-sm text-label-sm text-navy font-semibold mb-1.5";

  return (
    <div className="p-4">
      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-light-gray border border-cool-gray rounded-xl p-4 mb-6"
      >
        <div className="md:col-span-2">
          <p className="font-label-md text-label-md text-navy font-semibold mb-1">New blog post</p>
          <p className="font-label-sm text-label-sm text-slate-gray">
            Published posts appear on the public blog immediately.
          </p>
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
            Slug <span className="text-slate-gray font-normal">(used in the URL)</span>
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
            Icon <span className="text-slate-gray font-normal">(Material Symbols name)</span>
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
            className="w-full p-3 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 outline-none font-body-md text-body-md resize-none"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="One or two sentences shown on the blog index and in search results."
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className={label} htmlFor="blog-content">
            Content{" "}
            <span className="text-slate-gray font-normal">
              (leave a blank line between paragraphs)
            </span>
          </label>
          <textarea
            id="blog-content"
            className="w-full p-3 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 outline-none font-body-md text-body-md resize-none"
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the article body here..."
            required
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="h-11 px-6 rounded-xl bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold"
          >
            {busy ? "Publishing…" : "Publish post"}
          </button>
        </div>
      </form>

      <table className="w-full min-w-[680px]">
        <thead className="bg-light-gray">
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
              <tr key={row.id}>
                <td className={td}>{row.title}</td>
                <td className={`${td} whitespace-nowrap`}>{row.slug}</td>
                <td className={td}>{row.category}</td>
                <td className={`${td} whitespace-nowrap`}>{fmt(row.created_at)}</td>
                <td className={td}>
                  <button
                    type="button"
                    onClick={() => void onDelete(row.id)}
                    className="px-3 h-9 rounded-lg font-label-sm text-label-sm font-semibold border border-coral text-coral hover:bg-coral/10 transition-colors"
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
  );
}
