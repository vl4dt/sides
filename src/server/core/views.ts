// Builds the API views (shared/game.ts) the client renders from.
// Read-path only: enforces lazy timers, then shapes state for display.

import { context } from '@devvit/web/server';
import type {
  BattlePostData,
  BattleView,
  CampId,
  ChallengeRecord,
  ChallengeTarget,
  ChallengeView,
  DuelState,
  LogEntry,
  PollPostData,
  PollView,
} from '../../shared/game';
import { seasonIdForDate } from '../game/scoring.ts';
import type { StoredPlayer } from './store.ts';
import * as store from './store.ts';
import { enforceDuel } from './flow.ts';
import { addDays } from './time.ts';

// ---- poll ----

export const buildPollView = async (
  postData: PollPostData
): Promise<PollView> => {
  const userId = context.userId;
  const myVoteRaw =
    userId === undefined ? undefined : await store.getVote(postData.date, userId);
  const counted = postData.phase === 'COUNT';
  return {
    kind: 'poll',
    phase: postData.phase,
    myVote: myVoteRaw === 'A' || myVoteRaw === 'B' ? myVoteRaw : null,
    closesAt: postData.closesAt,
    tallyA: counted ? (postData.tallyA ?? 0) : null,
    tallyB: counted ? (postData.tallyB ?? 0) : null,
    switches: counted ? (postData.switches ?? 0) : null,
  };
};

// ---- battle ----

const oppositeCamp = (camp: CampId): CampId => (camp === 'A' ? 'B' : 'A');

/** My challenge-duel state for the day (either role), lazily enforced. */
const buildChallengeView = async (
  date: string,
  userId: string,
  nowMs: number,
  myCamp: CampId | null
): Promise<ChallengeView | null> => {
  const ids = await store.getChallengeIds(date);
  let rec: ChallengeRecord | null = null;
  for (const id of ids) {
    const candidate = await store.getChallenge(date, id);
    if (candidate === null) {
      continue;
    }
    if (candidate.challengerId === userId || candidate.targetId === userId) {
      rec = candidate;
    }
  }
  if (rec === null) {
    return null;
  }
  const rawDuel = await store.getDuel(date, rec.matchId);
  if (rawDuel === null) {
    return null;
  }
  const enforced = await enforceDuel(rawDuel, nowMs);
  const duel: DuelState = enforced.state;
  if (enforced.changed) {
    await store.saveDuel(date, duel);
  }
  const role: 'CHALLENGER' | 'TARGET' =
    rec.challengerId === userId ? 'CHALLENGER' : 'TARGET';
  const mySide: 0 | 1 = role === 'CHALLENGER' ? 0 : 1;
  const me = duel.sides[mySide];
  const enemy = duel.sides[mySide === 0 ? 1 : 0];
  const active = duel.phase === 'ACTIVE';
  const myTurn = active && duel.turn === mySide;
  const winner = duel.winner;
  return {
    id: rec.id,
    role,
    myCamp,
    opponentName: enemy.name,
    phase: active ? 'ACTIVE' : 'RESOLVED',
    mySide,
    myHp: me.hp,
    myBlock: me.block,
    enemyHp: enemy.hp,
    enemyBlock: enemy.block,
    hand: myTurn ? me.hand.map((card) => ({ ...card })) : [],
    turn: active ? (myTurn ? 'YOU' : 'ENEMY') : null,
    turnDueAt: active && duel.turnDueAt !== null ? duel.turnDueAt : null,
    log: duel.log.map((entry: LogEntry) => ({ ...entry })),
    winner:
      winner === null
        ? null
        : winner === 'draw'
          ? 'DRAW'
          : winner === mySide
            ? 'YOU'
            : 'ENEMY',
  };
};

/** Opposing-camp survivors I may challenge right now (empty when ineligible). */
const challengeTargetsFor = async (
  date: string,
  userId: string,
  myCamp: CampId | null
): Promise<ChallengeTarget[]> => {
  if (myCamp === null) {
    return [];
  }
  const ids = await store.getChallengeIds(date);
  const busy = new Set<string>();
  for (const id of ids) {
    const rec = await store.getChallenge(date, id);
    if (rec === null) {
      continue;
    }
    if (rec.challengerId === userId || rec.targetId === userId) {
      return []; // one challenge per player per day
    }
    if (rec.phase === 'ACTIVE') {
      busy.add(rec.challengerId);
      busy.add(rec.targetId);
    }
  }
  // I must be a survivor myself.
  const myMatch = await store.getPlayerMatch(date, userId);
  if (myMatch === undefined) {
    return [];
  }
  const myDuel = await store.getDuel(date, myMatch);
  if (myDuel === null || myDuel.phase !== 'ACTIVE') {
    return [];
  }
  const roster = await store.getRoster(date);
  const targets: ChallengeTarget[] = [];
  for (const [otherId, camp] of Object.entries(roster)) {
    if (otherId === userId || camp !== oppositeCamp(myCamp)) {
      continue;
    }
    if (busy.has(otherId)) {
      continue;
    }
    const theirMatch = await store.getPlayerMatch(date, otherId);
    if (theirMatch === undefined) {
      continue;
    }
    const theirDuel = await store.getDuel(date, theirMatch);
    if (theirDuel === null || theirDuel.phase !== 'ACTIVE') {
      continue; // fallen duellists cannot be challenged
    }
    const player = await store.getPlayer(otherId);
    targets.push({
      userId: otherId,
      name: player.name ?? `Duellist ${otherId.slice(0, 4)}`,
    });
  }
  return targets;
};

const emptyBattleView = (
  postData: BattlePostData | null,
  player: StoredPlayer | null,
  lastSeasonWinner: string | null
): BattleView => ({
  kind: 'battle',
  date: postData?.date ?? new Date().toISOString().slice(0, 10),
  phase: postData?.phase === 'RESOLVED' ? 'RESOLVED' : 'EMPTY',
  myCamp: null,
  mySide: null,
  matchId: null,
  myHp: 0,
  myBlock: 0,
  enemyHp: 0,
  enemyBlock: 0,
  enemyName: null,
  enemyIsBot: false,
  hand: [],
  turn: null,
  turnDueAt: null,
  log: [],
  warA: postData?.warA ?? 0,
  warB: postData?.warB ?? 0,
  nameA: postData?.nameA ?? 'EMBER',
  nameB: postData?.nameB ?? 'TIDE',
  trophies: player?.trophies ?? 0,
  streak: player?.streak ?? 0,
  winner: null,
  sizeA: postData?.sizeA ?? 0,
  sizeB: postData?.sizeB ?? 0,
  majority: postData?.majority ?? null,
  lastSeasonWinner,
  leaderboard: null,
  nextPollPostId: null,
  challenge: null,
  challengeTargets: [],
});

export const buildBattleView = async (
  postData: BattlePostData | null,
  nowMs: number
): Promise<BattleView> => {
  const userId = context.userId;
  const player = userId === undefined ? null : await store.getPlayer(userId);
  const lastSeasonWinnerRaw = await store.getLastSeasonWinner();
  const lastSeasonWinner =
    lastSeasonWinnerRaw === null ? null : lastSeasonWinnerRaw.winnerCamp;

  if (postData === null || userId === undefined) {
    return emptyBattleView(postData, player, lastSeasonWinner);
  }

  const date = postData.date;
  const myCampRaw = await store.getFaction(date, userId);
  const myCamp: CampId | null = myCampRaw === 'A' || myCampRaw === 'B' ? myCampRaw : null;
  const matchId = await store.getPlayerMatch(date, userId);
  const war = await store.getWar(seasonIdForDate(date));

  if (matchId === undefined) {
    return {
      ...emptyBattleView(postData, player, lastSeasonWinner),
      phase: postData.phase,
      myCamp,
      warA: war.a,
      warB: war.b,
    };
  }

  const rawDuel = await store.getDuel(date, matchId);
  if (rawDuel === null) {
    return {
      ...emptyBattleView(postData, player, lastSeasonWinner),
      phase: postData.phase,
      myCamp,
      matchId,
      warA: war.a,
      warB: war.b,
    };
  }

  // Lazy enforcement: wildlings move, expired deadlines auto-play.
  const enforced = await enforceDuel(rawDuel, nowMs);
  const duel: DuelState = enforced.state;
  if (enforced.changed) {
    await store.saveDuel(date, duel);
  }

  const mySide: 0 | 1 = duel.sides[0].userId === userId ? 0 : 1;
  const me = duel.sides[mySide];
  const enemy = duel.sides[mySide === 0 ? 1 : 0];
  const active = duel.phase === 'ACTIVE';
  const myTurn = active && duel.turn === mySide;

  // Leaderboard only matters once the day is resolved (spec §7); resolve
  // zset members (user ids) to stored display names.
  let leaderboard: { name: string; trophies: number }[] | null = null;
  if (postData.phase === 'RESOLVED' || !active) {
    const topRows = await store.getTopTrophies(10);
    const rows: { name: string; trophies: number }[] = [];
    for (const row of topRows) {
      const rowPlayer = await store.getPlayer(row.member);
      rows.push({
        name: rowPlayer.name ?? `Duellist ${row.member.slice(0, 4)}`,
        trophies: row.score,
      });
    }
    leaderboard = rows;
  }

  return {
    kind: 'battle',
    date,
    phase: active ? 'BATTLE' : 'RESOLVED',
    myCamp,
    mySide,
    matchId,
    myHp: me.hp,
    myBlock: me.block,
    enemyHp: enemy.hp,
    enemyBlock: enemy.block,
    enemyName: enemy.name,
    enemyIsBot: enemy.userId === null,
    hand: myTurn ? me.hand.map((card) => ({ ...card })) : [],
    turn: active ? (myTurn ? 'YOU' : 'ENEMY') : null,
    turnDueAt: active && duel.turnDueAt !== null ? duel.turnDueAt : null,
    log: duel.log.map((entry: LogEntry) => ({ ...entry })),
    warA: war.a,
    warB: war.b,
    nameA: postData.nameA,
    nameB: postData.nameB,
    trophies: player?.trophies ?? 0,
    streak: player?.streak ?? 0,
    winner:
      duel.winner === null
        ? null
        : duel.winner === 'draw'
          ? 'DRAW'
          : duel.winner === mySide
            ? 'YOU'
            : 'ENEMY',
    sizeA: postData.sizeA,
    sizeB: postData.sizeB,
    majority: postData.majority ?? null,
    lastSeasonWinner,
    leaderboard,
    nextPollPostId: (await store.getPollPostId(addDays(date, 1))) ?? null,
    challenge: await buildChallengeView(date, userId, nowMs, myCamp),
    challengeTargets:
      postData.phase === 'BATTLE'
        ? await challengeTargetsFor(date, userId, myCamp)
        : [],
  };
};