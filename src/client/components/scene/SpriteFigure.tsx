// Rendered 3D character sprites for the Toy Arena cast, produced by a
// headless Blender pipeline from the Kenney "Animated Characters" packs
// (CC0): posed EEVEE renders with Freestyle ink outlines on transparency.
//
// Camp champions: ember (A) / tide (B). Rosters: ember-b/c and tide-b/c are
// the camp's supporting citizens (army ranks, victory fields). Wildling is
// the green zombie bot; loser-a/b/c are battled survivors for the aftermath.
// Sprites render facing screen-left; `facing={1}` mirrors a figure to face
// screen-right — use it for everyone standing on the left half of a scene.
//
// Pose sets differ per character to keep the bundle lean:
//   champions + wildling: all 9 poses
//   roster citizens:      idle, victory, flex, trick, defeat, guard
//   loser survivors:      idle, defeat, stagger, flee, guard

import { type SpriteChar, type SpritePose } from './cast';

import emberDefeat from '../../assets/kenney/characters/ember-defeat.png';
import emberFlex from '../../assets/kenney/characters/ember-flex.png';
import emberFlee from '../../assets/kenney/characters/ember-flee.png';
import emberGuard from '../../assets/kenney/characters/ember-guard.png';
import emberIdle from '../../assets/kenney/characters/ember-idle.png';
import emberStagger from '../../assets/kenney/characters/ember-stagger.png';
import emberStrike from '../../assets/kenney/characters/ember-strike.png';
import emberTrick from '../../assets/kenney/characters/ember-trick.png';
import emberVictory from '../../assets/kenney/characters/ember-victory.png';
import emberBDefeat from '../../assets/kenney/characters/ember-b-defeat.png';
import emberBFlex from '../../assets/kenney/characters/ember-b-flex.png';
import emberBGuard from '../../assets/kenney/characters/ember-b-guard.png';
import emberBIdle from '../../assets/kenney/characters/ember-b-idle.png';
import emberBTrick from '../../assets/kenney/characters/ember-b-trick.png';
import emberBVictory from '../../assets/kenney/characters/ember-b-victory.png';
import emberCDefeat from '../../assets/kenney/characters/ember-c-defeat.png';
import emberCFlex from '../../assets/kenney/characters/ember-c-flex.png';
import emberCGuard from '../../assets/kenney/characters/ember-c-guard.png';
import emberCIdle from '../../assets/kenney/characters/ember-c-idle.png';
import emberCTrick from '../../assets/kenney/characters/ember-c-trick.png';
import emberCVictory from '../../assets/kenney/characters/ember-c-victory.png';
import tideDefeat from '../../assets/kenney/characters/tide-defeat.png';
import tideFlex from '../../assets/kenney/characters/tide-flex.png';
import tideFlee from '../../assets/kenney/characters/tide-flee.png';
import tideGuard from '../../assets/kenney/characters/tide-guard.png';
import tideIdle from '../../assets/kenney/characters/tide-idle.png';
import tideStagger from '../../assets/kenney/characters/tide-stagger.png';
import tideStrike from '../../assets/kenney/characters/tide-strike.png';
import tideTrick from '../../assets/kenney/characters/tide-trick.png';
import tideVictory from '../../assets/kenney/characters/tide-victory.png';
import tideBDefeat from '../../assets/kenney/characters/tide-b-defeat.png';
import tideBFlex from '../../assets/kenney/characters/tide-b-flex.png';
import tideBGuard from '../../assets/kenney/characters/tide-b-guard.png';
import tideBIdle from '../../assets/kenney/characters/tide-b-idle.png';
import tideBTrick from '../../assets/kenney/characters/tide-b-trick.png';
import tideBVictory from '../../assets/kenney/characters/tide-b-victory.png';
import tideCDefeat from '../../assets/kenney/characters/tide-c-defeat.png';
import tideCFlex from '../../assets/kenney/characters/tide-c-flex.png';
import tideCGuard from '../../assets/kenney/characters/tide-c-guard.png';
import tideCIdle from '../../assets/kenney/characters/tide-c-idle.png';
import tideCTrick from '../../assets/kenney/characters/tide-c-trick.png';
import tideCVictory from '../../assets/kenney/characters/tide-c-victory.png';
import wildlingDefeat from '../../assets/kenney/characters/wildling-defeat.png';
import wildlingFlex from '../../assets/kenney/characters/wildling-flex.png';
import wildlingFlee from '../../assets/kenney/characters/wildling-flee.png';
import wildlingGuard from '../../assets/kenney/characters/wildling-guard.png';
import wildlingIdle from '../../assets/kenney/characters/wildling-idle.png';
import wildlingStagger from '../../assets/kenney/characters/wildling-stagger.png';
import wildlingStrike from '../../assets/kenney/characters/wildling-strike.png';
import wildlingTrick from '../../assets/kenney/characters/wildling-trick.png';
import wildlingVictory from '../../assets/kenney/characters/wildling-victory.png';
import loserAIdle from '../../assets/kenney/characters/loser-a-idle.png';
import loserADefeat from '../../assets/kenney/characters/loser-a-defeat.png';
import loserAGuard from '../../assets/kenney/characters/loser-a-guard.png';
import loserAFlee from '../../assets/kenney/characters/loser-a-flee.png';
import loserAStagger from '../../assets/kenney/characters/loser-a-stagger.png';
import loserBIdle from '../../assets/kenney/characters/loser-b-idle.png';
import loserBDefeat from '../../assets/kenney/characters/loser-b-defeat.png';
import loserBGuard from '../../assets/kenney/characters/loser-b-guard.png';
import loserBFlee from '../../assets/kenney/characters/loser-b-flee.png';
import loserBStagger from '../../assets/kenney/characters/loser-b-stagger.png';
import loserCIdle from '../../assets/kenney/characters/loser-c-idle.png';
import loserCDefeat from '../../assets/kenney/characters/loser-c-defeat.png';
import loserCGuard from '../../assets/kenney/characters/loser-c-guard.png';
import loserCFlee from '../../assets/kenney/characters/loser-c-flee.png';
import loserCStagger from '../../assets/kenney/characters/loser-c-stagger.png';

const SPRITES: Record<SpriteChar, Partial<Record<SpritePose, string>>> = {
  ember: {
    idle: emberIdle,
    strike: emberStrike,
    guard: emberGuard,
    trick: emberTrick,
    victory: emberVictory,
    defeat: emberDefeat,
    flex: emberFlex,
    flee: emberFlee,
    stagger: emberStagger,
  },
  'ember-b': {
    idle: emberBIdle,
    victory: emberBVictory,
    flex: emberBFlex,
    trick: emberBTrick,
    defeat: emberBDefeat,
    guard: emberBGuard,
  },
  'ember-c': {
    idle: emberCIdle,
    victory: emberCVictory,
    flex: emberCFlex,
    trick: emberCTrick,
    defeat: emberCDefeat,
    guard: emberCGuard,
  },
  tide: {
    idle: tideIdle,
    strike: tideStrike,
    guard: tideGuard,
    trick: tideTrick,
    victory: tideVictory,
    defeat: tideDefeat,
    flex: tideFlex,
    flee: tideFlee,
    stagger: tideStagger,
  },
  'tide-b': {
    idle: tideBIdle,
    victory: tideBVictory,
    flex: tideBFlex,
    trick: tideBTrick,
    defeat: tideBDefeat,
    guard: tideBGuard,
  },
  'tide-c': {
    idle: tideCIdle,
    victory: tideCVictory,
    flex: tideCFlex,
    trick: tideCTrick,
    defeat: tideCDefeat,
    guard: tideCGuard,
  },
  wildling: {
    idle: wildlingIdle,
    strike: wildlingStrike,
    guard: wildlingGuard,
    trick: wildlingTrick,
    victory: wildlingVictory,
    defeat: wildlingDefeat,
    flex: wildlingFlex,
    flee: wildlingFlee,
    stagger: wildlingStagger,
  },
  'loser-a': {
    idle: loserAIdle,
    defeat: loserADefeat,
    guard: loserAGuard,
    flee: loserAFlee,
    stagger: loserAStagger,
  },
  'loser-b': {
    idle: loserBIdle,
    defeat: loserBDefeat,
    guard: loserBGuard,
    flee: loserBFlee,
    stagger: loserBStagger,
  },
  'loser-c': {
    idle: loserCIdle,
    defeat: loserCDefeat,
    guard: loserCGuard,
    flee: loserCFlee,
    stagger: loserCStagger,
  },
};

type SpriteFigureProps = {
  char: SpriteChar;
  pose: SpritePose;
  /** 1 = faces screen-right (the sprite is mirrored), -1 = faces screen-left
   *  (the sprite's natural render direction). Left-side figures use 1. */
  facing?: 1 | -1 | undefined;
  /** Pulsing gold rim — "it's your turn" indicator. */
  glow?: boolean | undefined;
  /** Stagger the idle bob so paired figures don't move in lockstep. */
  bobDelay?: string | undefined;
  /** Disable the idle bob (fallen figures). */
  still?: boolean | undefined;
};

/** A posed character sprite that fills its box, with idle bob + turn glow. */
export const SpriteFigure = ({
  char,
  pose,
  facing = 1,
  glow = false,
  bobDelay = '0s',
  still = false,
}: SpriteFigureProps) => {
  const url = SPRITES[char][pose];
  if (url === undefined) return null;
  return (
    <div
      className="h-full w-full"
      style={
        still
          ? undefined
          : { animation: 'spriteBob 2.6s ease-in-out infinite', animationDelay: bobDelay }
      }
    >
      <img
        src={url}
        alt=""
        aria-hidden
        draggable={false}
        className="h-full w-full object-contain"
        style={{
          // sprites render facing screen-left; mirror them to face right
          transform: facing === 1 ? 'scaleX(-1)' : undefined,
          animation: glow ? 'spriteGlow 1.8s ease-in-out infinite' : undefined,
        }}
      />
    </div>
  );
};