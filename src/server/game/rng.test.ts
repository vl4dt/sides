import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createRng, daySeed, hashString } from './rng.ts';

void test('hashString is stable and sensitive', () => {
  assert.equal(hashString('sides'), hashString('sides'));
  assert.notEqual(hashString('sides'), hashString('Sides'));
  assert.ok(hashString('') >= 0);
});

void test('createRng is deterministic for the same seed', () => {
  const a = createRng('seed-abc');
  const b = createRng('seed-abc');
  for (let i = 0; i < 100; i += 1) {
    assert.equal(a.next(), b.next());
  }
});

void test('createRng diverges for different seeds', () => {
  const a = createRng('seed-1');
  const b = createRng('seed-2');
  const sameCount = Array.from({ length: 20 }, () => a.next() === b.next()).filter(
    (x) => x
  ).length;
  assert.ok(sameCount < 5, 'different seeds should mostly diverge');
});

void test('next() stays in [0, 1)', () => {
  const rng = createRng('range-check');
  for (let i = 0; i < 1000; i += 1) {
    const v = rng.next();
    assert.ok(v >= 0 && v < 1);
  }
});

void test('int() covers the full range and rejects bad inputs', () => {
  const rng = createRng('int-range');
  const seen = new Set<number>();
  for (let i = 0; i < 2000; i += 1) {
    const v = rng.int(6);
    assert.ok(v >= 0 && v < 6);
    seen.add(v);
  }
  assert.equal(seen.size, 6, 'int(6) should eventually produce all values');
  assert.throws(() => rng.int(0));
  assert.throws(() => rng.int(-3));
  assert.throws(() => rng.int(2.5));
});

void test('pick() returns members and rejects empty lists', () => {
  const rng = createRng('pick');
  const items = ['a', 'b', 'c'];
  for (let i = 0; i < 50; i += 1) {
    assert.ok(items.includes(rng.pick(items)));
  }
  assert.throws(() => rng.pick([]));
});

void test('shuffle() is a permutation and deterministic', () => {
  const input = Array.from({ length: 12 }, (_, i) => i);
  const s1 = createRng('shuffle-seed').shuffle(input);
  const s2 = createRng('shuffle-seed').shuffle(input);
  assert.deepEqual(s1, s2);
  assert.deepEqual([...s1].sort((x, y) => x - y), input);
  // Not the identity for at least one of several seeds.
  const identities = Array.from({ length: 5 }, (_, i) =>
    createRng(`sh-${i}`).shuffle(input).every((v, idx) => v === input[idx])
  ).filter(Boolean).length;
  assert.ok(identities < 5);
});

void test('coin() only yields 0 or 1', () => {
  const rng = createRng('coin');
  for (let i = 0; i < 100; i += 1) {
    const c = rng.coin();
    assert.ok(c === 0 || c === 1);
  }
});

void test('daySeed is deterministic and date/subreddit sensitive', () => {
  assert.equal(daySeed('2026-12-08', 't5_abc'), daySeed('2026-12-08', 't5_abc'));
  assert.notEqual(daySeed('2026-12-08', 't5_abc'), daySeed('2026-12-09', 't5_abc'));
  assert.notEqual(daySeed('2026-12-08', 't5_abc'), daySeed('2026-12-08', 't5_xyz'));
});