# SIDES — Art Direction & Asset Spec (v2.0)

Companion to `SPEC-sides-v1.md`. Supersedes the v1.0 "tavern woodcut / hand-drawn SVG"
direction, which was abandoned mid-build. Everything below describes what actually
ships in the app.

## 1. Style definition — "Toy Arena" (Balatro-ish cartoon)

The visual world: a chunky tabletop toy arena. A night-circus stage where sticker
people duel with sticker cards.

- **Chunky cards & stickers.** Thick ink outlines everywhere (`PALETTE.outline`
  `#171034`, 2.5–4px borders), solid **offset** drop shadows (`4px 4px 0 ink`) for
  depth. No blurs, no ambient shadows.
- **Saturated flat colors.** Camp and type colors are loud, flat, and readable from
  across a feed. Gradients only in backdrops (sky washes), never on UI stickers.
- **Big bold type.** `font-black`, wide tracking, uppercase labels.
- **NO glows.** The one sanctioned exception: a subtle gold rim-light pulse
  (`spriteGlow` keyframes) as the "your turn" indicator — a readability cue, not
  decoration. No neon, no bloom, no light orbs.
- **Kenney glyphs over drawn glyphs.** Card-type icons, rank insignia, medals, and
  hearts come from Kenney CC0 packs, mask-tinted to palette colors (`KenneyIcon`).

## 2. Palette tokens (source of truth: `src/client/lib/view.ts`)

| Token | Hex | Use |
|---|---|---|
| ink | `#241B4D` | page base, dark text on bright fills |
| panel | `#35286B` | raised plates (HUD, banners) |
| panelDeep | `#2A1F57` | inset wells (battle log) |
| paper | `#F9F3E3` | card faces, light text |
| paperDim | `#D9D2F0` | secondary text on dark |
| muted | `#B3AAD6` | hints on indigo |
| gold | `#FFC93D` | excitement: CTA, victory, rank |
| outline | `#171034` | the fat ink outline on everything |
| ember A | `#FF6B35` / `#FFA05C` / `#C93A12` | camp A base / cap / edge |
| tide B | `#12C2B0` / `#5CEAD9` / `#067A70` | camp B base / cap / edge |
| strike | `#FF5A5A` | card type |
| guard | `#4DA3FF` | card type |
| trick | `#C06BFF` | card type |

**Camp layout is law:** Ember (A) is ALWAYS left, Tide (B) ALWAYS right — arena
fighters, war meter, name rows, army fields. The viewer's side simply lights up.

## 3. The cast — rendered 3D sprites (shipped)

Placeholder SVG figures (knight/soldier/wildling) were fully replaced by posed 3D
renders. Pipeline: **headless Blender → EEVEE → Freestyle ink outlines → transparent
PNG**, 240×240, ~20KB each, 99 sprites total (2.1MB), committed under
`src/client/assets/kenney/characters/`.

### 3.1 Source assets (both CC0 1.0, Kenney — credit in submission)

- **Animated Characters: Protagonists** (models, 10 action GLBs, skins)
- **Animated Characters: Survivors** (skins only — its UVs match the Protagonists
  GLB, so survivor/zombie skins render directly on the protagonists mesh; the FBX
  importer in headless Blender 5.0 is broken and not needed)

### 3.2 Cast map (13 characters, per-character pose sets)

One base mesh for the whole cast — `character-large` — so head-to-body
proportions stay consistent; characters are told apart by painted skins,
never by body type (mixed meshes made heads read as mismatched sizes).

| Sprite | Skin | Role |
|---|---|---|
| `ember` | skater-masculine | Camp A champion (left, arena) |
| `ember-b` | criminal-masculine (white suit) | Camp A rival (ranks, victory field) |
| `ember-c` | survivorMaleB, pale-blue shirt hue-shifted to ember amber in-texture | Camp A sidekick (ranks, victory field) |
| `ember-d` | survivorFemaleA, jeans blue→brown — dark-red jacket | Camp A crowd citizen (back row, ranks) |
| `ember-e` | skater-feminine as-is — black/red jacket | Camp A crowd citizen |
| `ember-f` | cyborg-feminine steel armor remapped to bronze + tint `(1.0, 0.55, 0.18)` | Camp A crowd citizen |
| `tide` | adventurer (green shirt hue-shifted to teal `#12C2B0` in-texture, CC0-derived) | Camp B champion (right, arena) |
| `tide-b` | skater-feminine | Camp B rival |
| `tide-c` | zombieC (skull tee), multiply tint `(0.62, 0.45, 1.0)` — indigo monster | Camp B sidekick |
| `tide-d` | cyborg-feminine as-is — steel-blue armor | Camp B crowd citizen |
| `tide-e` | skater-masculine, red jacket hue-rotated to cyan blue | Camp B crowd citizen |
| `tide-f` | survivorFemaleA, dark-red hair/jacket → navy | Camp B crowd citizen |
| `wildling` | zombieA, HSV desat + green multiply tint | Neutral bot duellist — **no horns** (user call; plain zombie reads better) |

Skins map cleanly onto the large mesh (Kenney reuses UV layouts across the
packs), so mesh = one body type and skin = identity. The retired `loser-a/b/c`
survivor sprites were deleted — no scene draws them.

### 3.3 Pose map (game action → animation frame)

| Pose | Animation | Frame | Used for |
|---|---|---|---|
| `idle` | idle | 0 | arena fighters, army ranks |
| `strike` | punch | 10 | STRIKE card reaction (arena, transient) |
| `guard` | crouch | 8 | cowering citizens, aftermath; GUARD card reaction |
| `victory` | attack | 6 (fist raised) | aftermath winners |
| `defeat` | death | 16 (collapsed) | aftermath losers, fallen champions |
| `flex` | punch | 16 (arm raised) | victory-field variety |
| `trick` | kick | 12 | victory-field variety; TRICK card reaction |
| `flee` | run | 8 (stride) | (reserved — escape juice) |
| `stagger` | death | 8 (mid-fall) | aftermath losers, fallen variety |

Pose sets per character keep the bundle lean (99 sprites, 2.1MB):
champions, wildling and crowd citizens (`*-e`/`*-f`) get all 9; roster
citizens (`*-b`/`*-c`/`*-d`) get idle/victory/flex/trick/defeat/guard.

### 3.4 Scene usage

- `ArenaScene`: champions (or Wildling bot) idle + bob + turn-glow, with
  transient **card-play reaction poses** (see §3.7).
- `ArmyScene`: the **night desert** in miniature (same sky/mesas/sand as the
  aftermath, tiny cactus + rock-formation margins): while the poll is secret,
  hidden ranks are **hooded sentinels** (planted staff, pulsing beacon tip,
  "?" badge); once the Count reveals, ranks cycle `CAMP_ROSTER` (`rosterAt`)
  for model variety with "×N" count stickers.
- `AftermathScene`: **night desert** — indigo sky with stars, moon and distant
  mesa silhouettes over a sand-colored ground plane that splits into two
  **camp territories** (ember-tinted left / tide-tinted right) divided by an
  ink crack; Freestyle-inked **desert props** (saguaro cacti, a stacked-rock
  desert formation, dry brush — `pipeline/render/render-props.py`, committed
  under `assets/kenney/desert/`, bottom-anchored) stand on the horizon at the
  scene's outer margins, clear of the champions' head zones. Kenney
  Mini Arena **scenery props** (see §3.8) stage the
  story: the winner's 3D banner stands at its outer edge, the trophy marks the
  winner's inner edge, the loser's banner lies **toppled** inside its field
  (both do on a tie), and ruins (snapped column + rubble) flank the loser's
  margin. The winner's roster celebrates [rival flex, champion victory,
  sidekick trick] on the front line, with a back row of crowd citizens
  (roster slots 3–5, the d/e/f variants at 19% width, set higher up the
  slope) flexing/posing/doing tricks behind them; losers' crowds guard,
  with one fallen figure. The loser's field is frozen (no bob): fallen
  survivor (defeat) + cowering rival (guard) + camp champion mid-stagger.

### 3.5 Render recipe (the parts that bit)

- Engine string is `BLENDER_EEVEE` (not `..._NEXT` on 5.0).
- GLB "skin" materials import untextured — wire the skin PNG into the Principled
  BSDF manually with a TexImage node, `Closest` interpolation (pixel-crisp).
- Anim GLBs share the model's 45-bone skeleton — retarget by binding the imported
  action to the model's armature; skip the zero-length "Targeting Pose" junk
  action (frame range ≤ 0.5); on Blender 5.0 set `animation_data.action_slot`.
- **Delete every object the anim-GLB import creates** (it brings its own T-posed
  character + Icosphere helpers) — set-difference before/after the import. A
  name-prefix filter misses them.
- Freestyle lineset: silhouette + border, thickness 3.0 (absolute), color
  `(0.02, 0.015, 0.055)` ≈ `#171034`-family ink.
- Ortho camera, 25° azimuth / 6° elevation ¾ view, flat sun (3.2, 15° softness) +
  white world at 0.65 — flat cartoon shading, no shadow catcher. Crowd citizens
  render at **per-character azimuths** (18°/35°/30°/40°) so the back rows never
  repeat the same viewpoint.
- Sprites render facing **screen-left**; `SpriteFigure` mirrors with `scaleX(-1)`
  when `facing={1}` — left-side figures use `facing={1}`, right-side `-1`.
- Aftermath fields size figures by **width-share** of the field box (equal scale,
  never clipped horizontally at any scene aspect).
- Render at 400px, downscale to 240px with ImageMagick `-resize 240x240 -strip`.

### 3.6 Integration (`SpriteFigure.tsx` + `cast.ts`)

- `cast.ts` holds the `SpriteChar`/`SpritePose` unions and `CAMP_ROSTER` (kept out
  of the component file so react-refresh stays happy).
- 99 explicit imports → `Record<SpriteChar, Partial<Record<SpritePose, string>>>`
  (per-character pose sets; no casts).
- Idle bob via `spriteBob` CSS keyframes, staggered with `bobDelay`.
- Turn indicator via `spriteGlow` (gold rim-light pulse).
- Scenes: `ArenaScene` (fighters), `ArmyScene` (ranks cycle the roster +
  your-marker), `AftermathScene` (roster celebration winners; defeat/guard/
  stagger loser field).
- The old `DuelistFigure.tsx` / `SoldierFigure.tsx` SVG code is deleted.

### 3.7 Card-play reactions (`lib/reaction.ts`)

`useCardReaction(log)` watches the battle log; when a new card entry lands, the
acting side's champion briefly holds the matching pose (~900ms, then back to
idle, bob suspended): `STRIKE → strike`, `GUARD → guard`, `TRICK → trick`.
Only the newest entry can trigger (Wildling chains collapse to the final
play); the first log seen is never replayed. Side 0 = camp A = left fighter.
Wired in `BattleBoard` (expanded) and `battle.tsx` (inline).

### 3.8 Scenery props — Mini Arena pack (shipped)

Kenney **Mini Arena** (CC0 3D: banners, trophy, damaged column, bricks,
stairs, walls, statue, tree, weapons) is rendered through the *same*
headless-Blender Freestyle pipeline as the cast (§3.5), so props share the
toy-arena ink language. Bundled under `src/client/assets/kenney/props/`
(~200KB for 5 props):

- `banner.png` / `banner-tide.png` — the camp banner; the Tide variant is a
  red→teal hue shift. Blender's HSV hue-rotate node behaved unpredictably,
  so the shift is done **pixel-level in numpy** on the rendered PNG (mask:
  saturation > 0.45 and hue < 0.09 or > 0.94; rotate +0.45).
- `trophy.png`, `column-damaged.png`, `bricks.png` — aftermath staging.
- `arena-backdrop.png` — a composited backdrop row (tree, wall, column,
  wall-gate with its wooden portcullis, column, wall, tree) rendered as one
  strip; replaces the old SVG spires/crowd/mist in `ArenaScene` and anchors
  the dimmed night backdrop of `AftermathScene`. Blender gotcha: the gate
  mesh is **parented** to the wall-gate — placement shifts must move root
  objects only (`matrix_world`), or the child double-shifts across the scene.
- `arena-floor.png` — the tiled arena floor strip the duellists stand on
  (replaces the old SVG ground gradient + mounds).
- `icons/drop.png` — the Tide water glyph, rendered in the same pipeline
  (sphere + cone) because no Kenney pack ships a water icon.

Usage rules:

- Props size by **height** (`height: 'N%', width: 'auto'`), never width —
  width-based sizing overflows vertically in short scenes.
- Standing banners (`ArenaScene`) get a gentle CSS sway (`bannerSway`
  keyframes) on a **nested wrapper** so the animation transform never
  clobbers the positioning transform; camp B's banner mirrors with
  `scaleX(-1)`.
- Toppled aftermath banners: CSS `rotate(±78°)` + desaturate, planted
  inside the loser's field.

## 4. Kenney 2D pack integration (shipped)

CC0 1.0 packs, files under `src/client/assets/kenney/` with `LICENSE.txt`:

| Pack | Used for |
|---|---|
| UI Pack | star glyph on the YOU chip, buttons |
| Ranks Pack | gold insignia on army count stickers |
| Board Game Icons | the icon universe: fire (Ember), sword, shield, award, character, skull, hand, hourglass, flag, question, broken heart |
| Medals | aftermath VICTORY sticker |
| Monster Builder | (shipped in the rejected 2D Wildling pass; parts kept, unused) |
| own Blender render | `drop.png` — the Tide water glyph (no water icon exists in any Kenney pack; rendered Mini-Arena-style so it matches) |

Tinting rule: glyphs render through `KenneyIcon` as CSS-mask shapes filled with
palette colors — never raw multi-color PNGs on UI surfaces.

**No-emoji rule (shipped):** every UI emoji was replaced — 🔥→fire, 🌊→drop,
⚔→sword, 🛡→shield, 🏆→award, 👤→character, 🤖→skull (Wildling), 💀→skull,
🤝→hand, ⭐→star, ⚑→flag-square, ⏱→hourglass. Sound toggles use chunky
"SFX"/"MUS" type (no speaker/note glyph exists in the packs). Toasts are
emoji-free plain text.

## 5. Sound — procedural Atari-2600 synth (shipped)

No audio assets at all: `lib/audio.ts` is a tiny Web Audio synth that
reproduces TIA character (square pulses, triangle bass, generated white
noise, fast exponential envelopes, short pitch slides — no reverb/detune).

- **SFX palette** (`SFX_SPECS`): `tap`, `vote` (coin two-note), `strike`
  (noise burst + downward slide), `guard` (low thud), `trick` (rising
  arpeggio), `victory` (major fanfare), `defeat` (minor sting), `flip`,
  `tick`.
- **Music**: 8-bar / 64-step A-minor loop at 140 BPM (triangle bass +
  square lead), lookahead-scheduled; **opt-in, off by default**.
- Lazy `AudioContext` on the first play call (mobile-safe), `webkit`
  prefix fallback, silent no-op if Web Audio is missing; import-safe in
  Node (unit-tested: 7 tests over the pure spec tables).
- React glue (`lib/sound.ts`): `useDuelSfx` (card blips as the log grows —
  same newest-entry collapsing as reactions; turn-handoff tick; outcome
  sting on resolve) used by both `BattleBoard` and `ChallengeBoard`;
  `useTallySfx` (coin-up when poll tallies grow); `useBattleMusic`;
  `useSoundPrefs` persists mute/music to localStorage and is applied at
  module load so every entrypoint starts in sync.
- `SoundToggles` (🔊 / 🎵 sticker buttons) in the battle board header and
  the expanded poll view.

## 6. Layout & UX constraints

- Expanded views: `fixed inset-0 arena-scroll` — content fits the webview with
  **no scrollbars** (scrollable on tiny screens, scrollbar hidden; the battle log
  keeps a themed `.log-scroll` scrollbar as the only visible one).
- Dated post titles: `SIDES — Dec N ...`.
- Inline view stays light: sprites are ~25KB PNGs, no animation libraries.

## 7. Licensing & credit (hackathon compliance)

- All shipped art is Kenney CC0 1.0 (public domain) — owned/licensed-materials
  rule satisfied; `LICENSE.txt` retained next to the assets.
- Sound is fully procedural (no samples, no audio assets) — nothing to license.
- Credit Kenney (kenney.nl) in the Devpost submission write-up and demo video
  description.
- No AI-generated art, no scraped assets, no code from other hackathon entries.

## 8. Out of scope (post-hackathon)

Per-move pose juice beyond the shipped card reactions, share-card images,
seasonal skins, additional champions per camp, sprite sheets / animated PNGs,
music for the poll views, per-camp music themes.