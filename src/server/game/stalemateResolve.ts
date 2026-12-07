// Stalemate resolution (spec §6.3.6): if neither duellist is KO'd by 21:00,
// the duel is decided by remaining HP; equal HP is a draw.

import type { DuelOutcome, DuelState } from '../../shared/game';
import { finalizeDuel } from './turnResolver.ts';

export const compareHp = (state: DuelState): DuelOutcome => {
  const [sideA, sideB] = state.sides;
  if (sideA.hp > sideB.hp) {
    return 0;
  }
  if (sideB.hp > sideA.hp) {
    return 1;
  }
  return 'draw';
};

/** Finalizes an unfinished duel by HP comparison. */
export const resolveStalemate = (state: DuelState): DuelState =>
  finalizeDuel(state, compareHp(state));