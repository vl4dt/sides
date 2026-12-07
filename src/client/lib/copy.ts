// Shared aftermath copy: the day's vote-evidence line shown on the battle
// screens. The season war meter's camp chips are cumulative points, never
// the day's tally — this line spells the actual count out so the banner's
// camp-war verdict is always backed by visible numbers.

import type { CampId } from '../../shared/game';

type VoteEvidence = {
  /** Final voter count per camp (the day's tally, written at resolve). */
  sizeA: number;
  sizeB: number;
  majority: CampId | null;
  myCamp: CampId | null;
  nameA?: string;
  nameB?: string;
};

/** The count line, or null on a tie (no majority to evidence). */
export const voteCountLine = (v: VoteEvidence): string | null => {
  if (v.majority === null) {
    return null;
  }
  // Roster sizes ride along on resolved posts; older ones may lack them, in
  // which case the verdict still reads true without a fabricated count.
  const count =
    v.sizeA + v.sizeB === 0 ? '' : `the count was ${String(v.sizeA)}–${String(v.sizeB)} — `;
  const winner = v.majority === 'A' ? (v.nameA ?? 'EMBER') : (v.nameB ?? 'TIDE');
  return v.myCamp !== null && v.myCamp === v.majority
    ? `${count}your camp won the vote, +1 war & boons banked`
    : `${count}${winner} took the vote, rallied +1 war & drew boons`;
};