// Throwaway balance sim: Wildling AI vs human-like strategies.
// Run: node --experimental-strip-types --no-warnings=ExperimentalWarning sim-wildling.ts

import type { Card, DuelState } from './src/shared/game.ts';
import { createDuel, applyPlay, START_HP } from './src/server/game/turnResolver.ts';
import { chooseWildlingCard } from './src/server/game/wildlingAI.ts';

type Strategy = (state: DuelState, side: 0 | 1) => number;

const byType = (hand: readonly Card[], type: Card['type']): number[] =>
  hand.flatMap((c, i) => (c.type === type ? [i] : []));

const highest = (hand: readonly Card[], idxs: readonly number[]): number => {
  let best = idxs[0] ?? 0;
  for (const i of idxs) {
    const a = hand[i];
    const b = hand[best];
    if (a !== undefined && b !== undefined && a.power > b.power) best = i;
  }
  return best;
};

const lowest = (hand: readonly Card[], idxs: readonly number[]): number => {
  let best = idxs[0] ?? 0;
  for (const i of idxs) {
    const a = hand[i];
    const b = hand[best];
    if (a !== undefined && b !== undefined && a.power < b.power) best = i;
  }
  return best;
};

const enemyThreat = (state: DuelState, side: 0 | 1): number => {
  const enemy = state.sides[side === 0 ? 1 : 0];
  let max = 0;
  for (const c of enemy.hand) {
    if (c.type === 'STRIKE' && c.power > max) max = c.power;
  }
  return max;
};

// A human who blocks when in danger but otherwise swings big.
const aggressive: Strategy = (state, side) => {
  const me = state.sides[side];
  const threat = enemyThreat(state, side);
  const guards = byType(me.hand, 'GUARD');
  if (me.hp - threat <= 4 && guards.length > 0) return highest(me.hand, guards);
  const strikes = byType(me.hand, 'STRIKE');
  if (strikes.length > 0) return highest(me.hand, strikes);
  if (guards.length > 0) return highest(me.hand, guards);
  return 0;
};

// A human who guards a lot, strikes occasionally.
const turtle: Strategy = (state, side) => {
  const me = state.sides[side];
  const threat = enemyThreat(state, side);
  const guards = byType(me.hand, 'GUARD');
  const strikes = byType(me.hand, 'STRIKE');
  if (me.hp - threat <= 2 && guards.length > 0) return highest(me.hand, guards);
  if (me.block === 0 && guards.length > 0 && Math.random() < 0.6) {
    return highest(me.hand, guards);
  }
  if (strikes.length > 0) return highest(me.hand, strikes);
  if (guards.length > 0) return lowest(me.hand, guards);
  return 0;
};

// A casual human: swings the biggest card they see, guards only when dying.
const casual: Strategy = (state, side) => {
  const me = state.sides[side];
  const threat = enemyThreat(state, side);
  if (me.hp - threat <= 0) {
    const guards = byType(me.hand, 'GUARD');
    if (guards.length > 0) return highest(me.hand, guards);
  }
  let best = 0;
  for (let i = 0; i < me.hand.length; i += 1) {
    const c = me.hand[i];
    const b = me.hand[best];
    if (c !== undefined && b !== undefined && c.power > b.power) best = i;
  }
  return best;
};

// Random clicker.
const random: Strategy = (state, side) => {
  const n = state.sides[side].hand.length;
  return n === 0 ? 0 : Math.floor(Math.random() * n);
};

const alwaysFirst: Strategy = () => 0;

const runDuel = (human: Strategy, seedNum: number): 'human' | 'wildling' | 'draw' => {
  const seed = `sim-${String(seedNum)}`;
  const humanMajority = seedNum % 2 === 0;
  const state = createDuel({
    matchId: `m${String(seedNum)}`,
    seed,
    date: '2026-12-13',
    a: { userId: 'human', camp: 'A', name: 'Human' },
    b: { userId: null, camp: null, name: 'Wildling' },
    majority: humanMajority ? 'A' : 'B',
  });
  let current = state;
  for (let plays = 0; plays < 300 && current.phase === 'ACTIVE'; plays += 1) {
    const side = current.turn;
    const idx =
      current.sides[side].userId === null
        ? chooseWildlingCard(current, side)
        : human(current, side);
    current = applyPlay(current, idx);
  }
  if (current.phase === 'ACTIVE') {
    // stalemate by HP comparison, like the 21:00 settle
    const [a, b] = current.sides;
    if (a.hp > b.hp) return 'human';
    if (b.hp > a.hp) return 'wildling';
    return 'draw';
  }
  return current.winner === 0 ? 'human' : current.winner === 1 ? 'wildling' : 'draw';
};

const N = 3000;
for (const [name, strat] of [
  ['aggressive (blocks in danger, swings big)', aggressive],
  ['turtle (guards often)', turtle],
  ['casual (biggest card, guards when lethal)', casual],
  ['random clicker', random],
  ['always-first-card', alwaysFirst],
] as [string, Strategy][]) {
  let h = 0;
  let w = 0;
  let d = 0;
  for (let i = 0; i < N; i += 1) {
    const r = runDuel(strat, i);
    if (r === 'human') h += 1;
    else if (r === 'wildling') w += 1;
    else d += 1;
  }
  const pct = (x: number) => `${String(Math.round((x / N) * 100))}%`;
  console.log(
    `${name.padEnd(44)} human ${pct(h)}  wildling ${pct(w)}  draw ${pct(d)}`
  );
}
console.log(`(START_HP=${START_HP})`);
