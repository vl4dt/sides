// Wildling AI — deterministic, seeded, priority-list driven (spec §6.4).
// First matching priority wins; ties break toward the first hand index.

import type { Card, DuelState } from '../../shared/game';
import { FEINT_BONUS } from './turnResolver.ts';

/** Highest enemy STRIKE threat: biggest strike power + armed feint bonus. */
const strikeThreat = (enemy: { hand: readonly Card[]; feint: boolean }): number => {
  let max = 0;
  for (const card of enemy.hand) {
    if (card.type === 'STRIKE' && card.power > max) {
      max = card.power;
    }
  }
  return max + (enemy.feint ? FEINT_BONUS : 0);
};

const indicesOfType = (
  hand: readonly Card[],
  matches: (card: Card) => boolean
): number[] => {
  const out: number[] = [];
  for (let i = 0; i < hand.length; i += 1) {
    const card = hand[i];
    if (card !== undefined && matches(card)) {
      out.push(i);
    }
  }
  return out;
};

const highestPowerIndex = (hand: readonly Card[], indices: readonly number[]): number => {
  const first = indices[0];
  if (first === undefined) {
    throw new Error('wildlingAI: no candidate indices');
  }
  let best = first;
  for (const idx of indices) {
    const candidate = hand[idx];
    const current = hand[best];
    if (candidate === undefined || current === undefined) {
      continue;
    }
    if (candidate.power > current.power) {
      best = idx;
    }
  }
  return best;
};

const lowestPowerIndex = (hand: readonly Card[], indices: readonly number[]): number => {
  const first = indices[0];
  if (first === undefined) {
    throw new Error('wildlingAI: no candidate indices');
  }
  let best = first;
  for (const idx of indices) {
    const candidate = hand[idx];
    const current = hand[best];
    if (candidate === undefined || current === undefined) {
      continue;
    }
    if (candidate.power < current.power) {
      best = idx;
    }
  }
  return best;
};

/** True when this is the wildling's very first action in the duel. */
const isFirstWildlingPlay = (state: DuelState, side: 0 | 1): boolean =>
  state.turnCount === (state.firstMover === side ? 0 : 1);

/**
 * Chooses the wildling's next card index for `side`.
 *
 * Handicap ("wild, not sly"): the wildling sizes you up on its opening
 * play (P0) and only mends when close to death (P4). Without these the
 * perfect-information AI wins nearly every attrition duel against casual
 * human players.
 */
export const chooseWildlingCard = (state: DuelState, side: 0 | 1): number => {
  const me = state.sides[side];
  const enemy = side === 0 ? state.sides[1] : state.sides[0];
  const hand = me.hand;

  // P0 — opening prowl: on its first play, spend the lowest GUARD to
  // "size up" the foe (free tempo for the human). Skipped with no GUARD.
  if (isFirstWildlingPlay(state, side)) {
    const guards = indicesOfType(hand, (card) => card.type === 'GUARD');
    if (guards.length > 0) {
      return lowestPowerIndex(hand, guards);
    }
  }

  // P1 — survival: threatened for sure, and holding a GUARD.
  const threat = strikeThreat(enemy);
  if (me.hp - threat <= 0) {
    const guards = indicesOfType(hand, (card) => card.type === 'GUARD');
    if (guards.length > 0) {
      return highestPowerIndex(hand, guards);
    }
  }

  // P2 — punish an unblocked foe with a heavy STRIKE (power ≥ 5).
  if (enemy.block === 0) {
    const heavy = indicesOfType(
      hand,
      (card) => card.type === 'STRIKE' && card.power >= 5
    );
    if (heavy.length > 0) {
      return highestPowerIndex(hand, heavy);
    }
  }

  // P3 — strip a meaningful block with Drain.
  if (enemy.block >= 2) {
    const drains = indicesOfType(
      hand,
      (card) => card.type === 'TRICK' && card.effect === 'DRAIN'
    );
    if (drains.length > 0) {
      return highestPowerIndex(hand, drains);
    }
  }

  // P4 — patch up when close to death (handicap: threshold 5, not 8).
  if (me.hp <= 5) {
    const mends = indicesOfType(
      hand,
      (card) => card.type === 'TRICK' && card.effect === 'MEND'
    );
    if (mends.length > 0) {
      return highestPowerIndex(hand, mends);
    }
  }

  // P5 — fallback: lowest-power STRIKE, else GUARD, else TRICK.
  const strikes = indicesOfType(hand, (card) => card.type === 'STRIKE');
  if (strikes.length > 0) {
    return lowestPowerIndex(hand, strikes);
  }
  const guards = indicesOfType(hand, (card) => card.type === 'GUARD');
  if (guards.length > 0) {
    return lowestPowerIndex(hand, guards);
  }
  const tricks = indicesOfType(hand, (card) => card.type === 'TRICK');
  if (tricks.length > 0) {
    return lowestPowerIndex(hand, tricks);
  }

  throw new Error('wildlingAI: empty hand');
};