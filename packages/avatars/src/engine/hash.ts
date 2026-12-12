/** FNV-1a, 32 bit. */
export function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Murmur3 finaliser. FNV alone mixes the last characters poorly, and candidate ids come last. */
function mix(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Weighted rendezvous (highest-random-weight) hashing. Each candidate gets its own score for this
 * seed and slot; the highest wins. Adding a candidate only moves the seeds that it now wins, about
 * weight / totalWeight of them, and none of them move between the old candidates.
 */
export function rendezvous(seed: string, slot: string, candidates: Readonly<Record<string, number>>): string {
  let best = "";
  let bestScore = -Infinity;
  for (const id in candidates) {
    const weight = candidates[id];
    if (!(weight > 0)) continue;
    const u = (mix(hashSeed(`${seed}\u0000${slot}\u0000${id}`)) + 0.5) / 4294967296;
    const score = weight / -Math.log(u);
    if (score > bestScore || (score === bestScore && id < best)) {
      best = id;
      bestScore = score;
    }
  }
  if (!best) throw new Error(`No candidates for slot "${slot}".`);
  return best;
}
