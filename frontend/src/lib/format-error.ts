/** Extract a readable message from any thrown value. Supabase's client
 * throws/returns plain objects (PostgrestError: { message, code, details,
 * hint }) that are NOT `instanceof Error` -- falling back to `String(err)`
 * on one of those gives the useless default `"[object Object]"` instead of
 * the actual error text. Real bug, seen in production: a missing-table
 * error rendered as "Couldn't load settings ([object Object])" with no way
 * to tell what was actually wrong. */
export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (
    err &&
    typeof err === "object" &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    return (err as { message: string }).message;
  }
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}
