// Redis key builders — the single map of SIDES' persistent state (spec §8).

export const k = {
  /** Optional authored override: hash { question, optA, optB, nameA, nameB, arenaFlavor } */
  content: (date: string): string => `content:${date}`,
  /** Poll lifecycle: hash { closesAt, openedAt } */
  poll: (date: string): string => `poll:${date}`,
  /** Last write wins: "A" | "B" */
  vote: (date: string, userId: string): string => `vote:${date}:${userId}`,
  /** Hash of every voter: { userId: "1" } */
  voters: (date: string): string => `voters:${date}`,
  /** Int: vote-change counter, revealed at The Count */
  switches: (date: string): string => `switches:${date}`,
  /** Hash { a, b } revealed at The Count */
  tally: (date: string): string => `tally:${date}`,
  /** Minted at The Count: "A" | "B" */
  faction: (date: string, userId: string): string => `faction:${date}:${userId}`,
  /** Hash of the day's population: { userId: camp } */
  roster: (date: string): string => `roster:${date}`,
  /** JSON: DuelPlan[] */
  plan: (date: string): string => `plan:${date}`,
  /** JSON: DuelState */
  duel: (date: string, matchId: string): string => `duel:${date}:${matchId}`,
  /** userId → matchId */
  match: (date: string, userId: string): string => `match:${date}:${userId}`,
  /** Hash { scoreA, scoreB } per ISO week */
  war: (seasonId: string): string => `war:${seasonId}`,
  /** Hash { seasonId, winnerCamp } of the previous season */
  lastWinner: (): string => `war:lastWinner`,
  /** Hash { trophies, streak, lastBattleDate, name } */
  player: (userId: string): string => `player:${userId}`,
  /** postId of the poll post */
  pollPost: (date: string): string => `pollpost:${date}`,
  /** postId of the battle post */
  battlePost: (date: string): string => `battlepost:${date}`,
  /** Shadow copies of post data (source of truth for updates) */
  pdPoll: (date: string): string => `pdpoll:${date}`,
  pdBattle: (date: string): string => `pdbattle:${date}`,
  /** JSON leaderboard rows for a resolved day */
  leaderboard: (date: string): string => `leaderboard:${date}`,
  /** Hash of matchIds already scored (idempotent settle guard) */
  settled: (date: string): string => `settled:${date}`,
  /** Hash of the day's challenge ids: { id: "1" } */
  challenges: (date: string): string => `challenges:${date}`,
  /** JSON: ChallengeRecord */
  challenge: (date: string, id: string): string => `challenge:${date}:${id}`,
  /** Zset userId → lifetime trophies (global leaderboard) */
  trophiesGlobal: 'trophies:global',
} as const;