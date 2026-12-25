let copy: HTMLAudioElement | null = null;

/** A short pop when something is copied. Does nothing if the browser blocks audio. */
export function playCopySound() {
  if (typeof Audio === "undefined") return;
  copy ??= Object.assign(new Audio("/sounds/copy.mp3"), { volume: 0.45, preload: "auto" });
  copy.currentTime = 0;
  copy.play().catch(() => {});
}
