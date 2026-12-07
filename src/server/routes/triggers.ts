// App triggers: on install, open the next votable poll so the app is instantly
// alive. Playtest redeploys reinstall the app, so this doubles as the sim's
// catch-up mechanism: it resumes the poll chain from the latest sim day
// instead of the real calendar.

import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { addDays } from '../core/time.ts';
import {
  latestSimDay,
  openSimAwarePoll,
  runCount,
  runResolveAndPublish,
} from '../core/flow.ts';
import * as store from '../core/store.ts';

export const triggers = new Hono();

/** Read one field off an unknown JSON value without casting. */
const fieldOf = (value: unknown, key: string): unknown => {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const entry = Object.entries(value).find(([k]) => k === key);
  return entry?.[1];
};

/** Pull the comment body out of an unknown trigger request, no casting. */
const commentBodyOf = (value: unknown): string | null => {
  if (fieldOf(value, 'type') !== 'CommentSubmit') {
    return null;
  }
  const body = fieldOf(fieldOf(value, 'comment'), 'body');
  return typeof body === 'string' ? body : null;
};

/**
 * Command-driven sim advance (playtest + demo-video tooling). The scheduler
 * crons run on the REAL calendar while the sim runs ahead, so days can stall
 * mid-cycle. A comment of the form `!sides advance` on any post moves the sim
 * exactly one step:
 *   - latest sim day has a poll but no battle  → run The Count, mint the day
 *   - latest sim day has a battle              → resolve it, publish tomorrow
 * The app is never published for the hackathon, so an ungated command phrase
 * is acceptable; anything that isn't the command falls through to catch-up.
 */
const advanceOneStep = async (): Promise<string> => {
  const latest = await latestSimDay();
  if (latest === null) {
    const { date, postId } = await openSimAwarePoll();
    return `bootstrapped: poll post ${postId} live for ${date}`;
  }
  const battleId = await store.getBattlePostId(latest);
  if (battleId === undefined) {
    const { duels } = await runCount(Date.now(), latest);
    return `counted ${latest}: ${String(duels)} duels minted`;
  }
  const { resolved, published } = await runResolveAndPublish(Date.now(), latest);
  return `resolved ${latest} (${resolved} duels settled); published ${published}`;
};

triggers.post('/on-app-install', async (c) => {
  try {
    const { date, postId } = await openSimAwarePoll();
    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `SIDES installed in r/${context.subredditName}; poll post ${postId} live for ${date}`,
      },
      200
    );
  } catch (error) {
    console.error('on-app-install failed', error);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'install failed',
      },
      500
    );
  }
});

// Playtest catch-up + command-driven advance (fired by onAppUpgrade and
// onCommentSubmit). Two jobs:
//   1. `!sides advance` in a comment moves the sim one step (count an open
//      poll, or resolve the open day and publish the next).
//   2. Otherwise, if the daily chain broke — the latest sim day has a battle
//      but the next day's poll was never published — resume it. Guarded so it
//      is a no-op during a healthy cycle.
triggers.post('/on-catch-up', async (c) => {
  try {
    const body = commentBodyOf(await c.req.json().catch(() => null));
    if (body !== null && /^\s*!sides\s+advance/i.test(body)) {
      const message = await advanceOneStep();
      return c.json<TriggerResponse>({ status: 'success', message }, 200);
    }
    const latest = await latestSimDay();
    if (latest === null) {
      return c.json<TriggerResponse>({ status: 'success', message: 'no sim data yet' }, 200);
    }
    const next = addDays(latest, 1);
    const existing = await store.getPollPostId(next);
    if (existing !== undefined) {
      return c.json<TriggerResponse>(
        { status: 'success', message: `chain healthy; poll for ${next} already open` },
        200
      );
    }
    // Only resume a broken chain: the latest day must already have a battle
    // (a poll-only day is mid-cycle and must NOT get a successor poll).
    const battleId = await store.getBattlePostId(latest);
    if (battleId === undefined) {
      return c.json<TriggerResponse>(
        { status: 'success', message: `${latest} still mid-cycle; nothing to resume` },
        200
      );
    }
    const { date, postId } = await openSimAwarePoll();
    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `resumed broken chain: poll post ${postId} live for ${date}`,
      },
      200
    );
  } catch (error) {
    console.error('on-comment catch-up failed', error);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'catch-up failed',
      },
      500
    );
  }
});