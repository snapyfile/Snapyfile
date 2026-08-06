import { API_BASE } from "./tools";

/**
 * Render free-tier instances sleep after inactivity, which turns the first
 * conversion of a session into a 30-60s cold start. We warm the API as soon as
 * someone opens the site and keep it warm with a light periodic ping while the
 * tab is visible.
 */
const PING_INTERVAL_MS = 4 * 60 * 1000;
const MIN_GAP_MS = 60 * 1000;

let started = false;
let lastPing = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function ping() {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  const now = Date.now();
  if (now - lastPing < MIN_GAP_MS) return;
  lastPing = now;
  // No-cors + keepalive: we only care that the instance wakes up.
  void fetch(`${API_BASE}/`, {
    method: "GET",
    mode: "no-cors",
    cache: "no-store",
    keepalive: true,
  }).catch(() => {
    /* the ping is best-effort and must never surface an error */
  });
}

export function startKeepAlive() {
  if (started || typeof window === "undefined") return;
  started = true;

  const kick = () => ping();
  // Warm on first paint without competing with critical requests.
  if ("requestIdleCallback" in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
      kick,
    );
  } else {
    setTimeout(kick, 1200);
  }

  timer = setInterval(ping, PING_INTERVAL_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") ping();
  });
}

export function stopKeepAlive() {
  if (timer) clearInterval(timer);
  timer = undefined;
  started = false;
}
