const hits = new Map<string, number[]>();

/** Best-effort per-instance sliding window. */
export function allow(key: string, limit = 20, windowMs = 60_000, now = Date.now()): boolean {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  return true;
}
