# Devpost submission draft — SIDES

> Working draft for the Reddit "Game of the Day" Hackathon submission.
> Deadline: **Dec 8 2026, 6PM PST**. Paste-ready sections below; the demo
> video script (with narration) is the last section.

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
or Flood?", "Should clouds have speed limits?", something your community
actually cares about. Every vote is an enlistment: option A mints you **Ember**
(crimson), option B mints you **Tide** (teal). While the poll is open the
field shows hooded sentinels on the night desert — camp sizes are secret
until The Count. Your camp is permanent and visible everywhere — on your
cards, your battle posts, your war meter.

**The next day is war.** At 09:00 UTC The Count lands: vote tallies reveal
as chunky soldier ranks, matchups seed, and every voter is matched into a
**turn-based card duel against a human survivor of the opposing camp** — a
real person who voted the other way, not a bot. Only when a side runs short
does the Wildling AI step in as the neutral green zombie that fills the lane.
Duels are async with 2-hour turn timers, so they fit inside normal Reddit
browsing: play a card, go about your day, come back to watch your HP trade.

**Everything is visible.** The war meter is a live, shared bar that lurches
with every duel result — the whole subreddit watches Ember and Tide pull
ahead. Battle posts show both fighters dueling in a sun-lit desert arena —
the same stage the day settles in — with card reactions, battle logs, streak
flames, and a turn-timer rim light. When the day settles, the **aftermath**
shows the battlefield: the winning camp celebrating in rows on the arena
floor, the loser's field frozen mid-stagger — and your personal duel result,
explicitly captioned ("YOUR DUEL: YOU WON") so your loss never reads as your
camp's defeat.

**The loop closes daily.** At 21:00 the settlement runs, the war meter
locks in, and tomorrow's poll post publishes automatically. Every battle
ends by funnelling you back into the next vote; every vote arms tomorrow's
war.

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
- **One art pipeline, one world.** The entire cast (99 sprites: champions,
  rivals, crowd citizens, the Wildling) comes from a single base mesh —
  identity is painted skin, posed and rendered headlessly in Blender
  through a Freestyle **ink-outline** pass, then the same rig renders the
  night-desert scenery (saguaro cacti, stacked-rock formations, dry brush).
  Poll, count, battle and aftermath all share one desert night, so the
  day's four posts read as one continuous world. The whole pipeline lives
  in the repo (`pipeline/`) — anyone can re-render every sprite from source.
  No AI-generated art, with one disclosed exception: the aftermath arena
  backdrop is a Blender stage render finished with an img2img polish pass —
  full provenance in `pipeline/arena-studio/PROVENANCE.md`.
- **Sound is procedural** — an Atari-2600-flavored Web Audio synth (pulse
  blips, triangle bass, noise channel) with **zero audio assets**. Card
  blips, turn ticks, victory/defeat stings, tally coin-ups, and an opt-in
  140-BPM chiptune loop that sits ~6 dB under the SFX.

## Assets & attribution

All character and UI art: **[Kenney](https://kenney.nl)** — CC0 (public
domain), commercial use permitted. Packs used: **Animated Characters
(Protagonists + Survivors)** for the 3D character models, Board Game Icons,
Medals, Ranks, UI Pack, Monster Builder (parts). The models are posed,
painted, and re-rendered through our own headless-Blender Freestyle-ink
pipeline; the night-desert scenery is primitive-built in the same rig.
License texts ship in the repo. Logo typeface: **Luckiest Guy** by
Astigmatic — Apache 2.0, bundled in-app with its license text. The only
non-procedural asset is the arena backdrop: our coding agent designed and
built the stage in Blender and rendered it
(`pipeline/arena-studio/source-blender-render.png`), MiniMax H3 generated
the shipped backdrop from that design (text-to-image, seed 707707), and a
deterministic daylight-grade recipe finished it — source image, origin
render, and recipe all ship in `pipeline/arena-studio/` so the chain is
verifiable.
Everything else is rendered from our own scene files or Kenney CC0.

---

## Demo video (<60s) — shot-by-shot script + narration

> **Division of labour:** you record the screen (OBS is installed); I
> synthesize the narration (edge-tts neural voice), and assemble the final
> cut with ffmpeg (trims, narration, game-audio mix, end card, captions).
>
> **Recording setup:** OBS → Display Capture (or Window Capture of the
> browser), 1920×1080, 30fps, **record desktop audio** (the game's synth
> SFX are what sell the hits). Keep the r/SIDESTest post list scrolled so
> the shots below are reachable. Do the shots in order, one take each —
> I'll trim.

### The script (record top to bottom)

> Narration is **already synthesized** (Ava, `en-US-AvaMultilingualNeural`)
> under `docs/video/narration/` — one file per shot plus a continuous read.
> Record **six separate takes**, one per shot; the VO files set each shot's
> minimum length (narration + ~1.5s of breathing room). Durations measured:

| # | File | VO len | Shot length | What to do | Narration line |
|---|------|--------|-------------|------------|----------------|
| 1 | `shot1-feed.mp3` | 5.3s | **7s** | **Feed wide shot.** r/SIDESTest feed: tonight's aftermath post at feed size — sun-lit arena, camp chips, VICTORY banner. Slow scroll, keep the post in frame. | "Every day, this subreddit votes on one question. Every vote picks your side." |
| 2 | `shot2-poll.mp3` | 5.1s | **8s** | **The poll.** Open the open poll post inline. Click a camp option → chip flips to JOINED, coin blip. Open FULL VIEW → the hooded sentinels on the night desert, "SIZES SECRET UNTIL THE COUNT". | "Tomorrow, The Count mints you into a camp — and your ballot becomes a soldier." |
| 3 | `shot3-count.mp3` | 3.0s | **6s** | **The Count.** (Mod menu → Run The Count, or `!sides advance`.) The sentinel ranks resolve into ×N soldier ranks with count stickers. | "When the votes land, the ranks reveal." |
| 4 | `shot4-duel.mp3` | 10.9s | **17s** | **The duel.** Open the battle post expanded. YOUR TURN rim light. Play STRIKE → HP drains, strike blip, battle-log line. Opponent replies. Play GUARD → guard blip. | "Then you fight — card by card — against a real player from the other side. Async turns: play a card, go about your day, come back to watch the HP trade." |
| 5 | `shot5-aftermath.mp3` | 5.1s | **10s** | **The aftermath.** Resolve the duel (`!sides advance`): victory sting, then the sun-lit arena aftermath — winner celebrating, loser frozen mid-stagger, the personal-duel caption, the war meter lurching. | "When the dust settles, your camp's war meter moves — for everyone to see." |
| 6 | `shot6-endcard.mp3` | 5.0s | **8s** | **End card.** Tomorrow's poll post appearing under the settled battle (the loop closing), hold on the SIDES wordmark. | "Polling is the draft. The war is the game. This is SIDES." |

**Total cut ≈ 56s** — narration is 34s of it; the rest is SFX and breathing
room. `full-take.mp3` (33s) is the continuous read if you'd rather record
one pass and eyeball the pacing.

### After you record

Hand me the raw capture (any path). I will:

1. Trim each shot to the table's timings (ffmpeg).
2. Concatenate, lay the narration track over it, duck the game audio under
   the VO, and master to -14 LUFS (Devpost-friendly).
3. Burn captions (many judges watch muted) + add a 2s end card with the
   tagline over the aftermath still.
4. Export 1080p MP4 (<60s cut) — plus a silent-captioned variant if you
   want one.

### Tips

- SFX are on by default; **turn MUS on** before shot 5 so the chiptune bed
  is in the recording.
- Use a hard-reload (`?v=N` or cache-bypass) after any deploy so the
  recording shows current art.
- The Wildling can't be forced easily with one account — if your duel
  opponent is human and idle, use the mod-menu advance to skip turns; the
  video reads the same.
- Shoot at browser zoom 100%, window ~1280×900 — the expanded views are
  built for it.

---

## Where the sounds live (for the video + curious judges)

There are **no audio files** — every sound is synthesized live in the
browser at runtime:

- **`src/client/lib/audio.ts`** — the synth itself: an Atari-2600 (TIA)
  emulation with pulse/square blips, triangle-ish bass, a white-noise
  channel, fast envelopes, and the 140-BPM music loop
  (`MUSIC_LEVEL = 0.42`, ~6 dB under the SFX, opt-in via the MUS toggle).
- **`src/client/lib/sound.ts`** — the event map (what triggers what):
  - `vote` — coin-up when either poll tally grows (also the sound-check
    blip when you unmute)
  - `strike` / `guard` / `trick` — one blip per card type as the duel log
    grows
  - `tick` — when the turn comes back to you
  - `victory` / `defeat` / `flip` — the duel outcome sting (draw gets the
    flip tick)
  - music loop — while the MUS toggle is on and the board has content
- Audio is created lazily on the first user gesture (browser autoplay
  policy) and every entry point no-ops safely without Web Audio.

For the video: just record with desktop audio on — the SFX fire from your
clicks. If you ever want the sounds as standalone files (e.g. for the
Devpost embed or a trailer), I can render each SFX to WAV offline in a
headless browser — say the word.