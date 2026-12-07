// Mod menu — playtest tools for running the daily loop on demand.

import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { addDays, dateKeyOf } from '../core/time.ts';
import { openPollPost, runCount, runResolveAndPublish } from '../core/flow.ts';
import * as store from '../core/store.ts';

export const menu = new Hono();

const ui = (message: string): UiResponse => ({
  showToast: message,
});

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// Playtest cycles can drift ahead of real time (each resolve publishes the
// next day's poll), so scan a generous forward window for open work.
const candidateDays = (from: string, span: number): string[] => {
  const out: string[] = [];
  for (let i = 0; i <= span; i += 1) {
    out.push(addDays(from, i));
  }
  return out;
};

// The sim calendar runs ahead of the real clock during playtests (every
// resolve publishes the next day). Find the latest date that already has
// data so playtest tools can follow the chain instead of the real today.
const latestActiveDate = async (span: number): Promise<string | null> => {
  let latest: string | null = null;
  for (const date of candidateDays(dateKeyOf(Date.now()), span)) {
    const [pollId, battleId, plan] = await Promise.all([
      store.getPollPostId(date),
      store.getBattlePostId(date),
      store.getPlan(date),
    ]);
    if (pollId !== undefined || battleId !== undefined || plan !== null) {
      latest = date;
    }
  }
  return latest;
};

menu.post('/open-poll', async (c) => {
  try {
    // Playtest shortcut: open the poll for the day after the latest day on
    // the sim calendar (falling back to real tomorrow for a fresh install).
    const latest = await latestActiveDate(14);
    const target =
      latest === null
        ? new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
        : addDays(latest, 1);
    const postId = await openPollPost(target);
    return c.json<UiResponse>(
      {
        showToast: `Poll open for ${target}`,
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${postId}`,
      },
      200
    );
  } catch (error) {
    console.error('menu open-poll failed', error);
    return c.json<UiResponse>(ui('Failed to open poll'), 400);
  }
});

menu.post('/run-count', async (c) => {
  try {
    const body = await c.req
      .json<{ date?: string }>()
      .catch((): { date?: string } => ({}));
    const date =
      body.date !== undefined && ISO_DATE.test(body.date) ? body.date : undefined;
    const result = await runCount(Date.now(), date);
    return c.json<UiResponse>(
      ui(`Counted: ${String(result.duels)} duels opened (${result.date})`),
      200
    );
  } catch (error) {
    console.error('menu run-count failed', error);
    return c.json<UiResponse>(ui('Count failed'), 400);
  }
});

// Playtest tool: count the most recent poll that is open but uncounted,
// so a playtest can run the duel loop without waiting for the 09:00 cron.
menu.post('/count-open', async (c) => {
  try {
    const nowMs = Date.now();
    const today = dateKeyOf(nowMs);
    const candidates = candidateDays(today, 10);
    for (const date of candidates) {
      const plan = await store.getPlan(date);
      if (plan !== null) {
        continue;
      }
      const poll = await store.getPollPostData(date);
      if (poll === null || poll.phase !== 'POLL_OPEN') {
        continue;
      }
      const result = await runCount(nowMs, date);
      return c.json<UiResponse>(
        {
          showToast: `Counted ${result.date}: ${String(result.duels)} duels opened`,
        },
        200
      );
    }
    return c.json<UiResponse>(ui('No open poll waiting for its count'), 200);
  } catch (error) {
    console.error('menu count-open failed', error);
    return c.json<UiResponse>(ui('Count-open failed'), 400);
  }
});

// Playtest tool: resolve the most recent day that has duels but no RESOLVED
// battle post yet, so a playtest can close the loop without waiting for 21:00.
menu.post('/resolve-open', async (c) => {
  try {
    const nowMs = Date.now();
    const today = dateKeyOf(nowMs);
    const candidates = candidateDays(today, 10);
    for (const date of candidates) {
      const plan = await store.getPlan(date);
      if (plan === null) {
        continue;
      }
      const battle = await store.getBattlePostData(date);
      if (battle === null || battle.phase === 'RESOLVED') {
        continue;
      }
      const result = await runResolveAndPublish(nowMs, date);
      return c.json<UiResponse>(
        ui(`Resolved ${result.resolved}; next poll published (${result.published})`),
        200
      );
    }
    return c.json<UiResponse>(ui('No open day waiting for its resolve'), 200);
  } catch (error) {
    console.error('menu resolve-open failed', error);
    return c.json<UiResponse>(ui('Resolve-open failed'), 400);
  }
});

menu.post('/run-resolve', async (c) => {
  try {
    const body = await c.req
      .json<{ date?: string }>()
      .catch((): { date?: string } => ({}));
    const date =
      body.date !== undefined && ISO_DATE.test(body.date) ? body.date : undefined;
    const result = await runResolveAndPublish(Date.now(), date);
    return c.json<UiResponse>(
      ui(`Resolved ${result.resolved}; tomorrow's poll published`),
      200
    );
  } catch (error) {
    console.error('menu run-resolve failed', error);
    return c.json<UiResponse>(ui('Resolve failed'), 400);
  }
});