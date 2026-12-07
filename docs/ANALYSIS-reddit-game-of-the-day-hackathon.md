# Reddit "Game of the Day" Hackathon — Strategy & Business Analysis
*Prepared Dec 5, 2026 · Deadline: Dec 8, 2026 6:00 PM PST (~3 days remaining)*

---

## 1. Hackathon Snapshot

| Item | Detail |
|---|---|
| Event | Reddit's Game of the Day Hackathon (Devpost #31644) |
| Organizer | Reddit (Developer Platform / Devvit team) |
| Window | Nov 11 – **Dec 8, 2026, 6:00 PM PST** |
| Prizes | **$35,000 total**: $15K Best Daily Game · $6K Best Ported Daily Game · 10×$1K Honorable Mentions · 6×$500 Devvit Helper · 5×$200 Feedback |
| Participants | 4,382 (largest of the series so far) |
| Platform | **Devvit Web** (Reddit's dev platform) + Interactive Posts. React/Phaser/three.js/Godot/GameMaker/Unity all allowed |
| Eligibility | App must run on Reddit; app does NOT need to be published (keep it private) |
| Submission | App listing link + demo post in a **public** subreddit running the game |
| Positioning | "Reddit's last hackathon of 2026" — final event of the year |

### Judging criteria (in Reddit's own words)
1. **Delightful UX** — exciting layout/theme, easy to discover what the app does
2. **Polish** — "as close to publishable as possible"; judges score by interacting with the demo post
3. **Reddit-y** — community-minded, brings people together, own identity. *Not* literal Reddit theming (no karma/Snoo/subreddit meta-games)
4. **Daily Content** — recurring challenges, fresh content, intrigue

### Explicit anti-patterns (auto-penalize)
- **AI slop** — generic UI, out-of-viewport layouts, obvious LLM-generated identity
- **On-the-nose Reddit theming**
- **Common ideas**: space shooters, clones of popular games, simple platformers, collaborative storytelling, trivia
- Games not actually running on Reddit/Devvit

### What "daily game" means to them
Bite-sized daily experience, easy to learn, satisfying daily loop, native to Reddit's ecosystem. Reference games they cite: r/hotandcold, r/colorpuzzlegame, r/syllo, r/pocketgrids, r/ninigrams, r/dailyguess, r/letterset, r/kraw, r/battlebirds, r/BunnyTrials, r/AlignmentChartFills, r/bridgedit. **Note: BunnyTrials and AlignmentChartFills are community-vote/fill-in experiences — a strong hint about what Reddit considers its native genre.**

---

## 2. Previous Iterations (the lineage)

Reddit has been running a deliberate ladder of Devvit game hackathons. Understanding the progression tells you what judges reward *now*:

| # | Event | Dates | Pool | Participants | Key winners / signal |
|---|---|---|---|---|---|
| 1 | **Games & Puzzles Hackathon** | early 2025 | $49K | — | Categories: Word, Puzzle, Tabletop, UGC. Winners: Emoji Charades, Popped Corn, Word Trail, Pixel Together, N_0V1, Laddergram, Daily Dungeon, Fingerholers, Suspicious Skyscrapers, "575" (UGC) |
| 2 | **World's Largest Hackathon** (Bolt) — Silly Sh!t Challenge | ~May–Jun 2025 | $1M+ overall | — | Skyboard (pixel MMO city-builder per subreddit) won; FroggyFlight, GrumpyGranny, Wibbit, bolt_gigapet runners-up. Signal: *weird, community-scale toys win* |
| 3 | **Fun and Games with Devvit Web** | Aug 28 – Sep 17, 2025 | $49K | — | Best UGC: **Oneline** (draw & guess). Best Daily Game: **Hexaword**. 15 HMs incl. Colorwar, Split Sketch, BlockJam, Word Soro, Blokkit, Wordpaths, Exquisite Deck, Wreflecto |
| 4 | **Reddit Daily Games Hackathon** (with GameMaker) | Jan 15 – Feb 12, 2026 | $40K | 2,972 | Categories: Best Daily Game $15K, GameMaker $5K, Mobile $3K, User Contributions $3K. Signal: *daily mechanics + mobile polish + UGC* |
| 5 | **Games with a Hook** (with Phaser) | Jun 17 – Jul 15, 2026 | $40K | 3,054 (700+ games, "record entry count") | Phaser prize: **Cattack!** (daily cat card-pack collector). HMs: **Myndrot** (defeated enemies join your army), **Hearthvale** (one persistent village per subreddit), **Delta-V Racing** (player-made tracks, unlock-schedule, F1-style season table), **Gradient Descent** (solve by writing equations, daily level + editor). Signal: *retention mechanics, daily drops, player-made content, streaks/unlock calendars* |
| 6 | **Game of the Day** (current) | Nov 11 – Dec 8, 2026 | $35K | 4,382 | Adds **Best Ported Daily Game** ($6K) — first time explicitly rewarding ports of existing IP |

### Trend analysis
- **Prize pool shrinking** ($49K → $40K → $35K) while **participation grows** (2,972 → 3,054 → 4,382). Competition is intensifying; polish alone won't differentiate — concept + community mechanics will.
- The brief evolved from "games" → "daily games" → "daily games with hooks" → "daily games with *collective joy*". Reddit is optimizing for **DAU ritual + feed-generating content**, i.e., things that make Reddit money (engagement, ad inventory, subscriptions).
- The new **Ported** category signals Reddit wants proven games with real audiences on-platform — they're trying to import commercial games, not just experiments.
- Recurring judge-favorite ingredients across all editions: **daily drop with unlock/schedule anticipation, leaderboards + streaks, comments as gameplay, UGC editors/levels, per-subreddit persistent worlds, shareable result cards.**

### What actually won money (post-hackathon)
- **Honk** — started as hackathon win (Chook), then the dev (u/thejohnnyr) quit his job; 300K+ subscribers; growth driven by **UGC level builder** ("a new level every minute"); monetizes via cosmetics only, no pay-to-win.
- **Pixelary** — 65K+ subscribers; lessons: content flywheel (every play creates a post + comments), distinctive first screen that changes daily, few clear CTAs, async multiplayer, username-linked actions for accountability.
- **Hexaword, Word Herd, Daily Guess, Ninigrams, Pocket Grids, Quiz Planet, Spotit, Pixel Peeker...** — all listed among Developer Funds payout earners (Nov 2025 payouts > **$163K** in a single month, doubled MoM).
- **Sword and Supper** (Cabbage Systems, a Tokyo studio) — idle RPG; each mission is a post; mission creators write story intros/taunts (UGC); monetizes via **premium maps everyone can play** ("generosity is part of the Reddit ethos").
- **HG POINT** — established HTML5 studio (Facebook Instant, MSN, CrazyGames, Poki) porting titles to Reddit for new audiences. The **port pathway is now an explicit, sponsored route** ($6K category + case-study blog).

---

## 3. The Business Layer (why this hackathon ≠ just a contest)

This is the part most hackathon teams ignore, and it's where the commercial viability lives.

### Revenue stream A: Reddit Developer Funds
- Pays developers for **engagement milestones** — up to **$167,500 per app** (current program terms).
- Qualification: **500 "qualified daily players" held for 7 consecutive days** (rolling 7-day average), then monthly payout cycles that scale with sustained engagement.
- Program history: pilot 2024 → 2025 program (Apr–Dec 2025) → H1 2026 → H2 2026 terms. Reddit has continued and expanded it (Nov 2025 alone: $163K+ paid; "more than doubled from October").
- Reality check: this is engagement-based funding, not ad-revenue share. It's venture-style subsidy for retention — great for bootstrapping, risky as a sole model (program terms can change per half-year).

### Revenue stream B: Payments API (IAP)
- Eligible developers get **Payments sandbox APIs** to build "premium layers or goods" into apps.
- Proven patterns: Honk (cosmetics), Sword & Supper (premium mission packs — *everyone can play them*, buyers gift the community). Community-first monetization outperforms pay-to-win on Reddit culturally and (anecdotally) commercially.

### Revenue stream C: Featuring Program + Reddit's distribution
- Published, approved apps can apply for the **Featuring Program** — Reddit pushes them to its user base. Combined with interactive posts appearing organically in feeds, distribution cost ≈ 0. Honk: "Players are already in the room."

### Revenue stream D: Portability (the real startup path)
- HG POINT's model: validate on Reddit → port to Poki/CrazyGames/Facebook Instant/web/mobile. The Devvit game becomes a free, audience-tested MVP with built-in marketing (hackathon + Featuring + feeds).
- The **Best Ported Daily Game** category institutionalizes this loop: build IP on Reddit, own it, take it everywhere.

### Revenue stream E: B2B / white-label (highest ceiling)
- Every winning game shares infrastructure: daily content scheduler, streaks, leaderboards, share cards, comment/vote mechanics, Payments, subreddit install.
- A **"daily game engine" productized for brands and communities** (sponsored daily challenges, brand-integrated quests, mod-installable game kits) is a recurring-revenue SaaS that the hackathon ecosystem is starving for. Reddit for Brands exists; games are the newest engagement surface. This is the "picks and shovels" play — and a hackathon winner game is its demo.

### Risk register
1. **Platform dependence** — all revenue flows through Reddit's programs; terms change per half (H1→H2 2026 terms already differ).
2. **Discoverability lottery** — feed placement decides life or death; mitigated by UGC loops and cross-subreddit seeding.
3. **UGC moderation burden** — user text/drawings on public posts need accountability (Pixelary's username-linking) and reporting paths.
4. **Payout ≠ product-market fit** — Developer Funds reward engagement, which can be gamed or plateau; real business requires owned audience (web port, newsletter, Discord).
5. **AI-slop stigma** — judges actively penalize obvious AI generation; the winning move is hand-crafted visual identity (Cattack! drew every card by hand; Myndrot's 470K grass blades).

---

## 4. Market Opportunity

### The daily-game ritual economy is proven and huge
- **Wordle**: 5.3B plays in 2024 (~14.5M daily sessions); ~4–12M+ DAU; acquired by NYT for "low seven figures" in Jan 2022. The shareable result-grid (emoji spoiler cards) is the growth engine.
- **Top-5 word games alone: 35M+ DAU** (Wordle, Wordscapes ~10M, Scrabble GO ~5.5M, WWF ~4.5M, Word Connect ~3.5M).
- **Mobile puzzle market: ~$6.1B (2025) → projected $12.16B by 2033 (~9% CAGR)**; word-game titles grew ~31.7% on average 2023–2026 ("Wordle pipeline" effect).
- **78% of US word/puzzle players are mobile-first** — matches Devvit's mobile-webview reality and Reddit's own "mobile-first" guidance.
- NYT Games app generates substantial quarterly IAP revenue (Statista tracks it; paywalled) — proof that daily puzzles monetize via subscription/IAP at scale.

### The structural gap Reddit is paying to fill
Nearly all successful daily games are **single-player and silent** (you play Wordle alone, share a grid). Reddit's hypothesis — and its hackathon brief — is that a daily game embedded in **comments, votes, feeds, and per-subreddit communities** creates a retention loop no standalone app can copy:
1. Daily content → fresh posts → feed discovery → new players (flywheel)
2. Comments as gameplay → discussion → engagement → ad/subscription value for Reddit
3. Community identity (per-subreddit worlds, factions, streaks) → switching costs

Nobody else can offer this distribution+community bundle. That's the moat for a game built here, and the reason Reddit subsidizes it.

### Comparable whitespace (outside Reddit) — CORRECTED after verification (Dec 5)
- Daily games with *other humans' answers* as the core mechanic are **not** whitespace — verified prior art:
  - **Gamefinity "Majority Rules"** (gamefinity.io, released Oct 14, 2026): 10 daily would-you-rather questions, see the crowd's split after answering, share cards, ~1,200-question pool, ~5,290 plays in 7 weeks. Deliberately *no score/leaderboard* ("the fun is finding out how many people see it your way").
  - **Gamefinity "Echomost"**: scores you on how *common* your answer is to 8 daily prompts (most common = 100 pts, up to 800/day) — the "agree-with-crowd = points" mechanic, already built.
  - Gamefinity maintains an entire **"Crowd Games"** collection (Majority Rules, Echomost, How Many, GeoDrop, Dejahue) plus "Games Like Family Feud" and "Rare Answer Games" collections — a studio is productizing this niche right now.
  - **Live party "Majority Rules" games**: Phyx Games, Dimbal Software, Gig Game Studios, majorityruleslive.com, gamesforcrowds.com — all "predict the majority's pick" mechanics.
  - **BBC "Wisdom of the Crowd"** game show (airing since Sep 2026); the archetype is **Family Feud** (survey answers as gameplay).
- **⚠ Devvit prior art found (Dec 5 vetting round 2):** **DilemmaForge** (github.com/wildhash/DilemmaForge, MIT) — a "production-ready" Devvit interactive-post game: daily Prisoner's Dilemma, vote once per UTC day, aggregate reveal at midnight UTC, cumulative score, streaks, history, emoji share grid (🤝/⚔️/⬜), Redis persistence, mobile-first, 2-minute demo script. This is *structurally the same furniture* as VERDICT (daily vote → midnight reveal → streaks → share grid). It has **no leaderboard, no content variety (one fixed game), no per-subreddit layer, no comments-as-gameplay, no Payments** — but its existence means the "no one has built game furniture around daily crowd votes" claim is **dead**, and a Devvit-savvy judge may know it. Whether it was submitted to *this* hackathon is unverifiable (gallery login-walled).
- What remains open after vetting: the **Reddit-native execution layer** — rotating content engine, per-subreddit verdicts/identity, verdict twins, comments-as-gameplay, feed-native reveal posts. The corrected claim: *"proven format, partially built on Devvit (DilemmaForge), unextended."*
- Traction caveat: Majority Rules' ~5K plays/7 weeks shows modest standalone traction; the bet is that Reddit feed distribution + community identity changes the equation (Reddit's own thesis for funding these games).
- Other vetted prior art in the recommended-idea spaces:
  - **Territory genre (Idea 2):** heavily pre-existing — r/Place (canonical), **Territorial** and **Colorwar** (both Devvit games; Colorwar was a Sep 2025 HM), r/pixelwar, Colorwar.io, multiple Devvit hackathon territory entries. "One move per day" as a twist was *not* found verbatim, but the genre is saturated and judges have seen it repeatedly.
  - **Ghost/replay mechanic (Idea 3):** **Ghost Rally** is a *published* Devvit app (developers.reddit.com/apps/ghost-rally) — Phaser racing where "every record is a real redditor's replay haunting the track — username floating overhead — until someone dethrones them." Mechanic itself is no longer novel; the *daily-puzzle-with-yesterday's-ghost* combination was not found, but the building block is known.
  - **Daily puzzle space (Idea 3):** Hexaword, Wordpaths, Wreflecto, Blokkit, Word Soro, dailyguess, pocketgrids — the most crowded lane in the ecosystem; safe but unoriginal by default.
- **Unverifiable risk → RESOLVED Dec 5 via in-app browser:** the Devpost gallery for this hackathon is **not yet published** ("The hackathon managers haven't published this gallery yet") — it's not login-walled, it simply doesn't exist yet (deadline Dec 8; gallery typically lands post-deadline). However, **r/Devvit is fully browsable without login** and participants post progress/feedback threads — a live window into actual submissions (see §5 vetting round 3).

### Vetting round 3 — live competitor scan (Dec 5, r/Devvit via browser, no login needed)
Confirmed in-flight submissions/announced games relevant to our ideas:
- **Middle Ground** (r/MiddleGroundGame) — ⚠ DIRECT VERDICT collision: daily single question ("How many minutes late is actually late?"), answer with a number, then **guess the crowd's median**; scored on calibration; "Read the room" rounds for 5+ players; next day's question **crowd-sourced from comments via upvotes**; optional streak flair; 00:00 UTC close. DevVit Web + React + Hono + Redis. Self-described sub is 1 day old with zero closed rounds (weak traction so far). Weaker on: share cards, verdict twins, per-subreddit identity; stronger on: comment-sourced content loop.
- **The Immoral Train** (r/ImmoralTrain) — ⚠ VERDICT-adjacent: trolley-problem dilemmas at every stop *in the post*, crowd-choice reveal, coal/parts collection, angel/devil leaderboards, **UGC dilemma builder** (a judge-favorite pattern). First Reddit game for the dev.
- **Still Human** (r/StillHumanDaily) — daily *skill* calibration (pour/cut/balance/catch, 5×10s tests from 20-pool, server-scored), **up to 48 real Reddit guesses drawn as ghost overlays on canvas**. Already submitted v0.0.4 for review. Kills the "ghost overlay" novelty for Idea 3's variant; same dev also runs r/FathomDaily (sonar logic puzzle).
- **Other daily-lane entrants:** WorldShift Daily (3D daily puzzle, restore civilization in 10 moves), SIEGE DAY (daily 3D physics catapult, Three.js + cannon-es, Redis 3D replays, UGC builder), Fogbound (daily deduction puzzle where your beams help others), Train of Thought (daily word-chain a whole subreddit solves together), Stack Slicer (60fps canvas arcade), Patchwork, True or False Quiz, VELVET ROPE, a word-sorting card game, "a Program forces you outside" daily game.
- **Ported category activity:** "Trivia or Nada" (ported from web — trivia is nominally on the banned list yet entered), plus PathRush (1,000+ daily players, already Tier 2 in Developer Funds).
- **Territory lane:** notably *thin* this edition — only hobby-project solicitations (Flutter city-territory game) surfaced. FRONTLINE's demotion stands on prior-genre-saturation grounds, but this hackathon specifically has few territory entries.

### Vetting round 5 (Dec 5) — judging intel + candidate elimination
**⚠ Judging-process intel (unverified whistleblower posts on r/Devvit, Dec 2026 — treat as allegations, not facts):** two posts ("Everything wrong with the reddit games hackathons", "I dug into the Devvit Hackathon drama") claim: judges did not play entries or watch demo videos (zero views on YouTube walkthroughs per devs' analytics); winners pattern-match "flashy screenshots"; past winners' apps show tiny weekly audiences post-prize (claimed: SketchySolutions 276/wk, Oneline 42/wk, pixel_together 3/wk); a $500 "Helper Award" was sent to a critic then called a mistake. **Actionable regardless of truth:** the demo post, first screen, and <1-min video ARE the judged product (Devpost's own rules say judges may judge from description+video alone); prioritize immediate visual legibility; and assume a win ≠ a community — the business plan must stand on its own.
**Candidate B (DRAFT DAY) — KILLED:** externally saturated: DraftDown ("pick 3, outthink a deterministic battle, verified leaderboard" — literally this concept), Daily Draft (Google Play, daily pick-five hidden-category draft), Rosterable, fantasydailydraft.com, Listdle/DlesList/DleHunt/Nextdle daily-draft wave.
**Candidate C (RIVALRY):** no direct prior art found anywhere; stays a long-shot.
**Candidate A (PROVENANCE) — validation strengthened:**
- r/Devvit all-time search: **zero** barter/trade-game attempts ever (no successes, no failures — genuinely unclaimed).
- External: only real-world/local marketplaces (Bunz, Bartr, LetsBarter, LiveBarter, Barter Harder); Traded Tongue (year-long physical barter with profit split) appears dead (404) — cautionary tale on pacing/liquidity, and no living direct competitor.
- **Turnip ecosystem proof:** r/acturnips (daily price-posting + trading subreddit), turnip.exchange (queue site, Patreon-supported since 2020), turnipprophet.io + multiple price tools, r/TurnipPrices — strangers sustain persistent communities around a *daily item-trading ritual*, and much of that ecosystem already lives on Reddit. PROVENANCE institutionalizes behavior Redditors already have.
- Field additions spotted: Prism (daily light-bending puzzle), Wickline Daily (fire puzzle, server-replayed scores), Skip Stones, For Scale, Claws & Effect.
### Vetting round 6 (Dec 5) — new candidates from user ideation: BLOOM & SIDES
- **r/Devvit all-time**: zero amoeba/cell/agar attempts; "zombie" hits are prior-event or non-entrants; **Hivemind clarified = subreddit-personality discovery, not a crowd-verdict game** (no collision with poll ideas).
- **New field additions spotted** (likely current entrants, add to map): Riso (daily ink-stacking puzzle), Ta-Da! (daily tablecloth trick), PathRush, Deducto, xpuzzle · void, Climb Out, Plague Duels (gothic TCG).
- **⚠ Precedent found**: "The Daily Zomble" (r/Devvit, Jul 2026, *prior* event) — real-time Phaser zombie survival where "each day's winners rewrite tomorrow's rules." Partial DNA for SIDES (persistence-of-consequence) but different mechanic/event; no eligibility bar, note for judges' memory.
- **Candidate D — BLOOM** (daily ecosystem, eat-and-grow inverted so gluttony builds toxin): empty lane, strong day-1 visuals, medium sim-balancing risk. Full brainstorm in chat, Dec 5.
- **Candidate E — SIDES** (daily binary poll mints factions → next-day async best-of-3 card skirmish + war meter): strongest Reddit-native behavior + only candidate with zero cold-start problem; highest build risk; poll→persistence→conflict intersection is empty. **V1 spec written: `SPEC-sides-v1.md`** (async-first, Wildling NPC pairing for tiny demo subs, 2 scheduler jobs/day, explicit cut list, 3-day build plan).
**Current recommendation: PROVENANCE**, designed around the judging intel — ledger/wax-seal first screen that reads instantly in-feed, scripted <1-min demo video, daily reveal posts with drama (longest chains, record journeys), seeded demo history to defeat the liquidity problem, participation-scored so day-1 players earn something.

### Vetting round 4 (Dec 5) — full field map + post-VERDICT pivot
The user rejected VERDICT (direct collisions: Middle Ground, Immoral Train; DilemmaForge code association too risky). A full r/Devvit sweep (browsable without login) mapped ~35 announced in-flight games. **Occupied lanes:** crowd-opinion/voting (Middle Ground, Immoral Train), calibration/ghost overlays (Still Human), daily puzzles (WorldShift, Fogbound, Train of Thought, Wickline, For Scale, Claws & Effect, Grand Emoji Merge, PigmenPour — 12M pours, Daily Pixel Logic, Epidemic Dots, Chroma Clue), creature catching/breeding (Bramblebound, Orivale, Moth Monster), idle/village (ERAS, Gardly), roguelite (Runebreaker), arcade (Stack Slicer, Snake: Circuit), physics (SIEGE DAY), FPS, heist (Cracksmith), stealth, markets (Globalvibemarket), stranger co-op (The Last Torches, sofa-carry, brick-conversation tower), personality quiz (Hivemind), animal guessing (Mystery Beast), trivia (Daily Trivia, Trivia or Nada), day-in-a-life narrative ("one Korean life a day"), outdoor-enforcement daily. **External vetting:** daily mystery/deduction is a saturated market (Clues & Culprits, Mystle, Mystery Clue, Deduce, EveryClue, Daily Holmes, Daily Murder, Murdle wave) → killed. Daily barter/trading-as-a-game: only real-world marketplaces (Bunz, Bartr, LetsBarter, LiveBarter) and Traded Tongue (year-long physical barter) → **open as a game format, zero Devvit entrants.**

### New candidate ideas (post-pivot, all vetted against round-4 field map)
**🥇 Candidate A — "PROVENANCE": the daily barter game.** Every day an artifact drops into a random player's hands (curated digital items with names + lore). Players post offers ("my Brass Compass for anything from the Lighthouse set"); at midnight UTC the app clears a **double auction** — compatible offer pairs close automatically, forming barter chains. Every artifact carries a **provenance ledger** (every owner, every trade, ever). Scoring: hands-an-item-passed-through, chain length, set completion, merchant reputation. Daily reveal post: the day's longest chains, new records, artifact journeys. Share card: an artifact's journey map. Comments = negotiation table (the purest Reddit action); usernames = accountability (Pixelary lesson). *Win fit:* daily drop ✓, streaks/reputation ✓, share cards ✓, comments-as-gameplay ✓, emergent stories ✓, zero clone risk, strong hand-crafted aesthetic (ledger/manila-paper). *Business:* artifact cosmetics & set themes (Payments), **brand-sponsored artifacts** (a product's lore enters circulation — genuine ARG-marketing product with proven analogue demand), premium ledger stats, port to web (virtual-goods trading economy is proven: turnips, TF2, PigmenPour's 12M clicks). *Risk:* liquidity in week 1 (mitigate: seeded demo history, scoring that rewards participation not just trades, daily "curator's choice" NPC injections). *Build (3 days):* artifact registry (~30 items), offer form, midnight greedy-pairing matcher, ledger, share card — no game engine.
**Candidate B — "DRAFT DAY": daily draft auto-battler.** Daily pool of ~40 unit cards (rock-paper-scissors-ish stats + one quirky ability each); draft 5, auto-battle sim resolves, daily ladder, weekly season. External validation: daily fantasy sports is a proven multi-$B stranger-vs-stranger daily format. *Risks:* balance/sim depth in 3 days, "clone of popular game" (TFT/Solo Leveling) pattern-match, art load.
**Candidate C — "RIVALRY": daily subreddit-vs-subreddit challenges.** Two random subreddits face a daily rotating challenge; players act for their sub; weekly ladder + bragging rights. *Risks:* needs two active subs daily (liquidity ×2), challenge variety = scope creep, closest to a poll than a game.

### Submission mechanics (confirmed Dec 5 via browser + community FAQs)
- Devpost gallery **not yet published** for this event (not login-walled); r/Devvit + r/GameOnReddit are browsable without login and are the live signal source.
- Demo post must be in a **public subreddit with <200 members**; required: app link, live post, README.md, feature description; optional <1-min demo video (judges may judge from description+video alone).
- Existing games need *significant* post-Nov-11 changes; prior Reddit-hackathon winners ineligible; winners announced ~Dec 17 3PM PT.
- Known bug: pin `devvit`, `@devvit/web`, `@devvit/start` to 0.15.3 manually in package.json (`devvit update app` broken).
- Eligibility exclusions: Brazil, Quebec, Russia, Crimea, Cuba, Iran, North Korea, Syria (+ others by law).

---

## 5. Project Ideas (ranked by win-probability × business potential)

Filtered against Reddit's banned list (no trivia, no clones, no platformers, no space shooters, no collaborative storytelling, no meta-Reddit, no AI slop) and scored against judging criteria.

### 🥇 Idea 1 — "VERDICT" (or "The Crowd"): daily community-verdict game
**Concept:** Every day at a fixed time, the app posts one absurd-but-genuine dilemma or judgment call ("You find $20 wallet: keep 100% or split with finder 50/50?", "Is a hotdog a sandwich — adjudicate the afterlife's menu", rotating curated prompts with escalating stakes/absurdity). Players answer via structured interaction *inside the post* (tap a side / reaction). At reveal time (next day), the app posts results: % splits, a "Your Verdict Score" (how often you agree with the crowd vs. with the minority), streaks, and a shareable verdict card. Twist mechanics that rotate weekly: minority-bonus scoring (disagreeing with the crowd pays more), "echo chambers" (see how your subreddit vs. global Reddit votes), alliance reveals ("you and u/X agree 92% — find your verdict twin").
- **Why it wins:** It is *the* Reddit-native genre (BunnyTrials, AlignmentChartFills are cited as retention exemplars) brought proper game furniture — scoring, streaks, leaderboards, share cards — to a format with proven standalone demand (Family Feud's lineage; Gamefinity's Majority Rules/Echomost validate it; BBC's Wisdom of the Crowd shows TV-level appeal). **Vetted (Dec 5):** the furniture itself is no longer exclusive — DilemmaForge (Devvit) already ships daily vote + midnight reveal + streaks + emoji share grid for a fixed Prisoner's Dilemma. VERDICT must therefore win on the things DilemmaForge lacks: **rotating daily content (a verdict engine, not one game), per-subreddit verdicts ("your community vs. the world"), scoring that rewards agreement-with-crowd as a skill (Echomost-style, with minority-bonus twists), verdict-twin social layer, comments-as-gameplay, and polish.** Legible in 30 seconds mid-scroll; zero AI-slop risk with a sharp newspaper/verdict visual identity.
- **Differentiation checklist vs DilemmaForge (must-haves):** content variety (≥100 rotating prompts w/ categories), leaderboard (DilemmaForge deliberately has none), per-subreddit scoring, reveal-post drama (scheduled feed posts, not just in-app stats), share card design beyond an emoji grid. If any of these can't ship in 3 days, drop one rather than ship a DilemmaForge clone.
- **Buildability in 3 days:** High. Core = daily scheduled post + tap vote + tallies + reveal post. Devvit's scheduler, webviews, and Redis handle it. No game engine needed.
- **Business path:** (1) Devvit Funds at 500 QDP; (2) Payments: premium stats ("see global vs. your niche's splits", extra weekly wildcards), cosmetic verdict-card themes; (3) **B2B: brands sponsor dilemma categories** (ice cream toppings, console wars, "design our next product" verdicts — genuine market research product); (4) Port to web/Discord as "The People's Court" daily show.
- **Risks:** prompt curation/moderation (keep prompts curated + reporting flow); needs daily posting cadence from day one.

### 🥈 Idea 2 — "FRONTLINE": one-move-per-day territory strategy
**Concept:** A persistent map (per subreddit, then cross-subreddit wars). Once per day you place ONE piece/stamp on the board. Adjacent conflicts auto-resolve by rock-paper-scissors-style relations or piece strength + territory bonus. Results post daily: borders shift, leaderboards update, streaks tick. Diplomacy happens **in the comments** (alliances, truces, betrayals — the gameplay IS the discussion). Faction flair for top contributors. Weekly "season" resets with a hall-of-fame post.
- **Why it wins:** Delta-V Racing (unlock calendars, season tables) and Hearthvale (persistent per-subreddit world) just proved judges love this. Adds the missing ingredient: *adversarial* community dynamics. Every day's post is dramatically different (map changes) — solves the "repost fatigue" problem Pixelary identified. Mobile-simple (tap grid), depth for veterans.
- **⚠ Vetted (Dec 5) — demoted:** territory games are a *known, repeatedly-rewarded-but-already-crowded* Devvit genre: r/Place (the archetype), **Territorial**, **Colorwar** (Sep 2025 HM), r/pixelwar, plus numerous hackathon entries. The "one move per day" pacing twist was not found verbatim, but a judge seeing yet another pixel-territory app will pattern-match it to existing entries rather than reward it. Keep only if paired with a genuinely fresh resolution/diplomacy mechanic; otherwise it reads as a clone — an explicit anti-pattern.
- **Buildability in 3 days:** Medium. Grid + placement + resolution logic is very doable; polish the map rendering and reveal post carefully. Simplify conflict rules to one clean mechanic.
- **Business path:** cosmetics (piece skins, faction banners, map themes via Payments), "gold territories" sponsorable squares (brand pays to name a region — harmless, visible, community-benefiting per Cabbage's generosity model), season battle-passes. Port easily to standalone web (it's essentially a persistent strategy game — Poki/instant-games compatible).
- **Risks:** needs critical mass to feel alive (seed 2–3 subreddits with pre-built boards); comment-diplomacy is emergent, not built.

### 🥉 Idea 3 — "DAILY DROP PUZZLE" with one sharp twist (the safe contender)
**Concept:** A polished daily puzzle in the proven lineage (Hexaword/Wordpaths/Wreflecto/Blokkit all placed), but with a community twist the solo originals lack: e.g., **"GHOST" — you solve today's puzzle against the ghost of yesterday's best solve** (your score is compared to the community's replay; comments discuss strategies), or a puzzle where the answer grid is gradually revealed by comment votes.
- **Why it wins:** Judges have repeatedly rewarded well-calibrated daily puzzles; the ghost/race layer adds the "Reddit-y" communal hook they explicitly ask for. Lowest concept risk.
- **⚠ Vetted (Dec 5):** the ghost/replay mechanic is already live in the ecosystem — **Ghost Rally** (published Devvit app: player replays "haunt" the track with usernames until dethroned) — and the daily-puzzle lane is the most crowded of all (Hexaword won Best Daily Game in Sep 2025; Wordpaths, Wreflecto, Blokkit, Word Soro all placed). The *combination* (daily puzzle raced against yesterday's/community ghost) was not found, so it's still viable — but it's a calibration play, not a novelty play. The twist must be visibly different in the first screen.
- **Buildability:** High (puzzle logic is self-contained; reuse an existing puzzle core).
- **Business:** most direct port to web/mobile (this is the HG POINT path); Devvit Funds; hint packs via Payments (careful: generosity norms — make hints free for lapsed-streak players).
- **Risk:** "common idea" penalty if the twist isn't genuinely fresh; word-puzzle space is crowded (but *not* on the banned list, and Reddit keeps citing word games as exemplars).

### Idea 4 — "VILLAGE DAILY": persistent per-subreddit world with a daily civic task (Hearthvale evolution)
Daily rotating town goal (build the bridge / elect the festival / grow the castle) where every player's single tap contributes; the town visibly progresses; failure/success posted with stats; inter-village trade routes. Strong identity + sponsorable (the town's inn/shop is a brand slot). Higher build cost in 3 days; better as a post-hackathon flagship.

### Idea 5 — Picks & shovels: "DAILYKIT" (the actual startup)
A white-label daily-game engine on Devvit: scheduler + streaks + leaderboards + share cards + comment-vote mechanics + Payments + mod install flow, sold to brands (sponsored challenge campaigns) and large communities. **Hackathon play:** ship Idea 1 or 3 as the live demo of the kit. **Business:** B2B recurring revenue, not dependent on one game's virality. Highest long-term ceiling; weakest as a pure submission.

### If you own an existing game/IP → "BEST PORTED DAILY GAME" ($6K)
The category is new and less crowded (one award, no competition from 4,000 original-game entries). Porting a finished game with a daily mode added is the highest win-probability-per-effort path in the entire hackathon — and the port validates the business case for taking the IP to Poki/CrazyGames/mobile afterward. **This is the rational choice if commercial viability outranks prestige.**

---

## 6. Recommended Play (3-day execution)

**Primary recommendation: build Idea 1 (VERDICT) — but only with the DilemmaForge-differentiation checklist above as a hard gate.** Vetted verdict (Dec 5, round 2): VERDICT survives as the top pick because the *content-engine + per-subreddit + scoring* combination is still unclaimed on Devvit, but its "novel furniture" claim is gone — DilemmaForge proves the daily-vote loop is already known in this ecosystem, so execution and the Reddit-native layers decide it. Idea 2 (FRONTLINE) is demoted (saturated territory genre). Idea 3 remains the safe fallback with a known-mechanic caveat. If commercial viability outranks prestige, the **Ported category** remains the highest win-probability-per-effort path.

**Day 1 (today/tomorrow):** Scaffold Devvit Web (React template). Nail the daily scheduled post + vote capture + tally. Decide the visual identity NOW (one accent color, one typeface, verdict/stamp motif) — this is the AI-slop defense.
**Day 2:** Reveal post with Verdict Scores, streaks, shareable result card (Wordle-grid energy but with human splits). Streak/leaderboard persistence. Edge cases: vote after reveal, timezone fairness, mobile tap targets ≥44px, dark mode.
**Day 3:** Demo post on a public test subreddit (several days of canned history so judges see streaks/leaderboards populated). Polish onboarding (one-screen tutorial, contextual hints — per Reddit's own guidance). Submit app listing + demo post. Do NOT publish the app.

**Post-hackathon business sequence:**
1. Publish + apply for Developer Funds eligibility (target 500 QDP via 2–3 seeded subreddits + r/Devvit cross-posting).
2. Apply to Featuring Program once published.
3. Add Payments layer (premium analytics/themes — community-first framing).
4. At 6–12 months: extract the format into a standalone web product (the "daily show" angle) and/or productize the engine (Idea 5) for brand-sponsored campaigns.

---

## 7. Source Notes
- Current hackathon: redditgameofday2026.devpost.com (overview, prizes, criteria, anti-patterns)
- Previous editions: redditdailygames2026.devpost.com (+ /updates), redditgameswithahook.devpost.com, redditfunandgames.devpost.com, redditgamesandpuzzles.devpost.com, worldslargesthackathon.devpost.com
- Winner announcements: developers.reddit.com/docs/blog (Oct 1 2025 winners; Nov 18 2025 payout blog; Honk case study; Cabbage Systems case study; mobile-first interview; Pixelary case study), phaser.io/news/2026/08/games-with-a-hook-hackathon-phaser-winners (Aug 5 2026, full Phaser-winner profiles + "what the five have in common")
- Monetization: developers.reddit.com/docs/earn-money/reddit_developer_funds → support.reddithelp.com H1/H2 2026 terms (500 QDP / 7-day rolling avg; $167.5K per-app cap; Nov 2025 $163K+ payout month)
- Market: a2zwords.com State of Word Games 2026 (Wordle 5.3B plays 2024; $6.1B→$12.16B puzzle market; 35M+ word-game DAU; 78% mobile), Statista NYT Games revenue tracking, electroiq Wordle statistics
- Some gaps: full 14-winner list for Games with a Hook lives in a r/Devvit thread (blocked to scraping); Feb 2026 Daily Games winner names not publicly indexed outside the Devpost gallery (login-walled). Neither changes the strategic picture.
- Vetting round 2 (Dec 5, via local SearXNG + DDG HTML endpoint): github.com/wildhash/DilemmaForge (full README reviewed), developers.reddit.com/apps/ghost-rally, Devpost gallery confirmed unindexed/login-walled for all search engines. Bing-backed SearXNG returns junk for long queries; short distinctive queries + html.duckduckgo.com work reliably.
