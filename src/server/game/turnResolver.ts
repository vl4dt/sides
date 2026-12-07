// Duel turn resolver — the single source of truth for card effects.
// Pure functions: (state, choice) → new state. Redis is I/O only.

import type {
  Card,
  DuelOutcome,
  DuelSide,
  DuelState,
  LogEntry,
} from '../../shared/game';
import { createRng, type Rng } from './rng.ts';
import { dealOpeningHand, refillHand } from './cards.ts';

export const START_HP = 20;
export const BLOCK_CAP = 15;
export const MEND_CAP = 20;
export const FEINT_BONUS = 2;
export const TRICK_DAMAGE = 1;
export const GUARD_COUNTER_DAMAGE = 1;
export const DRAIN_AMOUNT = 2;
export const MEND_AMOUNT = 2;
export const DEFAULT_TURN_MINUTES = 120;

export type PlayOptions = {
  /** Epoch ms "now"; used to set the next turn deadline. */
  now?: number;
  /** Turn timer length; defaults to 120 minutes. */
  turnMinutes?: number;
};

export const otherSide = (sides: readonly [DuelSide, DuelSide], side: 0 | 1): DuelSide =>
  side === 0 ? sides[1] : sides[0];

export const isOver = (state: DuelState): boolean => state.phase === 'RESOLVED';

const cloneSide = (side: DuelSide): DuelSide => ({
  ...side,
  hand: side.hand.map((card) => ({ ...card })),
});

const cloneState = (state: DuelState): DuelState => ({
  ...state,
  sides: [cloneSide(state.sides[0]), cloneSide(state.sides[1])],
  log: state.log.map((entry) => ({ ...entry })),
});

const appendLog = (state: DuelState, entry: Omit<LogEntry, 'n'>): void => {
  state.log.push({ ...entry, n: state.log.length + 1 });
};

/** Applies `amount` damage to a side; block absorbs first. Returns HP delta. */
const dealDamage = (target: DuelSide, amount: number): number => {
  const absorbed = Math.min(target.block, amount);
  target.block -= absorbed;
  const dealt = amount - absorbed;
  target.hp -= dealt;
  return dealt;
};

const describeStrike = (card: Card, bonus: number, target: DuelSide, before: number): string => {
  const dmg = card.power + bonus;
  const dealt = dealDamage(target, dmg);
  const absorbed = dmg - dealt;
  const after = target.block;
  if (absorbed === 0) {
    return `−${String(dealt)} HP`;
  }
  if (dealt === 0) {
    return `fully blocked (−${String(absorbed)} absorbed, block ${String(before)}→${String(after)})`;
  }
  return `block ${String(before)}→${String(after)}, −${String(dealt)} HP`;
};

const describeGuard = (me: DuelSide, enemy: DuelSide, card: Card): string => {
  const before = me.block;
  me.block = Math.min(BLOCK_CAP, me.block + card.power);
  const gained = me.block - before;
  dealDamage(enemy, GUARD_COUNTER_DAMAGE);
  return `block +${String(gained)} (now ${String(me.block)}), counter −${String(GUARD_COUNTER_DAMAGE)}`;
};

const describeTrick = (
  me: DuelSide,
  enemy: DuelSide,
  card: Card
): string => {
  dealDamage(enemy, TRICK_DAMAGE);
  const effect = card.effect;
  if (effect === undefined) {
    return `${String(TRICK_DAMAGE)} dmg`;
  }
  if (effect === 'DRAIN') {
    const before = enemy.block;
    enemy.block = Math.max(0, enemy.block - DRAIN_AMOUNT);
    return `drain ${String(before - enemy.block)} → foe block ${String(enemy.block)}; ${String(TRICK_DAMAGE)} dmg`;
  }
  if (effect === 'MEND') {
    const before = me.hp;
    me.hp = Math.min(MEND_CAP, me.hp + MEND_AMOUNT);
    return `mend +${String(me.hp - before)} (${String(me.hp)}/${String(MEND_CAP)}); ${String(TRICK_DAMAGE)} dmg`;
  }
  me.feint = true;
  return `feint armed (+${String(FEINT_BONUS)} next STRIKE); ${String(TRICK_DAMAGE)} dmg`;
};

const stampKo = (state: DuelState, winner: 0 | 1): void => {
  const champion = state.sides[winner];
  appendLog(state, {
    actor: 'sys',
    text: `KO — ${champion.name} stands at ${String(champion.hp)} HP`,
  });
};

/** Builds a fresh duel: seeded coin flip, seeded hands, opening log line. */
export const createDuel = (opts: {
  matchId: string;
  seed: string;
  date: string;
  a: { userId: string | null; camp: 'A' | 'B' | null; name: string };
  b: { userId: string | null; camp: 'A' | 'B' | null; name: string };
  /** Camp that won the vote majority; its duellists draw the boon card. */
  majority?: 'A' | 'B' | null;
}): DuelState => {
  const rng = createRng(`${opts.seed}:${opts.matchId}`);
  const firstMover = rng.coin();
  const dealFor = (camp: 'A' | 'B' | null): Card[] =>
    dealOpeningHand(rng, { boon: camp !== null && camp === opts.majority });
  const sides: [DuelSide, DuelSide] = [
    {
      userId: opts.a.userId,
      camp: opts.a.camp,
      hp: START_HP,
      block: 0,
      hand: dealFor(opts.a.camp),
      feint: false,
      name: opts.a.name,
    },
    {
      userId: opts.b.userId,
      camp: opts.b.camp,
      hp: START_HP,
      block: 0,
      hand: dealFor(opts.b.camp),
      feint: false,
      name: opts.b.name,
    },
  ];
  const state: DuelState = {
    matchId: opts.matchId,
    seed: opts.seed,
    date: opts.date,
    sides,
    firstMover,
    turn: firstMover,
    turnCount: 0,
    turnDueAt: null,
    log: [
      {
        n: 1,
        actor: 'sys',
        text: `— ${sides[firstMover].name} opens (coin flip) —`,
      },
    ],
    phase: 'ACTIVE',
    winner: null,
  };
  return state;
};

/**
 * Resolves one card play. Pure: returns a new state; the input is untouched.
 * Throws on illegal plays (resolved duel, bad hand index).
 */
export const applyPlay = (
  state: DuelState,
  cardIndex: number,
  opts: PlayOptions = {}
): DuelState => {
  if (isOver(state)) {
    throw new Error('applyPlay: duel already resolved');
  }
  if (
    !Number.isInteger(cardIndex) ||
    cardIndex < 0 ||
    cardIndex >= state.sides[state.turn].hand.length
  ) {
    throw new Error(`applyPlay: bad card index ${String(cardIndex)}`);
  }

  const next = cloneState(state);
  const actor: 0 | 1 = next.turn;
  const me = next.sides[actor];
  const enemy = otherSide(next.sides, actor);

  const card = me.hand[cardIndex];
  if (card === undefined) {
    throw new Error(`applyPlay: card ${String(cardIndex)} missing`);
  }
  me.hand.splice(cardIndex, 1);

  const refillRng: Rng = createRng(`${next.seed}:${next.matchId}:r${String(next.turnCount)}`);
  const refilled = refillHand(me.hand, refillRng);
  me.hand = refilled;

  let text: string;
  if (card.type === 'STRIKE') {
    const bonus = me.feint ? FEINT_BONUS : 0;
    me.feint = false;
    const before = enemy.block;
    text = describeStrike(card, bonus, enemy, before);
    if (bonus > 0) {
      text = `feint! ${text}`;
    }
  } else if (card.type === 'GUARD') {
    text = describeGuard(me, enemy, card);
  } else {
    text = describeTrick(me, enemy, card);
  }

  appendLog(next, {
    actor,
    cardName: card.name,
    cardType: card.type,
    power: card.power,
    text,
  });

  if (enemy.hp <= 0) {
    next.phase = 'RESOLVED';
    next.winner = actor;
    stampKo(next, actor);
    return next;
  }

  next.turn = actor === 0 ? 1 : 0;
  next.turnCount = state.turnCount + 1;
  if (opts.now !== undefined) {
    const minutes = opts.turnMinutes ?? DEFAULT_TURN_MINUTES;
    next.turnDueAt = opts.now + minutes * 60_000;
  }
  return next;
};

/** Timeout auto-play: cheapest legal card (lowest power; tie → first in hand). */
export const autoPlayIndex = (state: DuelState): number => {
  const hand = state.sides[state.turn].hand;
  let best = 0;
  for (let i = 1; i < hand.length; i += 1) {
    const candidate = hand[i];
    const current = hand[best];
    if (candidate === undefined || current === undefined) {
      continue;
    }
    if (candidate.power < current.power) {
      best = i;
    }
  }
  return best;
};

/**
 * Resolves every pending side until the duel ends or a human turn is reached.
 * Used to auto-play timed-out turns and to run Wildling moves synchronously.
 * Returns the number of plays made.
 */
export const resolveUntilHumanTurn = (
  state: DuelState,
  chooseForWildling: (state: DuelState, side: 0 | 1) => number,
  opts: PlayOptions = {}
): { state: DuelState; plays: number } => {
  let current = state;
  let plays = 0;
  while (current.phase === 'ACTIVE') {
    const side = current.turn;
    const isWildling = current.sides[side].userId === null;
    if (!isWildling) {
      break;
    }
    const idx = chooseForWildling(current, side);
    current = applyPlay(current, idx, opts);
    plays += 1;
  }
  return { state: current, plays };
};

/** Finalizes a duel with a non-KO outcome (stalemate or forfeit). */
export const finalizeDuel = (state: DuelState, outcome: DuelOutcome): DuelState => {
  const next = cloneState(state);
  next.phase = 'RESOLVED';
  next.winner = outcome;
  if (outcome === 'draw') {
    appendLog(next, { actor: 'sys', text: 'STALEMATE — both camps hold the line' });
  } else {
    const champ = next.sides[outcome];
    appendLog(next, {
      actor: 'sys',
      text: `RESOLVED — ${champ.name} holds higher HP (${String(champ.hp)})`,
    });
  }
  return next;
};