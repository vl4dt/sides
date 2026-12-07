// Transient "card played" reactions for the arena scenes: when the battle log
// gains a card entry, the acting side's champion briefly strikes a pose that
// matches the card type, then settles back to idle. Pure client-side juice —
// no server state involved.
//
// The log's `actor` is a DUEL SIDE index (0/1), but the arena always renders
// camp A left / camp B right — so the acting side must be translated through
// the viewer's own side→camp mapping before it can pick a screen side.

import { useEffect, useState } from 'react';
import type { CampId, CardType, LogEntry } from '../../shared/game';
import type { SpritePose } from '../components/scene/cast';

/** How long a reaction pose holds before returning to idle. */
const REACTION_MS = 900;

const POSE_BY_CARD: Record<CardType, SpritePose> = {
  STRIKE: 'strike',
  GUARD: 'guard',
  TRICK: 'trick',
};

export type CardReaction = {
  leftPose: SpritePose;
  rightPose: SpritePose;
};

const IDLE: CardReaction = { leftPose: 'idle', rightPose: 'idle' };

type Current = {
  /** 0 = camp A (left), 1 = camp B (right) — the duel side indices. */
  side: 0 | 1;
  pose: SpritePose;
  /** Log entry number, so repeated plays of the same card retrigger. */
  nonce: number;
};

type ReactionState = {
  /** Highest log entry number already consumed. */
  seenN: number;
  /** False until the first log arrives, so history is never replayed. */
  initialized: boolean;
  current: Current | null;
};

/**
 * Watches a battle log and returns temporary pose overrides for the arena's
 * left/right fighters. Only the newest log entry can trigger a pose (rapid
 * Wildling chains collapse to the final play). State transitions are derived
 * during render (the adjust-state-on-props-change pattern); only the
 * revert-to-idle timer lives in an effect.
 *
 * `mySide`/`myCamp` translate the log's duel-side actor index into the
 * arena's canonical screen sides (camp A left, camp B right). Without them
 * (spectator with no camp) the actor index is used as the screen side.
 */
export const useCardReaction = (
  log: LogEntry[] | null,
  mySide: 0 | 1 | null,
  myCamp: CampId | null
): CardReaction => {
  const [state, setState] = useState<ReactionState>({
    seenN: -1,
    initialized: false,
    current: null,
  });
  const current = state.current;

  const last = log === null ? null : (log[log.length - 1] ?? null);
  const lastN = last === null ? -1 : last.n;

  if (last !== null && (state.initialized === false || lastN > state.seenN)) {
    const entry = last;
    // Duel side index → arena screen side: the actor's camp is mine when the
    // sides match (otherwise the enemy's), and camp A always stands left.
    const screenSide = (actor: 0 | 1): 0 | 1 => {
      if (mySide === null || myCamp === null) {
        return actor;
      }
      const camp: CampId =
        actor === mySide ? myCamp : myCamp === 'A' ? 'B' : 'A';
      return camp === 'A' ? 0 : 1;
    };
    const next =
      entry.actor === 'sys' || entry.cardType === undefined
        ? null
        : {
            side: screenSide(entry.actor),
            pose: POSE_BY_CARD[entry.cardType],
            nonce: entry.n,
          };
    setState({ seenN: lastN, initialized: true, current: next });
  }

  useEffect(() => {
    if (current === null) {
      return;
    }
    const t = window.setTimeout(() => {
      setState((s) => (s.current === null ? s : { ...s, current: null }));
    }, REACTION_MS);
    return () => window.clearTimeout(t);
  }, [current]);

  if (current === null) {
    return IDLE;
  }
  return current.side === 0
    ? { leftPose: current.pose, rightPose: 'idle' }
    : { leftPose: 'idle', rightPose: current.pose };
};