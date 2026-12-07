// Runtime validators for raw post data (untrusted JSON boundary).
// Used by server routes and client entrypoints; never cast post data.

import type { BattlePostData, PollPostData } from './game';

const str = (value: unknown): string | null =>
  typeof value === 'string' ? value : null;

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const record = (data: unknown): Record<string, unknown> | null =>
  typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : null;

/** Validates raw post data into a PollPostData, or null. */
export const asPollPostData = (data: unknown): PollPostData | null => {
  const rec = record(data);
  if (rec === null || rec['kind'] !== 'poll') {
    return null;
  }
  const date = str(rec['date']);
  const question = str(rec['question']);
  const closesAt = num(rec['closesAt']);
  if (date === null || question === null || closesAt === null) {
    return null;
  }
  const phase = rec['phase'] === 'COUNT' ? 'COUNT' : 'POLL_OPEN';
  const optA = str(rec['optA']);
  const optB = str(rec['optB']);
  const nameA = str(rec['nameA']);
  const nameB = str(rec['nameB']);
  const tallyA = num(rec['tallyA']);
  const tallyB = num(rec['tallyB']);
  const switches = num(rec['switches']);
  const battlePostId = str(rec['battlePostId']);
  return {
    kind: 'poll',
    date,
    phase,
    question,
    optA: optA ?? '',
    optB: optB ?? '',
    nameA: nameA ?? '',
    nameB: nameB ?? '',
    closesAt,
    ...(tallyA === null ? {} : { tallyA }),
    ...(tallyB === null ? {} : { tallyB }),
    ...(switches === null ? {} : { switches }),
    ...(battlePostId === null ? {} : { battlePostId }),
  };
};

/** Validates raw post data into a BattlePostData, or null. */
export const asBattlePostData = (data: unknown): BattlePostData | null => {
  const rec = record(data);
  if (rec === null || rec['kind'] !== 'battle') {
    return null;
  }
  const date = str(rec['date']);
  if (date === null) {
    return null;
  }
  const phase = rec['phase'] === 'RESOLVED' ? 'RESOLVED' : 'BATTLE';
  const warA = num(rec['warA']) ?? 0;
  const warB = num(rec['warB']) ?? 0;
  const sizeA = num(rec['sizeA']) ?? 0;
  const sizeB = num(rec['sizeB']) ?? 0;
  const nameA = str(rec['nameA']) ?? '';
  const nameB = str(rec['nameB']) ?? '';
  const pollPostId = str(rec['pollPostId']);
  const lastSeasonWinner = str(rec['lastSeasonWinner']);
  const majority = rec['majority'] === 'A' || rec['majority'] === 'B' ? rec['majority'] : null;
  return {
    kind: 'battle',
    date,
    phase,
    warA,
    warB,
    sizeA,
    sizeB,
    nameA,
    nameB,
    ...(majority === null ? {} : { majority }),
    ...(pollPostId === null ? {} : { pollPostId }),
    ...(lastSeasonWinner === null ? {} : { lastSeasonWinner }),
  };
};