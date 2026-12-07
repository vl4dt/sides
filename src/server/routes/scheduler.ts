// Scheduler endpoints — wired to cron tasks in devvit.json.

import { Hono } from 'hono';
import { runCount, runResolveAndPublish } from '../core/flow.ts';

export const scheduler = new Hono();

/** 09:00 UTC — THE COUNT: tally the poll, mint camps, open duels. */
scheduler.post('/count', async (c) => {
  try {
    const result = await runCount(Date.now());
    return c.json({
      status: 'success',
      message: `Counted ${result.date}: ${String(result.duels)} duels opened`,
    });
  } catch (error) {
    console.error('scheduler count failed', error);
    return c.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'count failed',
      },
      500
    );
  }
});

/** 21:00 UTC — THE RESOLVE + THE PUBLISH: close the day, open tomorrow's poll. */
scheduler.post('/resolve-and-publish', async (c) => {
  try {
    const result = await runResolveAndPublish(Date.now());
    return c.json({
      status: 'success',
      message: `Resolved ${result.resolved} duels; published poll post ${result.published}`,
    });
  } catch (error) {
    console.error('scheduler resolve failed', error);
    return c.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'resolve failed',
      },
      500
    );
  }
});