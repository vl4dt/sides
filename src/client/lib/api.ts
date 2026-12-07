// Thin typed client for the SIDES server API.

import type { BattleView, PollView } from '../../shared/game';
import { notifyStateChanged } from './sync';

type Ok<T> = { status: 'ok'; view: T };
type Err = { status: 'error'; message: string };

export type ApiResult<T> =
  | { ok: true; view: T }
  | { ok: false; message: string };

const call = async <T>(
  path: string,
  init?: RequestInit
): Promise<ApiResult<T>> => {
  try {
    const res = await fetch(path, {
      headers: { 'content-type': 'application/json' },
      ...init,
    });
    const body = (await res.json()) as Ok<T> | Err;
    if (body.status === 'ok') {
      // Mutations (POSTs) may change state seen by the sibling webview —
      // nudge it to refresh instead of waiting for its next poll tick.
      if (init?.method !== undefined) {
        notifyStateChanged();
      }
      return { ok: true, view: body.view };
    }
    return { ok: false, message: body.message };
  } catch {
    return { ok: false, message: 'network error — try again' };
  }
};

export const fetchState = (): Promise<ApiResult<PollView | BattleView>> =>
  call<PollView | BattleView>('/api/state');

export const sendVote = (
  camp: 'A' | 'B'
): Promise<ApiResult<PollView>> =>
  call<PollView>('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ camp }),
  });

export const sendPlay = (
  cardIndex: number
): Promise<ApiResult<BattleView>> =>
  call<BattleView>('/api/play', {
    method: 'POST',
    body: JSON.stringify({ cardIndex }),
  });

export const sendChallenge = (
  targetUserId: string
): Promise<ApiResult<BattleView>> =>
  call<BattleView>('/api/challenge', {
    method: 'POST',
    body: JSON.stringify({ targetUserId }),
  });

export const sendChallengePlay = (
  challengeId: string,
  cardIndex: number
): Promise<ApiResult<BattleView>> =>
  call<BattleView>('/api/challenge-play', {
    method: 'POST',
    body: JSON.stringify({ challengeId, cardIndex }),
  });