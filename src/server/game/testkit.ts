// Test-only helpers for building duel states with hand-picked cards.
// Not imported by production code.

import type { Card, CardType, DuelSide, DuelState, TrickEffect } from '../../shared/game';
import { CARD_POOL } from './cards.ts';

export const findCard = (poolId: string): Card => {
  const card = CARD_POOL.find((candidate) => candidate.poolId === poolId);
  if (card === undefined) {
    throw new Error(`testkit: no card with poolId ${poolId}`);
  }
  return { ...card };
};

export type CardOverrides = {
  poolId?: string;
  name?: string;
  type?: CardType;
  power?: number;
  effect?: TrickEffect;
  flavor?: string;
};

export const makeCard = (overrides: CardOverrides = {}): Card => ({
  poolId: overrides.poolId ?? 'test-card',
  name: overrides.name ?? 'Test Card',
  type: overrides.type ?? 'STRIKE',
  power: overrides.power ?? 5,
  ...(overrides.effect === undefined ? {} : { effect: overrides.effect }),
  flavor: overrides.flavor ?? 'Test flavor.',
});

export type SideOverrides = {
  userId?: string | null;
  camp?: 'A' | 'B' | null;
  hp?: number;
  block?: number;
  hand?: Card[];
  feint?: boolean;
  name?: string;
};

export const makeSide = (overrides: SideOverrides = {}): DuelSide => ({
  // `??` would swallow explicit nulls (wildling userId/camp), so test with undefined.
  userId: overrides.userId !== undefined ? overrides.userId : 'u-test',
  camp: overrides.camp !== undefined ? overrides.camp : 'A',
  hp: overrides.hp ?? 20,
  block: overrides.block ?? 0,
  hand: overrides.hand ?? [],
  feint: overrides.feint ?? false,
  name: overrides.name ?? 'Tester',
});

export type StateOverrides = {
  hand0?: Card[];
  hand1?: Card[];
  hp0?: number;
  hp1?: number;
  block0?: number;
  block1?: number;
  feint0?: boolean;
  feint1?: boolean;
  turn?: 0 | 1;
  firstMover?: 0 | 1;
  turnCount?: number;
  phase?: 'ACTIVE' | 'RESOLVED';
  winner?: 0 | 1 | 'draw' | null;
  matchId?: string;
  seed?: string;
};

export const makeState = (overrides: StateOverrides = {}): DuelState => ({
  matchId: overrides.matchId ?? 'test-match',
  seed: overrides.seed ?? 'test-seed',
  date: '2026-12-08',
  sides: [
    makeSide({
      userId: 'u-alice',
      camp: 'A',
      name: 'Alice',
      hp: overrides.hp0 ?? 20,
      block: overrides.block0 ?? 0,
      hand: overrides.hand0 ?? [],
      feint: overrides.feint0 ?? false,
    }),
    makeSide({
      userId: null,
      camp: null,
      name: 'Wildling #1',
      hp: overrides.hp1 ?? 20,
      block: overrides.block1 ?? 0,
      hand: overrides.hand1 ?? [],
      feint: overrides.feint1 ?? false,
    }),
  ],
  firstMover: overrides.firstMover ?? overrides.turn ?? 0,
  turn: overrides.turn ?? 0,
  turnCount: overrides.turnCount ?? 0,
  turnDueAt: null,
  log: [],
  phase: overrides.phase ?? 'ACTIVE',
  winner: overrides.winner ?? null,
});