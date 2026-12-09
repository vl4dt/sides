// React glue for the Atari 2600 synth (lib/audio.ts). The synth itself is
// framework-agnostic; this module turns game-state transitions into sound:
// card blips as the duel log grows, turn hand-off ticks, victory/defeat
// stings, poll-tally coin-ups, and the persisted preferences (SFX mute,
// music on/off) behind the SoundToggles.
//
// The AudioContext is created lazily by the first playSfx/startMusic call,
// so nothing here runs before a user gesture beyond reading preferences.

import { useEffect, useRef, useState } from 'react';
import type { CardType, LogEntry } from '../../shared/game';
import { type SfxName, isMuted, playSfx, primeAudioOnGesture, setMuted, startMusic, stopMusic } from './audio';

const SFX_PREF_KEY = 'sides.sfx.muted';
const MUSIC_PREF_KEY = 'sides.music.on';

const readBoolPref = (key: string): boolean | null => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : raw === 'true';
  } catch {
    // Storage blocked (private mode / iframe restrictions) — fall back.
    return null;
  }
};

const writeBoolPref = (key: string, value: boolean): void => {
  try {
    window.localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // Persistence is best-effort; the in-memory state still works.
  }
};

// Apply the stored mute preference the moment this module loads, so every
// entrypoint (battle, poll, expanded or inline) starts in sync. No engine
// exists yet — this only sets the flag that createEngine will honour. The
// gesture arming below then builds the graph on the first real input, where
// browsers always allow sound.
if (typeof window !== 'undefined') {
  setMuted(readBoolPref(SFX_PREF_KEY) ?? false);
  primeAudioOnGesture();
}

/** One blip family per card type. */
const SFX_BY_CARD: Record<CardType, SfxName> = {
  STRIKE: 'strike',
  GUARD: 'guard',
  TRICK: 'trick',
};

/** Sting by duel outcome (a draw gets the card-flip tick). */
const SFX_BY_WINNER: Record<'YOU' | 'ENEMY' | 'DRAW', SfxName> = {
  YOU: 'victory',
  ENEMY: 'defeat',
  DRAW: 'flip',
};

/** The slice of duel state the sound watcher needs (BattleView and
 *  ChallengeView both satisfy it structurally). */
type DuelSfxState = {
  phase: 'BATTLE' | 'RESOLVED' | 'EMPTY' | 'ACTIVE';
  log: LogEntry[];
  turn: 'YOU' | 'ENEMY' | null;
  winner: 'YOU' | 'ENEMY' | 'DRAW' | null;
};

/** Every screen phase that can carry the music bed (poll, count, duel). */
type MusicPhase = 'POLL_OPEN' | 'COUNT' | 'BATTLE' | 'RESOLVED' | 'EMPTY' | 'ACTIVE';

/**
 * Fires the duel soundscape: a blip per card as the log grows (the newest
 * entry only — rapid Wildling chains collapse, mirroring useCardReaction),
 * a tick when the turn comes back to you, and the outcome sting when the
 * duel resolves. History is never replayed on mount.
 */
export const useDuelSfx = (state: DuelSfxState): void => {
  const seen = useRef<{ n: number; phase: DuelSfxState['phase']; yourTurn: boolean } | null>(
    null
  );

  useEffect(() => {
    const last = state.log[state.log.length - 1] ?? null;
    const lastN = last === null ? -1 : last.n;
    const yourTurn = state.turn === 'YOU';
    const prev = seen.current;
    if (prev === null) {
      seen.current = { n: lastN, phase: state.phase, yourTurn };
      return;
    }
    if (last !== null && lastN > prev.n && last.actor !== 'sys' && last.cardType !== undefined) {
      playSfx(SFX_BY_CARD[last.cardType]);
    }
    if (prev.phase !== 'RESOLVED' && state.phase === 'RESOLVED' && state.winner !== null) {
      playSfx(SFX_BY_WINNER[state.winner]);
    }
    if (prev.yourTurn === false && yourTurn === true) {
      playSfx('tick');
    }
    seen.current = { n: lastN, phase: state.phase, yourTurn };
  }, [state]);
};

/** Runs the music loop while music is switched on and the screen has content
 *  (the poll and count screens, battle, aftermath — every phase but EMPTY).
 *  Music defaults OFF — a synth loop should be opt-in — but once opted in,
 *  pressing MUS always answers with sound. */
export const useGameMusic = (musicOn: boolean, phase: MusicPhase): void => {
  useEffect(() => {
    if (musicOn === true && phase !== 'EMPTY') {
      startMusic();
      return () => {
        stopMusic();
      };
    }
    return undefined;
  }, [musicOn, phase]);
};

/** Coins-up blip when either poll tally grows (a fresh Count landed). */
export const useTallySfx = (tallyA: number | null, tallyB: number | null): void => {
  const seen = useRef<{ a: number; b: number } | null>(null);
  useEffect(() => {
    if (tallyA === null || tallyB === null) {
      seen.current = null;
      return;
    }
    const prev = seen.current;
    if (prev !== null && (tallyA > prev.a || tallyB > prev.b)) {
      playSfx('vote');
    }
    seen.current = { a: tallyA, b: tallyB };
  }, [tallyA, tallyB]);
};

export type SoundPrefs = {
  sfxOn: boolean;
  musicOn: boolean;
  toggleSfx: () => void;
  toggleMusic: () => void;
};

/** Mute + music preferences, persisted in localStorage when available. */
export const useSoundPrefs = (): SoundPrefs => {
  const [muted, setMutedState] = useState(() => readBoolPref(SFX_PREF_KEY) ?? !isMuted());
  const [musicOn, setMusicOn] = useState(() => readBoolPref(MUSIC_PREF_KEY) ?? false);

  useEffect(() => {
    setMuted(muted);
    writeBoolPref(SFX_PREF_KEY, muted);
  }, [muted]);

  useEffect(() => {
    writeBoolPref(MUSIC_PREF_KEY, musicOn);
  }, [musicOn]);

  return {
    sfxOn: !muted,
    musicOn,
    toggleSfx: () => {
      const next = !muted;
      setMutedState(next);
      if (next === false) {
        // Unmuting doubles as a sound check: apply the flag synchronously
        // (the persistence effect would land a tick later) and fire the
        // coin-up so the player instantly confirms the audio chain is alive.
        setMuted(false);
        playSfx('vote');
      }
    },
    toggleMusic: () => {
      setMusicOn((m) => !m);
    },
  };
};