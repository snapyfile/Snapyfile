/**
 * Extracts a readable error message from a failed backend response.
 *
 * The backend (FastAPI) returns errors in two different shapes depending
 * on the failure type, and both need handling or the UI ends up showing
 * either raw JSON or "[object Object]" to the user:
 *
 * 1. A normal HTTPException: { "detail": "Some readable message." }
 *    -- detail is a plain string here, straightforward.
 *
 * 2. A Pydantic validation error (e.g. a form field sent as the wrong
 *    type -- this is exactly what happened with Compress Image sending
 *    "low"/"medium"/"high" against a field the backend expects as an
 *    int): { "detail": [{ "loc": [...], "msg": "...", "type": "..." }] }
 *    -- detail is an ARRAY of error objects here. Code that does
 *    `msg = j.detail` and passes it straight into `new Error(msg)` ends
 *    up stringifying that array/object, which is where "[object Object]"
 *    error messages come from -- confirmed as the actual root cause of a
 *    real bug on the Compress Image tool, not a hypothetical one.
 *
 * This function normalizes both shapes (plus a couple of other common
 * key names) into one plain string, with sensible fallbacks if the body
 * isn't JSON at all.
 */
export async function parseApiError(
  res: Response,
  fallbackPrefix = "Request failed",
): Promise<string> {
  let text: string;
  try {
    text = await res.text();
  } catch {
    return `${fallbackPrefix} (${res.status}).`;
  }

  if (!text) return `${fallbackPrefix} (${res.status}).`;

  try {
    const j = JSON.parse(text);

    if (Array.isArray(j?.detail)) {
      const first = j.detail[0];
      const fieldMsg = typeof first?.msg === "string" ? first.msg : null;
      if (fieldMsg) {
        const field = Array.isArray(first?.loc) ? first.loc[first.loc.length - 1] : null;
        return field ? `${field}: ${fieldMsg}` : fieldMsg;
      }
    }

    const candidate = j?.detail ?? j?.error ?? j?.message;
    if (typeof candidate === "string" && candidate.trim()) return candidate;
  } catch {
    // Not JSON -- fall through to raw text below.
  }

  return text.slice(0, 300);
}
