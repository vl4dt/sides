// Shared cast metadata for the sprite system: character/pose unions and the
// per-camp rosters used to vary army ranks and aftermath fields.

export type SpriteChar =
  | 'ember'
  | 'ember-b'
  | 'ember-c'
  | 'ember-d'
  | 'ember-e'
  | 'ember-f'
  | 'tide'
  | 'tide-b'
  | 'tide-c'
  | 'tide-d'
  | 'tide-e'
  | 'tide-f'
  | 'wildling';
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

/** Camp rosters: [champion, rivals..., crowd citizens] — cycled for variety.
 *  The first three fill the aftermath front line; the rest fill the back rows
 *  and the army ranks. */
export const CAMP_ROSTER: Record<'A' | 'B', readonly SpriteChar[]> = {
  A: ['ember', 'ember-b', 'ember-c', 'ember-d', 'ember-e', 'ember-f'],
  B: ['tide', 'tide-b', 'tide-c', 'tide-d', 'tide-e', 'tide-f'],
};

/** Cyclic roster pick that stays tuple-safe under noUncheckedIndexedAccess. */
export const rosterAt = (roster: readonly SpriteChar[], i: number): SpriteChar => {
  let idx = ((i % roster.length) + roster.length) % roster.length;
  for (const c of roster) {
    if (idx === 0) return c;
    idx -= 1;
  }
  // unreachable while the roster is non-empty, but keeps the return type total
  return 'ember';
};