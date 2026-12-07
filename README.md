# SIDES ⚔️

**A daily binary poll on Reddit that turns tomorrow into a card duel.**

Every day, a poll asks one question. Voters are minted into two permanent
camps — **Ember** (crimson) and **Tide** (teal). The next day, every voter is
matched into a turn-based card duel against a random opponent from their camp.
Wins move the subreddit's **war meter**. Streaks burn bright. Lose too many
days and your streak goes to zero.

Built for the Reddit "Game of the Day" Hackathon (deadline Dec 8 2026).

## How a day works (all times UTC)

| Time | Event |
| --- | --- |
| 21:00 (day N) | **Resolve & Publish** — yesterday's duels settle, trophies + war meter move, tomorrow's poll post is published |
| all day N+1 | **Vote** — pick Ember or Tide; you can switch until the count |
| 09:00 (day N+1) | **The Count** — votes tally, matchups are seeded, duels open |
| all day | **Duel** — turn-based, async, 2-hour turn timers, wildlings fill gaps |
| 21:00 (day N+1) | **Stalemate check** — unfinished duels auto-resolve; settlement runs once |

Two scheduler crons (`0 9 * * *` and `0 21 * * *`) drive the whole loop.
Settlement is idempotent via a `settled:{date}` hash guard, so a retried
scheduler tick never double-counts.

## The duel (v2.0 rules, locked)

- **20 HP** each, block cap **15**
- Hand of **5 cards**, refilled each turn, drawn from a seeded card pool
- **STRIKE / GUARD / TRICK** — tricks carry Drain, Mend, or Feint effects
- **Wildling AI** plays the human-less sides; turns resolve synchronously
- Turn timers enforced **lazily** (on every state read + play), never wedging
- Matchups seeded by `daySeed(date, subredditId)` — deterministic, fair

## Architecture

```
src/
  shared/        # type contracts + cast-free runtime post-data validators
    game.ts      # all types (PollPostData, BattlePostData, views, duel state)
    postdata.ts  # asPollPostData / asBattlePostData — no TS casts anywhere
  server/
    game/        # PURE engine: cards, rng, matchmaking, turnResolver,
                 # wildlingAI, scoring, stalemateResolve — 66 unit tests
    core/        # keys.ts (Redis map), time, content (14 authored entries),
                 # store (typed Redis layer), flow (lifecycle orchestrator),
                 # views (server-built view models)
    routes/      # Hono: /api/{state,vote,play}, scheduler, menu, triggers
  client/        # React entrypoints: poll, poll-expanded, battle, battle-expanded
```

Design notes:

- **Post data is per-post, not per-user** — inline views render shared bits
  from `context.postData` plus one light `GET /api/state` for the user's slice.
- **No tRPC** — plain Hono routes with a typed client (`src/client/lib/api.ts`).
- **Never trust post data** — every boundary goes through runtime validators;
  the codebase contains zero `as` type casts (enforced by review).
- **The engine is pure** — no I/O, no Devvit imports; fully testable with
  `node:test` (66/66 passing).

## Commands

```bash
npm run build        # vite build → dist/client + dist/server
npm run test:types   # tsc --build (strict, no emit errors allowed)
npm run lint         # eslint
npm run test:unit    # node --test (66 tests)
npm run dev          # watch build; pair with `devvit playtest <subreddit>`
```

## Playtesting

1. `npm run dev` in one terminal, `devvit playtest <your-sub>` in another.
2. Use the three moderator menu items (SIDES: Open tomorrow's poll / Run The
   Count / Resolve & publish) to force the lifecycle without waiting for crons.
3. The poll post opens automatically on app install.

## Config

- Scheduler crons are UTC-fixed (day key = UTC calendar date). V1 is
  UTC-only; a per-subreddit `utcOffset` setting is a planned follow-up.
- `turnMinutes` reads from app settings (default 120).

## Art

Placeholder SVGs + `art-bible-preview.html` live in `assets-demo/refs/`;
drop-in swaps follow `ART-SPEC-sides.md` (filename + viewBox contract,
palette tokens locked: ink `#241E1B`, paper `#F2E8D5`, wood `#C89B5A`, etc.).