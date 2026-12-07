// Rendered 3D character sprites for the Toy Arena cast, produced by a
// headless Blender pipeline from the Kenney "Animated Characters" packs
// (CC0): posed EEVEE renders with Freestyle ink outlines on transparency.
// Ember = camp A champion, Tide = camp B champion, Wildling = the green
// horned zombie bot, loser-a/loser-b = battled survivors for the aftermath.
// Sprites face screen-right; flip with `facing={-1}` for the right side.

import emberDefeat from '../../assets/kenney/characters/ember-defeat.png';
import emberGuard from '../../assets/kenney/characters/ember-guard.png';
import emberIdle from '../../assets/kenney/characters/ember-idle.png';
import emberStrike from '../../assets/kenney/characters/ember-strike.png';
import emberTrick from '../../assets/kenney/characters/ember-trick.png';
import emberVictory from '../../assets/kenney/characters/ember-victory.png';
import loserADefeat from '../../assets/kenney/characters/loser-a-defeat.png';
import loserAGuard from '../../assets/kenney/characters/loser-a-guard.png';
import loserAIdle from '../../assets/kenney/characters/loser-a-idle.png';
import loserAStrike from '../../assets/kenney/characters/loser-a-strike.png';
import loserATrick from '../../assets/kenney/characters/loser-a-trick.png';
import loserAVictory from '../../assets/kenney/characters/loser-a-victory.png';
import loserBDefeat from '../../assets/kenney/characters/loser-b-defeat.png';
import loserBGuard from '../../assets/kenney/characters/loser-b-guard.png';
import loserBIdle from '../../assets/kenney/characters/loser-b-idle.png';
import loserBStrike from '../../assets/kenney/characters/loser-b-strike.png';
import loserBTrick from '../../assets/kenney/characters/loser-b-trick.png';
import loserBVictory from '../../assets/kenney/characters/loser-b-victory.png';
import tideDefeat from '../../assets/kenney/characters/tide-defeat.png';
import tideGuard from '../../assets/kenney/characters/tide-guard.png';
import tideIdle from '../../assets/kenney/characters/tide-idle.png';
import tideStrike from '../../assets/kenney/characters/tide-strike.png';
import tideTrick from '../../assets/kenney/characters/tide-trick.png';
import tideVictory from '../../assets/kenney/characters/tide-victory.png';
import wildlingDefeat from '../../assets/kenney/characters/wildling-defeat.png';
import wildlingGuard from '../../assets/kenney/characters/wildling-guard.png';
import wildlingIdle from '../../assets/kenney/characters/wildling-idle.png';
import wildlingStrike from '../../assets/kenney/characters/wildling-strike.png';
import wildlingTrick from '../../assets/kenney/characters/wildling-trick.png';
import wildlingVictory from '../../assets/kenney/characters/wildling-victory.png';

export type SpriteChar = 'ember' | 'tide' | 'wildling' | 'loser-a' | 'loser-b';
export type SpritePose = 'idle' | 'strike' | 'guard' | 'trick' | 'victory' | 'defeat';

const SPRITES: Record<SpriteChar, Record<SpritePose, string>> = {
  ember: {
    idle: emberIdle,
    strike: emberStrike,
    guard: emberGuard,
    trick: emberTrick,
    victory: emberVictory,
    defeat: emberDefeat,
  },
  tide: {
    idle: tideIdle,
    strike: tideStrike,
    guard: tideGuard,
    trick: tideTrick,
    victory: tideVictory,
    defeat: tideDefeat,
  },
  wildling: {
    idle: wildlingIdle,
    strike: wildlingStrike,
    guard: wildlingGuard,
    trick: wildlingTrick,
    victory: wildlingVictory,
    defeat: wildlingDefeat,
  },
  'loser-a': {
    idle: loserAIdle,
    strike: loserAStrike,
    guard: loserAGuard,
    trick: loserATrick,
    victory: loserAVictory,
    defeat: loserADefeat,
  },
  'loser-b': {
    idle: loserBIdle,
    strike: loserBStrike,
    guard: loserBGuard,
    trick: loserBTrick,
    victory: loserBVictory,
    defeat: loserBDefeat,
  },
};

type SpriteFigureProps = {
  char: SpriteChar;
  pose: SpritePose;
  /** 1 = faces right (default), -1 = mirrored to face left. */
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
}: SpriteFigureProps) => (
  <div
    className="h-full w-full"
    style={
      still
        ? undefined
        : { animation: 'spriteBob 2.6s ease-in-out infinite', animationDelay: bobDelay }
    }
  >
    <img
      src={SPRITES[char][pose]}
      alt=""
      aria-hidden
      draggable={false}
      className="h-full w-full object-contain"
      style={{
        transform: facing === -1 ? 'scaleX(-1)' : undefined,
        animation: glow ? 'spriteGlow 1.8s ease-in-out infinite' : undefined,
      }}
    />
  </div>
);