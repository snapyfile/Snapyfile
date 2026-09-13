/**
 * Store for user-submitted content (reviews, post-download feedback, bug
 * reports), backed by Supabase.
 *
 * Everything goes through `submit*` functions that validate first and return a
 * typed result, so call sites keep the same `SubmitResult`/`ValidationErrors`
 * shape they already handle.
 */

import { supabase } from "@/integrations/supabase/client";

export type Review = {
  id: string;
  name: string;
  rating: number;
  text: string;
  createdAt: string;
};

export type Feedback = {
  id: string;
  rating: number;
  comment: string;
  tool: string;
  createdAt: string;
};

export type BugReport = {
  id: string;
  name: string;
  email: string;
  title: string;
  description: string;
  screenshotUrl: string;
  device: string;
  createdAt: string;
};

export type ValidationErrors = Record<string, string>;

export type SubmitResult<T> = { ok: true; data: T } | { ok: false; errors: ValidationErrors };

export const REVIEWS_UPDATED_EVENT = "snapyfile:reviews-updated";

function isBrowser() {
  return typeof window !== "undefined";
}

/* ---------------------------------- validation --------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Generous sanity bound so nobody can dump a novel into a text column. */
const SANITY_MAX = 20000;

function requiredText(
  errors: ValidationErrors,
  field: string,
  value: string,
  label: string,
  min: number,
  max: number,
) {
  const v = value.trim();
  if (!v) errors[field] = `${label} is required.`;
  else if (min > 0 && v.length < min)
    errors[field] = `${label} must be at least ${min} characters.`;
  else if (v.length > max) errors[field] = `${label} is too long.`;
}

/* ----------------------------------- reviews ----------------------------- */

/** Public homepage read: only reviews an admin has approved. */
export async function getReviews(limit = 8): Promise<Review[]> {
  try {
    const { data, error } = await supabase
      .from("reviews")
      .select("id, name, rating, text, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((r) => ({
      id: r.id,
      name: r.name,
      rating: r.rating,
      text: r.text ?? "",
      createdAt: r.created_at,
    }));
  } catch (err) {
    // supabase client creation itself throws when env vars are missing/
    // misconfigured — without this catch that throw would bubble up as an
    // unhandled rejection and callers would never see a result.
    if (isBrowser()) console.error("getReviews failed:", err);
    return [];
  }
}

export async function submitReview(input: {
  name: string;
  rating: number;
  text: string;
}): Promise<SubmitResult<Review>> {
  const errors: ValidationErrors = {};
  requiredText(errors, "name", input.name, "Name", 0, 200);
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors["rating"] = "Please pick a rating from 1 to 5 stars.";
  }
  const text = input.text.trim();
  if (text.length > SANITY_MAX) errors["text"] = "Review is too long.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const createdAt = new Date().toISOString();

  try {
    // Note: we deliberately don't chain .select() after this insert. A
    // BEFORE INSERT trigger (reviews_apply_default_status) sets this row's
    // status server-side based on the site's "require review approval"
    // setting -- it'll be "pending" or "approved" depending on that
    // setting, and we don't know which from here. The "Anyone can read
    // approved reviews" policy only allows reading approved rows, so
    // asking PostgREST to return the inserted row (a SELECT check under
    // RLS, not just an INSERT check) could fail RLS even though the insert
    // itself succeeded, and surface as a spurious "couldn't save" error.
    // We don't need the row back for the UI, so we just check `error` and
    // build the confirmation data from the input we already have.
    const { error } = await supabase.from("reviews").insert({
      name: input.name.trim(),
      rating: input.rating,
      text: text || null,
    });

    if (error) {
      if (isBrowser()) console.error("submitReview failed:", error);
      return {
        ok: false,
        errors: { form: "We couldn't save your review right now. Please try again." },
      };
    }
  } catch (err) {
    // Catches client-creation/network failures, not just query errors —
    // otherwise the submit button would spin forever and never resolve.
    if (isBrowser()) console.error("submitReview failed:", err);
    return {
      ok: false,
      errors: { form: "We couldn't save your review right now. Please try again." },
    };
  }

  if (isBrowser()) window.dispatchEvent(new CustomEvent(REVIEWS_UPDATED_EVENT));
  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      rating: input.rating,
      text,
      createdAt,
    },
  };
}

/* ---------------------------------- feedback ----------------------------- */

export async function submitFeedback(input: {
  rating: number;
  comment?: string;
  tool?: string;
}): Promise<SubmitResult<Feedback>> {
  const errors: ValidationErrors = {};
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors["rating"] = "Please pick a rating from 1 to 5 stars.";
  }
  const comment = (input.comment ?? "").trim();
  if (comment.length > SANITY_MAX) errors["comment"] = "Comment is too long.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const tool = (input.tool ?? "").slice(0, 200);
  const createdAt = new Date().toISOString();

  try {
    // No .select() after insert: the feedback table has no anon SELECT policy
    // at all (only admins can read it), so asking for the row back would
    // always fail RLS. Check `error` only.
    const { error } = await supabase
      .from("feedback")
      .insert({ rating: input.rating, comment: comment || null, tool: tool || null });

    if (error) {
      if (isBrowser()) console.error("submitFeedback failed:", error);
      return {
        ok: false,
        errors: { form: "We couldn't send your feedback right now. Please try again." },
      };
    }
  } catch (err) {
    if (isBrowser()) console.error("submitFeedback failed:", err);
    return {
      ok: false,
      errors: { form: "We couldn't send your feedback right now. Please try again." },
    };
  }

  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      rating: input.rating,
      comment,
      tool,
      createdAt,
    },
  };
}

/* -------------------------------- bug reports ---------------------------- */

async function uploadScreenshot(file: File): Promise<string | null> {
  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "png";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  try {
    const { error } = await supabase.storage.from("bug-screenshots").upload(path, file, {
      contentType: file.type || undefined,
      upsert: false,
    });
    if (error) {
      if (isBrowser())
        console.error("Bug screenshot upload failed (report still saves without it):", error);
      return null;
    }
    return path;
  } catch (err) {
    if (isBrowser())
      console.error("Bug screenshot upload failed (report still saves without it):", err);
    return null;
  }
}

export async function submitBugReport(input: {
  name: string;
  email: string;
  title: string;
  description: string;
  screenshot?: File | null;
  device: string;
}): Promise<SubmitResult<BugReport>> {
  const errors: ValidationErrors = {};
  requiredText(errors, "name", input.name, "Name", 2, 200);
  requiredText(errors, "title", input.title, "Issue title", 4, 300);
  requiredText(errors, "description", input.description, "Description", 10, SANITY_MAX);
  const email = input.email.trim();
  if (!email) errors["email"] = "Email is required.";
  else if (email.length > 255 || !EMAIL_RE.test(email))
    errors["email"] = "Please enter a valid email address.";
  if (input.device.trim().length > 400) errors["device"] = "Device info is too long.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  let screenshotUrl: string | null = null;
  if (input.screenshot) {
    screenshotUrl = await uploadScreenshot(input.screenshot);
  }

  const createdAt = new Date().toISOString();

  try {
    // No .select() after insert: bug_reports has no anon SELECT policy (only
    // admins can read it), so asking for the row back would always fail RLS.
    // Check `error` only.
    const { error } = await supabase.from("bug_reports").insert({
      name: input.name.trim(),
      email,
      title: input.title.trim(),
      description: input.description.trim(),
      screenshot_url: screenshotUrl,
      device: input.device.trim() || null,
      status: "open",
    });

    if (error) {
      if (isBrowser()) console.error("submitBugReport failed:", error);
      return {
        ok: false,
        errors: { form: "We couldn't send your report right now. Please try again." },
      };
    }
  } catch (err) {
    if (isBrowser()) console.error("submitBugReport failed:", err);
    return {
      ok: false,
      errors: { form: "We couldn't send your report right now. Please try again." },
    };
  }

  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      email,
      title: input.title.trim(),
      description: input.description.trim(),
      screenshotUrl: screenshotUrl ?? "",
      device: input.device.trim(),
      createdAt,
    },
  };
}

/* --------------------------------- contact ------------------------------- */

export async function submitContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<SubmitResult<{ id: string }>> {
  const errors: ValidationErrors = {};
  requiredText(errors, "name", input.name, "Name", 2, 200);
  requiredText(errors, "message", input.message, "Message", 5, SANITY_MAX);
  const email = input.email.trim();
  if (!email) errors["email"] = "Email is required.";
  else if (email.length > 255 || !EMAIL_RE.test(email))
    errors["email"] = "Please enter a valid email address.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    // No .select() after insert: contact_submissions has no anon SELECT policy
    // (only admins can read it), so asking for the row back would always fail
    // RLS. Check `error` only.
    const { error } = await supabase
      .from("contact_submissions")
      .insert({ name: input.name.trim(), email, message: input.message.trim() });

    if (error) {
      if (isBrowser()) console.error("submitContactMessage failed:", error);
      return {
        ok: false,
        errors: { form: "We couldn't send your message right now. Please try again." },
      };
    }
    return { ok: true, data: { id: crypto.randomUUID() } };
  } catch (err) {
    if (isBrowser()) console.error("submitContactMessage failed:", err);
    return {
      ok: false,
      errors: { form: "We couldn't send your message right now. Please try again." },
    };
  }
}

/** Best-effort browser/device string used to prefill the bug report form. */
export function detectDevice(): string {
  if (!isBrowser()) return "";
  const ua = window.navigator.userAgent;
  const w = window.screen?.width ?? 0;
  const h = window.screen?.height ?? 0;
  return `${ua} (${w}x${h})`.slice(0, 300);
}
