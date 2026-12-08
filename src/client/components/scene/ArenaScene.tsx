// The battleground: the night-lit desert arena (same Blender stage as the
// aftermath — pipeline/arena-studio), graded to night, with the two duellists
// standing on the fight floor. Everything is absolutely positioned and sized
// in container-%, so the composition never crops, whatever the card's aspect
// ratio.

import type { CampId } from '../../../shared/game';
import arenaUrl from '../../assets/arena/aftermath-night.webp';
import { SpriteFigure } from './SpriteFigure';
import { type SpriteChar, type SpritePose } from './cast';

type ArenaSceneProps = {
  myCamp: CampId | null;
  enemyIsBot: boolean;
  yourTurn: boolean;
  /** Rendered height of the scene in px (or '100%' to fill the parent). */
  height?: number | string;
  /** Transient card-play poses (see useCardReaction); default to idle. */
  leftPose?: SpritePose | undefined;
  rightPose?: SpritePose | undefined;
};

/** A duelist placed at `leftPct`, standing on the ground line. */
const Fighter = ({
  leftPct,
  char,
  facing,
  pose,
  glow,
  bobDelay,
}: {
  leftPct: string;
  char: SpriteChar;
  facing: 1 | -1;
  pose: SpritePose;
  glow?: boolean | undefined;
  bobDelay?: string | undefined;
}) => (
  <div
    className="absolute"
    style={{
      left: leftPct,
      bottom: '6%',
      height: '70%',
      aspectRatio: '1',
      transform: 'translateX(-50%)',
      zIndex: 2,
    }}
  >
    <SpriteFigure
      char={char}
      pose={pose}
      facing={facing}
      glow={glow}
      bobDelay={bobDelay}
      still={pose !== 'idle'}
    />
  </div>
);

export const ArenaScene = ({
  myCamp,
  enemyIsBot,
  yourTurn,
  height = 170,
  leftPose = 'idle',
  rightPose = 'idle',
}: ArenaSceneProps) => {
  // Canonical layout: camp A (Ember) ALWAYS stands left, camp B (Tide) right —
  // matching the war meter and name rows. "You" simply light up on your side,
  // and the Wildling bot holds whichever side the enemy camp occupies.
  const enemyCamp: CampId | null = myCamp === null ? null : myCamp === 'A' ? 'B' : 'A';

  const leftPct = '32%';
  const rightPct = '68%';

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* the arena itself — on wide, short cards the cover crop is anchored
          low (50% 90%) so the octagonal fight floor fills the lower frame and
          the duellists' feet land ON it, not on the back wall */}
      <img
        src={arenaUrl}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: '50% 90%' }}
      />

      {/* fighters — A-side left, B-side right; the bot plays the enemy side.
          facing: sprites render facing screen-left, so the left fighter is
          mirrored (facing 1) to face the right one, and vice versa. */}
      <Fighter
        leftPct={leftPct}
        char={enemyIsBot && enemyCamp === 'A' ? 'wildling' : 'ember'}
        facing={1}
        pose={leftPose}
        glow={yourTurn && myCamp === 'A'}
      />
      <Fighter
        leftPct={rightPct}
        char={enemyIsBot && enemyCamp === 'B' ? 'wildling' : 'tide'}
        facing={-1}
        pose={rightPose}
        bobDelay="1.2s"
        glow={yourTurn && myCamp === 'B'}
      />
    </div>
  );
};