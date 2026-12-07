// Shared cast metadata for the sprite system: character/pose unions and the
// per-camp rosters used to vary army ranks and aftermath fields.

export type SpriteChar =
  | 'ember'
  | 'ember-b'
  | 'ember-c'
  | 'tide'
  | 'tide-b'
  | 'tide-c'
  | 'wildling'
  | 'loser-a'
  | 'loser-b'
  | 'loser-c';
export type SpritePose =
  | 'idle'
  | 'strike'
  | 'guard'
  | 'trick'
  | 'victory'
  | 'defeat'
  | 'flex'
  | 'flee'
  | 'stagger';

/** Camp rosters: [champion, rival, sidekick] — cycle them for visual variety. */
export const CAMP_ROSTER: Record<'A' | 'B', readonly [SpriteChar, SpriteChar, SpriteChar]> = {
  A: ['ember', 'ember-b', 'ember-c'],
  B: ['tide', 'tide-b', 'tide-c'],
};

/** Tuple-safe cyclic roster index (plain indexing would yield `| undefined`). */
export const rosterAt = (
  roster: readonly [SpriteChar, SpriteChar, SpriteChar],
  i: number
): SpriteChar => {
  const idx = ((i % 3) + 3) % 3;
  if (idx === 0) return roster[0];
  if (idx === 1) return roster[1];
  return roster[2];
};