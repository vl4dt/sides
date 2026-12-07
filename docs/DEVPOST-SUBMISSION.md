# Devpost submission draft — SIDES

> Working draft for the Reddit "Game of the Day" Hackathon submission.
> Deadline: **Dec 8 2026, 6PM PST**. Paste-ready sections below; the video
> storyboard + script is the last section.

---

## Name

**SIDES**

## Tagline (elevator pitch)

**Every day a binary poll mints two camps. The next day you fight for the
side you voted for — and your camp's war meter moves.**

## Description (the piece judges read)

Most daily games ask you to show up. SIDES makes the subreddit itself the
game board: **polling is the draft, and the war is the game.**

**How a day works.** Every day a poll post asks one binary question — "Fire
or Flood?", "Cats or Dogs?", something your community actually cares about.
Every vote is an enlistment: option A mints you **Ember** (crimson), option
B mints you **Tide** (teal). Your camp is permanent and visible everywhere —
on your cards, your battle posts, your war meter.

**The next day is war.** At 09:00 UTC The Count lands: vote tallies reveal,
matchups seed, and every voter is matched into a **turn-based card duel
against a human survivor of the opposing camp** — a real person who voted the
other way, not a bot. Only when a side runs short does the Wildling AI step
in as the neutral green zombie that fills the lane. Duels are async with
2-hour turn timers, so they fit inside normal Reddit browsing: play a card,
go about your day, come back to watch your HP trade.

**Everything is visible.** The war meter is a live, shared bar that lurches
with every duel result — the whole subreddit watches Ember and Tide pull
ahead. Battle posts show both fighters in a Toy Arena scene with card
reactions, battle logs, streak flames, and a turn-timer rim light. When the
day settles, an aftermath scene shows the battlefield: the winning camp's
trophy raised, the loser's banner toppled, and your personal duel result —
explicitly captioned "YOUR PERSONAL DUEL" so your loss never reads as your
camp's defeat.

**The loop closes daily.** At 21:00 the settlement runs, trophies lock in,
and tomorrow's poll post publishes automatically. Every battle ends by
funnelling you back into the next vote; every vote arms tomorrow's war.

### Why it's different

- **Zero cold start.** Every voter is a player tomorrow. No install, no
  matchmaking queue, no retention problem — the community *is* the player
  base.
- **Commitment, not opinion.** You can't vote and spectate. Every ballot
  puts a body on tomorrow's field.
- **Human-vs-human by design.** You challenge the other side's actual
  survivors — the poll literally drafts your enemies.
- **Platform-native.** Poll posts, comment triggers (`!sides advance` for
  playtesting), scheduler crons, per-post Redis state. Nothing fights
  Reddit; everything rides it.

### Under the hood

- **Devvit Web** (React 19, Vite, Tailwind 4) with a pure, fully-tested
  game engine: **80 unit tests** on cards, seeded RNG, matchmaking, the turn
  resolver, Wildling AI, scoring, and idempotent settlement.
- **Zero `as` casts anywhere** — every post-data boundary passes a runtime
  validator; the compiler can't lie to you.
- **Deterministic seeding** (`daySeed(date, subredditId)`) makes matchups
  fair and replays reproducible; settlement is guarded by a
  `settled:{date}` hash so a retried cron tick can never double-count.
- **All art is CC0 Kenney** (Animated Characters, Mini Arena, Board Game
  Icons, UI Pack, Ranks, Medals) — the 3D fighter poses, banners, and
  backdrop are Kenney models posed and rendered through Blender. No
  AI-generated art. License text ships in the repo.
- **Sound is procedural** — an Atari-2600-flavored Web Audio synth with no
  audio assets at all. SFX on by default, music opt-in.

## Assets & attribution

All visual assets: **[Kenney](https://kenney.nl)** — CC0 (public domain),
commercial use permitted. Packs used: Animated Characters, Mini Arena,
Board Game Icons, UI Pack, Ranks, Medals. 3D renders (fighters, banners,
backdrop row, Wildling) produced in Blender from Kenney models. Water drop
icon custom-rendered from Kenney geometry. Logo typeface: **Luckiest Guy**
by Astigmatic — Apache 2.0, bundled in-app with its license text.

---

## Demo video (<60s) — storyboard + script

> Record in one sitting from the playtest sub. Captions matter: many judges
> watch muted. Keep the voiceover short and let the UI carry it.

| Time | Shot | On-screen text / VO |
| --- | --- | --- |
| 0:00–0:08 | The Dec-14 aftermath post at feed size (two camps, trophy, toppled banner, war meter) | "Every day, a poll mints two camps." |
| 0:08–0:18 | Open today's poll post, click a vote, chip flips to your camp; THE COUNT banner | "Your vote is enlistment. Pick a side." |
| 0:18–0:42 | Battle post expanded: YOUR TURN rim light, play STRIKE → HP drains → battle log line; play GUARD; opponent (or Wildling) answers | "The next day, you fight the side that voted the other way. Async turns — play a card, come back later." |
| 0:42–0:52 | KO / resolve → aftermath: trophy raises, loser banner falls, gold YOU marker over your camp, captioned personal-duel sticker | "Wins move the war. Everyone watches the meter." |
| 0:52–1:00 | War meter lurch + streak flame + tomorrow's poll post appearing | "Polling is the draft. The war is the game. SIDES." |

Shot list (capture with browser at ~2x, or Obsidian window-capture):

1. r/SIDESTest feed — aftermath post card (already live).
2. The open poll post — click Ember, watch the chip; run `!sides advance`
   (mod comment) or the mod-menu "Run The Count" to jump the lifecycle.
3. Battle post — click through to expanded view (the only place cards are
   playable), play a strike, screenshot the reaction.
4. `!sides advance` again to settle → aftermath scene.
5. Mod-menu "Open tomorrow's poll" for the loop-closing shot.

Tips:

- Use `?v=N` cache-bust when re-recording after a deploy.
- SFX are on by default — leave volume up for the strike/guard hits; they're
  cheap and characterful.
- End card: the tagline on the aftermath scene.