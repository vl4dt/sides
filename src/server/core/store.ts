// Typed Redis access layer. The pure game modules never touch this;
// orchestration code does. All reads/writes go through these helpers.

import { redis, settings } from '@devvit/web/server';
import type {
  BattlePostData,
  ChallengeRecord,
  DailyContent,
  DuelState,
  PollPostData,
} from '../../shared/game';
import type { DuelPlan } from '../game/matchmaking.ts';
import type { PlayerRecord, WarDelta } from '../game/scoring.ts';
import { emptyPlayerRecord } from '../game/scoring.ts';
import { k } from './keys.ts';

export type StoredPlayer = PlayerRecord & { name: string | null };

const parseJson = <T>(raw: string | undefined): T | null => {
  if (raw === undefined) {
    return null;
  }
  return JSON.parse(raw) as T;
};

export const getJson = async <T>(key: string): Promise<T | null> =>
  parseJson<T>(await redis.get(key));

export const saveJson = async (key: string, value: unknown): Promise<void> => {
  await redis.set(key, JSON.stringify(value));
};

// ---- settings ----

const getSettingNumber = async (name: string, fallback: number): Promise<number> => {
  const value = await settings.get<number | string | undefined>(name);
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) && parsed > 0
    ? parsed
    : fallback;
};

export const getTurnMinutes = (): Promise<number> =>
  getSettingNumber('turnMinutes', 120);

// ---- votes & roster ----

export const getVote = (date: string, userId: string): Promise<string | undefined> =>
  redis.get(k.vote(date, userId));

export const setVote = async (date: string, userId: string, camp: string): Promise<void> => {
  await redis.set(k.vote(date, userId), camp);
};

export const addVoter = async (date: string, userId: string): Promise<void> => {
  await redis.hSet(k.voters(date), { [userId]: '1' });
};

export const getVoterIds = async (date: string): Promise<string[]> =>
  Object.keys(await redis.hGetAll(k.voters(date)));

export const bumpSwitches = (date: string): Promise<number> =>
  redis.incrBy(k.switches(date), 1);

export const getSwitches = async (date: string): Promise<number> => {
  const raw = await redis.get(k.switches(date));
  const parsed = raw === undefined ? 0 : Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getRoster = async (date: string): Promise<Record<string, string>> =>
  redis.hGetAll(k.roster(date));

export const setRoster = async (date: string, roster: Record<string, string>): Promise<void> => {
  // An empty roster would fail hSet; skip the write in that case.
  if (Object.keys(roster).length === 0) {
    return;
  }
  await redis.hSet(k.roster(date), roster);
};

// ---- tally & content ----

export const saveTally = async (date: string, a: number, b: number): Promise<void> => {
  await redis.hSet(k.tally(date), { a: String(a), b: String(b) });
};

export const getTally = async (date: string): Promise<{ a: number; b: number }> => {
  const hash = await redis.hGetAll(k.tally(date));
  const a = Number(hash['a'] ?? '0');
  const b = Number(hash['b'] ?? '0');
  return { a: Number.isFinite(a) ? a : 0, b: Number.isFinite(b) ? b : 0 };
};

export const getContentOverride = (date: string): Promise<DailyContent | null> => {
  // Overrides are stored as a JSON string for simplicity.
  return getJson<Omit<DailyContent, 'date'>>(k.content(date)).then((entry) =>
    entry === null ? null : { ...entry, date }
  );
};

// ---- factions & plans & duels ----

export const setFaction = async (date: string, userId: string, camp: string): Promise<void> => {
  await redis.set(k.faction(date, userId), camp);
};

export const getFaction = (date: string, userId: string): Promise<string | undefined> =>
  redis.get(k.faction(date, userId));

export const savePlan = (date: string, plans: readonly DuelPlan[]): Promise<void> =>
  saveJson(k.plan(date), plans);

export const getPlan = (date: string): Promise<DuelPlan[] | null> =>
  getJson<DuelPlan[]>(k.plan(date));

export const saveDuel = (date: string, state: DuelState): Promise<void> =>
  saveJson(k.duel(date, state.matchId), state);

export const getDuel = (date: string, matchId: string): Promise<DuelState | null> =>
  getJson<DuelState>(k.duel(date, matchId));

export const setPlayerMatch = async (
  date: string,
  userId: string,
  matchId: string
): Promise<void> => {
  await redis.set(k.match(date, userId), matchId);
};

export const getPlayerMatch = (date: string, userId: string): Promise<string | undefined> =>
  redis.get(k.match(date, userId));

// ---- war meter & seasons ----

export const getWar = async (seasonId: string): Promise<WarDelta> => {
  const hash = await redis.hGetAll(k.war(seasonId));
  const a = Number(hash['scoreA'] ?? '0');
  const b = Number(hash['scoreB'] ?? '0');
  return {
    a: Number.isFinite(a) ? a : 0,
    b: Number.isFinite(b) ? b : 0,
  };
};

export const saveWar = async (seasonId: string, delta: WarDelta): Promise<void> => {
  await redis.hSet(k.war(seasonId), { scoreA: String(delta.a), scoreB: String(delta.b) });
};

export const addWar = async (seasonId: string, add: WarDelta): Promise<WarDelta> => {
  const current = await getWar(seasonId);
  const next = { a: current.a + add.a, b: current.b + add.b };
  await saveWar(seasonId, next);
  return next;
};

export const setLastSeasonWinner = async (
  seasonId: string,
  winnerCamp: string
): Promise<void> => {
  await redis.hSet(k.lastWinner(), { seasonId, winnerCamp });
};

export const getLastSeasonWinner = async (): Promise<{
  seasonId: string;
  winnerCamp: string;
} | null> => {
  const hash = await redis.hGetAll(k.lastWinner());
  const seasonId = hash['seasonId'];
  const winnerCamp = hash['winnerCamp'];
  if (seasonId === undefined || winnerCamp === undefined) {
    return null;
  }
  return { seasonId, winnerCamp };
};

// ---- player records ----

export const getPlayer = async (userId: string): Promise<StoredPlayer> => {
  const hash = await redis.hGetAll(k.player(userId));
  const base = emptyPlayerRecord();
  const trophies = Number(hash['trophies'] ?? '0');
  const streak = Number(hash['streak'] ?? '0');
  const lastBattleDate = hash['lastBattleDate'];
  const name = hash['name'];
  return {
    trophies: Number.isFinite(trophies) ? trophies : base.trophies,
    streak: Number.isFinite(streak) ? streak : base.streak,
    lastBattleDate:
      lastBattleDate === undefined || lastBattleDate === ''
        ? null
        : lastBattleDate,
    name: name === undefined || name === '' ? null : name,
  };
};

export const savePlayer = async (userId: string, record: StoredPlayer): Promise<void> => {
  await redis.hSet(k.player(userId), {
    trophies: String(record.trophies),
    streak: String(record.streak),
    lastBattleDate: record.lastBattleDate ?? '',
    ...(record.name === null ? {} : { name: record.name }),
  });
};

export const setPlayerName = async (userId: string, name: string): Promise<void> => {
  await redis.hSet(k.player(userId), { name });
};

// ---- post ids & post-data shadows ----

export const setPollPostId = async (date: string, postId: string): Promise<void> => {
  await redis.set(k.pollPost(date), postId);
};

export const getPollPostId = (date: string): Promise<string | undefined> =>
  redis.get(k.pollPost(date));

export const setBattlePostId = async (date: string, postId: string): Promise<void> => {
  await redis.set(k.battlePost(date), postId);
};

export const getBattlePostId = (date: string): Promise<string | undefined> =>
  redis.get(k.battlePost(date));

export const savePollPostData = (date: string, data: PollPostData): Promise<void> =>
  saveJson(k.pdPoll(date), data);

export const getPollPostData = (date: string): Promise<PollPostData | null> =>
  getJson<PollPostData>(k.pdPoll(date));

export const saveBattlePostData = (date: string, data: BattlePostData): Promise<void> =>
  saveJson(k.pdBattle(date), data);

export const getBattlePostData = (date: string): Promise<BattlePostData | null> =>
  getJson<BattlePostData>(k.pdBattle(date));

export const saveLeaderboard = (
  date: string,
  rows: { name: string; trophies: number }[]
): Promise<void> => saveJson(k.leaderboard(date), rows);

export const getLeaderboard = (
  date: string
): Promise<{ name: string; trophies: number }[] | null> =>
  getJson<{ name: string; trophies: number }[]>(k.leaderboard(date));

// ---- cross-camp challenges ----

export const addChallengeId = async (date: string, id: string): Promise<void> => {
  await redis.hSet(k.challenges(date), { [id]: '1' });
};

export const getChallengeIds = async (date: string): Promise<string[]> =>
  redis.hKeys(k.challenges(date));

export const saveChallenge = async (date: string, record: ChallengeRecord): Promise<void> => {
  await saveJson(k.challenge(date, record.id), record);
};

export const getChallenge = (date: string, id: string): Promise<ChallengeRecord | null> =>
  getJson<ChallengeRecord>(k.challenge(date, id));

// ---- settlement guard & global trophies ----

export const markSettled = async (date: string, matchId: string): Promise<void> => {
  await redis.hSet(k.settled(date), { [matchId]: '1' });
};

export const isSettled = async (date: string, matchId: string): Promise<boolean> => {
  const value = await redis.hGet(k.settled(date), matchId);
  return value !== undefined;
};

export const addTrophiesGlobal = (userId: string, amount: number): Promise<number> =>
  redis.zIncrBy(k.trophiesGlobal, userId, amount);

export const getTopTrophies = async (
  limit = 10
): Promise<{ member: string; score: number }[]> => {
  const rows = await redis.zRange(k.trophiesGlobal, 0, limit - 1, {
    by: 'score',
    reverse: true,
  });
  return rows;
};

// ---- lifecycle helpers ----

export const pollOpened = async (date: string, closesAt: number): Promise<void> => {
  await redis.hSet(k.poll(date), {
    closesAt: String(closesAt),
    openedAt: String(Date.now()),
  });
};