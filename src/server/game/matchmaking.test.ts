import { test } from 'node:test';
import assert from 'node:assert/strict';

import { countWildlingDuels, planDuels } from './matchmaking.ts';

void test('empty sub: no duels at all', () => {
  assert.deepEqual(planDuels([], [], 'seed'), []);
});

void test('equal camps pair cross-camp with no wildlings', () => {
  const plans = planDuels(['a1', 'a2'], ['b1', 'b2'], 'seed');
  assert.equal(plans.length, 2);
  assert.equal(countWildlingDuels(plans), 0);
  for (const plan of plans) {
    assert.ok(plan.sideA !== null && plan.sideA !== undefined);
    assert.ok(plan.sideB !== null && plan.sideB !== undefined);
    assert.ok(plan.sideA.startsWith('a'));
    assert.ok(plan.sideB?.startsWith('b'));
  }
});

void test('odd-one-out on the big side gets wildlings', () => {
  const plans = planDuels(['a1', 'a2', 'a3'], ['b1'], 'seed');
  assert.equal(plans.length, 3);
  assert.equal(countWildlingDuels(plans), 2);
  // Which Ember players are left over depends on the seeded shuffle, but the
  // invariants hold: the wildling slots are Ember-side, b1 got a real duel,
  // and nobody is duplicated.
  const wildlingSides = plans
    .filter((p) => p.sideB === null)
    .map((p) => p.sideA);
  assert.equal(wildlingSides.length, 2);
  for (const side of wildlingSides) {
    assert.ok(side !== null && side.startsWith('a'));
  }
  const cross = plans.find((p) => p.sideB !== null);
  assert.equal(cross?.sideB, 'b1');
  const everyone = plans
    .flatMap((p) => [p.sideA, p.sideB])
    .filter((x): x is string => x !== null);
  assert.equal(new Set(everyone).size, 4);
});

void test('empty side: every player duels a wildling on their own side', () => {
  const plans = planDuels([], ['b1', 'b2'], 'seed');
  assert.equal(plans.length, 2);
  assert.equal(countWildlingDuels(plans), 2);
  for (const plan of plans) {
    assert.equal(plan.sideA, null);
    assert.ok(plan.sideB?.startsWith('b'));
  }
});

void test('single player vs single player', () => {
  const plans = planDuels(['a1'], [], 'seed');
  assert.equal(plans.length, 1);
  assert.equal(plans[0]?.sideA, 'a1');
  assert.equal(plans[0]?.sideB, null);
});

void test('every user appears exactly once; matchIds are unique', () => {
  const campA = ['a1', 'a2', 'a3', 'a4', 'a5'];
  const campB = ['b1', 'b2'];
  const plans = planDuels(campA, campB, 'seed-42');
  const seen = new Set<string>();
  const matchIds = new Set<string>();
  for (const plan of plans) {
    for (const side of [plan.sideA, plan.sideB]) {
      if (side !== null) {
        assert.ok(!seen.has(side), `duplicate user ${side}`);
        seen.add(side);
      }
    }
    assert.ok(!matchIds.has(plan.matchId), `duplicate matchId ${plan.matchId}`);
    matchIds.add(plan.matchId);
  }
  assert.equal(seen.size, 7);
  assert.equal(plans.length, 5); // 2 cross + 3 wildling
});

void test('pairings are deterministic per seed and vary across seeds', () => {
  const campA = ['a1', 'a2', 'a3', 'a4'];
  const campB = ['b1', 'b2', 'b3'];
  const p1 = planDuels(campA, campB, 'day-seed');
  const p2 = planDuels(campA, campB, 'day-seed');
  const p3 = planDuels(campA, campB, 'other-seed');
  assert.deepEqual(p1, p2);
  assert.notDeepEqual(p1, p3);
});

void test('input order does not change the population, only the seeded draw', () => {
  const plans1 = planDuels(['a1', 'a2', 'a3'], ['b1', 'b2'], 's');
  const plans2 = planDuels(['a3', 'a1', 'a2'], ['b2', 'b1'], 's');
  const pop1 = plans1.flatMap((p) => [p.sideA, p.sideB]).filter((x) => x !== null).sort();
  const pop2 = plans2.flatMap((p) => [p.sideA, p.sideB]).filter((x) => x !== null).sort();
  assert.deepEqual(pop1, pop2);
});