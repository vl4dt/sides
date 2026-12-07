// Seeded matchmaking (spec §6.1, §10): cross-camp pairings first, then
// Wildling fill for odd-one-out and empty-side players. Deterministic from
// the day seed.

import { createRng } from './rng.ts';

export type DuelPlan = {
  matchId: string;
  /** Ember-side duellist userId; null when a Wildling holds the slot. */
  sideA: string | null;
  /** Tide-side duellist userId; null when a Wildling holds the slot. */
  sideB: string | null;
};

export const planDuels = (
  campA: readonly string[],
  campB: readonly string[],
  seed: string
): DuelPlan[] => {
  const rng = createRng(`${seed}:pairings`);
  const a = rng.shuffle(campA);
  const b = rng.shuffle(campB);

  const plans: DuelPlan[] = [];
  const cross = Math.min(a.length, b.length);

  for (let i = 0; i < cross; i += 1) {
    const userA = a[i];
    const userB = b[i];
    if (userA === undefined || userB === undefined) {
      continue;
    }
    plans.push({ matchId: `m${String(plans.length)}`, sideA: userA, sideB: userB });
  }

  // Odd-one-out / empty-side leftovers fight Wildlings, on their own camp's side.
  for (const user of a.slice(cross)) {
    plans.push({ matchId: `m${String(plans.length)}`, sideA: user, sideB: null });
  }
  for (const user of b.slice(cross)) {
    plans.push({ matchId: `m${String(plans.length)}`, sideA: null, sideB: user });
  }

  return plans;
};

/** Number of duels in a plan that opponent-match against Wildlings. */
export const countWildlingDuels = (plans: readonly DuelPlan[]): number =>
  plans.filter((plan) => plan.sideA === null || plan.sideB === null).length;