/** Fired after a successful result download so the app can ask for feedback. */
export const DOWNLOAD_EVENT = "snapyfile:download";

function ensureAudio(): HTMLAudioElement | null {
  // Download sound disabled: the source audio file lived on Lovable's
  // asset CDN only and isn't bundled in this repo. playDownloadSound()
  // stays a safe no-op so every call site keeps working without changes.
  return null;
}

/** Play the short download chime once. Safe to call on any click handler. */
export function playDownloadSound() {
  const a = ensureAudio();
  if (a) {
    try {
      a.currentTime = 0;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {
      /* ignore, audio should never block a download */
    }
  }

  if (typeof window !== "undefined") {
    const tool = window.location.pathname.replace(/^\/tools\//, "");
    window.dispatchEvent(new CustomEvent(DOWNLOAD_EVENT, { detail: { tool } }));
  }
}
