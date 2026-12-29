/**
 * The click the Explore carousel makes as each avatar passes the middle. It is synthesised here, so there is no
 * sample file to license: a short noise burst for the snap, a sine for the body, a high tick on top.
 */
const KEY = "persona:explore-sound";
let ctx: AudioContext | undefined;
let buffer: AudioBuffer | undefined;
let next = 0;
const listeners = new Set<() => void>();

/** Whether the click is on. It is, until someone turns it off. */
export const soundOn = () => (typeof localStorage === "undefined" ? true : localStorage.getItem(KEY) !== "off");
export const subscribeSound = (listener: () => void) => { listeners.add(listener); return () => void listeners.delete(listener); };
export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode: the choice just lasts this visit */ }
  listeners.forEach((listener) => listener());
}

function make(audio: AudioContext) {
  const length = Math.floor(audio.sampleRate * 0.07);
  const data = audio.createBuffer(1, length, audio.sampleRate);
  const out = data.getChannelData(0);
  let seed = 11;
  for (let i = 0; i < length; i++) {
    const t = i / audio.sampleRate;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 4294967296) * 2 - 1;
    out[i] = (noise * Math.exp(-t * 170) * 0.55 + Math.sin(2 * Math.PI * 210 * t) * Math.exp(-t * 85) * 0.5 + Math.sin(2 * Math.PI * 3300 * t) * Math.exp(-t * 480) * 0.35) * Math.min(1, t * 1200);
  }
  return data;
}

/** Browsers only allow sound after a gesture, so the first click, key or touch wakes it. */
export function unlockTick() {
  if (typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext({ latencyHint: "interactive" });
  buffer ??= make(ctx);
  if (ctx.state !== "running") void ctx.resume().catch(() => {});
}

export function playTick(rate = 1, volume = 0.45) {
  if (!ctx || !buffer || ctx.state !== "running" || !soundOn()) return;
  next = Math.max(ctx.currentTime, next);
  if (next - ctx.currentTime > 0.05) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  source.onended = () => { source.disconnect(); gain.disconnect(); };
  source.start(next);
  next += 0.02;
}
