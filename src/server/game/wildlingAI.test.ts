import { test } from 'node:test';
import assert from 'node:assert/strict';

import { chooseWildlingCard } from './wildlingAI.ts';
import { makeCard, makeState } from './testkit.ts';

const strike = (power: number) => makeCard({ type: 'STRIKE', power });
const guard = (power: number) => makeCard({ type: 'GUARD', power });
const trick = (effect: 'DRAIN' | 'MEND' | 'FEINT', power = 4) =>
  makeCard({ type: 'TRICK', effect, power });

void test('P0: opening prowl plays the lowest GUARD, ignoring heavy strikes', () => {
  // Wildling opens (firstMover 1, turnCount 0); enemy unblocked so P2 would
  // fire with strike(9), but the prowl spends guard(3) instead.
  const state = makeState({
    turn: 1,
    hand0: [guard(1)],
    hand1: [strike(9), guard(3), guard(7)],
  });
  assert.equal(chooseWildlingCard(state, 1), 1); // guard(3)
});

void test('P0: skipped when the wildling holds no GUARD', () => {
  const state = makeState({
    turn: 1,
    hand0: [guard(1)],
    hand1: [strike(9), strike(2)],
  });
  assert.equal(chooseWildlingCard(state, 1), 0); // falls through to P2 heavy
});

void test('P0: only fires on the wildling\'s first play', () => {
  // Second wildling action (turnCount 2): no prowl, P2 heavy strike again.
  const state = makeState({
    turn: 1,
    turnCount: 2,
    hand0: [guard(1)],
    hand1: [strike(9), guard(3), guard(7)],
  });
  assert.equal(chooseWildlingCard(state, 1), 0); // strike(9)
});

void test('P1: survives lethal threat by playing the highest GUARD', () => {
  // Wildling (side 1) at 4 HP; enemy holds a 9-power STRIKE → 4 - 9 ≤ 0.
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 4,
    hand0: [strike(9)],
    hand1: [guard(3), guard(8), strike(1)],
  });
  assert.equal(chooseWildlingCard(state, 1), 1); // guard(8)
});

void test('P1: feint bonus counts toward the threat', () => {
  // Wildling at 6 HP; enemy strike 5 + armed feint 2 = 7 → 6 - 7 ≤ 0.
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 6,
    feint0: true,
    hand0: [strike(5)],
    hand1: [guard(2), guard(6)],
  });
  assert.equal(chooseWildlingCard(state, 1), 1);
});

void test('P1 skipped when no GUARD is held', () => {
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 9, // 9 - 9 threat ≤ 0 would fire P1, but 9 > 5 keeps P4 asleep too
    hand0: [strike(9)],
    hand1: [strike(2), trick('MEND', 5)],
  });
  // No GUARD → P1 skipped; no STRIKE ≥5, enemy unblocked but thin → P5 lowest STRIKE.
  assert.equal(chooseWildlingCard(state, 1), 0);
});

void test('P2: heavy STRIKE when the enemy is unblocked', () => {
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 20,
    hand0: [guard(9)],
    hand1: [strike(4), strike(6), strike(8)],
  });
  assert.equal(chooseWildlingCard(state, 1), 2); // highest ≥5 strike
});

void test('P3: Drain punishes stacked block', () => {
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 20,
    block0: 5,
    hand1: [strike(2), trick('DRAIN', 3), trick('MEND', 5)],
  });
  // Enemy block ≥2 and no heavy strike → Drain.
  assert.equal(chooseWildlingCard(state, 1), 1);
});

void test('P4: Mend only when close to death (hp ≤ 5) and nothing better applies', () => {
  // P2 fires first (enemy unblocked + strike ≥5)… so force P2 off with block ≥1.
  const state = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 8,
    block0: 0,
    hand1: [strike(6), trick('MEND', 5), trick('DRAIN', 4)],
  });
  assert.equal(chooseWildlingCard(state, 1), 0); // P2 heavy strike beats Mend
  // P3 (Drain) outranks P4 here because enemy block ≥2. Remove Drain to isolate Mend:
  const isolated = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 8,
    block0: 3,
    hand1: [strike(6), trick('MEND', 5), trick('DRAIN', 4)],
  });
  assert.equal(chooseWildlingCard(isolated, 1), 2); // Drain (index 2) beats Mend
  const hurt = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 5,
    block0: 3,
    hand1: [strike(6), trick('MEND', 5)],
  });
  assert.equal(chooseWildlingCard(hurt, 1), 1); // Mend at 5 HP
  const chipper = makeState({
    turn: 1,
    firstMover: 0,
    hp1: 6,
    block0: 3,
    hand1: [strike(6), trick('MEND', 5)],
  });
  assert.equal(chooseWildlingCard(chipper, 1), 0); // 6 HP: no mend, chips instead
});

void test('P5 fallback: lowest STRIKE, else GUARD, else TRICK', () => {
  // Enemy block 1 keeps P2/P3 asleep so the fallback chain is exercised.
  const strikes = makeState({
    turn: 1,
    firstMover: 0,
    block0: 1,
    hand1: [strike(7), strike(3), strike(5)],
  });
  assert.equal(chooseWildlingCard(strikes, 1), 1); // power 3

  const guards = makeState({ turn: 1, firstMover: 0, hand1: [guard(9), guard(4)] });
  assert.equal(chooseWildlingCard(guards, 1), 1);

  const tricks = makeState({ turn: 1, firstMover: 0, hand1: [trick('FEINT', 6), trick('MEND', 2)] });
  assert.equal(chooseWildlingCard(tricks, 1), 1);
});

void test('P5 ties break to the first hand index', () => {
  const state = makeState({ turn: 1, firstMover: 0, block0: 1, hand1: [strike(5), strike(5), strike(5)] });
  assert.equal(chooseWildlingCard(state, 1), 0);
});

void test('always returns a legal hand index', () => {
  const hands = [
    [strike(1)],
    [guard(2), trick('DRAIN', 3)],
    [trick('FEINT', 1), trick('MEND', 2), trick('DRAIN', 3)],
  ];
  for (let i = 0; i < hands.length; i += 1) {
    const hand = hands[i];
    if (hand === undefined) continue;
    const state = makeState({ turn: 1, firstMover: 0, hand1: hand, hp1: 3, block0: 9 });
    const idx = chooseWildlingCard(state, 1);
    assert.ok(idx >= 0 && idx < hand.length);
  }
});

void test('works for the wildling on side 0 too', () => {
  const state = makeState({
    turn: 0,
    firstMover: 1,
    hp0: 3,
    hand0: [guard(5), strike(1)],
    hand1: [strike(8)],
  });
  assert.equal(chooseWildlingCard(state, 0), 0); // survival GUARD
});
