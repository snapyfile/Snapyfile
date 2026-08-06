/**
 * Local, database-ready store for user-submitted content
 * (reviews, post-download feedback, bug reports).
 *
 * Everything goes through `submit*` functions that validate first and return a
 * typed result. Persistence is swappable: today it writes to localStorage,
 * tomorrow the same call sites can point at a real backend by replacing
 * `persist()` with a fetch call.
 */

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
  screenshotName: string;
  device: string;
  createdAt: string;
};

export type ValidationErrors = Record<string, string>;

export type SubmitResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: ValidationErrors };

const REVIEWS_KEY = "snapyfile.reviews.v1";
const FEEDBACK_KEY = "snapyfile.feedback.v1";
const BUGS_KEY = "snapyfile.bug-reports.v1";

export const REVIEWS_UPDATED_EVENT = "snapyfile:reviews-updated";

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function read<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function persist<T>(key: string, rows: T[]): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(rows));
    return true;
  } catch {
    return false;
  }
}

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------------------------------- validation --------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  else if (v.length < min) errors[field] = `${label} must be at least ${min} characters.`;
  else if (v.length > max) errors[field] = `${label} must be under ${max} characters.`;
}

/* ----------------------------------- reviews ----------------------------- */

export function getReviews(): Review[] {
  return read<Review>(REVIEWS_KEY);
}

export function submitReview(input: {
  name: string;
  rating: number;
  text: string;
}): SubmitResult<Review> {
  const errors: ValidationErrors = {};
  requiredText(errors, "name", input.name, "Name", 2, 60);
  requiredText(errors, "text", input.text, "Review", 10, 600);
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors["rating"] = "Please pick a rating from 1 to 5 stars.";
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const review: Review = {
    id: newId(),
    name: input.name.trim(),
    rating: input.rating,
    text: input.text.trim(),
    createdAt: new Date().toISOString(),
  };
  const saved = persist(REVIEWS_KEY, [review, ...getReviews()].slice(0, 200));
  if (!saved) {
    return {
      ok: false,
      errors: { form: "We couldn't save your review in this browser. Please try again." },
    };
  }
  if (isBrowser()) window.dispatchEvent(new CustomEvent(REVIEWS_UPDATED_EVENT));
  return { ok: true, data: review };
}

/* ---------------------------------- feedback ----------------------------- */

export function submitFeedback(input: {
  rating: number;
  comment?: string;
  tool?: string;
}): SubmitResult<Feedback> {
  const errors: ValidationErrors = {};
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors["rating"] = "Please pick a rating from 1 to 5 stars.";
  }
  const comment = (input.comment ?? "").trim();
  if (comment.length > 500) errors["comment"] = "Comment must be under 500 characters.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const entry: Feedback = {
    id: newId(),
    rating: input.rating,
    comment,
    tool: (input.tool ?? "").slice(0, 80),
    createdAt: new Date().toISOString(),
  };
  persist(FEEDBACK_KEY, [entry, ...read<Feedback>(FEEDBACK_KEY)].slice(0, 200));
  return { ok: true, data: entry };
}

/* -------------------------------- bug reports ---------------------------- */

export function submitBugReport(input: {
  name: string;
  email: string;
  title: string;
  description: string;
  screenshotName?: string;
  device: string;
}): SubmitResult<BugReport> {
  const errors: ValidationErrors = {};
  requiredText(errors, "name", input.name, "Name", 2, 60);
  requiredText(errors, "title", input.title, "Issue title", 4, 120);
  requiredText(errors, "description", input.description, "Description", 10, 2000);
  const email = input.email.trim();
  if (!email) errors["email"] = "Email is required.";
  else if (email.length > 255 || !EMAIL_RE.test(email))
    errors["email"] = "Please enter a valid email address.";
  if (input.device.trim().length > 200) errors["device"] = "Device info must be under 200 characters.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const report: BugReport = {
    id: newId(),
    name: input.name.trim(),
    email,
    title: input.title.trim(),
    description: input.description.trim(),
    screenshotName: (input.screenshotName ?? "").slice(0, 200),
    device: input.device.trim(),
    createdAt: new Date().toISOString(),
  };
  const saved = persist(BUGS_KEY, [report, ...read<BugReport>(BUGS_KEY)].slice(0, 100));
  if (!saved) {
    return {
      ok: false,
      errors: { form: "We couldn't save your report in this browser. Please try again." },
    };
  }
  return { ok: true, data: report };
}

/** Best-effort browser/device string used to prefill the bug report form. */
export function detectDevice(): string {
  if (!isBrowser()) return "";
  const ua = window.navigator.userAgent;
  const w = window.screen?.width ?? 0;
  const h = window.screen?.height ?? 0;
  return `${ua} (${w}x${h})`.slice(0, 200);
}
