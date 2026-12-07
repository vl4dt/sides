import { test } from 'node:test';
import assert from 'node:assert/strict';

import { compareHp, resolveStalemate } from './stalemateResolve.ts';
import { makeState } from './testkit.ts';

void test('compareHp picks the healthier side', () => {
  assert.equal(compareHp(makeState({ hp0: 12, hp1: 7 })), 0);
  assert.equal(compareHp(makeState({ hp0: 7, hp1: 12 })), 1);
});

void test('compareHp calls equal HP a draw', () => {
  assert.equal(compareHp(makeState({ hp0: 9, hp1: 9 })), 'draw');
  assert.equal(compareHp(makeState({ hp0: 0, hp1: 0 })), 'draw');
});

void test('resolveStalemate finalizes the duel with the HP verdict', () => {
  const state = makeState({ hp0: 15, hp1: 4 });
  const next = resolveStalemate(state);
  assert.equal(next.phase, 'RESOLVED');
  assert.equal(next.winner, 0);
  assert.ok(next.log.some((entry) => entry.text.startsWith('RESOLVED')));
  // Input state is not mutated.
  assert.equal(state.phase, 'ACTIVE');
  assert.equal(state.winner, null);
});

void test('resolveStalemate on a dead-even board is a draw', () => {
  const next = resolveStalemate(makeState({ hp0: 6, hp1: 6 }));
  assert.equal(next.winner, 'draw');
  assert.ok(next.log.some((entry) => entry.text.startsWith('STALEMATE')));
});