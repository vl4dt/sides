// Seeded deterministic RNG — the backbone of fair, replayable, testable duels.
// Every random element of SIDES derives from a day seed: hash(date + subredditId).

export type Rng = {
  next: () => number;
  /** Uniform integer in [0, maxExclusive). */
  int: (maxExclusive: number) => number;
  /** Uniform element from a non-empty list. */
  pick: <T>(items: readonly T[]) => T;
  /** Fisher–Yates shuffle; returns a new array. */
  shuffle: <T>(items: readonly T[]) => T[];
  /** Fair coin: 0 or 1. */
  coin: () => 0 | 1;
};

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/** FNV-1a 32-bit. Stable across runs and platforms. */
export const hashString = (input: string): number => {
  let hash = FNV_OFFSET;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
};

const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const createRng = (seed: string): Rng => {
  const nextFloat = mulberry32(hashString(seed));

  const int = (maxExclusive: number): number => {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new Error(
        `rng.int: maxExclusive must be a positive integer, got ${String(maxExclusive)}`
      );
    }
    return Math.floor(nextFloat() * maxExclusive);
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error('rng.pick: empty list');
    }
    const item = items[int(items.length)];
    if (item === undefined) {
      throw new Error('rng.pick: internal overflow');
    }
    return item;
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      const a = out[i];
      const b = out[j];
      if (a === undefined || b === undefined) {
        continue;
      }
      out[i] = b;
      out[j] = a;
    }
    return out;
  };

  return {
    next: nextFloat,
    int,
    pick,
    shuffle,
    coin: () => (int(2) === 0 ? 0 : 1),
  };
};

/** Deterministic per-day seed: fair, replayable, unit-testable. */
export const daySeed = (date: string, subredditId: string): string =>
  `sides:${date}:${subredditId}:${hashString(`${date}|${subredditId}`).toString(36)}`;