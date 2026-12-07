// Scoring, seasons, and player records (spec §6.5, §8).
// War meter: +3 win / +1 draw / 0 loss per duel, scored per camp.
// Wildling bounty: a human who tops a Wildling pays +5 instead of +3.
// Minority pressure (v2.1): a win by the camp with FEWER voters pays +4 —
// the outnumbered side swings the war harder, so small armies matter.
// Challenges (v2.1): a cross-camp challenge win pays +2 (+3 if the winner's
// camp is the minority) — duelling for your camp is always worth it.

import type { CampId, DuelOutcome } from '../../shared/game';

export type WarDelta = { a: number; b: number };

export const MINORITY_WIN = 4;
export const CHALLENGE_WIN = 2;
export const CHALLENGE_MINORITY_WIN = 3;
export const WILDLING_BOUNTY = 5;

export const warDeltaForDuel = (
  winner: DuelOutcome,
  camps: readonly (CampId | null)[],
  sizes?: { a: number; b: number }
): WarDelta => {
  const delta: WarDelta = { a: 0, b: 0 };
  const add = (camp: CampId | null, amount: number): void => {
    if (camp === 'A') {
      delta.a += amount;
    } else if (camp === 'B') {
      delta.b += amount;
    }
  };
  if (winner === 'draw') {
    for (const camp of camps) {
      add(camp, 1);
    }
    return delta;
  }
  const winnerCamp = camps[winner];
  if (winnerCamp !== undefined) {
    const loserCamp = camps[winner === 0 ? 1 : 0];
    let amount = 3;
    if (loserCamp !== null && sizes !== undefined) {
      // Minority pressure: fewer voters, harder swings. Wildling bounty wins.
      const winnerSize = winnerCamp === 'A' ? sizes.a : sizes.b;
      const loserSize = loserCamp === 'A' ? sizes.a : sizes.b;
      if (winnerSize < loserSize) {
        amount = MINORITY_WIN;
      }
    }
    add(winnerCamp, loserCamp === null ? WILDLING_BOUNTY : amount);
  }
  return delta;
};

/** War movement for a resolved cross-camp challenge duel. */
export const warDeltaForChallenge = (
  winnerCamp: CampId,
  minority: boolean
): WarDelta => {
  const amount = minority ? CHALLENGE_MINORITY_WIN : CHALLENGE_WIN;
  return winnerCamp === 'A' ? { a: amount, b: 0 } : { a: 0, b: amount };
};

const MS_PER_DAY = 86_400_000;

const parseDate = (date: string): Date => {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`scoring: invalid date key ${date}`);
  }
  return parsed;
};

/** The date key one day before `date` (YYYY-MM-DD). */
export const previousDateKey = (date: string): string => {
  const parsed = parseDate(date);
  return new Date(parsed.getTime() - MS_PER_DAY).toISOString().slice(0, 10);
};

/**
 * ISO-8601 week id (Monday-start) for a date key: e.g. "2026-W50".
 * Seasons are these 7-day blocks; a new season simply mints a new war hash.
 */
export const seasonIdForDate = (date: string): string => {
  const parsed = parseDate(date);
  const dayOfWeek = (parsed.getUTCDay() + 6) % 7; // Monday = 0
  const thursday = new Date(parsed);
  thursday.setUTCDate(parsed.getUTCDate() - dayOfWeek + 3);
  const year = thursday.getUTCFullYear();
  const yearStart = Date.UTC(year, 0, 1);
  const week = 1 + Math.floor((thursday.getTime() - yearStart) / MS_PER_DAY / 7);
  return `${String(year)}-W${String(week).padStart(2, '0')}`;
};

export type PlayerRecord = {
  trophies: number;
  streak: number;
  lastBattleDate: string | null;
};

export const emptyPlayerRecord = (): PlayerRecord => ({
  trophies: 0,
  streak: 0,
  lastBattleDate: null,
});

/**
 * Applies a duel outcome to a player's record.
 * - Win: +1 trophy.
 * - Streak: consecutive battle days with ≥1 submitted card; any gap or a
 *   no-show day resets it.
 */
export const applyDuelResultToRecord = (
  record: PlayerRecord,
  opts: { won: boolean; playedCard: boolean; date: string }
): PlayerRecord => {
  const trophies = record.trophies + (opts.won ? 1 : 0);
  if (!opts.playedCard) {
    return { trophies, streak: 0, lastBattleDate: record.lastBattleDate };
  }
  const continued = record.lastBattleDate !== null && record.lastBattleDate === previousDateKey(opts.date);
  const streak = continued ? record.streak + 1 : 1;
  return { trophies, streak, lastBattleDate: opts.date };
};