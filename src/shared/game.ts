// Shared type contracts for SIDES — the daily poll → faction card duel.
// Imported type-only by client, server, and unit tests.

export type CampId = 'A' | 'B';

export type CardType = 'STRIKE' | 'GUARD' | 'TRICK';

export type TrickEffect = 'DRAIN' | 'MEND' | 'FEINT';

export type Card = {
  poolId: string;
  name: string;
  type: CardType;
  /** 1–9. STRIKE: damage dealt. GUARD: block gained. TRICK: ordering value only. */
  power: number;
  effect?: TrickEffect;
  flavor: string;
};

export type DuelSide = {
  /** Reddit user id, or null for a Wildling slot. */
  userId: string | null;
  /** Camp this side fights for. Wildlings fight for nobody. */
  camp: CampId | null;
  hp: number;
  block: number;
  hand: Card[];
  /** True while a FEINT is armed (+2 to this side's next STRIKE). */
  feint: boolean;
  /** Display name (username, or "Wildling #n"). */
  name: string;
};

export type LogEntry = {
  /** 1-based action number within the duel. */
  n: number;
  /** Which side acted (0/1), or 'sys' for non-card lines. */
  actor: 0 | 1 | 'sys';
  cardName?: string;
  cardType?: CardType;
  power?: number;
  text: string;
};

export type DuelOutcome = 0 | 1 | 'draw';

export type DuelState = {
  matchId: string;
  seed: string;
  date: string;
  sides: [DuelSide, DuelSide];
  firstMover: 0 | 1;
  turn: 0 | 1;
  /** Number of card plays resolved so far. */
  turnCount: number;
  /** Epoch-ms deadline for the side to act; null when unset. */
  turnDueAt: number | null;
  log: LogEntry[];
  phase: 'ACTIVE' | 'RESOLVED';
  winner: DuelOutcome | null;
};

// ---- cross-camp challenges (v2.1: survivors fight humans, not bots) ----

/** A bonus duel between two survivors of OPPOSING camps, same day. */
export type ChallengeRecord = {
  id: string;
  date: string;
  challengerId: string;
  targetId: string;
  challengerName: string;
  targetName: string;
  /** Camp the challenger fights for (the target is always the other camp). */
  challengerCamp: CampId;
  /** DuelState key; side 0 = challenger, side 1 = target. */
  matchId: string;
  phase: 'ACTIVE' | 'RESOLVED';
  /** Side index within the challenge duel; null while active. */
  winner: 0 | 1 | 'draw' | null;
  createdAt: number;
  /** Idempotent settle guard (war + trophies already applied). */
  settled: boolean;
};

export type ChallengeTarget = {
  userId: string;
  name: string;
};

/** Challenge-duel state shaped for the client (mirrors BattleView, slimmer). */
export type ChallengeView = {
  id: string;
  role: 'CHALLENGER' | 'TARGET';
  /** My camp tint (both sides are human; camps always differ). */
  myCamp: CampId | null;
  opponentName: string;
  phase: 'ACTIVE' | 'RESOLVED';
  mySide: 0 | 1;
  myHp: number;
  myBlock: number;
  enemyHp: number;
  enemyBlock: number;
  /** Only populated while it is my turn. */
  hand: Card[];
  turn: 'YOU' | 'ENEMY' | null;
  turnDueAt: number | null;
  log: LogEntry[];
  winner: 'YOU' | 'ENEMY' | 'DRAW' | null;
};

export type DailyContent = {
  date: string;
  question: string;
  optA: string;
  optB: string;
  nameA: string;
  nameB: string;
  arenaFlavor: string;
};

/** Post data attached to a poll post (<2KB, shared across all viewers). */
export type PollPostData = {
  kind: 'poll';
  date: string;
  phase: 'POLL_OPEN' | 'COUNT';
  question: string;
  optA: string;
  optB: string;
  nameA: string;
  nameB: string;
  /** Epoch-ms when voting closes. */
  closesAt: number;
  tallyA?: number;
  tallyB?: number;
  switches?: number;
  battlePostId?: string;
};

/** Post data attached to a battle post. */
export type BattlePostData = {
  kind: 'battle';
  date: string;
  phase: 'BATTLE' | 'RESOLVED';
  warA: number;
  warB: number;
  sizeA: number;
  sizeB: number;
  nameA: string;
  nameB: string;
  pollPostId?: string;
  lastSeasonWinner?: string;
  /** Camp that won the vote majority: +1 rally war point and the boon card. */
  majority?: 'A' | 'B';
};

// ---- API views (GET /api/state) ----

export type PollView = {
  kind: 'poll';
  phase: 'POLL_OPEN' | 'COUNT';
  myVote: CampId | null;
  closesAt: number;
  tallyA: number | null;
  tallyB: number | null;
  switches: number | null;
};

export type LeaderboardRow = {
  name: string;
  trophies: number;
};

export type BattleView = {
  kind: 'battle';
  /** The battle day this view belongs to (YYYY-MM-DD). */
  date: string;
  phase: 'BATTLE' | 'RESOLVED' | 'EMPTY';
  myCamp: CampId | null;
  /** Index of my side in the duel (0/1); null when spectating. */
  mySide: 0 | 1 | null;
  matchId: string | null;
  myHp: number;
  myBlock: number;
  enemyHp: number;
  enemyBlock: number;
  enemyName: string | null;
  /** True when the enemy slot is held by the Wildling AI, false by a human. */
  enemyIsBot: boolean;
  hand: Card[];
  turn: 'YOU' | 'ENEMY' | null;
  turnDueAt: number | null;
  log: LogEntry[];
  warA: number;
  warB: number;
  nameA: string;
  nameB: string;
  trophies: number;
  streak: number;
  /** My duel's result once it resolved (null while active / spectating / no duel). */
  winner: 'YOU' | 'ENEMY' | 'DRAW' | null;
  /** Camp sizes (voter counts) — public once the battle day is minted. */
  sizeA: number;
  sizeB: number;
  /** Camp that won the vote majority (null on a tie). */
  majority: CampId | null;
  lastSeasonWinner: string | null;
  leaderboard: LeaderboardRow[] | null;
  /** Post id of the next day's poll, once published (resolved view CTA). */
  nextPollPostId: string | null;
  /** My active/recent challenge duel, if I'm in one today. */
  challenge: ChallengeView | null;
  /** Opposing-camp survivors I may challenge (empty when ineligible). */
  challengeTargets: ChallengeTarget[];
};