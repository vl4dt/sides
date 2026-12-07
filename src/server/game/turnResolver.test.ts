import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  applyPlay,
  autoPlayIndex,
  createDuel,
  finalizeDuel,
  isOver,
  resolveUntilHumanTurn,
  START_HP,
  BLOCK_CAP,
  MEND_CAP,
} from './turnResolver.ts';
import { chooseWildlingCard } from './wildlingAI.ts';
import { CARD_TYPES } from './cards.ts';
import { findCard, makeCard, makeState } from './testkit.ts';

const strike = (power: number) => makeCard({ type: 'STRIKE', power });
const guard = (power: number) => makeCard({ type: 'GUARD', power });
const trick = (effect: 'DRAIN' | 'MEND' | 'FEINT', power = 4) =>
  makeCard({ type: 'TRICK', effect, power });

void test('createDuel: fresh duel shape and determinism', () => {
  const opts = {
    matchId: 'm0',
    seed: 'day-seed',
    date: '2026-12-08',
    a: { userId: 'u1', camp: 'A' as const, name: 'Alice' },
    b: { userId: null, camp: null, name: 'Wildling #1' },
  };
  const d1 = createDuel(opts);
  const d2 = createDuel(opts);
  assert.deepEqual(d1, d2);

  assert.equal(d1.sides[0].hp, START_HP);
  assert.equal(d1.sides[1].hp, START_HP);
  assert.equal(d1.sides[0].block, 0);
  assert.equal(d1.sides[1].block, 0);
  assert.equal(d1.sides[0].hand.length, 5);
  assert.equal(d1.sides[1].hand.length, 5);
  for (const side of d1.sides) {
    for (const type of CARD_TYPES) {
      assert.ok(side.hand.some((card) => card.type === type));
    }
  }
  assert.ok(d1.firstMover === 0 || d1.firstMover === 1);
  assert.equal(d1.turn, d1.firstMover);
  assert.equal(d1.phase, 'ACTIVE');
  assert.equal(d1.winner, null);
  assert.equal(d1.log.length, 1);
  assert.equal(d1.log[0]?.actor, 'sys');
});

void test('STRIKE deals damage when the foe has no block', () => {
  const state = makeState({ hand0: [strike(6)], hand1: [strike(1)] });
  const next = applyPlay(state, 0);
  assert.equal(next.sides[1].hp, START_HP - 6);
  assert.equal(next.turn, 1);
  assert.equal(next.turnCount, 1);
  assert.equal(next.log.some((entry) => entry.cardType === 'STRIKE'), true);
});

void test('STRIKE is absorbed by block first', () => {
  const state = makeState({ hand0: [strike(6)], block1: 4 });
  const next = applyPlay(state, 0);
  assert.equal(next.sides[1].block, 0);
  assert.equal(next.sides[1].hp, START_HP - 2);
});

void test('STRIKE fully blocked leaves HP intact', () => {
  const state = makeState({ hand0: [strike(3)], block1: 10 });
  const next = applyPlay(state, 0);
  assert.equal(next.sides[1].block, 7);
  assert.equal(next.sides[1].hp, START_HP);
});

void test('GUARD gains block, capped at 15, and counters for 1', () => {
  const state = makeState({ hand0: [guard(9)], block0: 10, hand1: [strike(1)] });
  const next = applyPlay(state, 0);
  assert.equal(next.sides[0].block, BLOCK_CAP); // 10 + 9 clamped to 15
  assert.equal(next.sides[1].hp, START_HP - 1); // counter damage
});

void test('GUARD block never exceeds the cap across turns', () => {
  let state = makeState({ hand0: [guard(9), guard(9)], hand1: [trick('MEND')] });
  state = applyPlay(state, 0);
  state = applyPlay(state, 0); // wildling mends; back to side 0
  assert.equal(state.turn, 0);
  state = applyPlay(state, 0); // second GUARD at cap
  assert.equal(state.sides[0].block, BLOCK_CAP);
});

void test('TRICK Drain strips up to 2 enemy block', () => {
  const state = makeState({ hand0: [trick('DRAIN')], block1: 5 });
  const next = applyPlay(state, 0);
  // 1 dmg absorbed (5→4), then drain 2 (4→2)
  assert.equal(next.sides[1].block, 2);
  assert.equal(next.sides[1].hp, START_HP);
});

void test('TRICK Mend heals 2, capped at 20', () => {
  const hurt = makeState({ hand0: [trick('MEND')], hp0: 19 });
  const healed = applyPlay(hurt, 0);
  assert.equal(healed.sides[0].hp, MEND_CAP);
  assert.equal(healed.sides[1].hp, START_HP - 1); // trick chip damage

  const full = makeState({ hand0: [trick('MEND')], hp0: MEND_CAP });
  const capped = applyPlay(full, 0);
  assert.equal(capped.sides[0].hp, MEND_CAP);
});

void test('TRICK Feint arms +2 on the next STRIKE and is consumed', () => {
  let state = makeState({ hand0: [trick('FEINT', 2), strike(6)], hand1: [strike(1)] });
  state = applyPlay(state, 0); // feint
  assert.equal(state.sides[0].feint, true);
  state = applyPlay(state, 0); // wildling acts, back to side 0
  assert.equal(state.turn, 0);
  // After the first play, strike(6) sits at index 0 (refills append).
  state = applyPlay(state, 0); // STRIKE 6 + feint 2 = 8
  assert.equal(state.sides[1].hp, START_HP - 1 - 8); // 1 chip + 8 hit
  assert.equal(state.sides[0].feint, false);
});

void test('KO ends the duel immediately with a winner and log stamp', () => {
  const state = makeState({ hand0: [strike(9)], hp1: 5 });
  const next = applyPlay(state, 0);
  assert.equal(next.phase, 'RESOLVED');
  assert.equal(next.winner, 0);
  assert.ok(isOver(next));
  const ko = next.log.find((entry) => entry.text.startsWith('KO'));
  assert.ok(ko !== undefined);
  assert.equal(next.turn, 0); // turn does not pass after KO
});

void test('hands refill to 5 after every play', () => {
  let state = makeState({ hand0: [strike(6)], hand1: [strike(1)] });
  state = applyPlay(state, 0);
  assert.equal(state.sides[0].hand.length, 5);
  state = applyPlay(state, 0);
  assert.equal(state.sides[1].hand.length, 5);
});

void test('applyPlay rejects resolved duels and bad indices', () => {
  const resolved = makeState({ phase: 'RESOLVED', winner: 0 });
  assert.throws(() => applyPlay(resolved, 0));
  const active = makeState({ hand0: [strike(1)] });
  assert.throws(() => applyPlay(active, 5));
  assert.throws(() => applyPlay(active, -1));
});

void test('applyPlay is deterministic for identical inputs', () => {
  const state = makeState({ hand0: [strike(6)], hand1: [guard(4)] });
  const opts = { now: 1_000_000, turnMinutes: 120 };
  const a = applyPlay(state, 0, opts);
  const b = applyPlay(state, 0, opts);
  assert.deepEqual(a, b);
  assert.equal(a.turnDueAt, 1_000_000 + 120 * 60_000);
});

void test('autoPlayIndex picks the cheapest card, ties go to the first', () => {
  const state = makeState({ hand0: [strike(4), strike(2), strike(9), strike(2), strike(5)] });
  assert.equal(autoPlayIndex(state), 1);
  const tied = makeState({ hand0: [strike(9), strike(9), strike(1)] });
  assert.equal(autoPlayIndex(tied), 2);
  const single = makeState({ hand0: [guard(3)] });
  assert.equal(autoPlayIndex(single), 0);
});

void test('resolveUntilHumanTurn plays wildling moves until a human turn', () => {
  const state = makeState({
    turn: 1,
    hand0: [strike(1)],
    hand1: [strike(2), guard(3)],
  });
  const result = resolveUntilHumanTurn(state, chooseWildlingCard, { now: 0 });
  assert.ok(result.plays >= 1);
  assert.ok(result.state.phase === 'RESOLVED' || result.state.turn === 0);
});

void test('resolveUntilHumanTurn stops at a KO', () => {
  const lethal = makeState({ turn: 1, hand0: [strike(1)], hp0: 5, hand1: [strike(9)] });
  const result = resolveUntilHumanTurn(lethal, chooseWildlingCard, { now: 0 });
  assert.equal(result.state.phase, 'RESOLVED');
  assert.equal(result.state.winner, 1);
  assert.equal(result.plays, 1);
});

void test('resolveUntilHumanTurn is a no-op on a human turn', () => {
  const state = makeState({ turn: 0, hand0: [strike(1)], hand1: [strike(2)] });
  const result = resolveUntilHumanTurn(state, chooseWildlingCard, { now: 0 });
  assert.equal(result.plays, 0);
  assert.equal(result.state, state);
});

void test('finalizeDuel records draws and HP winners', () => {
  const even = makeState({ hp0: 12, hp1: 12 });
  const drawn = finalizeDuel(even, 'draw');
  assert.equal(drawn.phase, 'RESOLVED');
  assert.equal(drawn.winner, 'draw');
  assert.ok(drawn.log.some((entry) => entry.text.startsWith('STALEMATE')));

  const hurt = makeState({ hp0: 7, hp1: 12 });
  const resolved = finalizeDuel(hurt, 1);
  assert.equal(resolved.winner, 1);
  assert.ok(resolved.log.some((entry) => entry.text.startsWith('RESOLVED')));
});

void test('card pool lookup used by tests stays in sync', () => {
  assert.equal(findCard('strike-thorn').power, 6);
  assert.equal(findCard('guard-wall').name, 'Hedge Wall');
});