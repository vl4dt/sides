// Public API routes backing the poll and battle views.

import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import { asBattlePostData, asPollPostData } from '../../shared/postdata';
import { applyPlay } from '../game/turnResolver.ts';
import {
  createChallenge,
  enforceDuel,
  playChallenge,
  runCount,
} from '../core/flow.ts';
import { buildBattleView, buildPollView } from '../core/views.ts';
import * as store from '../core/store.ts';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

// ---- state ----

api.get('/state', async (c) => {
  const nowMs = Date.now();
  const postData = asPollPostData(context.postData);
  if (postData !== null) {
    // Lazy count: if this poll's count is due and hasn't run, run it now —
    // for THIS poll's date, never today's (an old poll must not mint a new day).
    if (postData.phase === 'POLL_OPEN' && nowMs >= postData.closesAt) {
      try {
        await runCount(nowMs, postData.date);
      } catch (error) {
        console.error('lazy count failed', error);
      }
      const fresh = await store.getPollPostData(postData.date);
      if (fresh !== null) {
        return c.json({ status: 'ok', view: await buildPollView(fresh) });
      }
    }
    return c.json({ status: 'ok', view: await buildPollView(postData) });
  }
  const battleData = asBattlePostData(context.postData);
  if (battleData !== null) {
    const view = await buildBattleView(battleData, nowMs);
    return c.json({ status: 'ok', view });
  }
  return c.json<ErrorResponse>(
    { status: 'error', message: 'this post is not a SIDES post' },
    400
  );
});

// ---- vote ----

api.post('/vote', async (c) => {
  const userId = context.userId;
  if (userId === undefined) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'log in to vote' },
      401
    );
  }
  const postData = asPollPostData(context.postData);
  if (postData === null) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'this post is not a poll' },
      400
    );
  }
  const nowMs = Date.now();
  if (nowMs >= postData.closesAt) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'the poll is closed — The Count has spoken' },
      409
    );
  }
  const body = await c.req
    .json<{ camp?: string }>()
    .catch((): { camp?: string } => ({}));
  const camp = body.camp;
  if (camp !== 'A' && camp !== 'B') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'camp must be "A" or "B"' },
      400
    );
  }

  const date = postData.date;
  const previous = await store.getVote(date, userId);
  if (previous !== undefined && previous !== camp) {
    await store.bumpSwitches(date);
  }
  await store.setVote(date, userId, camp);
  await store.addVoter(date, userId);
  if (context.username !== undefined) {
    await store.setPlayerName(userId, context.username);
  }

  return c.json({ status: 'ok', view: await buildPollView(postData) });
});

// ---- play ----

api.post('/play', async (c) => {
  const userId = context.userId;
  if (userId === undefined) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'log in to play' },
      401
    );
  }
  const postData = asBattlePostData(context.postData);
  if (postData === null) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'this post is not a battle' },
      400
    );
  }
  const nowMs = Date.now();
  const date = postData.date;

  const matchId = await store.getPlayerMatch(date, userId);
  if (matchId === undefined) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'you have no duel today' },
      404
    );
  }
  const rawDuel = await store.getDuel(date, matchId);
  if (rawDuel === null) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'duel not found' },
      404
    );
  }

  // Enforce timers & wildling runs before accepting a play.
  const enforced = await enforceDuel(rawDuel, nowMs);
  let duel = enforced.state;
  if (enforced.changed) {
    await store.saveDuel(date, duel);
  }
  if (duel.phase !== 'ACTIVE') {
    return c.json({
      status: 'ok',
      view: await buildBattleView(postData, nowMs),
    });
  }

  const mySide = duel.sides[0].userId === userId ? 0 : 1;
  if (duel.turn !== mySide) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'not your turn' },
      409
    );
  }

  const body = await c.req
    .json<{ cardIndex?: number }>()
    .catch((): { cardIndex?: number } => ({}));
  const cardIndex = body.cardIndex;
  if (typeof cardIndex !== 'number' || !Number.isInteger(cardIndex)) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'cardIndex must be an integer' },
      400
    );
  }
  if (cardIndex < 0 || cardIndex >= duel.sides[mySide].hand.length) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'card out of hand' },
      400
    );
  }

  const turnMinutes = await store.getTurnMinutes();
  try {
    duel = applyPlay(duel, cardIndex, { now: nowMs, turnMinutes });
  } catch (error) {
    return c.json<ErrorResponse>(
      { status: 'error', message: error instanceof Error ? error.message : 'bad play' },
      400
    );
  }
  await store.saveDuel(date, duel);

  // Opponent may be a Wildling: resolve their run(s) right away.
  const after = await enforceDuel(duel, nowMs);
  duel = after.state;
  if (after.changed || duel.phase !== 'ACTIVE') {
    await store.saveDuel(date, duel);
  }

  return c.json({ status: 'ok', view: await buildBattleView(postData, nowMs) });
});

// ---- challenge (v2.1: survivors fight the opposing camp) ----

api.post('/challenge', async (c) => {
  const userId = context.userId;
  if (userId === undefined) {
    return c.json<ErrorResponse>({ status: 'error', message: 'log in to challenge' }, 401);
  }
  const postData = asBattlePostData(context.postData);
  if (postData === null) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'this post is not a battle' },
      400
    );
  }
  if (postData.phase !== 'BATTLE') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'the day is already resolved' },
      409
    );
  }
  const body = await c.req
    .json<{ targetUserId?: string }>()
    .catch((): { targetUserId?: string } => ({}));
  const targetUserId = body.targetUserId;
  if (typeof targetUserId !== 'string' || targetUserId === '') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'targetUserId is required' },
      400
    );
  }
  const result = await createChallenge(postData.date, userId, targetUserId, Date.now());
  if (!result.ok) {
    return c.json<ErrorResponse>({ status: 'error', message: result.message }, 409);
  }
  return c.json({ status: 'ok', view: await buildBattleView(postData, Date.now()) });
});

api.post('/challenge-play', async (c) => {
  const userId = context.userId;
  if (userId === undefined) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'log in to play' },
      401
    );
  }
  const postData = asBattlePostData(context.postData);
  if (postData === null) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'this post is not a battle' },
      400
    );
  }
  const body = await c.req
    .json<{ challengeId?: string; cardIndex?: number }>()
    .catch((): { challengeId?: string; cardIndex?: number } => ({}));
  const challengeId = body.challengeId;
  const cardIndex = body.cardIndex;
  if (typeof challengeId !== 'string' || challengeId === '') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'challengeId is required' },
      400
    );
  }
  const result = await playChallenge(postData.date, userId, challengeId, cardIndex ?? -1, Date.now());
  if (!result.ok) {
    return c.json<ErrorResponse>({ status: 'error', message: result.message }, 409);
  }
  return c.json({ status: 'ok', view: await buildBattleView(postData, Date.now()) });
});