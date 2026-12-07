// Lifecycle orchestration: the daily loop (spec §3) wired to Redis + Reddit.
// Pure game logic lives in ../game/*; this module is I/O only.

import { context, reddit } from '@devvit/web/server';
import { isT3 } from '@devvit/shared-types/tid.js';
import type {
  BattlePostData,
  CampId,
  ChallengeRecord,
  DuelState,
  LogEntry,
  PollPostData,
} from '../../shared/game';
import { chooseWildlingCard } from '../game/wildlingAI.ts';
import type { DuelPlan } from '../game/matchmaking.ts';
import { planDuels } from '../game/matchmaking.ts';
import { daySeed } from '../game/rng.ts';
import {
  applyDuelResultToRecord,
  seasonIdForDate,
  warDeltaForChallenge,
  warDeltaForDuel,
} from '../game/scoring.ts';
import { resolveStalemate } from '../game/stalemateResolve.ts';
import {
  applyPlay,
  autoPlayIndex,
  createDuel,
  isOver,
} from '../game/turnResolver.ts';
import { contentForDate } from './content.ts';
import { addDays, countCloseMs, dateKeyOf, monthDayLabel } from './time.ts';
import * as store from './store.ts';

// ---- shared context helpers ----

const todayKey = (): string => dateKeyOf(Date.now());

const subredditSeedPart = (): string => context.subredditId;

const displayNameFor = async (userId: string | null): Promise<string> => {
  if (userId === null) {
    return 'Wildling';
  }
  const player = await store.getPlayer(userId);
  if (player.name !== null) {
    return player.name;
  }
  return `Duellist ${userId.slice(0, 4)}`;
};

const stampDeadline = (state: DuelState, nowMs: number, turnMinutes: number): DuelState => ({
  ...state,
  turnDueAt: state.phase === 'ACTIVE' ? nowMs + turnMinutes * 60_000 : null,
});

const playedBy = (state: DuelState, side: 0 | 1): boolean =>
  state.log.some((entry: LogEntry) => entry.actor === side);

// ---- THE PUBLISH (21:00) — open tomorrow's poll ----

export const openPollPost = async (battleDate: string): Promise<string> => {
  const existing = await store.getPollPostId(battleDate);
  if (existing !== undefined) {
    return existing;
  }
  const content = (await store.getContentOverride(battleDate)) ?? contentForDate(battleDate);
  const closesAt = countCloseMs(battleDate);
  const postData: PollPostData = {
    kind: 'poll',
    date: battleDate,
    phase: 'POLL_OPEN',
    question: content.question,
    optA: content.optA,
    optB: content.optB,
    nameA: content.nameA,
    nameB: content.nameB,
    closesAt,
  };
  const post = await reddit.submitCustomPost({
    title: `SIDES — ${monthDayLabel(battleDate)} Poll: ${content.question}`,
    entry: 'poll',
    postData,
  });
  await store.setPollPostId(battleDate, post.id);
  await store.savePollPostData(battleDate, postData);
  await store.pollOpened(battleDate, closesAt);
  return post.id;
};

// Playtest helper: the latest date on the sim calendar that already has
// data. Playtest cycles drift ahead of the real clock (each resolve publishes
// the next day), so follow the sim chain instead of today.
export const latestSimDay = async (span = 14): Promise<string | null> => {
  let latest: string | null = null;
  for (let i = 0; i <= span; i += 1) {
    const date = addDays(dateKeyOf(Date.now()), i);
    const [pollId, battleId, plan] = await Promise.all([
      store.getPollPostId(date),
      store.getBattlePostId(date),
      store.getPlan(date),
    ]);
    if (pollId !== undefined || battleId !== undefined || plan !== null) {
      latest = date;
    }
  }
  return latest;
};

// Playtest helper: open the poll for the day after the latest sim day.
// A fresh install (no data at all) falls back to the real calendar.
export const openSimAwarePoll = async (): Promise<{
  date: string;
  postId: string;
  caughtUp: boolean;
}> => {
  const latest = await latestSimDay();
  if (latest === null) {
    const from = dateKeyOf(Date.now());
    const battleDate = Date.now() < countCloseMs(from) ? from : addDays(from, 1);
    return { date: battleDate, postId: await openPollPost(battleDate), caughtUp: false };
  }
  const target = addDays(latest, 1);
  return { date: target, postId: await openPollPost(target), caughtUp: true };
};

// ---- THE COUNT (09:00) — tally, mint camps, deal duels ----

export const runCount = async (
  nowMs: number,
  dateOverride?: string
): Promise<{ date: string; duels: number }> => {
  // The caller owns the date: the scheduler counts today, the lazy /api/state
  // path counts the poll post it was invoked from (which may be an older day).
  const date = dateOverride ?? todayKey();
  const existingPlan = await store.getPlan(date);
  if (existingPlan !== null) {
    return { date, duels: existingPlan.length };
  }
  const content = (await store.getContentOverride(date)) ?? contentForDate(date);

  const voterIds = await store.getVoterIds(date);
  const campA: string[] = [];
  const campB: string[] = [];
  const roster: Record<string, string> = {};
  for (const userId of voterIds) {
    const vote = await store.getVote(date, userId);
    if (vote === 'A') {
      campA.push(userId);
      roster[userId] = 'A';
      await store.setFaction(date, userId, 'A');
    } else if (vote === 'B') {
      campB.push(userId);
      roster[userId] = 'B';
      await store.setFaction(date, userId, 'B');
    }
  }
  await store.setRoster(date, roster);

  const tally = { a: campA.length, b: campB.length };
  await store.saveTally(date, tally.a, tally.b);
  const switches = await store.getSwitches(date);

  // Majority Rally: the bigger camp banks +1 war point the moment the count
  // runs, so the vote itself carries weight beyond who ends up duelling.
  const majority: 'A' | 'B' | null =
    tally.a > tally.b ? 'A' : tally.b > tally.a ? 'B' : null;
  if (majority !== null) {
    await store.addWar(
      seasonIdForDate(date),
      majority === 'A' ? { a: 1, b: 0 } : { a: 0, b: 1 }
    );
  }

  const seed = daySeed(date, subredditSeedPart());
  const plans = planDuels(campA, campB, seed);
  await store.savePlan(date, plans);

  const turnMinutes = await store.getTurnMinutes();
  let wildlingCount = 0;
  for (const plan of plans) {
    const aName =
      plan.sideA === null
        ? `Wildling #${String((wildlingCount += 1))}`
        : await displayNameFor(plan.sideA);
    const bName =
      plan.sideB === null
        ? `Wildling #${String((wildlingCount += 1))}`
        : await displayNameFor(plan.sideB);
    const duel = createSeededDuel(plan, seed, date, aName, bName, majority);
    // Wildlings move immediately; humans get a fresh deadline when it's their turn.
    let state = resolveWildlingRuns(duel);
    if (!isOver(state) && state.sides[state.turn].userId !== null) {
      state = stampDeadline(state, nowMs, turnMinutes);
    }
    await store.saveDuel(date, state);
    if (plan.sideA !== null) {
      await store.setPlayerMatch(date, plan.sideA, plan.matchId);
    }
    if (plan.sideB !== null) {
      await store.setPlayerMatch(date, plan.sideB, plan.matchId);
    }
  }

  // Poll post flips to THE COUNT.
  const pollPostId = await store.getPollPostId(date);
  if (pollPostId !== undefined) {
    const pollData: PollPostData = {
      kind: 'poll',
      date,
      phase: 'COUNT',
      question: content.question,
      optA: content.optA,
      optB: content.optB,
      nameA: content.nameA,
      nameB: content.nameB,
      closesAt: countCloseMs(date),
      tallyA: tally.a,
      tallyB: tally.b,
      switches,
    };
    await store.savePollPostData(date, pollData);
    if (isT3(pollPostId)) {
      const post = await reddit.getPostById(pollPostId);
      await post.setPostData(pollData);
    }
  }

  // Battle post goes live.
  const war = await store.getWar(seasonIdForDate(date));
  const lastWinner = await store.getLastSeasonWinner();
  const battlePostData: BattlePostData = {
    kind: 'battle',
    date,
    phase: 'BATTLE',
    warA: war.a,
    warB: war.b,
    sizeA: campA.length,
    sizeB: campB.length,
    nameA: content.nameA,
    nameB: content.nameB,
    pollPostId,
    ...(majority === null ? {} : { majority }),
    ...(lastWinner === null ? {} : { lastSeasonWinner: lastWinner.winnerCamp }),
  };
  const battlePost = await reddit.submitCustomPost({
    title: `SIDES — ${monthDayLabel(date)} Battle Day: ${content.nameA} vs ${content.nameB}`,
    entry: 'battle',
    postData: battlePostData,
  });
  await store.setBattlePostId(date, battlePost.id);
  await store.saveBattlePostData(date, battlePostData);

  return { date, duels: plans.length };
};

const createSeededDuel = (
  plan: DuelPlan,
  seed: string,
  date: string,
  aName: string,
  bName: string,
  majority: 'A' | 'B' | null
): DuelState =>
  createDuel({
    matchId: plan.matchId,
    seed,
    date,
    a: { userId: plan.sideA, camp: plan.sideA === null ? null : 'A', name: aName },
    b: { userId: plan.sideB, camp: plan.sideB === null ? null : 'B', name: bName },
    majority,
  });

/** Plays every consecutive Wildling turn until a human is up or the duel ends. */
const resolveWildlingRuns = (state: DuelState): DuelState => {
  let current = state;
  while (current.phase === 'ACTIVE' && current.sides[current.turn].userId === null) {
    current = applyPlay(current, chooseWildlingCard(current, current.turn));
  }
  return current;
};

// ---- lazy enforcement (read path + play path) ----

/**
 * Advances a duel until a human must act: wildling turns play immediately,
 * expired human deadlines auto-play the cheapest card.
 */
export const enforceDuel = async (
  state: DuelState,
  nowMs: number
): Promise<{ state: DuelState; changed: boolean }> => {
  let current = state;
  let changed = false;
  const turnMinutes = await store.getTurnMinutes();
  while (current.phase === 'ACTIVE') {
    const side = current.sides[current.turn];
    const timedOut =
      side.userId !== null &&
      current.turnDueAt !== null &&
      nowMs > current.turnDueAt;
    if (side.userId === null) {
      current = applyPlay(current, chooseWildlingCard(current, current.turn));
      changed = true;
      continue;
    }
    if (timedOut) {
      current = applyPlay(current, autoPlayIndex(current), {
        now: nowMs,
        turnMinutes,
      });
      changed = true;
      continue;
    }
    break;
  }
  return { state: current, changed };
};

// ---- settlement (war meter, trophies, streaks) ----

/** Scores every resolved-but-unsettled duel of the day. Idempotent. */
export const settleDuels = async (date: string): Promise<number> => {
  const plans = await store.getPlan(date);
  if (plans === null) {
    return 0;
  }
  const seasonId = seasonIdForDate(date);
  let settledCount = 0;
  for (const plan of plans) {
    if (await store.isSettled(date, plan.matchId)) {
      continue;
    }
    const duel = await store.getDuel(date, plan.matchId);
    if (duel === null || !isOver(duel)) {
      continue;
    }
    const winner = duel.winner;
    if (winner === null) {
      continue;
    }
    const camps: (CampId | null)[] = [duel.sides[0].camp, duel.sides[1].camp];
    const tally = await store.getTally(date);
    const delta = warDeltaForDuel(winner, camps, { a: tally.a, b: tally.b });
    await store.addWar(seasonId, delta);
    for (const side of [0, 1] as const) {
      const userId = duel.sides[side].userId;
      if (userId === null) {
        continue;
      }
      const won = winner === side;
      const record = await store.getPlayer(userId);
      const updated = applyDuelResultToRecord(record, {
        won,
        playedCard: playedBy(duel, side),
        date,
      });
      await store.savePlayer(userId, { ...updated, name: record.name });
      if (won) {
        await store.addTrophiesGlobal(userId, 1);
      }
    }
    await store.markSettled(date, plan.matchId);
    settledCount += 1;
  }
  return settledCount;
};

// ---- cross-camp challenges (v2.1) ----
// Survivors of the daily duels may challenge a surviving member of the
// OPPOSING camp to a bonus duel, same day. One challenge per player per day.
// Wildlings are never challenge targets and never join challenges.

export type ChallengeCreateResult =
  | { ok: true; challenge: ChallengeRecord }
  | { ok: false; message: string };

const opposingCamp = (camp: CampId): CampId => (camp === 'A' ? 'B' : 'A');

export const createChallenge = async (
  date: string,
  challengerId: string,
  targetUserId: string,
  nowMs: number
): Promise<ChallengeCreateResult> => {
  if (challengerId === targetUserId) {
    return { ok: false, message: 'You cannot challenge yourself' };
  }
  const myCampRaw = await store.getFaction(date, challengerId);
  const targetCampRaw = await store.getFaction(date, targetUserId);
  if (myCampRaw !== 'A' && myCampRaw !== 'B') {
    return { ok: false, message: 'You have no camp today — The Count has not minted you' };
  }
  if (targetCampRaw !== 'A' && targetCampRaw !== 'B') {
    return { ok: false, message: 'That duellist has no camp today' };
  }
  if (myCampRaw === targetCampRaw) {
    return { ok: false, message: 'You may only challenge the OPPOSING camp' };
  }

  // Survivors only: both daily duels must still be ACTIVE (nobody KO'd yet).
  const myMatch = await store.getPlayerMatch(date, challengerId);
  const targetMatch = await store.getPlayerMatch(date, targetUserId);
  if (myMatch === undefined || targetMatch === undefined) {
    return { ok: false, message: 'Both duellists must hold a daily duel' };
  }
  const myDuel = await store.getDuel(date, myMatch);
  const targetDuel = await store.getDuel(date, targetMatch);
  if (myDuel === null || myDuel.phase !== 'ACTIVE') {
    return { ok: false, message: 'You have fallen — only survivors may challenge' };
  }
  if (targetDuel === null || targetDuel.phase !== 'ACTIVE') {
    return { ok: false, message: 'That duellist has already fallen today' };
  }

  // One challenge per player per day (as either side); a target may host only
  // one challenge at a time.
  const ids = await store.getChallengeIds(date);
  for (const id of ids) {
    const rec = await store.getChallenge(date, id);
    if (rec === null) {
      continue;
    }
    if (rec.challengerId === challengerId || rec.targetId === challengerId) {
      return { ok: false, message: 'You have already exchanged challenges today' };
    }
    if (
      rec.phase === 'ACTIVE' &&
      (rec.challengerId === targetUserId || rec.targetId === targetUserId)
    ) {
      return { ok: false, message: 'That duellist is already in a challenge' };
    }
  }

  const id = `c${String(ids.length + 1)}`;
  const myPlayer = await store.getPlayer(challengerId);
  const targetPlayer = await store.getPlayer(targetUserId);
  const myName = myPlayer.name ?? `Duellist ${challengerId.slice(0, 4)}`;
  const targetName = targetPlayer.name ?? `Duellist ${targetUserId.slice(0, 4)}`;
  const tally = await store.getTally(date);
  const majority: 'A' | 'B' | null =
    tally.a > tally.b ? 'A' : tally.b > tally.a ? 'B' : null;
  const matchId = `ch-${id}`;
  const duel = createDuel({
    matchId,
    seed: `${date}:challenge:${id}`,
    date,
    a: { userId: challengerId, camp: myCampRaw, name: myName },
    b: { userId: targetUserId, camp: targetCampRaw, name: targetName },
    majority,
  });
  const turnMinutes = await store.getTurnMinutes();
  await store.saveDuel(date, stampDeadline(duel, nowMs, turnMinutes));

  const record: ChallengeRecord = {
    id,
    date,
    challengerId,
    targetId: targetUserId,
    challengerName: myName,
    targetName,
    challengerCamp: myCampRaw,
    matchId,
    phase: 'ACTIVE',
    winner: null,
    createdAt: nowMs,
    settled: false,
  };
  await store.saveChallenge(date, record);
  await store.addChallengeId(date, id);
  return { ok: true, challenge: record };
};

export type ChallengePlayResult =
  | { ok: true; duel: DuelState }
  | { ok: false; message: string };

/** Plays one card in a challenge duel; mirrors /api/play's validation. */
export const playChallenge = async (
  date: string,
  userId: string,
  challengeId: string,
  cardIndex: number,
  nowMs: number
): Promise<ChallengePlayResult> => {
  const rec = await store.getChallenge(date, challengeId);
  if (rec === null) {
    return { ok: false, message: 'No such challenge' };
  }
  if (rec.challengerId !== userId && rec.targetId !== userId) {
    return { ok: false, message: 'This challenge is not yours' };
  }
  const rawDuel = await store.getDuel(date, rec.matchId);
  if (rawDuel === null) {
    return { ok: false, message: 'Challenge duel not found' };
  }
  const enforced = await enforceDuel(rawDuel, nowMs);
  let duel = enforced.state;
  if (enforced.changed) {
    await store.saveDuel(date, duel);
  }
  if (duel.phase !== 'ACTIVE') {
    return { ok: false, message: 'The challenge is already decided' };
  }
  const mySide: 0 | 1 = duel.sides[0].userId === userId ? 0 : 1;
  if (duel.turn !== mySide) {
    return { ok: false, message: 'Not your turn' };
  }
  if (
    !Number.isInteger(cardIndex) ||
    cardIndex < 0 ||
    cardIndex >= duel.sides[mySide].hand.length
  ) {
    return { ok: false, message: 'Card out of hand' };
  }
  const turnMinutes = await store.getTurnMinutes();
  try {
    duel = applyPlay(duel, cardIndex, { now: nowMs, turnMinutes });
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'Bad play' };
  }
  await store.saveDuel(date, duel);
  if (isOver(duel)) {
    await store.saveChallenge(date, { ...rec, phase: 'RESOLVED', winner: duel.winner });
  }
  return { ok: true, duel };
};

/** Stalemates + scores every challenge of the day. Idempotent. */
export const settleChallenges = async (date: string, nowMs: number): Promise<number> => {
  const ids = await store.getChallengeIds(date);
  const tally = await store.getTally(date);
  const seasonId = seasonIdForDate(date);
  let settledCount = 0;
  for (const id of ids) {
    const rec = await store.getChallenge(date, id);
    if (rec === null || rec.settled) {
      continue;
    }
    const rawDuel = await store.getDuel(date, rec.matchId);
    if (rawDuel === null) {
      continue;
    }
    const enforced = await enforceDuel(rawDuel, nowMs);
    let duel = enforced.state;
    if (!isOver(duel)) {
      duel = resolveStalemate(duel);
    }
    await store.saveDuel(date, duel);
    const winner = duel.winner;
    if (winner === 0 || winner === 1) {
      const winnerCamp: CampId =
        winner === 0 ? rec.challengerCamp : opposingCamp(rec.challengerCamp);
      const minority =
        rec.challengerCamp === 'A' ? tally.a < tally.b : tally.b < tally.a;
      await store.addWar(seasonId, warDeltaForChallenge(winnerCamp, minority));
      const winnerId = winner === 0 ? rec.challengerId : rec.targetId;
      await store.addTrophiesGlobal(winnerId, 1);
    }
    await store.saveChallenge(date, {
      ...rec,
      phase: 'RESOLVED',
      winner: duel.winner,
      settled: true,
    });
    settledCount += 1;
  }
  return settledCount;
};

// ---- THE RESOLVE (21:00) — close the day, open tomorrow ----

export const runResolveAndPublish = async (
  nowMs: number,
  dateOverride?: string
): Promise<{ resolved: string; published: string }> => {
  const today = dateOverride ?? todayKey();

  // Recovery: settle any stale day left behind by a missed run.
  const yesterday = addDays(today, -1);
  await stalemateAndSettle(yesterday, nowMs);

  // Resolve today's duels: timeouts auto-play, then HP-compare stalemates.
  const resolved = await stalemateAndSettle(today, nowMs);

  // Flip today's battle post to RESOLVED.
  const battlePostId = await store.getBattlePostId(today);
  const war = await store.getWar(seasonIdForDate(today));
  const lastWinner = await store.getLastSeasonWinner();
  const roster = await store.getRoster(today);
  const campA = Object.values(roster).filter((c) => c === 'A').length;
  const campB = Object.values(roster).filter((c) => c === 'B').length;
  const content = (await store.getContentOverride(today)) ?? contentForDate(today);
  if (battlePostId !== undefined) {
    const majority: 'A' | 'B' | null =
      campA > campB ? 'A' : campB > campA ? 'B' : null;
    const battleData: BattlePostData = {
      kind: 'battle',
      date: today,
      phase: 'RESOLVED',
      warA: war.a,
      warB: war.b,
      sizeA: campA,
      sizeB: campB,
      nameA: content.nameA,
      nameB: content.nameB,
      ...(majority === null ? {} : { majority }),
      ...(lastWinner === null ? {} : { lastSeasonWinner: lastWinner.winnerCamp }),
    };
    await store.saveBattlePostData(today, battleData);
    if (isT3(battlePostId)) {
      const post = await reddit.getPostById(battlePostId);
      await post.setPostData(battleData);
    }
  }

  // Publish tomorrow's poll (loop closes).
  const tomorrow = addDays(today, 1);
  const published = await openPollPost(tomorrow);

  return { resolved: String(resolved), published };
};

/** Stalemate-resolves all active duels of a date, then settles. Returns count. */
const stalemateAndSettle = async (date: string, nowMs: number): Promise<number> => {
  const plans = await store.getPlan(date);
  if (plans === null) {
    return 0;
  }
  for (const plan of plans) {
    const duel = await store.getDuel(date, plan.matchId);
    if (duel === null || isOver(duel)) {
      continue;
    }
    // Auto-play timed-out turns and wildling runs first.
    const enforced = await enforceDuel(duel, nowMs);
    let state = enforced.state;
    if (!isOver(state)) {
      state = resolveStalemate(state);
    }
    await store.saveDuel(date, state);
  }
  // Challenges close with the day too (they only exist after The Count).
  await settleChallenges(date, nowMs);
  return settleDuels(date);
};