/**
 * Deterministic “random” picks that stay stable for one calendar week (Mon–Sun, local time),
 * then change automatically when the week rolls over. Same seed → same order for all visitors.
 */

/** e.g. `2025-W50` (ISO week-year + week number). */
export function getWeeklyRotationKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 0 ≤ x < 1, repeatable for the same seed string. */
export function createSeededRng(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], seed: string): T[] {
  const rng = createSeededRng(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** First `count` items from a weekly shuffle (stable until next week). */
export function weeklySample<T>(
  items: T[],
  count: number,
  scope: string,
  weekKey: string = getWeeklyRotationKey(),
): T[] {
  if (!items.length || count <= 0) {
    return [];
  }
  const seed = `nizam:${weekKey}:${scope}`;
  return seededShuffle(items, seed).slice(0, Math.min(count, items.length));
}

/** One stable pick per week for a named slot (e.g. home category card). */
export function weeklyPick<T>(
  items: T[],
  scope: string,
  weekKey: string = getWeeklyRotationKey(),
): T | undefined {
  return weeklySample(items, 1, scope, weekKey)[0];
}