import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  applyDuelResultToRecord,
  emptyPlayerRecord,
  previousDateKey,
  seasonIdForDate,
  warDeltaForChallenge,
  warDeltaForDuel,
} from './scoring.ts';

void test('win scores +3 for the winner camp, 0 for the loser', () => {
  assert.deepEqual(warDeltaForDuel(0, ['A', 'B']), { a: 3, b: 0 });
  assert.deepEqual(warDeltaForDuel(1, ['A', 'B']), { a: 0, b: 3 });
});

void test('minority pressure: the smaller camp wins +4', () => {
  // A is the minority (1 voter vs 5).
  assert.deepEqual(warDeltaForDuel(0, ['A', 'B'], { a: 1, b: 5 }), { a: 4, b: 0 });
  // B is the minority.
  assert.deepEqual(warDeltaForDuel(1, ['A', 'B'], { a: 5, b: 1 }), { a: 0, b: 4 });
  // Equal sizes: plain +3.
  assert.deepEqual(warDeltaForDuel(0, ['A', 'B'], { a: 2, b: 2 }), { a: 3, b: 0 });
  // Majority win stays +3.
  assert.deepEqual(warDeltaForDuel(1, ['A', 'B'], { a: 2, b: 5 }), { a: 0, b: 3 });
});

void test('wildling bounty ignores minority weighting', () => {
  // Beating a Wildling pays the +5 bounty even as the minority camp.
  assert.deepEqual(warDeltaForDuel(0, ['A', null], { a: 1, b: 5 }), { a: 5, b: 0 });
});

void test('challenge wins pay +2, or +3 for a minority camp', () => {
  assert.deepEqual(warDeltaForChallenge('A', false), { a: 2, b: 0 });
  assert.deepEqual(warDeltaForChallenge('B', false), { a: 0, b: 2 });
  assert.deepEqual(warDeltaForChallenge('A', true), { a: 3, b: 0 });
  assert.deepEqual(warDeltaForChallenge('B', true), { a: 0, b: 3 });
});

void test('draw scores +1 to each camp', () => {
  assert.deepEqual(warDeltaForDuel('draw', ['A', 'B']), { a: 1, b: 1 });
});

void test('wildling wins score nothing; human tops pay the +5 bounty', () => {
  assert.deepEqual(warDeltaForDuel(1, ['A', null]), { a: 0, b: 0 }); // wildling won
  assert.deepEqual(warDeltaForDuel(0, ['A', null]), { a: 5, b: 0 }); // bounty
  assert.deepEqual(warDeltaForDuel(1, [null, 'B']), { a: 0, b: 5 }); // bounty
  assert.deepEqual(warDeltaForDuel('draw', ['A', null]), { a: 1, b: 0 });
});

void test('previousDateKey crosses month and year boundaries', () => {
  assert.equal(previousDateKey('2026-12-08'), '2026-12-07');
  assert.equal(previousDateKey('2026-01-01'), '2025-12-31');
  assert.equal(previousDateKey('2024-03-01'), '2024-02-29'); // leap year
});

void test('seasonIdForDate follows ISO weeks (Monday start)', () => {
  assert.equal(seasonIdForDate('2026-01-01'), '2026-W01'); // Thursday
  assert.equal(seasonIdForDate('2026-12-06'), '2026-W49'); // Sunday
  assert.equal(seasonIdForDate('2026-12-07'), '2026-W50'); // next Monday
  assert.equal(seasonIdForDate('2026-12-08'), '2026-W50');
  assert.equal(seasonIdForDate('2027-01-01'), '2026-W53'); // long-year Friday
  assert.equal(seasonIdForDate('2027-01-04'), '2027-W01'); // new Monday
});

void test('season rolls over exactly at the week boundary', () => {
  assert.notEqual(seasonIdForDate('2026-12-13'), seasonIdForDate('2026-12-14'));
  assert.equal(seasonIdForDate('2026-12-14'), seasonIdForDate('2026-12-20'));
});

void test('win adds a trophy', () => {
  const rec = applyDuelResultToRecord(emptyPlayerRecord(), {
    won: true,
    playedCard: true,
    date: '2026-12-08',
  });
  assert.equal(rec.trophies, 1);
  assert.equal(rec.streak, 1);
  assert.equal(rec.lastBattleDate, '2026-12-08');
});

void test('loss with a submitted card keeps the streak chain', () => {
  let rec = emptyPlayerRecord();
  rec = applyDuelResultToRecord(rec, { won: true, playedCard: true, date: '2026-12-08' });
  rec = applyDuelResultToRecord(rec, { won: false, playedCard: true, date: '2026-12-09' });
  assert.equal(rec.trophies, 1);
  assert.equal(rec.streak, 2);
});

void test('streak resets after a missed battle day', () => {
  let rec = emptyPlayerRecord();
  rec = applyDuelResultToRecord(rec, { won: true, playedCard: true, date: '2026-12-08' });
  rec = applyDuelResultToRecord(rec, { won: true, playedCard: true, date: '2026-12-09' });
  assert.equal(rec.streak, 2);
  // Gap: nothing on 12-10, play on 12-11.
  rec = applyDuelResultToRecord(rec, { won: false, playedCard: true, date: '2026-12-11' });
  assert.equal(rec.streak, 1);
});

void test('a no-show day zeroes the streak without burning trophies', () => {
  let rec = emptyPlayerRecord();
  rec = applyDuelResultToRecord(rec, { won: true, playedCard: true, date: '2026-12-08' });
  rec = applyDuelResultToRecord(rec, { won: false, playedCard: false, date: '2026-12-09' });
  assert.equal(rec.trophies, 1);
  assert.equal(rec.streak, 0);
  // Next day's play restarts the chain at 1 (yesterday ≠ lastBattleDate).
  rec = applyDuelResultToRecord(rec, { won: false, playedCard: true, date: '2026-12-10' });
  assert.equal(rec.streak, 1);
});

void test('records are immutable values', () => {
  const base = emptyPlayerRecord();
  const next = applyDuelResultToRecord(base, { won: true, playedCard: true, date: '2026-12-08' });
  assert.equal(base.trophies, 0);
  assert.equal(base.streak, 0);
  assert.equal(next !== base, true);
});