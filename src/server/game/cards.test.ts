import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CARD_POOL, CARD_TYPES, dealOpeningHand, refillHand, HAND_SIZE } from './cards.ts';
import { createRng } from './rng.ts';

void test('card pool is well-formed', () => {
  const ids = new Set<string>();
  for (const card of CARD_POOL) {
    assert.ok(!ids.has(card.poolId), `duplicate poolId ${card.poolId}`);
    ids.add(card.poolId);
    assert.ok(card.name.length > 0);
    assert.ok(card.flavor.length > 0);
    assert.ok(card.power >= 1 && card.power <= 9, `${card.poolId} power out of range`);
    assert.ok(Number.isInteger(card.power));
    assert.ok(CARD_TYPES.includes(card.type));
    if (card.type === 'TRICK') {
      assert.ok(card.effect === 'DRAIN' || card.effect === 'MEND' || card.effect === 'FEINT');
    } else {
      assert.equal(card.effect, undefined);
    }
  }
  // Every type is represented.
  for (const type of CARD_TYPES) {
    assert.ok(CARD_POOL.some((card) => card.type === type), `${type} missing from pool`);
  }
});

void test('dealing is deterministic per seed', () => {
  const a = dealOpeningHand(createRng('hand-seed-1'));
  const b = dealOpeningHand(createRng('hand-seed-1'));
  const c = dealOpeningHand(createRng('hand-seed-2'));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

void test('opening hands guarantee one of each type', () => {
  for (let i = 0; i < 1000; i += 1) {
    const hand = dealOpeningHand(createRng(`guarantee-${i}`));
    assert.equal(hand.length, HAND_SIZE);
    for (const type of CARD_TYPES) {
      assert.ok(
        hand.some((card) => card.type === type),
        `seed guarantee-${i} missing ${type}`
      );
    }
  }
});

void test('dealing never mutates the pool', () => {
  const before = CARD_POOL.map((card) => card.poolId).join(',');
  for (let i = 0; i < 100; i += 1) {
    dealOpeningHand(createRng(`mutation-${i}`));
  }
  assert.equal(CARD_POOL.map((card) => card.poolId).join(','), before);
});

void test('boon hands guarantee a power-7+ card and stay deterministic', () => {
  for (let i = 0; i < 500; i += 1) {
    const hand = dealOpeningHand(createRng(`boon-${i}`), { boon: true });
    assert.equal(hand.length, HAND_SIZE);
    assert.ok(
      hand.some((card) => card.power >= 7),
      `seed boon-${i} missing a heavy hitter`
    );
    // Type guarantee still holds alongside the boon.
    for (const type of CARD_TYPES) {
      assert.ok(hand.some((card) => card.type === type));
    }
  }
  const a = dealOpeningHand(createRng('boon-seed'), { boon: true });
  const b = dealOpeningHand(createRng('boon-seed'), { boon: true });
  const plain = dealOpeningHand(createRng('boon-seed'));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, plain);
});

void test('refillHand tops up to HAND_SIZE without mutating input', () => {
  const rng = createRng('refill');
  const hand = dealOpeningHand(rng);
  const drained = hand.slice(0, 2);
  const refilled = refillHand(drained, rng);
  assert.equal(refilled.length, HAND_SIZE);
  assert.deepEqual(refilled.slice(0, 2), drained);
  assert.equal(drained.length, 2);
  // Refilling a full hand is a no-op copy.
  const full = dealOpeningHand(createRng('full'));
  assert.deepEqual(refillHand(full, createRng('other')), full);
});