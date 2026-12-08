# SIDES — Complete Game Specification (v2.1)
**Daily poll → faction war, fought as an async turn-based card duel inside Reddit posts.**
v2.1 adds **cross-camp challenges** (survivors fight humans, not bots) and the
`!sides advance` comment trigger for playtesting. Full art direction (Toy Arena +
Blender-rendered Kenney 3D sprites) lives in `ART-SPEC-sides.md` v2.0.
Hackathon: Reddit Game of the Day (deadline **Dec 8 2026, 6PM PST**) · Platform: Devvit Web · Template: `devvit-template-react` (cloned to `sides/`, deps installed, build verified) shipping `devvit`/`@devvit/web`/`@devvit/start` **0.15.4**, Node ≥24, React 19, Vite 8, Tailwind 4, Hono, `node:test`. Fallback only: if the CLI misbehaves, pin the three devvit packages to 0.15.3 manually.
Companions: `ART-SPEC-sides.md` (art direction + asset contracts) · `ANALYSIS-reddit-game-of-the-day-hackathon.md` (vetting research).
This document supersedes the v1.0 batched hidden-pick duel design (§5 of the old spec) with the turn-based core.

---

## 1. One-liner & pitch

> Every day, a binary poll mints two camps. The next day you fight for the side you voted for — turn-based card duels against whoever voted the other way — and your camp's war meter moves.

**Mandatory pitch framing:** "Polling is the draft. The war is the game." The first screen and the demo video must read as *faction conflict*, never as a survey. (Vetting: no live entrant does poll→persistence→playable-conflict; The Daily Zomble, prior event, did persistence-without-polls.)

### Design pillars (every feature must serve ≥1)
1. **The vote is a commitment.** Voting isn't an opinion, it's a enlistment. Non-voters can't fight.
2. **The war is visible.** HP bars, war meter, turn states, battle logs — motion and stakes on every screen, at feed size and expanded.
3. **The loop closes daily.** Every battle ends by funnelling you into tomorrow's poll; every poll ends by minting tomorrow's war.

### Why it wins / why it's a business
- Most Reddit-native behavior there is (polling); only candidate with **zero cold-start problem** (every voter is a player tomorrow).
- Empty lane on r/Devvit (verified all-time, Dec 5–6).
- Business layer: daily ritual → streaks → cosmetics IAP (card skins, camp banners) via Devvit Payments → brand-sponsored poll questions → web/mobile port (factions = accounts).

---

## 2. Glossary

| Term | Meaning |
|---|---|
| **Camp** | Permanent visual faction: **Ember** (crimson) or **Tide** (teal). Option A → Ember, option B → Tide. Never changes. |
| **Faction name** | Daily authored name for a camp's members (e.g. "The Solitaries"). Typography only; art stays the camp sigil. |
| **Poll** | Day N's binary question. Voting open 21:00→09:00. |
| **The Count** | Poll close + tally reveal at 09:00; mints memberships. |
| **Battle Day** | Day N+1: duels run 09:00→21:00. |
| **Duel** | One player vs one opponent (or Wildling), turn-based, best-of-HP. |
| **Wildling** | Neutral NPC opponent — a green zombie rendered from the 3D sprite cast — for uneven sides and solo players. |
| **Cross-camp challenge** | v2.1 bonus duel: a survivor may challenge any *opposing-camp* survivor still in an ACTIVE duel; winner's camp marches (see §6.7). |
| **War meter** | Camp-scored tug bar; +3 win / +1 draw / 0 loss per duel. |
| **Season** | 7 days of war meter; weekly reset; last-season winner shown as text. |
| **Trophies** | Personal duel wins. |
| **Streak** | Consecutive battle days with ≥1 submitted card. Display only in V1. |

---

## 3. Daily rhythm (the spine)

All times UTC by default, configurable per-subreddit in app settings. Two scheduler jobs per day.

```
21:00  ─── THE PUBLISH ───
       resolve nothing (previous duels resolved at 21:00 too — see below)
       publish TODAY'S POLL post (voting open until 09:00)
09:00  ─── THE COUNT ───
       poll closes → tally revealed on poll post (THE COUNT banner)
       every voter minted to their voted camp; switch counter published
       hands dealt (seeded); pairings made; WILDLINGS assigned
       publish BATTLE DAY post; duels open; turn timers start
09:00→21:00  duels run; turns alternate; 2h turn timers
21:00  ─── THE RESOLVE ───
       timed-out turns auto-played; unfinished duels resolved by HP compare
       battle post flips to resolved: logs, war meter delta, leaderboards, streak
       war meter persists into season; loop continues at 21:00 publish
```

A player always has something live in the feed: either a poll (evening/morning) or a battle (day). Two posts per day coexist — deliberate, for feed presence.

**Failure recovery:** if a scheduler run is missed, the next run detects stale state (open turns past deadline, unresolved duels) and resolves them before doing its job. The game must never wedge.

---

## 4. The poll (Day N)

- **One question, two options.** Authored daily content (§12), never user-generated in V1.
- Voting: click an option on the post. **Last write wins until close** (switching allowed; switch count revealed at The Count as social spice).
- **One account, one vote** (Redis key per user per day). No ban-evasion handling in V1 (documented in README).
- **No live tally** in V1 — a countdown instead; results revealed at close. (Cuts post-data churn.)
- **Non-voters** see a spectator state: "The Uncommitted cannot fight." CTA to vote in the current poll to join tomorrow.
- **Tie tallies are fine.** Camps are memberships, not winners; war meter starts 50/50 regardless.
- Poll post states: `POLL_OPEN` → (close) `THE COUNT` (tally, camp sizes, switch count, "Battle posts now live" + navigation link).

---

## 5. Factions & camps

- Membership = your vote at The Count. Camp colors permanent (§ART-SPEC §4).
- Faction name = daily authored string, rendered in typography over the camp sigil.
- Camp sizes published at The Count; a 3-vs-3 war is as valid as a 90-vs-40.

---

## 6. Duel mechanics (turn-based core)

### 6.1 Setup
- Seeded random pairing of the day's population (seed = hash(date + subredditId)). Odd-one-out and empty-side players are matched to **Wildlings**.
- **Coin flip** (seeded) decides who moves first each duel.
- Both duellists: **20 HP**, **0 block**, hand of 5.

### 6.2 Cards
Card = `{ id, name, type, power, effect?, flavor }`. Type ∈ {STRIKE, GUARD, TRICK}. Power 1–9.

| Type | On play |
|---|---|
| ⚔ **STRIKE** | Deal `power` damage (block absorbs first). |
| 🛡 **GUARD** | Gain `power` **block** (persists until spent; cap 15). Counter-damage 1. |
| 🎭 **TRICK** | Deal 1 damage + one effect: **Drain** (remove up to 2 enemy block) · **Mend** (heal self 2, cap 20) · **Feint** (+2 damage to your next STRIKE). |

- **Hand:** 5 cards, refills to 5 from a seeded infinite deck after each play. First hand guaranteed ≥1 of each type (seeded fix-up).
- **No deck-out.** No mana. The game is a damage-race vs block-vs-utility knife fight; the emergent cycle: STRIKE pressure beats slow TRICK users, GUARD beats STRIKE bursts via block, TRICK's Drain punishes block-stacking.
- **Ordering within the hand is free choice** (it's turn-based now — which card you play *this turn* is the decision).

### 6.3 Turn flow
1. Server state: `YOUR_TURN` or `ENEMY_TURN`.
2. On your turn: tap a card in your hand → it resolves server-side instantly → log entry appended → turn passes.
3. Block persists across turns until consumed.
4. **Turn timer: 2h.** Timeout → auto-play cheapest legal card (lowest power; tie → first in hand).
5. Duel ends when either HP ≤ 0. Log gets a KO stamp.
6. If neither HP ≤ 0 by 21:00 → **stalemate resolve**: compare HP (ties → draw).

### 6.4 Wildling AI (deterministic, seeded)
Priority list, first match wins:
0. **Opening prowl** (first play of the duel): if holding GUARD → play lowest GUARD. The wildling "sizes up" its foe; gives the human a free tempo. (Handicap — wild, not sly.)
1. If my HP − enemy potential ≤ 0 risk and I have GUARD → play highest GUARD.
2. If enemy block = 0 and I have STRIKE with power ≥ 5 → play it.
3. If I have TRICK:Drain and enemy block ≥ 2 → play it.
4. If my HP ≤ 5 and I have TRICK:Mend → play it. (Handicap: threshold 5, not 8 — attrition wins stay hard for the AI.)
5. Else → lowest-power STRIKE, else GUARD, else TRICK (fallback order).
Difficulty is one knob in settings (wildling only; player-vs-player is never tuned). Playtested 2026-12-07: without the P0/P4 handicaps the AI won 3/3 casual duels; handicaps keep it threatening but beatable.

### 6.5 Outcomes & scoring
- Duel win: **+3** war meter to your camp; **+1 trophy**; loss: 0/0; draw: **+1/+1**.
- Personal: trophies, faction leaderboard (top 10 on resolved battle post).
- Streak: consecutive battle days with ≥1 submitted card; flame counter on post; no mechanical bonus in V1.
- Season: 7 days; at reset, last season's winning camp shown as text line on battle posts.

### 6.6 The battle log (the juice)
Every resolution appends lines to a per-duel log rendered on the battle post:
```
— you open (coin flip) —
T1  you  🛡 Hedge Wall (7)     block +7, counter 1
T2  foe  ⚔ Thorn Cudgel (6)    you block 7→2, you take 1
T3  you  🎭 Silver Tongue (4)   Drain 2 → foe block 0; 1 dmg
...
KO — your camp +3 war points · 🔥 streak 4
```
This is the screenshot, the shareable artifact, and the demo-video centerpiece.

### 6.7 Cross-camp challenges (v2.1)

Once your daily duel is still ACTIVE (you're a survivor), you may issue **one
challenge per day** to a duellist of the **opposing camp**:

- **Eligibility:** target must be a human survivor (ACTIVE duel phase, not busy in
  another challenge, not you). Bots are never challenge targets — challenges are
  *survivors fighting humans*.
- **Mechanics:** identical deck/rules/turn timer as the daily duel; a separate
  `ChallengeRecord` + duel keyed by challenge id. Side 0 = challenger.
- **Resolution:** idempotent settle — war points and trophies apply once, guarded
  by a `settled` flag.
- **UI:** a purple-accented `ChallengeBoard` sticker on the expanded battle post
  (challenger/target role, HP/block, hand, log, outcome banner).
- Both sides of a challenge see it live on their battle posts; the challenge
  resolves through the same turn machinery as daily duels.

---

## 7. Screens & state machine

### Post states (per post, per user)
`SPECTATOR` (didn't vote / no duel) · `POLL_OPEN` · `COUNT` · `BATTLE_YOUR_TURN` · `BATTLE_ENEMY_TURN` · `BATTLE_COMMITTED_WAIT` (timer running, not your move) · `RESOLVED`.

### Poll post
- **Inline:** question, two option buttons, countdown, phase badge. Post-data-driven (no server call).
- **Expanded:** buttons + toast confirmations, countdown, camp name previews with sigils, "How tomorrow works" 3-step teaser, link to yesterday's battle post.
- **At close:** THE COUNT banner (§ART-SPEC #11), tally, camp sizes, switch count, link to battle post.

### Battle post
- **Inline:** your camp badge + sigil, **war meter bar**, state line (`YOUR TURN · 1h 12m left` / `RESOLVED · EMBER +12`), HP pips. Post-data-driven.
- **Expanded, your turn:** enemy portrait + HP/block, your HP/block, hand of 5 (tap to play), turn timer, log so far.
- **Expanded, enemy turn:** same board, hand dimmed, "enemy is thinking…" shimmer, your last 3 log lines.
- **Expanded, resolved:** full log, trophies, faction leaderboard, war delta, streak, **"Vote in today's poll →"** navigation (loop closes).
- **Spectator:** muted view, live war meter, CTA to today's poll.

### Push notifications
On `YOUR_TURN` (and optionally 15-min-before-timeout), send push if the user opted in (Devvit push notifications, experimental). **Fallback if unavailable/unopted:** inline badge flips to pulsing " YOUR MOVE" — the feed itself pulls players back. Push is enhancement, never dependency.

### Navigation graph
poll post ⇄ battle post (both directions), battle(resolved) → today's poll. Leaderboard names link to nothing in V1 (no user profiles).

---

## 8. Data model (Redis)

```
content:{date}              hash  question, optA, optB, nameA, nameB, arenaFlavor
poll:{date}                 hash  closesAt, openedAt
vote:{date}:{userId}        str   "A"|"B"            last write wins
switches:{date}             int   vote-change counter
tally:{date}                hash  a, b
faction:{date}:{userId}     str   "A"|"B"            minted at The Count
hand:{date}:{userId}        str[] cardIds (5)        seeded deal + refill queue
duel:{date}:{matchId}       hash  players[2], firstMover, hp[2], block[2],
                                 turnUserId, turnDueAt, logJson, state, winner
match:{date}:{userId}       str   matchId | "wildling:{seedIdx}"
war:{seasonId}              hash  scoreA, scoreB, winner (post-reset)
player:{userId}             hash  streak, trophies, lastBattleDate
settings                   hash  tz offset, turnMinutes(120), seasonDays(7)
```

- **Determinism:** `seed = hash(date + subredditId)` drives pairing, coin flips, hands, wildling decks → fair, replayable, unit-testable.
- **Pure logic modules** (`src/server/game/`): `matchmaking`, `dealing`, `turnResolver`, `stalemateResolve`, `wildlingAI`, `scoring`. All pure functions over plain objects; Redis is I/O only. Covered by `node:test` (the template's `npm run test:unit` runner, zero extra deps).
- Post-data payload (<2KB budget): `{phase, camp, hp, block, enemyHp, enemyBlock, turnState, dueAtSec, warSplitA, streak, trophies}`.

---

## 9. Devvit integration

| Piece | Use |
|---|---|
| `devvit.json` | customPostEntryPoints: `poll`, `battle`; scheduler tasks `count` (09:00) + `resolveAndPublish` (21:00); settings schema |
| Comment trigger | `!sides advance` (onCommentSubmit) moves the sim one step — count an open poll, or resolve the open day and publish tomorrow. Playtest/demo tooling; ungated is fine because the app is never published |
| Scheduler | the two daily jobs + stale-state recovery |
| Post data | all inline rendering (zero server calls in feed) |
| Redis | §8 |
| App-account posts | scheduler publishes poll & battle posts (same pattern as Wickline Daily) |
| Navigation | §7 graph |
| Toasts | vote confirm, card-play confirm |
| Push notifications | your-turn alerts (experimental; fallback inline) |
| Realtime | **not used in V1** (deferred "last call" window is post-hackathon) |
| Blob storage | **not used in V1** (share cards deferred) |

App is **never published** for the hackathon (playtest only). Demo post lives in a public subreddit with <200 members.

---

## 10. Edge cases & failure modes

| Case | Handling |
|---|---|
| Sub with 0–1 voters | Battle post shows "the dish is empty" + poll CTA; Wildlings only appear when ≥1 player exists |
| One side empty | Every player duels a Wildling |
| Tie tally | Fine; war starts 50/50 |
| Vote switched after close | Impossible (close ends writes) |
| Player leaves sub mid-duel | Duel auto-resolves as their loss at next resolve run |
| Scheduler missed | Next run resolves stale duels/turns first (§3) |
| Both players idle all day | Auto-play + stalemate resolve guarantees a result |
| Redundant/vote-farming accounts | Out of scope V1; disclosed in README |
| Settings changed mid-season | Season reset honors new seasonDays from next season boundary only |

---

## 11. Content system

Daily entry schema: `{ date, question, optA, optB, nameA, nameB, arenaFlavor }`.
Authoring rules: absurd or probing, never trivia, never political, never about Reddit, never about the game itself. 14 entries authored for demo+launch week (7 examples in §12 of the old list, re-listed in `content-seeds.json` at build time).

---

## 12. Art integration

Per `ART-SPEC-sides.md` ("Toy Arena" direction): chunky stickers, fat ink
outlines (`#171034`), saturated flat colors, solid offset shadows, no glows (one
sanctioned exception: a gold rim-light pulse as the turn indicator). The cast is
**rendered 3D sprites** — headless Blender/EEVEE + Freestyle ink passes over Kenney
"Animated Characters" Protagonists/Survivors packs (both CC0): 10 characters,
66 sprites (~1.4MB), integrated via `SpriteFigure.tsx` with card-play reaction
poses. Kenney **Mini Arena** 3D props (camp banners, trophy, ruins — rendered
through the same pipeline) stage the arena and the aftermath. Kenney 2D CC0 packs
(UI, Ranks, Board Game Icons, Medals, Icons) supply glyphs, insignia, and
stickers, mask-tinted through `KenneyIcon`. Sound is fully procedural: a tiny
Atari-2600 TIA Web Audio synth (`lib/audio.ts`) — square/triangle/noise SFX plus
an opt-in chiptune loop, no audio assets. Camp layout is law: Ember left, Tide
right. No AI-generated art, except the aftermath arena backdrop (Blender
stage render + one disclosed img2img polish pass; chain in
`pipeline/arena-studio/PROVENANCE.md`). Kenney
credited in the submission write-up; `LICENSE.txt` ships with the assets.

---

## 13. Test plan

1. **Unit (node:test):** dealing determinism + type guarantee; turn resolver (damage/block/draining/mend/feint, KO, caps); stalemate; wildling AI priorities; matchmaking parity + wildling fill; scoring/season reset.
2. **Integration (playtest):** full 3-day fake season with 2+ own accounts in a playtest sub: poll → count → deal → duel to KO → resolve → war meter → next day.
3. **UI Simulator + devices:** inline render at feed size; expanded on mobile web + app; logged-out spectator view.
4. **Legibility pass:** every asset at 48px (ART-SPEC §1 style rules).

---

## 14. Three-day build plan

**Day 1:** scaffold template (DONE — `sides/`, deps installed, build+CLI verified at 0.15.4) · Redis schema · pure game modules + node:test · scheduler jobs · poll post end-to-end (vote→count→mint).
**Day 2:** duel engine + battle post (hand, turns, timers, auto-play, logs) · war meter + post data · navigation loop · Wildling AI · push (or fallback badge).
**Day 3:** visual/juice pass (sigils, card tiles, battle-log animation, YOUR MOVE pulse) · seed content · fake season run → demo screenshots + <1-min video · Devpost listing + README + demo post. **Submit early Day 3, never on deadline evening.**

## 15. Submission checklist (hackathon rules)

- [ ] Devvit app listing (unpublished) with README.md + feature description
- [ ] Demo post in a public subreddit with <200 members
- [ ] <1-min demo video (storyboard: §16)
- [ ] No prior-hackathon-winning code reused; significant-new-work rule respected
- [ ] Eligibility: not excluded region; account in good standing

## 16. Demo video storyboard (<60s)

1. 0:00–0:08 split-screen Ember/Tide composition + war meter (the screenshot)
2. 0:08–0:20 vote in today's poll → countdown → THE COUNT reveal
3. 0:20–0:45 battle day: YOUR TURN, play cards, HP drains, KO stamp, log replay
4. 0:45–0:60 war meter lurches, streak flame, "vote in tomorrow's poll" — loop closed

## 17. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Judges read "poll game" | Pitch framing §1; first screen = war composition; video opens on battle |
| Tiny demo-sub population | Wildling guarantees a full solo game day 1; fake-season artifacts for demo |
| Turn-based feels slow in a feed | 2h timers + push/inline YOUR MOVE + 6-turn duels complete within the day |
| Daily question treadmill | 14 authored entries; cheap to author; absurd/wholesome register |
| Turn-based scope creep (+1 day) | Cut list enforced (§18); duel engine is the only non-cuttable addition |
| Push notifications flaky | Inline badge fallback is the dependency; push is bonus |

## 18. Cut list (V1 scope guard — deferred, not forgotten)

Defection mechanic · daily chronicle post · realtime "last call" window · share-card image gen · streak mechanical bonuses · theme/arena art rotation · live tally · user-generated questions · card skins/cosmetics · seasons>7days UI · B2B sponsor tooling.
**Post-hackathon roadmap order:** share cards → defection drama → cosmetics IAP (Payments) → sponsored polls → web port.

---

*End of spec. Development begins on GO.*