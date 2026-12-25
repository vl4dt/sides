# SIDES

**A daily binary poll on Reddit that turns tomorrow into a card duel.**

Every day, a poll asks one question. Voters are minted into two permanent
camps — **Ember** (crimson) and **Tide** (teal). The next day, every voter is
matched into a turn-based card duel — against a survivor of the opposing camp
if one's around, otherwise the Wildling AI. Wins move the subreddit's **war
meter**. Streaks burn bright. Lose too many days and your streak goes to zero.

The why: a daily poll is a throwaway interaction. I wanted the subreddit's daily binary vote to carry personal, ongoing stakes — camps you keep, duels you play, a war meter that remembers — so tomorrow's question is answered by people who showed up today.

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

## The duel (v2.1 rules, locked)

- **20 HP** each, block cap **15**
- Hand of **5 cards**, refilled each turn, drawn from a seeded card pool
- **STRIKE / GUARD / TRICK** — tricks carry Drain, Mend, or Feint effects
- **Cross-camp challenges**: when a human survivor of the opposing camp is
  available, you challenge *them*, not a bot (Wildling only fills empty lanes)
- Turn timers enforced **lazily** (on every state read + play), never wedging
- Matchups seeded by `daySeed(date, subredditId)` — deterministic, fair
- Playtest shortcut: comment `!sides advance` on the open poll to force the
  next lifecycle step immediately

## Presentation

- **Toy Arena** art direction: chunky cards, thick ink outlines, saturated
  flat colors, solid offset shadows, no glows.
- All icons and scenery are **Kenney assets (CC0)** — 3D character poses
  rendered through Blender, a Mini Arena backdrop row, and a custom water
  drop icon. Credit + license in `src/client/assets/kenney/LICENSE.txt`.
- **Procedural Web Audio** (no audio assets): Atari-flavored SFX on by
  default, opt-in synth music, toggles persisted per user.
- **Aftermath scene** on battle resolution: two camp territories, winner's
  trophy and banner, toppled loser banner, gold YOU marker over your camp,
  and a personal-duel result sticker explicitly captioned so it never reads
  as the camp war result.

## Architecture

```
src/
  shared/        # type contracts + cast-free runtime post-data validators
    game.ts      # all types (PollPostData, BattlePostData, views, duel state)
    postdata.ts  # asPollPostData / asBattlePostData — no TS casts anywhere
  server/
    game/        # PURE engine: cards, rng, matchmaking, turnResolver,
                 # wildlingAI, scoring, stalemateResolve — 80 unit tests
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
  `node:test` (80/80 passing).

## Commands

```bash
npm run build        # vite build → dist/client + dist/server
npm run test:types   # tsc --build (strict, no emit errors allowed)
npm run lint         # eslint
npm run test:unit    # node --test (80 tests)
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

## Art & licensing

All shipped art is **Kenney** (kenney.nl), licensed **CC0 — free for
commercial use, no attribution required** (credited here anyway, out of
habit): Animated Characters, Mini Arena, Board Game Icons, UI Pack, Ranks,
Medals. The 3D poses (fighters, banners, Wildling, backdrop row) are Kenney
models rendered and posed in Blender. Full per-pack license text:
`src/client/assets/kenney/LICENSE.txt`. No AI-generated art anywhere.
Art direction and asset contracts: `ART-SPEC-sides.md` (repo root, companion
to `SPEC-sides-v1.md`).

---

**Devpost:** https://devpost.com/software/sides-715co2 · **Demo video:** https://youtu.be/iwuIPoJ-Tqg · **Playtest:** https://www.reddit.com/r/SIDESTest/ · **App:** https://developers.reddit.com/apps/sides-daily
