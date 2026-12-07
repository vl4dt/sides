// Rendered 3D character sprites for the Toy Arena cast, produced by a
// headless Blender pipeline from the Kenney "Animated Characters" packs
// (CC0): posed EEVEE renders with Freestyle ink outlines on transparency.
//
// Camp champions: ember (A) / tide (B). Rosters: ember-b/c and tide-b/c are
// the camp's supporting citizens (army ranks, victory fields). Wildling is
// the green zombie bot. Every character shares one base mesh (character-
// large) so head-to-body proportions stay consistent across the cast; they
// are told apart by painted skins, not body types.
// Sprites render facing screen-left; `facing={1}` mirrors a figure to face
// screen-right — use it for everyone standing on the left half of a scene.
//
// Pose sets differ per character to keep the bundle lean:
//   champions + wildling + crowd citizens (e/f): all 9 poses
//   roster citizens (b/c/d):                     idle, victory, flex, trick,
//                                                defeat, guard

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

import emberDDefeat from '../../assets/kenney/characters/ember-d-defeat.png';
import emberDFlex from '../../assets/kenney/characters/ember-d-flex.png';
import emberDGuard from '../../assets/kenney/characters/ember-d-guard.png';
import emberDIdle from '../../assets/kenney/characters/ember-d-idle.png';
import emberDTrick from '../../assets/kenney/characters/ember-d-trick.png';
import emberDVictory from '../../assets/kenney/characters/ember-d-victory.png';
import emberEDefeat from '../../assets/kenney/characters/ember-e-defeat.png';
import emberEFlee from '../../assets/kenney/characters/ember-e-flee.png';
import emberEFlex from '../../assets/kenney/characters/ember-e-flex.png';
import emberEGuard from '../../assets/kenney/characters/ember-e-guard.png';
import emberEIdle from '../../assets/kenney/characters/ember-e-idle.png';
import emberEStagger from '../../assets/kenney/characters/ember-e-stagger.png';
import emberEStrike from '../../assets/kenney/characters/ember-e-strike.png';
import emberETrick from '../../assets/kenney/characters/ember-e-trick.png';
import emberEVictory from '../../assets/kenney/characters/ember-e-victory.png';
import emberFDefeat from '../../assets/kenney/characters/ember-f-defeat.png';
import emberFFlee from '../../assets/kenney/characters/ember-f-flee.png';
import emberFFlex from '../../assets/kenney/characters/ember-f-flex.png';
import emberFGuard from '../../assets/kenney/characters/ember-f-guard.png';
import emberFIdle from '../../assets/kenney/characters/ember-f-idle.png';
import emberFStagger from '../../assets/kenney/characters/ember-f-stagger.png';
import emberFStrike from '../../assets/kenney/characters/ember-f-strike.png';
import emberFTrick from '../../assets/kenney/characters/ember-f-trick.png';
import emberFVictory from '../../assets/kenney/characters/ember-f-victory.png';
import tideDDefeat from '../../assets/kenney/characters/tide-d-defeat.png';
import tideDFlex from '../../assets/kenney/characters/tide-d-flex.png';
import tideDGuard from '../../assets/kenney/characters/tide-d-guard.png';
import tideDIdle from '../../assets/kenney/characters/tide-d-idle.png';
import tideDTrick from '../../assets/kenney/characters/tide-d-trick.png';
import tideDVictory from '../../assets/kenney/characters/tide-d-victory.png';
import tideEDefeat from '../../assets/kenney/characters/tide-e-defeat.png';
import tideEFlee from '../../assets/kenney/characters/tide-e-flee.png';
import tideEFlex from '../../assets/kenney/characters/tide-e-flex.png';
import tideEGuard from '../../assets/kenney/characters/tide-e-guard.png';
import tideEIdle from '../../assets/kenney/characters/tide-e-idle.png';
import tideEStagger from '../../assets/kenney/characters/tide-e-stagger.png';
import tideEStrike from '../../assets/kenney/characters/tide-e-strike.png';
import tideETrick from '../../assets/kenney/characters/tide-e-trick.png';
import tideEVictory from '../../assets/kenney/characters/tide-e-victory.png';
import tideFDefeat from '../../assets/kenney/characters/tide-f-defeat.png';
import tideFFlee from '../../assets/kenney/characters/tide-f-flee.png';
import tideFFlex from '../../assets/kenney/characters/tide-f-flex.png';
import tideFGuard from '../../assets/kenney/characters/tide-f-guard.png';
import tideFIdle from '../../assets/kenney/characters/tide-f-idle.png';
import tideFStagger from '../../assets/kenney/characters/tide-f-stagger.png';
import tideFStrike from '../../assets/kenney/characters/tide-f-strike.png';
import tideFTrick from '../../assets/kenney/characters/tide-f-trick.png';
import tideFVictory from '../../assets/kenney/characters/tide-f-victory.png';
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
  'ember-d': {
    defeat: emberDDefeat,
    flex: emberDFlex,
    guard: emberDGuard,
    idle: emberDIdle,
    trick: emberDTrick,
    victory: emberDVictory,
  },
  'ember-e': {
    defeat: emberEDefeat,
    flee: emberEFlee,
    flex: emberEFlex,
    guard: emberEGuard,
    idle: emberEIdle,
    stagger: emberEStagger,
    strike: emberEStrike,
    trick: emberETrick,
    victory: emberEVictory,
  },
  'ember-f': {
    defeat: emberFDefeat,
    flee: emberFFlee,
    flex: emberFFlex,
    guard: emberFGuard,
    idle: emberFIdle,
    stagger: emberFStagger,
    strike: emberFStrike,
    trick: emberFTrick,
    victory: emberFVictory,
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
  'tide-d': {
    defeat: tideDDefeat,
    flex: tideDFlex,
    guard: tideDGuard,
    idle: tideDIdle,
    trick: tideDTrick,
    victory: tideDVictory,
  },
  'tide-e': {
    defeat: tideEDefeat,
    flee: tideEFlee,
    flex: tideEFlex,
    guard: tideEGuard,
    idle: tideEIdle,
    stagger: tideEStagger,
    strike: tideEStrike,
    trick: tideETrick,
    victory: tideEVictory,
  },
  'tide-f': {
    defeat: tideFDefeat,
    flee: tideFFlee,
    flex: tideFFlex,
    guard: tideFGuard,
    idle: tideFIdle,
    stagger: tideFStagger,
    strike: tideFStrike,
    trick: tideFTrick,
    victory: tideFVictory,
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
          : {
              // motion-graphics breathing: a slow chest-rise squash/stretch
              // anchored at the feet, not a floating bob
              animation: 'spriteBreathe 3.2s ease-in-out infinite',
              animationDelay: bobDelay,
              transformOrigin: '50% 100%',
            }
      }
    >
      <img
        src={url}
        alt=""
        aria-hidden
        draggable={false}
        className="h-full w-full object-contain"
        style={{
          // sprites render facing screen-left; mirror them to face right.
          // the fallen pose sits high in its canvas — drop it onto the ground
          transform:
            pose === 'defeat'
              ? facing === 1
                ? 'scaleX(-1) translateY(10%)'
                : 'translateY(10%)'
              : facing === 1
                ? 'scaleX(-1)'
                : undefined,
          animation: glow ? 'spriteGlow 1.8s ease-in-out infinite' : undefined,
        }}
      />
    </div>
  );
};