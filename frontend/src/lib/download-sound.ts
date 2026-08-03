import soundAsset from "../assets/download-sound.mp3.asset.json";

let audio: HTMLAudioElement | null = null;

function ensureAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(soundAsset.url);
    audio.preload = "auto";
    audio.volume = 0.5;
  }
  return audio;
}

/** Play the short download chime once. Safe to call on any click handler. */
export function playDownloadSound() {
  const a = ensureAudio();
  if (!a) return;
  try {
    a.currentTime = 0;
    const p = a.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch {
    /* ignore, audio should never block a download */
  }
}
